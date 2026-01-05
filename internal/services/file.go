package services

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/storage"
	"fmt"
	"time"
)

type FileService struct {
	db          *storage.DatabaseManager
	fileManager *storage.FileManager
}

func NewFileService(db *storage.DatabaseManager) *FileService {
	return &FileService{
		db:          db,
		fileManager: storage.NewFileManager(db),
	}
}

// UploadFile 上传文件
func (s *FileService) UploadFile(file []byte, originalName string, userID uint) (*models.StatementFile, error) {
	// 保存文件
	storagePath, md5, err := s.fileManager.SaveFile(file, originalName, "statements")
	if err != nil {
		return nil, err
	}

	// 检查是否已存在相同文件
	var existingFile models.StatementFile
	err = s.db.DB.Where("md5 = ?", md5).First(&existingFile).Error
	if err == nil {
		// 文件已存在，返回现有记录
		return &existingFile, nil
	}

	// 创建新记录
	statementFile := models.StatementFile{
		UserID:       userID,
		OriginalName: originalName,
		StoragePath:  storagePath,
		MD5:          md5,
		FileSize:     int64(len(file)),
		FileType:     storage.GetFileType(originalName),
		Status:       "processing",
	}

	if err := s.db.DB.Create(&statementFile).Error; err != nil {
		return nil, err
	}

	// 异步触发 AI 解析（预留）
	go s.ParseFileAsync(&statementFile)

	return &statementFile, nil
}

// GetFiles 获取文件列表
func (s *FileService) GetFiles(userID uint, searchQuery string) ([]models.StatementFile, error) {
	query := s.db.DB.Where("user_id = ?", userID).Order("created_at DESC")

	if searchQuery != "" {
		query = query.Where("original_name LIKE ?", "%"+searchQuery+"%")
	}

	var files []models.StatementFile
	err := query.Find(&files).Error
	return files, err
}

// GetFileByID 获取单个文件
func (s *FileService) GetFileByID(userID uint, id uint) (*models.StatementFile, error) {
	var file models.StatementFile
	err := s.db.DB.Where("user_id = ? AND id = ?", userID, id).First(&file).Error
	if err != nil {
		return nil, err
	}
	return &file, nil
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

	// 重置状态
	file.Status = "processing"
	file.ParseError = ""
	s.db.DB.Save(&file)

	// 异步解析
	go s.ParseFileAsync(file)

	return file, nil
}

// ParseFileAsync 异步解析文件（预留 AI 解析逻辑）
func (s *FileService) ParseFileAsync(file *models.StatementFile) {
	// TODO: 实现 AI 解析逻辑
	// 1. 读取文件内容
	// 2. 调用 AI 服务 (OpenAI/Gemini)
	// 3. 解析返回的 JSON
	// 4. 保存到数据库
	// 5. 更新文件状态

	// 模拟解析过程
	time.Sleep(2 * time.Second)

	// 更新状态为完成
	file.Status = "completed"
	file.RecordCount = 10 // 模拟
	s.db.DB.Save(file)

	// 创建预警（示例）
	alert := models.Alert{
		UserID:      file.UserID,
		Title:       "文件解析完成",
		Message:     fmt.Sprintf("文件 %s 已完成解析", file.OriginalName),
		Type:        "success",
		ReferenceID: file.ID,
	}
	s.db.DB.Create(&alert)
}
