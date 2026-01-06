package handlers

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/services"
	"SmartReconcile/internal/storage"
	"fmt"
)

// FileHandler 文件处理器
type FileHandler struct {
	fileService *services.FileService
}

// NewFileHandler 创建文件处理器
func NewFileHandler(fileService *services.FileService) *FileHandler {
	return &FileHandler{
		fileService: fileService,
	}
}

// UploadStatementFile 上传对账单文件
func (h *FileHandler) UploadStatementFile(file []byte, originalName string) (*models.StatementFile, error) {
	// 获取当前用户ID（示例：使用ID=1）
	userID := uint(1)
	return h.fileService.UploadFile(file, originalName, userID)
}

// GetStatementFiles 获取文件列表
func (h *FileHandler) GetStatementFiles(searchQuery string, startDate string, endDate string) ([]models.StatementFile, error) {
	userID := uint(1)
	return h.fileService.GetFiles(userID, searchQuery, startDate, endDate)
}

// GetStatementFile 获取单个文件（带交易记录）
func (h *FileHandler) GetStatementFile(id uint) (*models.StatementFile, error) {
	userID := uint(1)
	return h.fileService.GetFileByID(userID, id)
}

// DeleteStatementFile 删除文件
func (h *FileHandler) DeleteStatementFile(id uint) error {
	userID := uint(1)
	return h.fileService.DeleteFile(userID, id)
}

// ReparseFile 重新解析文件
func (h *FileHandler) ReparseFile(id uint) (*models.StatementFile, error) {
	userID := uint(1)
	return h.fileService.ReparseFile(userID, id)
}

// GetStatementTransactions 获取对账单交易记录
func (h *FileHandler) GetStatementTransactions(fileID uint, filters services.TransactionFilters) ([]models.BankTransaction, int64, error) {
	userID := uint(1)

	// 验证文件权限
	file, err := h.fileService.GetFileByID(userID, fileID)
	if err != nil {
		return nil, 0, err
	}
	if file.UserID != userID {
		return nil, 0, fmt.Errorf("无权访问该文件")
	}

	// 创建交易服务
	db, err := storage.NewDatabaseManager()
	if err != nil {
		return nil, 0, err
	}
	transactionService := services.NewTransactionService(db)

	return transactionService.GetTransactions(fileID, userID, filters)
}

// GetStatementSummary 获取对账单汇总
func (h *FileHandler) GetStatementSummary(fileID uint) (map[string]interface{}, error) {
	userID := uint(1)

	// 验证文件权限
	file, err := h.fileService.GetFileByID(userID, fileID)
	if err != nil {
		return nil, err
	}
	if file.UserID != userID {
		return nil, fmt.Errorf("无权访问该文件")
	}

	// 创建交易服务
	db, err := storage.NewDatabaseManager()
	if err != nil {
		return nil, err
	}
	transactionService := services.NewTransactionService(db)

	return transactionService.GetSummary(fileID, userID)
}
