package handlers

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/services"
)

// ModelConfigHandler AI 模型配置处理器
type ModelConfigHandler struct {
	modelConfigService *services.ModelConfigService
}

// NewModelConfigHandler 创建模型配置处理器
func NewModelConfigHandler(modelConfigService *services.ModelConfigService) *ModelConfigHandler {
	return &ModelConfigHandler{modelConfigService: modelConfigService}
}

// GetModels 获取用户的所有模型配置
func (h *ModelConfigHandler) GetModels(userID uint) ([]models.ModelConfig, error) {
	return h.modelConfigService.GetModels(userID)
}

// GetModel 获取单个模型配置
func (h *ModelConfigHandler) GetModel(userID uint, id uint) (*models.ModelConfig, error) {
	return h.modelConfigService.GetModel(userID, id)
}

// GetDefaultModel 获取默认模型
func (h *ModelConfigHandler) GetDefaultModel(userID uint, modelType string) (*models.ModelConfig, error) {
	return h.modelConfigService.GetDefaultModel(userID, models.ModelType(modelType))
}

// CreateModel 创建模型配置
func (h *ModelConfigHandler) CreateModel(userID uint, config *models.ModelConfig) (*models.ModelConfig, error) {
	return h.modelConfigService.CreateModel(userID, config)
}

// UpdateModel 更新模型配置
func (h *ModelConfigHandler) UpdateModel(userID uint, id uint, updates map[string]interface{}) (*models.ModelConfig, error) {
	return h.modelConfigService.UpdateModel(userID, id, updates)
}

// DeleteModel 删除模型配置
func (h *ModelConfigHandler) DeleteModel(userID uint, id uint) error {
	return h.modelConfigService.DeleteModel(userID, id)
}

// TestModel 测试模型连接
func (h *ModelConfigHandler) TestModel(userID uint, id uint) (bool, error) {
	return h.modelConfigService.TestModel(userID, id)
}

// GetModelsByType 获取指定类型的模型
func (h *ModelConfigHandler) GetModelsByType(userID uint, modelType string) ([]models.ModelConfig, error) {
	return h.modelConfigService.GetModelsByType(userID, models.ModelType(modelType))
}

// SetDefaultModel 设置默认模型
func (h *ModelConfigHandler) SetDefaultModel(userID uint, id uint) error {
	return h.modelConfigService.SetDefaultModel(userID, id)
}
