package services

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/storage"
	"fmt"
	"os"
	"path/filepath"
	"time"
)

// StatementFileService 对账单文件服务
type StatementFileService struct {
	db          *storage.DatabaseManager
	storageRoot string // 存储根目录
}

// NewStatementFileService 创建文件服务
func NewStatementFileService(db *storage.DatabaseManager) (*StatementFileService, error) {
	// 获取存储目录: ~/.smartreconcile/storage/statement
	storageDir, err := storage.GetStorageDir("statement")
	if err != nil {
		return nil, err
	}

	return &StatementFileService{
		db:          db,
		storageRoot: storageDir,
	}, nil
}

// UploadStatementFile 上传对账单文件
func (s *StatementFileService) UploadStatementFile(file []byte, originalName string, userID uint) (*models.StatementFile, error) {
	// 1. 计算MD5
	md5Str := storage.CalculateMD5(file)

	// 2. 检查是否已存在
	existing, err := s.GetFileByMD5(md5Str)
	if err == nil && existing != nil {
		return nil, fmt.Errorf("文件已存在: %s (ID: %d)", existing.OriginalName, existing.ID)
	}

	// 3. 创建存储目录 (年月)
	now := time.Now()
	yearMonth := now.Format("200601")
	storageDir := filepath.Join(s.storageRoot, yearMonth)

	if err := os.MkdirAll(storageDir, 0755); err != nil {
		return nil, fmt.Errorf("创建目录失败: %v", err)
	}

	// 4. 保存文件 (MD5.pdf)
	filename := md5Str + ".pdf"
	storagePath := filepath.Join(storageDir, filename)
	if err := os.WriteFile(storagePath, file, 0644); err != nil {
		return nil, fmt.Errorf("保存文件失败: %v", err)
	}

	// 5. 创建数据库记录
	statementFile := &models.StatementFile{
		UserID:       userID,
		OriginalName: originalName,
		StoragePath:  storagePath,
		MD5:          md5Str,
		FileSize:     int64(len(file)),
		FileType:     "application/pdf",
		Status:       "pending",
	}

	if err := s.db.DB.Create(statementFile).Error; err != nil {
		// 回滚：删除已保存的文件
		os.Remove(storagePath)
		return nil, fmt.Errorf("创建数据库记录失败: %v", err)
	}

	return statementFile, nil
}

// GetFileByMD5 通过MD5查找文件
func (s *StatementFileService) GetFileByMD5(md5 string) (*models.StatementFile, error) {
	var file models.StatementFile
	err := s.db.DB.Where("md5 = ?", md5).First(&file).Error
	if err != nil {
		return nil, err
	}
	return &file, nil
}

// GetFileByID 通过ID获取文件
func (s *StatementFileService) GetFileByID(id uint) (*models.StatementFile, error) {
	fmt.Printf("[GetFileByID] 查询文件ID: %d\n", id)
	var file models.StatementFile
	err := s.db.DB.Where("id = ?", id).Preload("Transactions").First(&file).Error
	if err != nil {
		fmt.Printf("[GetFileByID] ❌ 未找到文件ID %d: %v\n", id, err)
		return nil, err
	}
	fmt.Printf("[GetFileByID] ✅ 找到文件ID %d: Path=%s, UserID=%d\n", id, file.StoragePath, file.UserID)
	return &file, nil
}

// GetFiles 获取文件列表
func (s *StatementFileService) GetFiles(userID uint, searchQuery string) ([]models.StatementFile, error) {
	query := s.db.DB.Where("user_id = ?", userID).Order("created_at DESC")

	if searchQuery != "" {
		query = query.Where("original_name LIKE ? OR account_name LIKE ? OR account_no LIKE ?",
			"%"+searchQuery+"%", "%"+searchQuery+"%", "%"+searchQuery+"%")
	}

	var files []models.StatementFile
	err := query.Find(&files).Error
	return files, err
}

// UpdateStatus 更新文件状态
func (s *StatementFileService) UpdateStatus(id uint, status string, parseError string) error {
	updates := map[string]interface{}{
		"status":     status,
		"parseError": parseError,
		"updatedAt":  time.Now(),
	}

	return s.db.DB.Model(&models.StatementFile{}).Where("id = ?", id).Updates(updates).Error
}

// UpdateParseResult 更新解析结果
func (s *StatementFileService) UpdateParseResult(id uint, header models.StatementFile, summary models.StatementFile) error {
	updates := map[string]interface{}{
		"account_no":            header.AccountNo,
		"account_name":          header.AccountName,
		"bank_name":             header.BankName,
		"currency":              header.Currency,
		"account_type":          header.AccountType,
		"period_start":          header.PeriodStart,
		"period_end":            header.PeriodEnd,
		"reconciliation_period": header.ReconciliationPeriod,
		"opening_balance":       header.OpeningBalance,

		"debit_total":     summary.DebitTotal,
		"credit_total":    summary.CreditTotal,
		"closing_balance": summary.ClosingBalance,
		"record_count":    summary.RecordCount,

		"updatedAt": time.Now(),
	}

	return s.db.DB.Model(&models.StatementFile{}).Where("id = ?", id).Updates(updates).Error
}

// DeleteFile 删除文件
func (s *StatementFileService) DeleteFile(id uint) error {
	// 1. 获取文件信息
	file, err := s.GetFileByID(id)
	if err != nil {
		return err
	}

	// 2. 删除关联的交易记录
	if err := s.db.DB.Where("file_id = ?", id).Delete(&models.BankTransaction{}).Error; err != nil {
		return err
	}

	// 3. 删除物理文件
	os.Remove(file.StoragePath)

	// 4. 删除文件记录
	return s.db.DB.Delete(&models.StatementFile{}, id).Error
}

// ReadFileContent 读取文件内容
func (s *StatementFileService) ReadFileContent(storagePath string) ([]byte, error) {
	fmt.Printf("[ReadFileContent] 读取路径: %s\n", storagePath)

	// 检查文件是否存在
	if _, err := os.Stat(storagePath); os.IsNotExist(err) {
		fmt.Printf("[ReadFileContent] ❌ 文件不存在: %s\n", storagePath)
		return nil, fmt.Errorf("文件不存在: %s", storagePath)
	}

	content, err := os.ReadFile(storagePath)
	if err != nil {
		fmt.Printf("[ReadFileContent] ❌ 读取失败: %v\n", err)
		return nil, err
	}

	fmt.Printf("[ReadFileContent] ✅ 读取成功，大小: %d 字节\n", len(content))
	return content, nil
}
