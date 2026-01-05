package handlers

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/services"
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
func (h *FileHandler) GetStatementFiles(searchQuery string) ([]models.StatementFile, error) {
	userID := uint(1)
	return h.fileService.GetFiles(userID, searchQuery)
}

// GetStatementFile 获取单个文件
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
