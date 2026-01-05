package storage

import (
	"crypto/md5"
	"encoding/hex"
	"fmt"
	"os"
	"path/filepath"
)

// GetDataDir 获取应用数据目录 ~/.smartreconcile
func GetDataDir() (string, error) {
	homeDir, err := os.UserHomeDir()
	if err != nil {
		return "", err
	}

	dataDir := filepath.Join(homeDir, ".smartreconcile")

	// 创建目录（如果不存在）
	if err := os.MkdirAll(dataDir, 0755); err != nil {
		return "", err
	}

	return dataDir, nil
}

// GetStorageDir 获取模块存储目录
func GetStorageDir(module string) (string, error) {
	dataDir, err := GetDataDir()
	if err != nil {
		return "", err
	}

	storageDir := filepath.Join(dataDir, "storage", module)
	if err := os.MkdirAll(storageDir, 0755); err != nil {
		return "", err
	}

	return storageDir, nil
}

// CalculateMD5 计算文件 MD5
func CalculateMD5(data []byte) string {
	hash := md5.Sum(data)
	return hex.EncodeToString(hash[:])
}

// GenerateStorageFilename 生成存储文件名
func GenerateStorageFilename(originalName string, md5 string) string {
	ext := filepath.Ext(originalName)
	return fmt.Sprintf("%s%s", md5, ext)
}

// GetFileType 获取文件类型
func GetFileType(filename string) string {
	ext := filepath.Ext(filename)
	switch ext {
	case ".pdf":
		return "pdf"
	case ".jpg", ".jpeg", ".png", ".gif":
		return "image"
	default:
		return "unknown"
	}
}
