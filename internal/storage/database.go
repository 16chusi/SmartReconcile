package storage

import (
	"SmartReconcile/internal/models"
	"os"
	"path/filepath"

	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

type DatabaseManager struct {
	DB *gorm.DB
}

// NewDatabaseManager 初始化数据库管理器
func NewDatabaseManager() (*DatabaseManager, error) {
	dataDir, err := GetDataDir()
	if err != nil {
		return nil, err
	}

	// 确保 config 目录存在
	configDir := filepath.Join(dataDir, "config")
	if err := os.MkdirAll(configDir, 0755); err != nil {
		return nil, err
	}

	dbPath := filepath.Join(configDir, "app.db")

	// 打开数据库
	db, err := gorm.Open(sqlite.Open(dbPath), &gorm.Config{
		DisableForeignKeyConstraintWhenMigrating: false,
	})
	if err != nil {
		return nil, err
	}

	// 自动迁移表结构
	err = db.AutoMigrate(
		&models.User{},
		&models.StatementFile{},
		&models.BankTransaction{},
		&models.Company{},
		&models.BillingRecord{},
		&models.AppConfig{},
		&models.Alert{},
		&models.ModelConfig{},          // 新增：AI 模型配置
		&models.PrepaidParkingRecord{}, // 新增：预收停车费记录
		&models.ParkingFeeRecord{},     // 新增：实扣停车费记录
	)
	if err != nil {
		return nil, err
	}

	return &DatabaseManager{DB: db}, nil
}

// Close 关闭数据库连接
func (m *DatabaseManager) Close() error {
	sqlDB, err := m.DB.DB()
	if err != nil {
		return err
	}
	return sqlDB.Close()
}

// InitializeDefaultData 初始化默认数据
func (m *DatabaseManager) InitializeDefaultData() error {
	// 检查是否已有管理员用户
	var count int64
	m.DB.Model(&models.User{}).Where("username = ?", "admin").Count(&count)

	if count == 0 {
		// 创建默认管理员
		admin := models.User{
			Username: "admin",
			Password: HashPassword("admin"),
			Name:     "系统管理员",
			Role:     "admin",
		}

		if err := m.DB.Create(&admin).Error; err != nil {
			return err
		}
	}

	return nil
}
