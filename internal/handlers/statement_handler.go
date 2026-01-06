package handlers

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/services"
	"SmartReconcile/internal/storage"
	"fmt"
)

// StatementHandler 对账单处理器
type StatementHandler struct {
	fileService *services.StatementFileService
	pdfParser   *services.PDFParserService
	validation  *services.ValidationService
	transaction *services.TransactionService
}

// NewStatementHandler 创建处理器
func NewStatementHandler(db *storage.DatabaseManager) (*StatementHandler, error) {
	fileService, err := services.NewStatementFileService(db)
	if err != nil {
		return nil, err
	}

	return &StatementHandler{
		fileService: fileService,
		pdfParser:   services.NewPDFParserService(),
		validation:  services.NewValidationService(),
		transaction: services.NewTransactionService(db),
	}, nil
}

// UploadAndParse 上传并解析对账单 (主流程)
func (h *StatementHandler) UploadAndParse(file []byte, originalName string, userID uint) (*models.StatementFile, error) {
	// 1. 上传文件并保存
	statementFile, err := h.fileService.UploadStatementFile(file, originalName, userID)
	if err != nil {
		return nil, fmt.Errorf("上传失败: %v", err)
	}

	// 2. 更新状态为 processing
	h.fileService.UpdateStatus(statementFile.ID, "processing", "")

	// 3. 解析PDF
	parseResult, err := h.pdfParser.ParseStatement(statementFile.StoragePath)
	if err != nil {
		h.fileService.UpdateStatus(statementFile.ID, "error", err.Error())
		return nil, fmt.Errorf("解析失败: %v", err)
	}

	// 4. 验证数据
	validation := h.validation.ValidateParseResult(parseResult)
	if !validation.IsValid {
		errorMsg := ""
		for _, e := range validation.Errors {
			errorMsg += e + "; "
		}
		h.fileService.UpdateStatus(statementFile.ID, "error", errorMsg)
		return nil, fmt.Errorf("验证失败: %s", errorMsg)
	}

	// 5. 计算实际的汇总值（PDF中的借方/贷方合计是每页的，需要计算全表）
	var calcDebitTotal, calcCreditTotal float64
	for _, tx := range parseResult.Transactions {
		calcDebitTotal += tx.DebitAmount
		calcCreditTotal += tx.CreditAmount
	}

	// 使用计算值更新parseResult，用于后续存储
	parseResult.Summary.DebitTotal = calcDebitTotal
	parseResult.Summary.CreditTotal = calcCreditTotal

	// 更新文件头部和汇总信息
	err = h.updateFileWithParseResult(statementFile.ID, parseResult)
	if err != nil {
		h.fileService.UpdateStatus(statementFile.ID, "error", "更新解析结果失败")
		return nil, fmt.Errorf("更新解析结果失败: %v", err)
	}

	// 6. 保存交易记录
	if len(parseResult.Transactions) > 0 {
		err = h.transaction.SaveTransactions(statementFile.ID, userID, parseResult.Transactions)
		if err != nil {
			h.fileService.UpdateStatus(statementFile.ID, "error", "保存交易记录失败")
			// 回滚：删除已保存的交易记录
			h.transaction.DeleteByFileID(statementFile.ID)
			return nil, fmt.Errorf("保存交易记录失败: %v", err)
		}
	}

	// 7. 更新记录数和状态为 completed
	// 构建用于更新的模型
	header := models.StatementFile{
		AccountNo:            parseResult.Header.AccountNo,
		AccountName:          parseResult.Header.AccountName,
		BankName:             parseResult.Header.BankName,
		Currency:             parseResult.Header.Currency,
		AccountType:          parseResult.Header.AccountType,
		PeriodStart:          parseResult.Header.PeriodStart,
		PeriodEnd:            parseResult.Header.PeriodEnd,
		ReconciliationPeriod: parseResult.Header.ReconciliationPeriod,
		OpeningBalance:       parseResult.Header.OpeningBalance,
	}

	summary := models.StatementFile{
		DebitTotal:     parseResult.Summary.DebitTotal,
		CreditTotal:    parseResult.Summary.CreditTotal,
		ClosingBalance: parseResult.Summary.ClosingBalance,
		RecordCount:    len(parseResult.Transactions),
	}

	err = h.fileService.UpdateParseResult(statementFile.ID, header, summary)
	if err != nil {
		return nil, fmt.Errorf("更新汇总数据失败: %v", err)
	}

	// 更新状态为 completed
	err = h.fileService.UpdateStatus(statementFile.ID, "completed", "")
	if err != nil {
		return nil, fmt.Errorf("更新状态失败: %v", err)
	}

	// 8. 验证数据库记录完整性
	dbValidation := h.validation.ValidateDatabaseRecord(statementFile, []models.BankTransaction{})
	if !dbValidation.IsValid {
		// 记录警告但不阻止完成
		// 可以记录日志
	}

	return statementFile, nil
}

// updateFileWithParseResult 更新文件解析结果
func (h *StatementHandler) updateFileWithParseResult(fileID uint, result *services.ParseResult) error {
	// 构建用于更新的模型
	header := models.StatementFile{
		AccountNo:            result.Header.AccountNo,
		AccountName:          result.Header.AccountName,
		BankName:             result.Header.BankName,
		Currency:             result.Header.Currency,
		AccountType:          result.Header.AccountType,
		PeriodStart:          result.Header.PeriodStart,
		PeriodEnd:            result.Header.PeriodEnd,
		ReconciliationPeriod: result.Header.ReconciliationPeriod,
		OpeningBalance:       result.Header.OpeningBalance,
	}

	summary := models.StatementFile{
		DebitTotal:     result.Summary.DebitTotal,
		CreditTotal:    result.Summary.CreditTotal,
		ClosingBalance: result.Summary.ClosingBalance,
		RecordCount:    len(result.Transactions),
	}

	return h.fileService.UpdateParseResult(fileID, header, summary)
}

// GetFile 获取文件详情
func (h *StatementHandler) GetFile(id uint, userID uint) (*models.StatementFile, error) {
	file, err := h.fileService.GetFileByID(id)
	if err != nil {
		return nil, err
	}

	// 验证用户权限
	if file.UserID != userID {
		return nil, fmt.Errorf("无权访问该文件")
	}

	return file, nil
}

// GetFileByStringID 获取文件详情（字符串ID版本，用于PDF中间件）
func (h *StatementHandler) GetFileByStringID(idStr string, userID uint) (*models.StatementFile, error) {
	// 将字符串ID转换为uint
	var id uint
	_, err := fmt.Sscanf(idStr, "%d", &id)
	if err != nil {
		return nil, fmt.Errorf("无效的文件ID: %s", idStr)
	}

	return h.GetFile(id, userID)
}

// GetFiles 获取文件列表
func (h *StatementHandler) GetFiles(userID uint, searchQuery string) ([]models.StatementFile, error) {
	return h.fileService.GetFiles(userID, searchQuery)
}

// DeleteFile 删除文件
func (h *StatementHandler) DeleteFile(id uint, userID uint) error {
	// 先验证权限
	file, err := h.fileService.GetFileByID(id)
	if err != nil {
		return err
	}

	if file.UserID != userID {
		return fmt.Errorf("无权删除该文件")
	}

	// 删除文件
	return h.fileService.DeleteFile(id)
}

// GetTransactions 获取交易记录
func (h *StatementHandler) GetTransactions(fileID uint, userID uint, filters services.TransactionFilters) (*models.TransactionListResponse, error) {
	// 验证权限
	file, err := h.fileService.GetFileByID(fileID)
	if err != nil {
		return nil, err
	}
	if file.UserID != userID {
		return nil, fmt.Errorf("无权访问该文件的交易记录")
	}

	transactions, total, err := h.transaction.GetTransactions(fileID, userID, filters)
	if err != nil {
		return nil, err
	}

	return &models.TransactionListResponse{
		Transactions: transactions,
		Total:        total,
	}, nil
}

// GetFileSummary 获取文件汇总信息
func (h *StatementHandler) GetFileSummary(fileID uint, userID uint) (map[string]interface{}, error) {
	// 验证权限
	file, err := h.fileService.GetFileByID(fileID)
	if err != nil {
		return nil, err
	}
	if file.UserID != userID {
		return nil, fmt.Errorf("无权访问该文件")
	}

	return h.transaction.GetSummary(fileID, userID)
}

// ReParseFile 重新解析文件
func (h *StatementHandler) ReParseFile(id uint, userID uint) (*models.StatementFile, error) {
	// 验证权限
	file, err := h.fileService.GetFileByID(id)
	if err != nil {
		return nil, err
	}
	if file.UserID != userID {
		return nil, fmt.Errorf("无权操作该文件")
	}

	// 如果文件正在处理中,不允许重新解析
	if file.Status == "processing" {
		return nil, fmt.Errorf("文件正在处理中,请稍后再试")
	}

	// 删除旧的交易记录
	h.transaction.DeleteByFileID(id)

	// 重置状态
	h.fileService.UpdateStatus(id, "pending", "")

	// 重新执行解析流程
	return h.UploadAndParse([]byte{}, file.OriginalName, userID)
}

// ValidateFile 验证文件数据
func (h *StatementHandler) ValidateFile(id uint, userID uint) (*services.ValidationResult, error) {
	// 获取文件和交易记录
	file, err := h.GetFile(id, userID)
	if err != nil {
		return nil, err
	}

	transactionResponse, err := h.GetTransactions(id, userID, services.TransactionFilters{})
	if err != nil {
		return nil, err
	}

	// 执行验证
	result := h.validation.ValidateDatabaseRecord(file, transactionResponse.Transactions)
	return result, nil
}

// GetFileContent 读取文件原始内容（用于PDF预览）
func (h *StatementHandler) GetFileContent(id uint, userID uint) ([]byte, error) {
	fmt.Printf("[GetFileContent] 开始处理 - id=%d, userID=%d\n", id, userID)

	// 验证权限
	file, err := h.fileService.GetFileByID(id)
	if err != nil {
		fmt.Printf("[GetFileContent] ❌ 获取文件失败: %v\n", err)
		return nil, err
	}
	fmt.Printf("[GetFileContent] ✅ 找到文件: ID=%d, Path=%s, UserID=%d\n", file.ID, file.StoragePath, file.UserID)

	if file.UserID != userID {
		fmt.Printf("[GetFileContent] ❌ 权限验证失败: file.UserID=%d, requestedUserID=%d\n", file.UserID, userID)
		return nil, fmt.Errorf("无权访问该文件")
	}

	// 读取文件内容
	content, err := h.fileService.ReadFileContent(file.StoragePath)
	if err != nil {
		fmt.Printf("[GetFileContent] ❌ 读取文件内容失败: %v\n", err)
		return nil, err
	}

	fmt.Printf("[GetFileContent] ✅ 成功读取文件内容，大小: %d 字节\n", len(content))
	if len(content) >= 4 {
		fmt.Printf("[GetFileContent] 文件头: %s\n", string(content[:4]))
	}

	return content, nil
}
