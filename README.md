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

- **📊 智能工作台**: 实时概览月度收支、待处理单据及系统预警，掌握财务全局。
- **📑 自动化单据解析**:
  - 支持拖拽上传银行对账单 (PDF/Image)。
  - 利用 AI 自动识别表头账户信息及表体交易明细。
- **💰 预收与实扣管理**:
  - **预收停车费**: 自动归集银行流水中的贷方（收入）记录。
  - **实扣停车费**: 支持批量导入或手动录入实际消费扣费记录。
- **⚖️ 智能对账**:
  - 自动生成按“公司+月份”聚合的资金矩阵。
  - 自动计算期初/期末余额，通过红点标记异常数据。
- **📈 财务报表**: 自定义账期生成月度/季度财务报表，支持一键导出 Excel。
- **🏢 档案管理**: 自动建立和维护合作企业的基础档案库。

## 🛠 技术栈

### Frontend (前端)
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite 6
- **UI Library**: Tailwind CSS + Lucide React
- **Charting**: Recharts
- **Architecture**: MVVM-like (Service Layer + React Hooks)

### Backend (后端 / Runtime)
- **Framework**: Wails v2 (Go)
- **Database**: *(当前版本主要基于文件解析，后续计划集成 SQLite/BadgerDB)*
- **AI Integration**: OpenAI API / Google Gemini API (通过 Go 后端转发或前端直接调用)

## 📂 目录结构

```
SmartReconcile/
├── app.go              # Wails 后端主逻辑 (App 结构体)
├── main.go             # 程序入口
├── wails.json          # Wails 项目配置
├── frontend/           # 前端源代码 (无 src 目录，直接位于根下)
│   ├── components/     # UI 组件 (Layout, Drawer, Charts...)
│   ├── contexts/       # React Context (Auth, Alert, Help...)
│   ├── pages/          # 页面组件 (Dashboard, StatementList...)
│   ├── services/       # 业务逻辑层 (Service Interface & Implementation)
│   │   ├── interfaces/ # 接口定义
│   │   ├── mock/       # Mock 实现 (用于 UI 开发/演示)
│   │   ├── impl/       # 真实实现 (调用 Wails 后端)
│   │   └── factory.ts  # 服务工厂 (根据环境切换 Mock/Impl)
│   └── types.ts        # 全局 TypeScript 类型定义
└── build/              # 构建产物与资源
```

## 🚀 快速开始

### 环境要求
- **Go**: 1.18+
- **Node.js**: 16+
- **NPM**: 8+
- **Wails**: `go install github.com/wailsapp/wails/v2/cmd/wails@latest`

### 开发模式 (Dev)

1.  **克隆项目**
    ```bash
    git clone https://github.com/your-repo/SmartReconcile.git
    cd SmartReconcile
    ```

2.  **安装依赖**
    ```bash
    # 进入前端目录安装依赖
    cd frontend
    npm install
    cd ..
    ```

3.  **运行开发服务器**
    ```bash
    # 在项目根目录运行
    wails dev
    ```
    *注意：如果是 Linux 系统且使用 WebKit2GTK，可能需要添加 tags:*
    ```bash
    wails dev -tags webkit2_41
    ```

### Mock 模式说明
本项目前端采用了 **Service Factory** 架构。目前默认配置为 **Mock 模式**，这意味着即使没有 Go 后端环境，也可以直接通过 `npm run dev` 在浏览器中运行纯前端版本进行演示。

```bash
# 纯前端预览 (Mock 数据)
cd frontend
npm run dev
```

## 🏗️ 架构设计

前端采用了明确的 **分层架构**：

1.  **View (UI)**: React 组件仅负责展示和用户交互，不包含复杂业务逻辑。
2.  **Service Interface**: 定义了所有业务模块的标准操作 (`frontend/services/interfaces`).
3.  **Service Implementation**:
    - `mock/`: 返回模拟数据，模拟网络延迟，用于快速开发和演示。
    - `impl/`: 实际调用 `window.go.main.App` 方法与后端通信。
4.  **Factory**: `services/factory.ts` 负责根据配置决定实例化 Mock 服务还是 Impl 服务。

这种设计使得我们在后端 API 尚未就绪时，可以并行开发完善的前端功能，并在后续无缝切换到真实后端。

## 📝 待办事项 (TODO)

- [ ] 完成 Go 后端的文件解析逻辑 (PDF 解析)。
- [ ] 实现 `services/impl` 中的 Wails 调用。
- [ ] 集成 SQLite 本地数据库。
- [ ] 完善 AI Prompt 优化解析准确率。

## 📄 License

MIT
