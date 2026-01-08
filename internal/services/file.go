package services

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/storage"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"
)

type FileService struct {
	db             *storage.DatabaseManager
	fileManager    *storage.FileManager
	pdfParser      *PDFParserService
	validation     *ValidationService
	transaction    *TransactionService
	companyService *CompanyService
}

func NewFileService(db *storage.DatabaseManager) *FileService {
	companyService := NewCompanyService(db)
	return &FileService{
		db:             db,
		fileManager:    storage.NewFileManager(db),
		pdfParser:      NewPDFParserService(),
		validation:     NewValidationService(),
		companyService: companyService,
		transaction:    NewTransactionService(db, companyService),
	}
}

// UploadFile 上传文件（对账单专用）
func (s *FileService) UploadFile(file []byte, originalName string, userID uint) (*models.StatementFile, error) {
	// 1. 检查文件类型
	if !strings.HasSuffix(strings.ToLower(originalName), ".pdf") {
		return nil, fmt.Errorf("只支持PDF格式文件")
	}

	// 2. 计算MD5
	md5Str := storage.CalculateMD5(file)

	// 3. 检查是否已存在相同文件
	var existingFile models.StatementFile
	err := s.db.DB.Where("md5 = ?", md5Str).First(&existingFile).Error
	if err == nil {
		return nil, fmt.Errorf("文件已存在: %s (ID: %d)", existingFile.OriginalName, existingFile.ID)
	}

	// 4. 获取存储目录（年月格式）
	now := time.Now()
	yearMonth := now.Format("200601")

	// 5. 创建存储目录
	storageDir, err := storage.GetStorageDir("statement")
	if err != nil {
		return nil, fmt.Errorf("获取存储目录失败: %v", err)
	}

	fullStorageDir := filepath.Join(storageDir, yearMonth)
	if err := os.MkdirAll(fullStorageDir, 0755); err != nil {
		return nil, fmt.Errorf("创建目录失败: %v", err)
	}

	// 6. 保存文件（使用MD5作为文件名）
	filename := md5Str + ".pdf"
	storagePath := filepath.Join(fullStorageDir, filename)
	if err := os.WriteFile(storagePath, file, 0644); err != nil {
		return nil, fmt.Errorf("保存文件失败: %v", err)
	}

	// 7. 创建数据库记录（状态为 pending）
	statementFile := models.StatementFile{
		UserID:       userID,
		OriginalName: originalName,
		StoragePath:  storagePath,
		MD5:          md5Str,
		FileSize:     int64(len(file)),
		FileType:     "application/pdf",
		Status:       "pending",
	}

	if err := s.db.DB.Create(&statementFile).Error; err != nil {
		// 回滚：删除已保存的文件
		os.Remove(storagePath)
		return nil, fmt.Errorf("创建数据库记录失败: %v", err)
	}

	// 8. 异步解析PDF
	go s.ParseStatementFileAsync(&statementFile)

	return &statementFile, nil
}

// DeleteFile 删除文件
func (s *FileService) DeleteFile(userID uint, id uint) error {
	var file models.StatementFile
	err := s.db.DB.Where("user_id = ?", userID).First(&file, id).Error
	if err != nil {
		return err
	}

	// 删除物理文件
	if err := s.fileManager.DeleteFile(file.StoragePath); err != nil {
		// 记录错误但继续删除数据库记录
		// 可以选择返回错误或记录日志
	}

	// 删除关联的交易记录
	s.db.DB.Where("file_id = ?", id).Delete(&models.BankTransaction{})

	// 删除数据库记录
	return s.db.DB.Delete(&file).Error
}

// ReparseFile 重新解析文件
func (s *FileService) ReparseFile(userID uint, id uint) (*models.StatementFile, error) {
	file, err := s.GetFileByID(userID, id)
	if err != nil {
		return nil, err
	}

	// 删除旧的交易记录
	s.transaction.DeleteByFileID(id)

	// 重置状态
	file.Status = "pending"
	file.ParseError = ""
	file.RecordCount = 0
	file.DebitTotal = 0
	file.CreditTotal = 0
	file.ClosingBalance = 0
	s.db.DB.Save(&file)

	// 异步解析
	go s.ParseStatementFileAsync(file)

	return file, nil
}

// ParseStatementFileAsync 异步解析对账单PDF
func (s *FileService) ParseStatementFileAsync(file *models.StatementFile) {
	// 1. 更新状态为 processing
	s.UpdateStatus(file.ID, "processing", "")

	// 2. 解析PDF
	parseResult, err := s.pdfParser.ParseStatement(file.StoragePath)
	if err != nil {
		s.UpdateStatus(file.ID, "error", fmt.Sprintf("PDF解析失败: %v", err))
		return
	}

	// 3. 验证数据
	validation := s.validation.ValidateParseResult(parseResult)
	if !validation.IsValid {
		errorMsg := ""
		for _, e := range validation.Errors {
			errorMsg += e + "; "
		}
		s.UpdateStatus(file.ID, "error", errorMsg)
		return
	}

	// 4. 更新文件头部和汇总信息
	err = s.updateFileWithParseResult(file.ID, parseResult)
	if err != nil {
		s.UpdateStatus(file.ID, "error", "更新解析结果失败")
		return
	}

	// 5. 保存交易记录
	if len(parseResult.Transactions) > 0 {
		err = s.transaction.SaveTransactions(file.ID, file.UserID, parseResult.Transactions)
		if err != nil {
			s.UpdateStatus(file.ID, "error", "保存交易记录失败")
			// 回滚：删除已保存的交易记录
			s.transaction.DeleteByFileID(file.ID)
			return
		}
	}

	// 6. 更新状态为 completed
	s.UpdateStatus(file.ID, "completed", "")

	// 7. 创建完成通知
	alert := models.Alert{
		UserID:      file.UserID,
		Title:       "对账单解析完成",
		Message:     fmt.Sprintf("文件 %s 已完成解析, 共%d条记录", file.OriginalName, len(parseResult.Transactions)),
		Type:        "success",
		ReferenceID: file.ID,
	}
	s.db.DB.Create(&alert)
}

// updateFileWithParseResult 更新文件解析结果
func (s *FileService) updateFileWithParseResult(fileID uint, result *ParseResult) error {
	updates := map[string]interface{}{
		"account_no":            result.Header.AccountNo,
		"account_name":          result.Header.AccountName,
		"bank_name":             result.Header.BankName,
		"currency":              result.Header.Currency,
		"account_type":          result.Header.AccountType,
		"period_start":          result.Header.PeriodStart,
		"period_end":            result.Header.PeriodEnd,
		"reconciliation_period": result.Header.ReconciliationPeriod,
		"opening_balance":       result.Header.OpeningBalance,
		"debit_total":           result.Summary.DebitTotal,
		"credit_total":          result.Summary.CreditTotal,
		"closing_balance":       result.Summary.ClosingBalance,
		"record_count":          len(result.Transactions),
		"updatedAt":             time.Now(),
	}

	return s.db.DB.Model(&models.StatementFile{}).Where("id = ?", fileID).Updates(updates).Error
}

// UpdateStatus 更新文件状态
func (s *FileService) UpdateStatus(id uint, status string, parseError string) error {
	updates := map[string]interface{}{
		"status":     status,
		"parseError": parseError,
		"updatedAt":  time.Now(),
	}

	return s.db.DB.Model(&models.StatementFile{}).Where("id = ?", id).Updates(updates).Error
}

// GetFileByID 获取单个文件（带交易记录）
func (s *FileService) GetFileByID(userID uint, id uint) (*models.StatementFile, error) {
	var file models.StatementFile
	err := s.db.DB.Where("user_id = ? AND id = ?", userID, id).Preload("Transactions").First(&file).Error
	if err != nil {
		return nil, err
	}
	return &file, nil
}

// GetFiles 获取文件列表（带搜索和日期范围）
func (s *FileService) GetFiles(userID uint, searchQuery string, startDate string, endDate string) ([]models.StatementFile, error) {
	query := s.db.DB.Where("user_id = ?", userID).Order("created_at DESC")

	// 文件名搜索（只保留文件名搜索）
	if searchQuery != "" {
		query = query.Where("original_name LIKE ?", "%"+searchQuery+"%")
	}

	// 日期范围筛选（基于创建时间）
	if startDate != "" {
		query = query.Where("created_at >= ?", startDate+" 00:00:00")
	}
	if endDate != "" {
		query = query.Where("created_at <= ?", endDate+" 23:59:59")
	}

	var files []models.StatementFile
	err := query.Find(&files).Error
	return files, err
}

// GetMonthlyFileCount 获取指定月份的文件处理数量
func (s *FileService) GetMonthlyFileCount(userID uint, year, month string) (int, error) {
	// 构造月份范围
	monthStart := fmt.Sprintf("%s-%s-01", year, month)
	monthEnd := fmt.Sprintf("%s-%s-31", year, month)

	var count int64
	err := s.db.DB.Model(&models.StatementFile{}).
		Where("user_id = ? AND created_at >= ? AND created_at <= ? AND status = 'completed'",
			userID, monthStart, monthEnd).
		Count(&count).Error
	return int(count), err
}
