package models

import (
	"time"
)

// AppConfig 系统配置模型 (数据库存储)
type AppConfig struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	UserID    uint      `gorm:"index;not null" json:"userId"`
	Key       string    `gorm:"index;not null" json:"key"`
	Value     string    `json:"value"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

// 预定义配置 Key
const (
	ConfigLLMProvider = "llm_provider"
	ConfigLLMAPIKey   = "llm_api_key"
	ConfigLLMBaseURL  = "llm_base_url"
	ConfigLLMModel    = "llm_model"
	ConfigTheme       = "theme"
	ConfigLanguage    = "language"
)

// WindowConfig 窗口配置
type WindowConfig struct {
	Width       int  `ini:"width" json:"width"`
	Height      int  `ini:"height" json:"height"`
	X           int  `ini:"x" json:"x"`
	Y           int  `ini:"y" json:"y"`
	Maximized   bool `ini:"maximized" json:"maximized"`
	AlwaysOnTop bool `ini:"always_on_top" json:"alwaysOnTop"`
}

// LogConfig 日志配置
type LogConfig struct {
	Level      string `ini:"level" json:"level"`
	Path       string `ini:"path" json:"path"`
	MaxSize    int    `ini:"max_size" json:"maxSize"`
	MaxBackups int    `ini:"max_backups" json:"maxBackups"`
	MaxAge     int    `ini:"max_age" json:"maxAge"`
}

// LLMConfig AI 模型配置
type LLMConfig struct {
	Provider    string  `ini:"provider" json:"provider"`
	APIKey      string  `ini:"api_key" json:"apiKey"`
	BaseURL     string  `ini:"base_url" json:"baseUrl"`
	Model       string  `ini:"model" json:"model"`
	Temperature float64 `ini:"temperature" json:"temperature"`
	MaxTokens   int     `ini:"max_tokens" json:"maxTokens"`
}

// AppSettings 应用设置
type AppSettings struct {
	Language     string `ini:"language" json:"language"`
	Theme        string `ini:"theme" json:"theme"`
	CheckUpdate  bool   `ini:"check_update" json:"checkUpdate"`
	AutoSave     bool   `ini:"auto_save" json:"autoSave"`
	SaveInterval int    `ini:"save_interval" json:"saveInterval"`
}

// UISettings UI 设置
type UISettings struct {
	SidebarCollapsed bool `ini:"sidebar_collapsed" json:"sidebarCollapsed"`
	TablePageSize    int  `ini:"table_page_size" json:"tablePageSize"`
	ShowWelcome      bool `ini:"show_welcome" json:"showWelcome"`
	EnableAnimation  bool `ini:"enable_animation" json:"enableAnimation"`
}

// SecurityConfig 安全配置
type SecurityConfig struct {
	PasswordHash   string `ini:"password_hash" json:"passwordHash"`
	SessionTimeout int    `ini:"session_timeout" json:"sessionTimeout"`
	EncryptData    bool   `ini:"encrypt_data" json:"encryptData"`
}

// ExportConfig 导出配置
type ExportConfig struct {
	DefaultFormat  string `ini:"default_format" json:"defaultFormat"`
	ExportPath     string `ini:"export_path" json:"exportPath"`
	IncludeHeaders bool   `ini:"include_headers" json:"includeHeaders"`
}

// Config 完整配置结构 (INI 文件)
type Config struct {
	Window   WindowConfig   `ini:"window"`
	Log      LogConfig      `ini:"log"`
	LLM      LLMConfig      `ini:"llm"`
	App      AppSettings    `ini:"app"`
	UI       UISettings     `ini:"ui"`
	Security SecurityConfig `ini:"security"`
	Export   ExportConfig   `ini:"export"`
}
