import { IModelConfigService } from '../interfaces';
import {
  ModelConfig,
  CreateModelConfig,
  UpdateModelConfig,
  ModelType
} from '../../types';

export class MockModelConfigService implements IModelConfigService {
  private readonly STORAGE_KEY = 'sra_model_configs';
  private readonly CURRENT_USER_KEY = 'sra_current_user_id';

  // 获取当前用户ID
  private getCurrentUserId(): number {
    // 从 localStorage 获取当前用户ID，如果没有则返回 1
    const stored = localStorage.getItem(this.CURRENT_USER_KEY);
    return stored ? parseInt(stored) : 1;
  }

  // 从 localStorage 加载模型配置
  private loadModels(): ModelConfig[] {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        return [];
      }
    }
    // 返回一些示例数据
    return this.getSampleModels();
  }

  // 保存模型配置到 localStorage
  private saveModels(models: ModelConfig[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(models));
  }

  // 生成示例数据
  private getSampleModels(): ModelConfig[] {
    const userId = this.getCurrentUserId();
    return [
      {
        id: 1,
        userId,
        name: 'OpenAI GPT-4',
        type: 'llm',
        provider: 'openai',
        apiKey: 'sk-...',
        baseUrl: 'https://api.openai.com/v1',
        modelName: 'gpt-4-turbo',
        temperature: 0.7,
        maxTokens: 4000,
        isDefault: true,
        isEnabled: true,
        testPassed: true,
        createdAt: new Date('2026-01-01').toISOString(),
        updatedAt: new Date('2026-01-05').toISOString()
      },
      {
        id: 2,
        userId,
        name: 'Gemini Pro Vision',
        type: 'vision',
        provider: 'gemini',
        apiKey: 'AIza...',
        baseUrl: 'https://generativelanguage.googleapis.com/v1',
        modelName: 'gemini-pro-vision',
        temperature: 0.4,
        maxTokens: 2000,
        isDefault: false,
        isEnabled: true,
        testPassed: false,
        createdAt: new Date('2026-01-03').toISOString(),
        updatedAt: new Date('2026-01-03').toISOString()
      }
    ];
  }

  // ==================== 获取模型列表 ====================

  async getModels(): Promise<ModelConfig[]> {
    await new Promise(resolve => setTimeout(resolve, 100)); // 模拟延迟
    const userId = this.getCurrentUserId();
    const models = this.loadModels();
    return models.filter(m => m.userId === userId);
  }

  async getModelsByType(modelType: ModelType): Promise<ModelConfig[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const userId = this.getCurrentUserId();
    const models = this.loadModels();
    return models.filter(m => m.userId === userId && m.type === modelType);
  }

  async getModel(id: number): Promise<ModelConfig | null> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const userId = this.getCurrentUserId();
    const models = this.loadModels();
    const model = models.find(m => m.id === id && m.userId === userId);
    return model || null;
  }

  async getDefaultModel(modelType: ModelType): Promise<ModelConfig | null> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const userId = this.getCurrentUserId();
    const models = this.loadModels();
    const model = models.find(m =>
      m.userId === userId &&
      m.type === modelType &&
      m.isDefault &&
      m.isEnabled
    );
    return model || null;
  }

  // ==================== CRUD 操作 ====================

  async createModel(config: CreateModelConfig): Promise<ModelConfig> {
    await new Promise(resolve => setTimeout(resolve, 200));

    const userId = this.getCurrentUserId();
    const models = this.loadModels();

    // 生成新ID
    const newId = models.length > 0 ? Math.max(...models.map(m => m.id)) + 1 : 1;

    // 如果设置为默认，取消同类型的其他默认模型
    if (config.isDefault) {
      models.forEach(m => {
        if (m.userId === userId && m.type === config.type) {
          m.isDefault = false;
        }
      });
    }

    const newModel: ModelConfig = {
      id: newId,
      userId,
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

    models.push(newModel);
    this.saveModels(models);

    return newModel;
  }

  async updateModel(id: number, updates: UpdateModelConfig): Promise<ModelConfig> {
    await new Promise(resolve => setTimeout(resolve, 200));

    const userId = this.getCurrentUserId();
    const models = this.loadModels();

    const index = models.findIndex(m => m.id === id && m.userId === userId);
    if (index === -1) {
      throw new Error('Model not found');
    }

    const model = models[index];

    // 如果更新了默认状态
    if (updates.isDefault !== undefined && updates.isDefault) {
      // 取消同类型的其他默认模型
      models.forEach((m, i) => {
        if (m.userId === userId && m.type === model.type && m.id !== id) {
          models[i].isDefault = false;
        }
      });
    }

    // 更新字段
    const updatedModel: ModelConfig = {
      ...model,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    models[index] = updatedModel;
    this.saveModels(models);

    return updatedModel;
  }

  async deleteModel(id: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 200));

    const userId = this.getCurrentUserId();
    const models = this.loadModels();

    const index = models.findIndex(m => m.id === id && m.userId === userId);
    if (index === -1) {
      throw new Error('Model not found');
    }

    models.splice(index, 1);
    this.saveModels(models);
  }

  // ==================== 模型测试与管理 ====================

  async testModel(id: number): Promise<{ success: boolean; message?: string }> {
    await new Promise(resolve => setTimeout(resolve, 500));

    const userId = this.getCurrentUserId();
    const models = this.loadModels();
    const model = models.find(m => m.id === id && m.userId === userId);

    if (!model) {
      return { success: false, message: '模型不存在' };
    }

    // 模拟测试逻辑
    const success = !!model.apiKey && !!model.modelName;

    // 更新测试状态
    if (success) {
      const index = models.findIndex(m => m.id === id);
      if (index !== -1) {
        models[index].testPassed = true;
        models[index].updatedAt = new Date().toISOString();
        this.saveModels(models);
      }
    }

    return {
      success,
      message: success ? '模型连接测试成功' : '请配置 API 密钥和模型名称'
    };
  }

  async setDefaultModel(id: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 200));

    const userId = this.getCurrentUserId();
    const models = this.loadModels();

    const index = models.findIndex(m => m.id === id && m.userId === userId);
    if (index === -1) {
      throw new Error('Model not found');
    }

    const model = models[index];

    // 取消同类型的其他默认模型
    models.forEach((m, i) => {
      if (m.userId === userId && m.type === model.type && m.id !== id) {
        models[i].isDefault = false;
      }
    });

    // 设置当前模型为默认
    models[index].isDefault = true;
    models[index].updatedAt = new Date().toISOString();

    this.saveModels(models);
  }
}
