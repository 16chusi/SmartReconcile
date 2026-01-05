package handlers

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/storage"
)

// ConfigHandler 配置处理器
type ConfigHandler struct {
	configManager *storage.ConfigManager
}

// NewConfigHandler 创建配置处理器
func NewConfigHandler(configManager *storage.ConfigManager) *ConfigHandler {
	return &ConfigHandler{
		configManager: configManager,
	}
}

// GetConfig 获取完整配置
func (h *ConfigHandler) GetConfig() (*models.Config, error) {
	return h.configManager.GetConfig(), nil
}

// UpdateConfig 更新配置
func (h *ConfigHandler) UpdateConfig(updates map[string]interface{}) error {
	// 遍历 updates，更新配置
	for path, value := range updates {
		// path 格式: "window.width" 或 "llm.api_key"
		// 查找第一个点号
		dotIndex := -1
		for i, char := range path {
			if char == '.' {
				dotIndex = i
				break
			}
		}

		if dotIndex > 0 {
			section := path[:dotIndex]
			key := path[dotIndex+1:]

			if err := h.configManager.Update(section, key, value); err != nil {
				return err
			}
		}
	}

	// 重新加载配置
	return h.configManager.Load()
}

// SaveConfig 保存配置
func (h *ConfigHandler) SaveConfig() error {
	return h.configManager.Save()
}

// ResetConfig 重置为默认配置
func (h *ConfigHandler) ResetConfig() error {
	// 重新创建配置管理器并使用默认配置
	configManager, err := storage.NewConfigManager()
	if err != nil {
		return err
	}
	h.configManager = configManager
	return h.configManager.Save()
}
