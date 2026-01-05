# 12. AI 模型配置 API 参考手册

## 📋 概述

本文档提供 AI 模型配置系统的完整 API 参考，包括 Go 后端方法和 TypeScript 前端调用。

---

## 🔌 Go 后端 API (Wails 绑定)

### 1. 获取模型列表

```go
// 方法签名
func (a *App) GetModels(userID uint) ([]models.ModelConfig, error)

// 前端调用
await window.go.main.App.GetModels(1)

// 返回示例
[
  {
    "id": 1,
    "userId": 1,
    "name": "OpenAI GPT-4",
    "type": "llm",
    "provider": "openai",
    "apiKey": "sk-...",
    "baseUrl": "https://api.openai.com/v1",
    "modelName": "gpt-4-turbo",
    "temperature": 0.7,
    "maxTokens": 4000,
    "extraConfig": "",
    "isDefault": true,
    "isEnabled": true,
    "testPassed": true,
    "createdAt": "2026-01-05T10:00:00Z",
    "updatedAt": "2026-01-05T10:00:00Z"
  }
]
```

### 2. 获取单个模型

```go
// 方法签名
func (a *App) GetModel(userID uint, id uint) (*models.ModelConfig, error)

// 前端调用
await window.go.main.App.GetModel(1, 1)

// 返回示例
{
  "id": 1,
  "userId": 1,
  "name": "OpenAI GPT-4",
  // ... 其他字段
}
```

### 3. 获取指定类型的模型

```go
// 方法签名
func (a *App) GetModelsByType(userID uint, modelType string) ([]models.ModelConfig, error)

// 前端调用
await window.go.main.App.GetModelsByType(1, "llm")
await window.go.main.App.GetModelsByType(1, "vision")

// 可用类型: "llm", "vision", "embed", "tts", "stt"
```

### 4. 获取默认模型

```go
// 方法签名
func (a *App) GetDefaultModel(userID uint, modelType string) (*models.ModelConfig, error)

// 前端调用
await window.go.main.App.GetDefaultModel(1, "llm")

// 返回示例 (如果没有默认模型，会抛出错误)
{
  "id": 1,
  "name": "OpenAI GPT-4",
  "type": "llm",
  // ... 其他字段
}
```

### 5. 创建模型

```go
// 方法签名
func (a *App) CreateModel(userID uint, config *models.ModelConfig) (*models.ModelConfig, error)

// 前端调用
await window.go.main.App.CreateModel(1, {
  name: "OpenAI GPT-4",
  type: "llm",
  provider: "openai",
  apiKey: "sk-...",
  baseUrl: "https://api.openai.com/v1",
  modelName: "gpt-4-turbo",
  temperature: 0.7,
  maxTokens: 4000,
  isDefault: false,
  isEnabled: true
})

// 返回示例
{
  "id": 5,  // 新生成的 ID
  "userId": 1,
  // ... 其他字段
}

// 注意:
// - 如果设置了 isDefault=true，会自动取消同类型其他默认模型
// - temperature 默认 0.7, maxTokens 默认 4000
// - testPassed 默认 false
```

### 6. 更新模型

```go
// 方法签名
func (a *App) UpdateModel(userID uint, id uint, updates map[string]interface{}) (*models.ModelConfig, error)

// 前端调用
await window.go.main.App.UpdateModel(1, 1, {
  name: "OpenAI GPT-4 Turbo",
  temperature: 0.8,
  maxTokens: 8000
})

// 可更新字段:
// - name, type, provider
// - apiKey, baseUrl, modelName
// - temperature, maxTokens, extraConfig
// - isDefault, isEnabled

// 返回示例
{
  "id": 1,
  "name": "OpenAI GPT-4 Turbo",  // 已更新
  "temperature": 0.8,            // 已更新
  "maxTokens": 8000,             // 已更新
  // ... 其他字段
}
```

### 7. 删除模型

```go
// 方法签名
func (a *App) DeleteModel(userID uint, id uint) error

// 前端调用
await window.go.main.App.DeleteModel(1, 1)

// 返回: void (成功无返回，失败抛出错误)
```

### 8. 测试模型连接

```go
// 方法签名
func (a *App) TestModel(userID uint, id uint) (bool, error)

// 前端调用
await window.go.main.App.TestModel(1, 1)

// 返回示例
true  // 测试通过
false // 测试失败

// 测试逻辑:
// - 检查 apiKey 和 modelName 是否存在
// - 更新 testPassed 字段
// - TODO: 实际调用 API 进行验证
```

### 9. 设置默认模型

```go
// 方法签名
func (a *App) SetDefaultModel(userID uint, id uint) error

// 前端调用
await window.go.main.App.SetDefaultModel(1, 1)

// 返回: void

// 自动逻辑:
// 1. 获取模型类型
// 2. 取消同类型所有其他模型的默认状态
// 3. 设置当前模型为默认
```

---

## 📱 TypeScript 前端 API

### 接口定义

```typescript
// frontend/types.ts

export type ModelType = 'llm' | 'vision' | 'embed' | 'tts' | 'stt';
export type ModelProvider = 'openai' | 'gemini' | 'claude' | 'azure' | 'custom';

export interface ModelConfig {
  id: number;
  userId: number;
  name: string;
  type: ModelType;
  provider: ModelProvider;
  apiKey?: string;
  baseUrl?: string;
  modelName: string;
  temperature: number;
  maxTokens: number;
  extraConfig?: string;
  isDefault: boolean;
  isEnabled: boolean;
  testPassed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateModelConfig {
  name: string;
  type: ModelType;
  provider: ModelProvider;
  apiKey?: string;
  baseUrl?: string;
  modelName: string;
  temperature?: number;
  maxTokens?: number;
  extraConfig?: string;
  isDefault?: boolean;
  isEnabled?: boolean;
}

export interface UpdateModelConfig {
  name?: string;
  type?: ModelType;
  provider?: ModelProvider;
  apiKey?: string;
  baseUrl?: string;
  modelName?: string;
  temperature?: number;
  maxTokens?: number;
  extraConfig?: string;
  isDefault?: boolean;
  isEnabled?: boolean;
}
```

### 服务接口

```typescript
// frontend/services/interfaces/index.ts

export interface IModelConfigService {
  // 获取模型列表
  getModels(): Promise<ModelConfig[]>;
  getModelsByType(modelType: ModelType): Promise<ModelConfig[]>;
  getModel(id: number): Promise<ModelConfig | null>;
  getDefaultModel(modelType: ModelType): Promise<ModelConfig | null>;

  // CRUD 操作
  createModel(config: CreateModelConfig): Promise<ModelConfig>;
  updateModel(id: number, updates: UpdateModelConfig): Promise<ModelConfig>;
  deleteModel(id: number): Promise<void>;

  // 模型测试与管理
  testModel(id: number): Promise<{ success: boolean; message?: string }>;
  setDefaultModel(id: number): Promise<void>;
}
```

### 使用示例

```typescript
// frontend/src/pages/Settings/Models/index.tsx

import { services } from '@/services/factory';
import type { CreateModelConfig, UpdateModelConfig, ModelType } from '@/types';

// 1. 获取所有模型
const models = await services.modelConfig.getModels();

// 2. 按类型获取
const llmModels = await services.modelConfig.getModelsByType('llm');
const visionModels = await services.modelConfig.getModelsByType('vision');

// 3. 创建模型
const newModel = await services.modelConfig.createModel({
  name: "OpenAI GPT-4",
  type: "llm",
  provider: "openai",
  apiKey: "sk-...",
  modelName: "gpt-4-turbo",
  temperature: 0.7,
  maxTokens: 4000,
  isDefault: false,
  isEnabled: true
});

// 4. 更新模型
const updated = await services.modelConfig.updateModel(1, {
  name: "OpenAI GPT-4 Turbo",
  temperature: 0.8
});

// 5. 测试模型
const result = await services.modelConfig.testModel(1);
if (result.success) {
  console.log("测试通过:", result.message);
} else {
  console.error("测试失败:", result.message);
}

// 6. 设置默认
await services.modelConfig.setDefaultModel(1);

// 7. 删除模型
await services.modelConfig.deleteModel(1);

// 8. 获取默认模型
const defaultLLM = await services.modelConfig.getDefaultModel('llm');
```

---

## 🎯 使用场景示例

### 场景 1: 用户首次添加模型

```typescript
// 用户填写表单
const formData = {
  name: "Gemini Pro",
  type: "llm",
  provider: "gemini",
  apiKey: "AIza...",
  modelName: "gemini-1.5-pro",
  temperature: 0.4,
  isDefault: true  // 设为默认
};

// 1. 创建模型
const model = await services.modelConfig.createModel(formData);

// 2. 测试连接
const testResult = await services.modelConfig.testModel(model.id);

if (testResult.success) {
  message.success("模型创建并测试成功！");
  // 刷新列表
  const models = await services.modelConfig.getModels();
  setModels(models);
} else {
  message.error("测试失败: " + testResult.message);
}
```

### 场景 2: 切换默认模型

```typescript
// 假设当前默认是 GPT-4，用户想切换到 Gemini

// 1. 获取所有 LLM 模型
const llmModels = await services.modelConfig.getModelsByType('llm');

// 2. 显示列表，用户点击"设为默认"
const targetModelId = 2; // Gemini 的 ID

// 3. 设置默认
await services.modelConfig.setDefaultModel(targetModelId);

// 4. 刷新列表
const updatedModels = await services.modelConfig.getModels();
setModels(updatedModels);

// 结果: GPT-4 的 isDefault 变为 false，Gemini 的 isDefault 变为 true
```

### 场景 3: 编辑模型并测试

```typescript
// 用户点击编辑，打开抽屉，修改参数

const updates = {
  temperature: 0.8,
  maxTokens: 8000,
  modelName: "gpt-4-turbo"  // 修改了模型名称
};

// 1. 更新模型
const updated = await services.modelConfig.updateModel(1, updates);

// 2. 测试新配置
const testResult = await services.modelConfig.testModel(1);

if (testResult.success) {
  message.success("更新并测试成功");
  // 更新本地状态
  setModels(prev => prev.map(m => m.id === 1 ? updated : m));
}
```

### 场景 4: 按类型显示模型

```typescript
// 获取所有模型并按类型分组

const allModels = await services.modelConfig.getModels();

const grouped = {
  llm: allModels.filter(m => m.type === 'llm'),
  vision: allModels.filter(m => m.type === 'vision'),
  embed: allModels.filter(m => m.type === 'embed'),
  tts: allModels.filter(m => m.type === 'tts'),
  stt: allModels.filter(m => m.type === 'stt')
};

// 在 UI 上按组渲染
for (const [type, models] of Object.entries(grouped)) {
  if (models.length > 0) {
    renderModelGroup(type, models);
  }
}
```

---

## 🔧 工具函数

### 模型类型图标

```typescript
const getModelTypeIcon = (type: ModelType): string => {
  const icons = {
    llm: '🤖',
    vision: '👁️',
    embed: '🔗',
    tts: '🗣️',
    stt: '🎙️'
  };
  return icons[type];
};

const getModelTypeLabel = (type: ModelType): string => {
  const labels = {
    llm: 'LLM 模型',
    vision: 'Vision 模型',
    embed: 'Embed 模型',
    tts: 'TTS 模型',
    stt: 'STT 模型'
  };
  return labels[type];
};
```

### 提供商颜色

```typescript
const getProviderColor = (provider: ModelProvider): string => {
  const colors = {
    openai: '#000000',
    gemini: '#4285F4',
    claude: '#FF6B6B',
    azure: '#0078D4',
    custom: '#6b7280'
  };
  return colors[provider];
};
```

### 表单验证

```typescript
function validateModelConfig(config: CreateModelConfig): string[] {
  const errors: string[] = [];

  if (!config.name) errors.push('模型名称不能为空');
  if (!config.type) errors.push('模型类型不能为空');
  if (!config.provider) errors.push('提供商不能为空');
  if (!config.modelName) errors.push('API 模型名称不能为空');

  // 温度范围验证
  if (config.temperature !== undefined) {
    if (config.temperature < 0 || config.temperature > 2) {
      errors.push('温度必须在 0-2 之间');
    }
  }

  // 最大令牌验证
  if (config.maxTokens !== undefined) {
    if (config.maxTokens < 1 || config.maxTokens > 8000) {
      errors.push('最大令牌必须在 1-8000 之间');
    }
  }

  return errors;
}
```

---

## 📊 常见问题

### Q: 如何判断一个模型是否支持视觉功能？

A: 检查 `type` 字段是否为 `'vision'`：
```typescript
const isVisionModel = model.type === 'vision';
```

### Q: 如何获取所有启用的默认模型？

A: 先按类型获取，然后过滤：
```typescript
const llmDefault = await services.modelConfig.getDefaultModel('llm');
const visionDefault = await services.modelConfig.getDefaultModel('vision');
```

### Q: 删除模型时会有什么影响？

A:
- 如果该模型是默认模型，删除后该类型将没有默认模型
- 建议在删除前检查并提示用户

### Q: 如何批量测试多个模型？

A: 使用 Promise.all：
```typescript
const models = await services.modelConfig.getModels();
const results = await Promise.all(
  models.map(m => services.modelConfig.testModel(m.id))
);
```

### Q: 额外配置字段怎么用？

A: 用于存储自定义参数，格式为 JSON 字符串：
```typescript
await services.modelConfig.createModel({
  // ... 其他字段
  extraConfig: JSON.stringify({
    topP: 0.9,
    frequencyPenalty: 0.5,
    customHeaders: { "X-Custom": "value" }
  })
});
```

---

## 🎯 API 调用流程图

```
页面加载
  ↓
调用 getModels()
  ↓
按类型分组显示
  ↓
用户操作:
  ├─ 添加模型 → 打开抽屉 → 填写表单 → createModel() → 刷新列表
  ├─ 编辑模型 → 打开抽屉 → 填写表单 → updateModel() → 刷新列表
  ├─ 测试模型 → testModel() → 显示结果 → 更新状态
  ├─ 设为默认 → setDefaultModel() → 刷新列表
  └─ 删除模型 → 确认 → deleteModel() → 刷新列表
```

---

## 📝 完整 API 清单

| 方法 | Go 后端 | TypeScript 前端 | 说明 |
|------|---------|-----------------|------|
| 获取所有模型 | `GetModels(userID)` | `getModels()` | 返回数组 |
| 获取单个模型 | `GetModel(userID, id)` | `getModel(id)` | 返回对象或 null |
| 按类型获取 | `GetModelsByType(userID, type)` | `getModelsByType(type)` | 返回数组 |
| 获取默认模型 | `GetDefaultModel(userID, type)` | `getDefaultModel(type)` | 返回对象或 null |
| 创建模型 | `CreateModel(userID, config)` | `createModel(config)` | 返回新模型 |
| 更新模型 | `UpdateModel(userID, id, updates)` | `updateModel(id, updates)` | 返回更新后模型 |
| 删除模型 | `DeleteModel(userID, id)` | `deleteModel(id)` | 无返回 |
| 测试模型 | `TestModel(userID, id)` | `testModel(id)` | 返回 {success, message} |
| 设置默认 | `SetDefaultModel(userID, id)` | `setDefaultModel(id)` | 无返回 |

---

**文档版本**: v1.0
**状态**: 完整参考手册
**最后更新**: 2026-01-05
