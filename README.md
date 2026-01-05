# SmartReconcile AI (智能银行对账系统)

<div align="center">
  <img src="build/appicon.png" width="128" height="128" alt="SmartReconcile Logo" />
  <h3>基于 LLM 的智能银行对账单解析与财务管理系统</h3>
  <p>自动化解析 PDF 对账单 · 智能提取交易明细 · 一键生成财务报表</p>
</div>

---

## 📖 项目简介

**SmartReconcile AI** 是一款专为企业财务设计的智能对账工具。它利用先进的大语言模型 (LLM) 技术，能够自动识别并解析非结构化的银行对账单（PDF/图片），从中提取关键的交易流水，并自动与企业的实际扣费记录进行比对，极大地减少了人工核对的工作量与错误率。

本系统采用 **Wails** (Go + React) 架构，兼具桌面应用的本地高性能与 Web 前端的灵活性。

## ✨ 核心功能

- **📊 智能工作台**: 实时概览月度收支、待处理单据及系统预警
- **📑 自动化单据解析**: 支持 PDF/Image 上传，AI 自动识别交易明细
- **💰 预收与实扣管理**: 自动归集银行流水，管理实际扣费记录
- **⚖️ 智能对账**: 自动生成资金矩阵，自动标记异常数据
- **📈 财务报表**: 自定义账期生成报表，支持 Excel 导出
- **🏢 档案管理**: 自动建立和维护企业基础档案库
- **🤖 AI 模型配置**: Dify 风格配置界面，支持多模型管理

## 🛠 技术栈

### Frontend (前端)
- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 6
- **UI Library**: Tailwind CSS + Lucide React
- **Charting**: Recharts
- **Architecture**: Service Layer + Factory Pattern

### Backend (后端)
- **Framework**: Wails v2 (Go)
- **Database**: SQLite + GORM
- **ORM**: GORM

## 📂 目录结构

```
SmartReconcile/
├── app.go                          # Wails 主应用 (委托模式)
├── main.go                         # 程序入口
├── wails.json                      # Wails 配置
├── frontend/                       # 前端代码
│   ├── components/ui/              # 通用 UI 组件 (Drawer, etc.)
│   ├── pages/Settings/Models/      # AI 模型配置页面
│   │   ├── index.tsx               # 主页面 (列表)
│   │   └── components/             # 子组件
│   │       ├── ModelCard.tsx       # 横向卡片
│   │       ├── ModelDrawer.tsx     # 抽屉表单
│   │       └── ModelGroup.tsx      # 分组容器
│   ├── services/                   # 服务层
│   │   ├── interfaces/             # 接口定义
│   │   ├── impl/                   # 真实实现 (Wails)
│   │   ├── mock/                   # Mock 实现
│   │   └── factory.ts              # 工厂 (USE_MOCK=false)
│   └── types.ts                    # TypeScript 类型
├── internal/                       # Go 后端
│   ├── models/                     # 数据模型
│   │   └── model_config.go         # AI 模型配置
│   ├── storage/                    # 存储层
│   │   ├── database.go             # 数据库管理
│   │   └── config.go               # 配置管理
│   ├── services/                   # 业务服务
│   │   └── model_config.go         # 模型配置服务
│   └── handlers/                   # 处理器层
│       └── model_config_handler.go # 模型配置处理器
└── docs/                           # 文档 (10 个核心文档)
    ├── QUICK_START.md              # 快速启动指南
    └── docs/
        ├── README.md               # 文档索引
        ├── 01_requirements.md      # 需求文档
        ├── 02_architecture.md      # 架构设计
        ├── 03_storage.md           # 存储层
        ├── 04_config.md            # 配置系统
        ├── 05_model_ui_design.md   # AI 模型 UI 设计
        ├── 06_model_api.md         # API 参考
        ├── 07_model_usage.md       # 使用说明
        ├── 08_model_fixes.md       # UI 修复
        └── 09_complete_summary.md  # 完整总结
```

## 🚀 快速开始

### 1. 启动应用
```bash
cd /home/fzxs/workspaces/demo/SmartReconcile
wails dev -tags webkit2_41
```

### 2. 访问页面
- 打开: http://localhost:5173/
- 导航: 设置 → AI 模型配置

### 3. 添加模型
- 点击"添加模型"按钮
- 填写表单 (类型/提供商/API Key/模型名)
- 点击"创建"

## 📚 文档导航

### 快速开始
- **[QUICK_START.md](QUICK_START.md)** - 3 步启动指南
- **[docs/README.md](docs/README.md)** - 文档索引

### 核心文档
| 编号 | 文档 | 说明 |
|------|------|------|
| 01 | [01_requirements.md](docs/01_requirements.md) | 需求文档 |
| 02 | [02_architecture.md](docs/02_architecture.md) | 架构设计 (19 个图) |
| 03 | [03_storage.md](docs/03_storage.md) | 存储层设计 |
| 04 | [04_config.md](docs/04_config.md) | 配置系统 |
| 05 | [05_model_ui_design.md](docs/05_model_ui_design.md) | AI 模型 UI 设计 |
| 06 | [06_model_api.md](docs/06_model_api.md) | API 参考 |
| 07 | [07_model_usage.md](docs/07_model_usage.md) | 使用说明 |
| 08 | [08_model_fixes.md](docs/08_model_fixes.md) | UI 修复 |
| 09 | [09_complete_summary.md](docs/09_complete_summary.md) | 完整总结 |

## 🎯 AI 模型配置功能

### 已实现
- ✅ **Dify 风格 UI**: 模型列表 + 右侧抽屉
- ✅ **横向布局**: 一行一个模型,操作在右侧
- ✅ **禁止背景关闭**: 防止误操作
- ✅ **自动命名**: 根据类型/提供商/模型名自动生成
- ✅ **完整 CRUD**: 创建/读取/更新/删除/测试
- ✅ **数据持久化**: SQLite 本地存储
- ✅ **类型安全**: Go ↔ TypeScript 双向同步

### 支持的模型类型
- 🤖 LLM - 大语言模型
- 👁️ Vision - 视觉模型
- 🔗 Embed - 嵌入模型
- 🗣️ TTS - 语音合成
- 🎙️ STT - 语音识别

### 支持的提供商
- OpenAI
- Gemini
- Claude
- Azure
- Custom

## 🏗️ 架构设计

```
前端组件 → Service → Wails Bindings → Handler → Service → Storage → SQLite
```

### 分层架构
1. **UI 层**: React 组件 (列表/抽屉/卡片)
2. **Service 层**: TypeScript 接口 + 实现
3. **Wails 桥接**: Go ↔ TypeScript 通信
4. **Handler 层**: 请求分发 (委托模式)
5. **Service 层**: 业务逻辑
6. **Storage 层**: 数据访问 (GORM)
7. **Database**: SQLite

## 📊 项目状态

| 模块 | 状态 | 说明 |
|------|------|------|
| 需求分析 | ✅ | 完成 |
| 架构设计 | ✅ | 完成 |
| 存储层 | ✅ | SQLite + GORM |
| 配置系统 | ✅ | INI 文件 |
| AI 模型 UI | ✅ | Dify 风格 |
| 后端实现 | ✅ | 完整 CRUD |
| 前端实现 | ✅ | 真实服务 |
| **总计** | **100%** | **✅ 已完成** |

## 🔑 关键技术点

### 1. 工厂模式切换
```typescript
// frontend/services/factory.ts
const USE_MOCK = false;  // 切换 Mock/Real

class ServiceFactory {
  get modelConfig(): IModelConfigService {
    return USE_MOCK
      ? new MockModelConfigService()
      : new ModelConfigServiceImpl();
  }
}
```

### 2. 抽屉增强
```typescript
// components/ui/Drawer.tsx
<Drawer
  isOpen={open}
  onClose={onClose}
  closeOnOverlayClick={false}  // 禁止背景关闭
>
```

### 3. 横向布局
```typescript
// ModelCard.tsx
<div className="flex items-center justify-between gap-4 p-4 border rounded-lg">
  {/* 左侧: 模型信息 */}
  <div className="flex items-center gap-4 flex-1 min-w-0">...</div>
  {/* 右侧: 操作按钮 */}
  <div className="flex items-center gap-2 flex-shrink-0">...</div>
</div>
```

## 📝 验证结果

### 编译检查
```bash
$ npx tsc --noEmit
✅ 无错误

$ go build -tags webkit2_41 ./...
✅ 成功

$ npm run build
✅ built in 3.44s
```

### 功能检查
- ✅ 模型列表显示 (横向布局)
- ✅ 添加模型 (抽屉滑出)
- ✅ 编辑模型 (预填数据)
- ✅ 删除模型 (确认对话框)
- ✅ 设置默认 (同类型替换)
- ✅ 测试模型 (模拟测试)
- ✅ 搜索过滤 (实时)
- ✅ 自动命名 (根据字段)
- ✅ 数据持久化 (SQLite)

## 📞 需要帮助?

1. 查看 **[QUICK_START.md](QUICK_START.md)** 启动应用
2. 查看 **[docs/09_complete_summary.md](docs/09_complete_summary.md)** 了解实现
3. 查看 **[docs/README.md](docs/README.md)** 浏览所有文档

---

**最后更新**: 2026-01-05
**版本**: v1.0.0
**状态**: ✅ 完成,可启动测试
