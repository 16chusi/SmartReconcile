package storage

import (
	"os"
	"path/filepath"
)

type FileManager struct {
	db *DatabaseManager
}

func NewFileManager(db *DatabaseManager) *FileManager {
	return &FileManager{db: db}
}

// SaveFile 保存文件并返回存储路径
func (f *FileManager) SaveFile(file []byte, originalName string, module string) (string, string, error) {
	// 计算 MD5
	md5Str := CalculateMD5(file)

	// 获取存储目录
	storageDir, err := GetStorageDir(module)
	if err != nil {
		return "", "", err
	}

	// 生成文件名
	filename := GenerateStorageFilename(originalName, md5Str)
	storagePath := filepath.Join(storageDir, filename)

	// 检查文件是否已存在
	if _, err := os.Stat(storagePath); err == nil {
		// 文件已存在，直接返回（去重）
		relativePath := filepath.Join("storage", module, filename)
		return relativePath, md5Str, nil
	}

	// 写入文件
	if err := os.WriteFile(storagePath, file, 0644); err != nil {
		return "", "", err
	}

	relativePath := filepath.Join("storage", module, filename)
	return relativePath, md5Str, nil
}

// ReadFile 读取文件内容
func (f *FileManager) ReadFile(storagePath string) ([]byte, error) {
	dataDir, err := GetDataDir()
	if err != nil {
		return nil, err
	}

	fullPath := filepath.Join(dataDir, storagePath)
	return os.ReadFile(fullPath)
}

// DeleteFile 删除文件
func (f *FileManager) DeleteFile(storagePath string) error {
	dataDir, err := GetDataDir()
	if err != nil {
		return err
	}

	fullPath := filepath.Join(dataDir, storagePath)
	return os.Remove(fullPath)
}

// CheckFileExists 检查文件是否已存在
func (f *FileManager) CheckFileExists(md5 string, module string, originalName string) (bool, string) {
	storageDir, err := GetStorageDir(module)
	if err != nil {
		return false, ""
	}

	filename := GenerateStorageFilename(originalName, md5)
	fullPath := filepath.Join(storageDir, filename)

	if _, err := os.Stat(fullPath); err == nil {
		relativePath := filepath.Join("storage", module, filename)
		return true, relativePath
	}

	return false, ""
}
