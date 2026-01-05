# 11. AI 模型配置 UI 设计文档

## 📋 概述

本文档设计 AI 模型配置的前端界面，包括：
- 模型列表页面
- 添加/编辑抽屉（Drawer）
- 模型类型标识（支持视觉模型）

---

## 🎨 页面布局

### 1. 模型列表页面 (`Settings/Models`)

```
┌─────────────────────────────────────────────────────────────┐
│  AI 模型配置 (AI Model Configuration)                      │
│                                                             │
│  +───────────────────────────────────────────────────────+  │
│  │ 搜索: [____________]  [添加模型 +]                     │  │
│  +───────────────────────────────────────────────────────+  │
│                                                             │
│  +───────────────────────────────────────────────────────+  │
│  │ 🔷 LLM 模型 (Large Language Models)                   │  │
│  │                                                         │  │
│  │ +---------------------------------------------------+  │  │
│  │ │ [OpenAI GPT-4]                                   │  │  │
│  │ │ 类型: LLM | 提供商: OpenAI | 默认 ✅              │  │  │
│  │ │ 模型: gpt-4-turbo | 温度: 0.7 | 测试: ✅          │  │  │
│  │ │ [测试] [编辑] [设为默认] [删除]                   │  │  │
│  │ +---------------------------------------------------+  │  │
│  │                                                         │  │
│  │ +---------------------------------------------------+  │  │
│  │ │ [Claude 3.5]                                     │  │  │
│  │ │ 类型: LLM | 提供商: Claude | 默认 ❌              │  │  │
│  │ │ 模型: claude-3-5-sonnet | 温度: 0.7 | 测试: ❌    │  │  │
│  │ │ [测试] [编辑] [设为默认] [删除]                   │  │  │
│  │ +---------------------------------------------------+  │  │
│  │                                                         │  │
│  │ +---------------------------------------------------+  │  │
│  │ │ [Gemini Pro]                                     │  │  │
│  │ │ 类型: LLM | 提供商: Gemini | 默认 ❌              │  │  │
│  │ │ 模型: gemini-1.5-pro | 温度: 0.4 | 测试: ✅       │  │  │
│  │ │ [测试] [编辑] [设为默认] [删除]                   │  │  │
│  │ +---------------------------------------------------+  │  │
│  +───────────────────────────────────────────────────────+  │
│                                                             │
│  +───────────────────────────────────────────────────────+  │
│  │ 🖼️ Vision 模型 (视觉模型)                             │  │
│  │                                                         │  │
│  │ +---------------------------------------------------+  │  │
│  │ │ [Gemini Pro Vision]                              │  │  │
│  │ │ 类型: Vision | 提供商: Gemini | 默认 ✅           │  │  │
│  │ │ 模型: gemini-pro-vision | 温度: 0.4 | 测试: ❌    │  │  │
│  │ │ [测试] [编辑] [设为默认] [删除]                   │  │  │
│  │ +---------------------------------------------------+  │  │
│  │                                                         │  │
│  │ +---------------------------------------------------+  │  │
│  │ │ [GPT-4 Vision]                                   │  │  │
│  │ │ 类型: Vision | 提供商: OpenAI | 默认 ❌           │  │  │
│  │ │ 模型: gpt-4-vision | 温度: 0.7 | 测试: ✅         │  │  │
│  │ │ [测试] [编辑] [设为默认] [删除]                   │  │  │
│  │ +---------------------------------------------------+  │  │
│  +───────────────────────────────────────────────────────+  │
│                                                             │
│  +───────────────────────────────────────────────────────+  │
│  │ 📊 Embed 模型 (嵌入模型)                              │  │
│  │ (空 - 点击添加模型)                                    │  │
│  +───────────────────────────────────────────────────────+  │
│                                                             │
│  +───────────────────────────────────────────────────────+  │
│  │ 🗣️ TTS 模型 (语音合成)                                │  │
│  │ (空 - 点击添加模型)                                    │  │
│  +───────────────────────────────────────────────────────+  │
│                                                             │
│  +───────────────────────────────────────────────────────+  │
│  │ 🎙️ STT 模型 (语音识别)                                │  │
│  │ (空 - 点击添加模型)                                    │  │
│  +───────────────────────────────────────────────────────+  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 📦 添加/编辑抽屉组件

### 抽屉标题
- **添加模型**: "添加 AI 模型"
- **编辑模型**: "编辑 AI 模型 - {模型名称}"

### 表单字段

```
┌──────────────────────────────────────────────────────┐
│  添加 AI 模型                                        │
│  ×                                                 │
├──────────────────────────────────────────────────────┤
│                                                      │
│  基本信息                                            │
│  +-----------------------------------------------+  │
│  │ 模型名称 *                                    │  │
│  │ [OpenAI GPT-4___________________________]     │  │
│  +-----------------------------------------------+  │
│                                                      │
│  +-----------------------------------------------+  │
│  │ 模型类型 *                                    │  │
│  │ [LLM ▼]  可选: LLM, Vision, Embed, TTS, STT  │  │
│  +-----------------------------------------------+  │
│                                                      │
│  +-----------------------------------------------+  │
│  │ 提供商 *                                      │  │
│  │ [OpenAI ▼]  可选: OpenAI, Gemini, Claude,    │  │
│  │             Azure, Custom                    │  │
│  +-----------------------------------------------+  │
│                                                      │
│  API 配置                                            │
│  +-----------------------------------------------+  │
│  │ API 密钥                                      │  │
│  │ [sk-...____________________________________]   │  │
│  │  * OpenAI/Gemini 需要                         │  │
│  +-----------------------------------------------+  │
│                                                      │
│  +-----------------------------------------------+  │
│  │ Base URL (自定义/代理)                        │  │
│  │ [https://api.openai.com/v1________________]   │  │
│  │  * 非必填，默认使用官方地址                   │  │
│  +-----------------------------------------------+  │
│                                                      │
│  +-----------------------------------------------+  │
│  │ 模型名称 (API) *                              │  │
│  │ [gpt-4-turbo______________________________]   │  │
│  │  * 实际调用的模型标识符                       │  │
│  +-----------------------------------------------+  │
│                                                      │
│  高级参数                                            │
│  +-----------------------------------------------+  │
│  │ 温度 (Temperature)                            │  │
│  │ [0.7]  滑块: 0.0 ────────● ──────── 2.0       │  │
│  │  * 创造性: 低(0) ── 高(2)                     │  │
│  +-----------------------------------------------+  │
│                                                      │
│  +-----------------------------------------------+  │
│  │ 最大令牌数 (Max Tokens)                       │  │
│  │ [4000_______________________________________]  │  │
│  │  * 默认: 4000, 最大: 8000                     │  │
│  +-----------------------------------------------+  │
│                                                      │
│  +-----------------------------------------------+  │
│  │ 额外配置 (JSON)                               │  │
│  │ [{"key": "value"}___________________________] │  │
│  │ [多行文本框]                                  │  │
│  +-----------------------------------------------+  │
│                                                      │
│  选项                                                │
│  +-----------------------------------------------+  │
│  │ [✓] 设为默认模型                              │  │
│  │     (同类型其他模型将取消默认)                │  │
│  +-----------------------------------------------+  │
│                                                      │
│  +-----------------------------------------------+  │
│  │ [✓] 启用此模型                                │  │
│  +-----------------------------------------------+  │
│                                                      │
│  操作按钮                                            │
│  +-------------------+  +-----------------------+  │
│  │ [取消]            │  │ [测试并保存]          │  │
│  +-------------------+  +-----------------------+  │
│  或                                          │  │
│  +-------------------+  +-----------------------+  │
│  │ [取消]            │  │ [保存]                │  │
│  +-------------------+  +-----------------------+  │
│                                                      │
└──────────────────────────────────────────────────────┘
```

---

## 🎨 UI 组件设计

### 1. 模型卡片组件 (ModelCard)

```typescript
interface ModelCardProps {
  model: ModelConfig;
  onTest: (id: number) => Promise<void>;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onSetDefault: (id: number) => Promise<void>;
}

// 组件结构
<ModelCard>
  <Card.Header>
    <Title>{model.name}</Title>
    <Tag type={model.type}>{model.type}</Tag>
    <Tag provider={model.provider}>{model.provider}</Tag>
    {model.isDefault && <Tag color="green">默认</Tag>}
    {model.testPassed ? <Tag color="green">✓ 测试通过</Tag> : <Tag color="red">✗ 未测试</Tag>}
  </Card.Header>

  <Card.Body>
    <Row>
      <Col span={12}>
        <Label>模型名称:</Label>
        <Value>{model.modelName}</Value>
      </Col>
      <Col span={12}>
        <Label>温度:</Label>
        <Value>{model.temperature}</Value>
      </Col>
    </Row>
    <Row>
      <Col span={12}>
        <Label>最大令牌:</Label>
        <Value>{model.maxTokens}</Value>
      </Col>
      <Col span={12}>
        <Label>状态:</Label>
        <Value>{model.isEnabled ? '启用' : '禁用'}</Value>
      </Col>
    </Row>
    <Row>
      <Col span={24}>
        <Label>创建时间:</Label>
        <Value>{formatDate(model.createdAt)}</Value>
      </Col>
    </Row>
  </Card.Body>

  <Card.Actions>
    <Button onClick={() => onTest(model.id)}>测试</Button>
    <Button onClick={() => onEdit(model.id)}>编辑</Button>
    {!model.isDefault && (
      <Button type="primary" onClick={() => onSetDefault(model.id)}>
        设为默认
      </Button>
    )}
    <Button danger onClick={() => onDelete(model.id)}>删除</Button>
  </Card.Actions>
</ModelCard>
```

### 2. 模型类型图标映射

```typescript
const ModelTypeIcons = {
  llm: '🤖',    // 机器人
  vision: '👁️',  // 眼睛
  embed: '🔗',   // 链接
  tts: '🗣️',     // 说话
  stt: '🎙️'      // 麦克风
};

const ModelTypeColors = {
  llm: '#6366f1',    // 紫色
  vision: '#ec4899',  // 粉色
  embed: '#14b8a6',   // 青色
  tts: '#f59e0b',     // 橙色
  stt: '#10b981'      // 绿色
};

const ProviderColors = {
  openai: '#000000',
  gemini: '#4285F4',
  claude: '#FF6B6B',
  azure: '#0078D4',
  custom: '#6b7280'
};
```

### 3. 模型类型分组展示

```typescript
// 按类型分组显示
const groupedModels = {
  llm: models.filter(m => m.type === 'llm'),
  vision: models.filter(m => m.type === 'vision'),
  embed: models.filter(m => m.type === 'embed'),
  tts: models.filter(m => m.type === 'tts'),
  stt: models.filter(m => m.type === 'stt')
};

// 渲染顺序
const typeOrder = ['llm', 'vision', 'embed', 'tts', 'stt'];
const typeLabels = {
  llm: 'LLM 模型 (Large Language Models)',
  vision: 'Vision 模型 (视觉模型)',
  embed: 'Embed 模型 (嵌入模型)',
  tts: 'TTS 模型 (语音合成)',
  stt: 'STT 模型 (语音识别)'
};
```

---

## 🎯 交互流程

### 1. 添加模型流程

```
用户点击"添加模型"
    ↓
打开抽屉，显示空表单
    ↓
用户填写信息
    ↓
点击"测试并保存"
    ↓
1. 调用 TestModel API (模拟或真实)
2. 显示测试结果
3. 如果通过，调用 CreateModel API
4. 关闭抽屉，刷新列表
5. 显示成功提示

或

点击"保存"
    ↓
1. 调用 CreateModel API
2. 关闭抽屉，刷新列表
3. 显示成功提示
```

### 2. 编辑模型流程

```
用户点击"编辑"
    ↓
打开抽屉，显示现有数据
    ↓
用户修改信息
    ↓
点击"测试并保存"
    ↓
1. 调用 TestModel API
2. 显示测试结果
3. 如果通过，调用 UpdateModel API
4. 关闭抽屉，刷新列表
5. 显示成功提示
```

### 3. 删除模型流程

```
用户点击"删除"
    ↓
显示确认对话框
"确定要删除模型 'OpenAI GPT-4' 吗？"
    ↓
用户点击"确定"
    ↓
调用 DeleteModel API
    ↓
刷新列表
显示删除成功提示
```

### 4. 设置默认模型流程

```
用户点击"设为默认"
    ↓
调用 SetDefaultModel API
    ↓
后端自动：
  - 取消同类型其他模型的默认状态
  - 设置当前模型为默认
    ↓
刷新列表
显示成功提示
```

---

## 📱 响应式设计

### 桌面端 (≥ 1024px)
- 左侧导航 + 右侧内容
- 抽屉宽度: 500px
- 模型卡片: 3列网格

### 平板端 (768px - 1023px)
- 抽屉宽度: 450px
- 模型卡片: 2列网格

### 移动端 (< 768px)
- 全屏显示
- 抽屉宽度: 100%
- 模型卡片: 1列

---

## 🎨 样式建议

### 颜色方案

```css
/* 主题色 */
--primary: #6366f1;
--success: #10b981;
--warning: #f59e0b;
--danger: #ef4444;

/* 模型类型 */
--type-llm: #6366f1;
--type-vision: #ec4899;
--type-embed: #14b8a6;
--type-tts: #f59e0b;
--type-stt: #10b981;

/* 背景色 */
--bg-card: #ffffff;
--bg-hover: #f3f4f6;
--bg-disabled: #e5e7eb;
```

### 组件样式

```css
/* 模型卡片 */
.model-card {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  background: white;
  transition: all 0.2s;
}

.model-card:hover {
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  transform: translateY(-2px);
}

/* 标签 */
.tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.tag-default {
  background: #10b981;
  color: white;
}

.tag-llm {
  background: #6366f1;
  color: white;
}

.tag-vision {
  background: #ec4899;
  color: white;
}

/* 按钮 */
.btn-test {
  background: #f59e0b;
  color: white;
}

.btn-edit {
  background: #6366f1;
  color: white;
}

.btn-delete {
  background: #ef4444;
  color: white;
}

.btn-set-default {
  background: #10b981;
  color: white;
}
```

---

## 📂 文件结构

```
frontend/src/
├── pages/
│   └── Settings/
│       └── Models/
│           ├── index.tsx              # 模型列表主页面
│           ├── components/
│           │   ├── ModelList.tsx      # 模型列表组件
│           │   ├── ModelCard.tsx      # 模型卡片组件
│           │   ├── ModelDrawer.tsx    # 添加/编辑抽屉
│           │   ├── ModelForm.tsx      # 模型表单
│           │   └── ModelGroup.tsx     # 按类型分组显示
│           └── hooks/
│               └── useModels.ts       # 模型数据 Hook
└── styles/
    └── models.css                     # 模型相关样式
```

---

## 🔌 API 调用示例

```typescript
// 页面初始化
const loadModels = async () => {
  const models = await services.modelConfig.getModels();
  setModels(models);
};

// 添加模型
const handleCreate = async (formData: CreateModelConfig) => {
  const newModel = await services.modelConfig.createModel(formData);
  setModels(prev => [newModel, ...prev]);
  message.success('模型添加成功');
};

// 编辑模型
const handleUpdate = async (id: number, updates: UpdateModelConfig) => {
  const updated = await services.modelConfig.updateModel(id, updates);
  setModels(prev => prev.map(m => m.id === id ? updated : m));
  message.success('模型更新成功');
};

// 删除模型
const handleDelete = async (id: number) => {
  await services.modelConfig.deleteModel(id);
  setModels(prev => prev.filter(m => m.id !== id));
  message.success('模型删除成功');
};

// 测试模型
const handleTest = async (id: number) => {
  const result = await services.modelConfig.testModel(id);
  if (result.success) {
    message.success(result.message);
    // 更新测试状态
    setModels(prev => prev.map(m =>
      m.id === id ? { ...m, testPassed: true } : m
    ));
  } else {
    message.error(result.message);
  }
};

// 设置默认
const handleSetDefault = async (id: number) => {
  await services.modelConfig.setDefaultModel(id);
  // 更新所有同类型模型的默认状态
  const model = models.find(m => m.id === id);
  setModels(prev => prev.map(m => ({
    ...m,
    isDefault: m.type === model.type ? m.id === id : false
  })));
  message.success('已设为默认模型');
};
```

---

## 🎨 UI 设计总结

### 核心特性

1. **模型列表**
   - ✅ 按类型分组显示 (LLM, Vision, Embed, TTS, STT)
   - ✅ 每个类型有独立的卡片组
   - ✅ 卡片显示完整信息
   - ✅ 操作按钮: 测试、编辑、设为默认、删除
   - ✅ 状态标识: 默认、测试通过、启用/禁用

2. **添加/编辑抽屉**
   - ✅ 表单分组: 基本信息、API 配置、高级参数、选项
   - ✅ 模型类型下拉选择 (5种类型)
   - ✅ 提供商下拉选择 (5种提供商)
   - ✅ 温度参数滑块 (0.0 - 2.0)
   - ✅ 测试并保存功能
   - ✅ 可选的额外配置 (JSON)

3. **视觉反馈**
   - ✅ 类型图标和颜色区分
   - ✅ 提供商颜色标识
   - ✅ 默认模型高亮
   - ✅ 测试状态图标
   - ✅ 悬停效果

4. **交互体验**
   - ✅ 确认删除对话框
   - ✅ 成功/错误提示
   - ✅ 加载状态
   - ✅ 表单验证
   - ✅ 响应式布局

---

## 🚀 下一步实现

1. 创建 `frontend/src/pages/Settings/Models/` 目录
2. 实现 ModelList 页面组件
3. 实现 ModelCard 组件
4. 实现 ModelDrawer 抽屉组件
5. 实现 ModelForm 表单组件
6. 集成 services.modelConfig API
7. 添加样式和动画
8. 测试所有交互流程

---

**文档版本**: v1.0
**状态**: 设计完成，可开始实现
**最后更新**: 2026-01-05
