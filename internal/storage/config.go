package storage

import (
	"fmt"
	"os"
	"path/filepath"

	"SmartReconcile/internal/models"
	"gopkg.in/ini.v1"
)

// ConfigManager 配置管理器
type ConfigManager struct {
	file    string
	iniFile *ini.File
	config  *models.Config
}

// NewConfigManager 创建配置管理器
func NewConfigManager() (*ConfigManager, error) {
	configPath, err := GetConfigPath()
	if err != nil {
		return nil, err
	}

	return &ConfigManager{
		file:   configPath,
		config: GetDefaultConfig(),
	}, nil
}

// GetConfigPath 获取配置文件路径
func GetConfigPath() (string, error) {
	dataDir, err := GetDataDir()
	if err != nil {
		return "", err
	}

	configDir := filepath.Join(dataDir, "config")
	if err := os.MkdirAll(configDir, 0755); err != nil {
		return "", err
	}

	return filepath.Join(configDir, "app.ini"), nil
}

// Load 加载配置文件
func (cm *ConfigManager) Load() error {
	// 检查配置文件是否存在
	if _, err := os.Stat(cm.file); os.IsNotExist(err) {
		// 不存在则创建默认配置
		return cm.Save()
	}

	// 加载配置文件
	iniFile, err := ini.Load(cm.file)
	if err != nil {
		return err
	}

	cm.iniFile = iniFile

	// 解析到结构体
	err = iniFile.MapTo(cm.config)
	if err != nil {
		return err
	}

	return nil
}

// GetConfig 获取配置
func (cm *ConfigManager) GetConfig() *models.Config {
	return cm.config
}

// Save 保存配置
func (cm *ConfigManager) Save() error {
	// 创建新的 INI 文件
	iniFile := ini.Empty()

	// 将结构体反射到 INI (注意：ReflectFrom 是从结构体到 INI)
	err := iniFile.ReflectFrom(cm.config)
	if err != nil {
		return err
	}

	// 保存到文件
	return iniFile.SaveTo(cm.file)
}

// Update 更新单个配置项
func (cm *ConfigManager) Update(section string, key string, value interface{}) error {
	// 重新加载配置文件
	iniFile, err := ini.Load(cm.file)
	if err != nil {
		return err
	}

	// 更新值
	sec, err := iniFile.GetSection(section)
	if err != nil {
		return err
	}

	sec.Key(key).SetValue(fmt.Sprintf("%v", value))

	// 保存
	return iniFile.SaveTo(cm.file)
}

// Validate 验证配置
func (cm *ConfigManager) Validate() error {
	config := cm.config

	// 验证窗口配置
	if config.Window.Width < 800 || config.Window.Height < 600 {
		return fmt.Errorf("窗口尺寸过小")
	}

	// 验证日志配置
	validLevels := map[string]bool{"debug": true, "info": true, "warn": true, "error": true}
	if !validLevels[config.Log.Level] {
		return fmt.Errorf("无效的日志级别: %s", config.Log.Level)
	}

	// 验证 LLM 配置
	if config.LLM.Provider == "" {
		return fmt.Errorf("LLM 提供商不能为空")
	}

	// 验证温度参数
	if config.LLM.Temperature < 0 || config.LLM.Temperature > 2 {
		return fmt.Errorf("温度参数必须在 0-2 之间")
	}

	return nil
}

// Backup 备份当前配置
func (cm *ConfigManager) Backup() error {
	backupPath := cm.file + ".backup"
	data, err := os.ReadFile(cm.file)
	if err != nil {
		return err
	}
	return os.WriteFile(backupPath, data, 0644)
}

// Restore 从备份恢复
func (cm *ConfigManager) Restore() error {
	backupPath := cm.file + ".backup"
	if _, err := os.Stat(backupPath); os.IsNotExist(err) {
		return fmt.Errorf("备份文件不存在")
	}

	data, err := os.ReadFile(backupPath)
	if err != nil {
		return err
	}

	return os.WriteFile(cm.file, data, 0644)
}

// GetDefaultConfig 获取默认配置
func GetDefaultConfig() *models.Config {
	return &models.Config{
		Window: models.WindowConfig{
			Width:       1200,
			Height:      800,
			X:           100,
			Y:           100,
			Maximized:   false,
			AlwaysOnTop: false,
		},
		Log: models.LogConfig{
			Level:      "info",
			Path:       "logs/app.log",
			MaxSize:    10,
			MaxBackups: 5,
			MaxAge:     30,
		},
		LLM: models.LLMConfig{
			Provider:    "openai",
			APIKey:      "",
			BaseURL:     "https://api.openai.com/v1",
			Model:       "gpt-4-turbo",
			Temperature: 0.7,
			MaxTokens:   4000,
		},
		App: models.AppSettings{
			Language:     "zh-CN",
			Theme:        "dark",
			CheckUpdate:  true,
			AutoSave:     true,
			SaveInterval: 60,
		},
		UI: models.UISettings{
			SidebarCollapsed: false,
			TablePageSize:    50,
			ShowWelcome:      true,
			EnableAnimation:  true,
		},
		Security: models.SecurityConfig{
			PasswordHash:   "",
			SessionTimeout: 3600,
			EncryptData:    false,
		},
		Export: models.ExportConfig{
			DefaultFormat:  "excel",
			ExportPath:     "exports",
			IncludeHeaders: true,
		},
	}
}
