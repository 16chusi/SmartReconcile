package services

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/storage"
)

// ModelConfigService AI 模型配置服务
type ModelConfigService struct {
	db *storage.DatabaseManager
}

// NewModelConfigService 创建模型配置服务
func NewModelConfigService(db *storage.DatabaseManager) *ModelConfigService {
	return &ModelConfigService{db: db}
}

// GetModels 获取用户的所有模型配置
func (s *ModelConfigService) GetModels(userID uint) ([]models.ModelConfig, error) {
	var configs []models.ModelConfig
	result := s.db.DB.Where("user_id = ?", userID).Order("created_at DESC").Find(&configs)
	return configs, result.Error
}

// GetModel 获取单个模型配置
func (s *ModelConfigService) GetModel(userID uint, id uint) (*models.ModelConfig, error) {
	var config models.ModelConfig
	result := s.db.DB.Where("user_id = ? AND id = ?", userID, id).First(&config)
	if result.Error != nil {
		return nil, result.Error
	}
	return &config, nil
}

// GetDefaultModel 获取默认模型
func (s *ModelConfigService) GetDefaultModel(userID uint, modelType models.ModelType) (*models.ModelConfig, error) {
	var config models.ModelConfig
	result := s.db.DB.Where("user_id = ? AND type = ? AND is_default = ? AND is_enabled = ?",
		userID, modelType, true, true).First(&config)
	if result.Error != nil {
		return nil, result.Error
	}
	return &config, nil
}

// CreateModel 创建模型配置
func (s *ModelConfigService) CreateModel(userID uint, config *models.ModelConfig) (*models.ModelConfig, error) {
	config.UserID = userID
	result := s.db.DB.Create(config)
	if result.Error != nil {
		return nil, result.Error
	}
	return config, nil
}

// UpdateModel 更新模型配置
func (s *ModelConfigService) UpdateModel(userID uint, id uint, updates map[string]interface{}) (*models.ModelConfig, error) {
	// 先获取现有配置
	config, err := s.GetModel(userID, id)
	if err != nil {
		return nil, err
	}

	// 更新字段
	if name, ok := updates["name"].(string); ok {
		config.Name = name
	}
	if modelType, ok := updates["type"].(string); ok {
		config.Type = models.ModelType(modelType)
	}
	if provider, ok := updates["provider"].(string); ok {
		config.Provider = models.ModelProvider(provider)
	}
	if apiKey, ok := updates["apiKey"].(string); ok {
		config.APIKey = apiKey
	}
	if baseURL, ok := updates["baseUrl"].(string); ok {
		config.BaseURL = baseURL
	}
	if modelName, ok := updates["modelName"].(string); ok {
		config.ModelName = modelName
	}
	if temp, ok := updates["temperature"].(float64); ok {
		config.Temperature = temp
	}
	if maxTokens, ok := updates["maxTokens"].(int); ok {
		config.MaxTokens = maxTokens
	}
	if isDefault, ok := updates["isDefault"].(bool); ok {
		// 如果设置为默认，需要取消同类型的其他默认模型
		if isDefault {
			s.db.DB.Model(&models.ModelConfig{}).
				Where("user_id = ? AND type = ? AND is_default = ?", userID, config.Type, true).
				Update("is_default", false)
		}
		config.IsDefault = isDefault
	}
	if isEnabled, ok := updates["isEnabled"].(bool); ok {
		config.IsEnabled = isEnabled
	}
	if extraConfig, ok := updates["extraConfig"].(string); ok {
		config.ExtraConfig = extraConfig
	}

	result := s.db.DB.Save(config)
	if result.Error != nil {
		return nil, result.Error
	}
	return config, nil
}

// DeleteModel 删除模型配置
func (s *ModelConfigService) DeleteModel(userID uint, id uint) error {
	result := s.db.DB.Where("user_id = ? AND id = ?", userID, id).Delete(&models.ModelConfig{})
	return result.Error
}

// TestModel 测试模型连接
func (s *ModelConfigService) TestModel(userID uint, id uint) (bool, error) {
	config, err := s.GetModel(userID, id)
	if err != nil {
		return false, err
	}

	// TODO: 实际调用 API 测试连接
	// 这里可以添加实际的 API 调用逻辑
	// 例如：调用 OpenAI/Gemini 的健康检查接口

	// 模拟测试通过
	testPassed := config.APIKey != "" && config.ModelName != ""

	// 更新测试状态
	s.db.DB.Model(config).Update("test_passed", testPassed)

	return testPassed, nil
}

// GetModelsByType 获取指定类型的模型
func (s *ModelConfigService) GetModelsByType(userID uint, modelType models.ModelType) ([]models.ModelConfig, error) {
	var configs []models.ModelConfig
	result := s.db.DB.Where("user_id = ? AND type = ?", userID, modelType).
		Order("is_default DESC, created_at DESC").
		Find(&configs)
	return configs, result.Error
}

// SetDefaultModel 设置默认模型
func (s *ModelConfigService) SetDefaultModel(userID uint, id uint) error {
	// 先获取模型信息
	config, err := s.GetModel(userID, id)
	if err != nil {
		return err
	}

	// 取消同类型的其他默认模型
	err = s.db.DB.Model(&models.ModelConfig{}).
		Where("user_id = ? AND type = ? AND is_default = ?", userID, config.Type, true).
		Update("is_default", false).Error
	if err != nil {
		return err
	}

	// 设置当前模型为默认
	return s.db.DB.Model(config).Update("is_default", true).Error
}
