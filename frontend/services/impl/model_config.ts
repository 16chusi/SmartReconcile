import {
  ModelConfig,
  CreateModelConfig,
  UpdateModelConfig,
  ModelType
} from '../../types';
import { IModelConfigService } from '../interfaces';

export class ModelConfigServiceImpl implements IModelConfigService {
  // 获取当前用户ID（从localStorage或session获取）
  private async getCurrentUserId(): Promise<number> {
    // TODO: 从认证系统获取当前用户ID
    // 暂时返回1，实际应从登录信息中获取
    return 1;
  }

  // ==================== 获取模型列表 ====================

  async getModels(): Promise<ModelConfig[]> {
    const userId = await this.getCurrentUserId();
    return await window.go.main.App.GetModels(userId);
  }

  async getModelsByType(modelType: ModelType): Promise<ModelConfig[]> {
    const userId = await this.getCurrentUserId();
    return await window.go.main.App.GetModelsByType(userId, modelType);
  }

  async getModel(id: number): Promise<ModelConfig | null> {
    const userId = await this.getCurrentUserId();
    try {
      return await window.go.main.App.GetModel(userId, id);
    } catch (error) {
      // 如果找不到模型，返回null而不是抛出错误
      return null;
    }
  }

  async getDefaultModel(modelType: ModelType): Promise<ModelConfig | null> {
    const userId = await this.getCurrentUserId();
    try {
      return await window.go.main.App.GetDefaultModel(userId, modelType);
    } catch (error) {
      // 如果没有默认模型，返回null
      return null;
    }
  }

  // ==================== CRUD 操作 ====================

  async createModel(config: CreateModelConfig): Promise<ModelConfig> {
    const userId = await this.getCurrentUserId();

    // 构建完整的 ModelConfig 对象
    const fullConfig: ModelConfig = {
      id: 0, // 由后端生成
      userId: userId,
      name: config.name,
      type: config.type,
      provider: config.provider,
      apiKey: config.apiKey,
      baseUrl: config.baseUrl,
      modelName: config.modelName,
      temperature: config.temperature ?? 0.7,
      maxTokens: config.maxTokens ?? 4000,
      extraConfig: config.extraConfig,
      isDefault: config.isDefault ?? false,
      isEnabled: config.isEnabled ?? true,
      testPassed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    return await window.go.main.App.CreateModel(userId, fullConfig);
  }

  async updateModel(id: number, updates: UpdateModelConfig): Promise<ModelConfig> {
    const userId = await this.getCurrentUserId();

    // 将 updates 转换为 map[string]interface{}
    const updateMap: Record<string, any> = {};

    if (updates.name !== undefined) updateMap.name = updates.name;
    if (updates.type !== undefined) updateMap.type = updates.type;
    if (updates.provider !== undefined) updateMap.provider = updates.provider;
    if (updates.apiKey !== undefined) updateMap.apiKey = updates.apiKey;
    if (updates.baseUrl !== undefined) updateMap.baseUrl = updates.baseUrl;
    if (updates.modelName !== undefined) updateMap.modelName = updates.modelName;
    if (updates.temperature !== undefined) updateMap.temperature = updates.temperature;
    if (updates.maxTokens !== undefined) updateMap.maxTokens = updates.maxTokens;
    if (updates.extraConfig !== undefined) updateMap.extraConfig = updates.extraConfig;
    if (updates.isDefault !== undefined) updateMap.isDefault = updates.isDefault;
    if (updates.isEnabled !== undefined) updateMap.isEnabled = updates.isEnabled;

    return await window.go.main.App.UpdateModel(userId, id, updateMap);
  }

  async deleteModel(id: number): Promise<void> {
    const userId = await this.getCurrentUserId();
    await window.go.main.App.DeleteModel(userId, id);
  }

  // ==================== 模型测试与管理 ====================

  async testModel(id: number): Promise<{ success: boolean; message?: string }> {
    const userId = await this.getCurrentUserId();
    try {
      const success = await window.go.main.App.TestModel(userId, id);
      return {
        success,
        message: success ? '模型连接测试成功' : '模型连接测试失败，请检查配置'
      };
    } catch (error) {
      return {
        success: false,
        message: `测试出错: ${error}`
      };
    }
  }

  async setDefaultModel(id: number): Promise<void> {
    const userId = await this.getCurrentUserId();
    await window.go.main.App.SetDefaultModel(userId, id);
  }
}
