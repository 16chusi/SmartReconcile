package models

import (
	"time"
)

// ModelType 模型类型
type ModelType string

const (
	ModelTypeLLM    ModelType = "llm"    // 大语言模型
	ModelTypeVision ModelType = "vision" // 视觉模型
	ModelTypeEmbed  ModelType = "embed"  // 嵌入模型
	ModelTypeTTS    ModelType = "tts"    // 语音合成
	ModelTypeSTT    ModelType = "stt"    // 语音识别
)

// ModelProvider 模型提供商
type ModelProvider string

const (
	ProviderOpenAI ModelProvider = "openai"
	ProviderGemini ModelProvider = "gemini"
	ProviderClaude ModelProvider = "claude"
	ProviderAzure  ModelProvider = "azure"
	ProviderCustom ModelProvider = "custom"
)

// ModelConfig AI 模型配置
type ModelConfig struct {
	ID          uint          `gorm:"primaryKey" json:"id"`
	UserID      uint          `gorm:"index;not null" json:"userId"`   // 所属用户
	Name        string        `gorm:"not null" json:"name"`           // 模型显示名称
	Type        ModelType     `gorm:"not null" json:"type"`           // 模型类型
	Provider    ModelProvider `gorm:"not null" json:"provider"`       // 提供商
	APIKey      string        `json:"apiKey"`                         // API 密钥
	BaseURL     string        `json:"baseUrl"`                        // 基础 URL
	ModelName   string        `gorm:"not null" json:"modelName"`      // 模型名称
	Temperature float64       `gorm:"default:0.7" json:"temperature"` // 温度参数
	MaxTokens   int           `gorm:"default:4000" json:"maxTokens"`  // 最大令牌数

	// 额外配置（JSON 存储）
	ExtraConfig string `gorm:"type:text" json:"extraConfig"` // 额外配置（JSON）

	// 状态信息
	IsDefault  bool `gorm:"default:false" json:"isDefault"`  // 是否默认模型
	IsEnabled  bool `gorm:"default:true" json:"isEnabled"`   // 是否启用
	TestPassed bool `gorm:"default:false" json:"testPassed"` // 测试是否通过

	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

// TableName 指定表名
func (ModelConfig) TableName() string {
	return "model_configs"
}
