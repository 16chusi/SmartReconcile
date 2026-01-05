package services

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"strings"
	"time"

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

// TestModel 测试模型连接 (兼容 OpenAI 接口)
func (s *ModelConfigService) TestModel(userID uint, id uint) (bool, error) {
	log.Printf("[ModelTest] 开始测试模型 - UserID: %d, ModelID: %d", userID, id)

	config, err := s.GetModel(userID, id)
	if err != nil {
		log.Printf("[ModelTest] ❌ 获取模型失败: %v", err)
		return false, err
	}

	log.Printf("[ModelTest] 模型信息: 名称=%s, 类型=%s, 提供商=%s, 模型=%s",
		config.Name, config.Type, config.Provider, config.ModelName)

	// 验证必要字段
	if config.APIKey == "" {
		log.Printf("[ModelTest] ❌ API Key 为空")
		return false, errors.New("API Key 不能为空")
	}
	if config.ModelName == "" {
		log.Printf("[ModelTest] ❌ 模型名称为空")
		return false, errors.New("模型名称不能为空")
	}
	if config.BaseURL == "" {
		log.Printf("[ModelTest] ❌ Base URL 为空")
		return false, errors.New("Base URL 不能为空")
	}

	// 根据提供商构建 API 端点
	apiURL := config.BaseURL
	// 移除末尾的斜杠，避免重复
	apiURL = strings.TrimSuffix(apiURL, "/")
	// 确保末尾有斜杠
	apiURL = apiURL + "/"

	// 测试端点: /models 或 /chat/completions
	var testURL string
	var payload []byte

	// 对于 LLM 和 Vision 模型,使用 chat completions 测试
	if config.Type == "llm" || config.Type == "vision" {
		testURL = apiURL + "chat/completions"
		payload, _ = json.Marshal(map[string]interface{}{
			"model": config.ModelName,
			"messages": []map[string]interface{}{
				{
					"role":    "system",
					"content": "You are a helpful assistant.",
				},
				{
					"role":    "user",
					"content": "Say 'Hello, I am connected successfully' in English.",
				},
			},
			"max_tokens":  10,
			"temperature": config.Temperature,
		})
		log.Printf("[ModelTest] 使用 chat/completions 端点测试")
	} else {
		// 其他类型使用 models 端点
		testURL = apiURL + "models"
		log.Printf("[ModelTest] 使用 models 端点测试")
	}

	log.Printf("[ModelTest] 请求 URL: %s", testURL)
	if payload != nil {
		log.Printf("[ModelTest] 请求 Payload: %s", string(payload))
	}

	// 创建 HTTP 请求
	req, err := http.NewRequest("POST", testURL, bytes.NewBuffer(payload))
	if err != nil {
		log.Printf("[ModelTest] ❌ 创建请求失败: %v", err)
		s.db.DB.Model(config).Update("test_passed", false)
		return false, fmt.Errorf("创建请求失败: %v", err)
	}

	// 设置请求头
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+config.APIKey)

	log.Printf("[ModelTest] 发送 HTTP 请求...")

	// 发送请求
	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		log.Printf("[ModelTest] ❌ 请求失败: %v", err)
		s.db.DB.Model(config).Update("test_passed", false)
		return false, fmt.Errorf("请求失败: %v", err)
	}
	defer resp.Body.Close()

	// 读取响应
	body, _ := io.ReadAll(resp.Body)

	log.Printf("[ModelTest] 收到响应 - 状态码: %d", resp.StatusCode)
	log.Printf("[ModelTest] 响应内容: %s", string(body))

	// 检查状态码
	if resp.StatusCode >= 200 && resp.StatusCode < 300 {
		// 测试通过
		log.Printf("[ModelTest] ✅ 测试通过！")
		s.db.DB.Model(config).Update("test_passed", true)
		return true, nil
	}

	// 测试失败,返回错误信息
	var errorResponse map[string]interface{}
	if err := json.Unmarshal(body, &errorResponse); err == nil {
		if errMsg, ok := errorResponse["error"].(map[string]interface{}); ok {
			if message, ok := errMsg["message"].(string); ok {
				log.Printf("[ModelTest] ❌ 测试失败: %s", message)
				s.db.DB.Model(config).Update("test_passed", false)
				return false, errors.New(message)
			}
		}
	}

	log.Printf("[ModelTest] ❌ 测试失败: 状态码 %d", resp.StatusCode)
	s.db.DB.Model(config).Update("test_passed", false)
	return false, fmt.Errorf("测试失败: 状态码 %d", resp.StatusCode)
}

// 辅助函数: 检查字符串后缀
func hasSuffix(s, suffix string) bool {
	return len(s) >= len(suffix) && s[len(s)-len(suffix):] == suffix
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
