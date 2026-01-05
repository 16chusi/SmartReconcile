# 02_Architecture Overview (项目架构概览)

<details>
<summary>📖 目录 (点击展开)</summary>

## 目录

- [1. 项目概述](#1-项目概述)
- [2. 整体架构设计](#2-整体架构设计)
  - [2.1 分层架构图](#21-分层架构图)
  - [2.2 数据流向图](#22-数据流向图)
  - [2.3 核心设计模式示意图](#23-核心设计模式示意图)
  - [2.4 文件解析流程图](#24-文件解析流程图)
  - [2.5 对账业务流程图](#25-对账业务流程图)
  - [2.6 Mock vs Impl 切换流程](#26-mock-vs-impl-切换流程)
  - [2.7 核心设计模式](#27-核心设计模式)
- [3. 核心服务模块详解](#3-核心服务模块详解)
  - [3.1 服务模块总览](#31-服务模块总览)
  - [3.2 详细接口定义](#32-详细接口定义)
- [4. 数据类型定义](#4-数据类型定义)
  - [4.1 核心业务实体](#41-核心业务实体)
- [5. 核心业务流程](#5-核心业务流程)
  - [5.1 文件解析与 AI 处理流程](#51-文件解析与-ai-处理流程)
  - [5.2 Mock vs Impl 切换流程](#52-mock-vs-impl-切换流程)
  - [5.3 对账业务流程](#53-对账业务流程)
  - [5.4 数据流向全景图](#54-数据流向全景图)
  - [5.5 核心服务调用链](#55-核心服务调用链)
  - [5.6 AI 解析详细流程](#56-ai-解析详细流程)
  - [5.7 对账矩阵生成流程](#57-对账矩阵生成流程)
  - [5.8 数据备份与恢复流程](#58-数据备份与恢复流程)
  - [5.9 Mock 开发工作流](#59-mock-开发工作流)
  - [5.10 生产切换工作流](#510-生产切换工作流)
- [6. 页面路由映射](#6-页面路由映射)
  - [6.1 路由与页面组件](#61-路由与页面组件)
  - [6.2 页面功能概览](#62-页面功能概览)
- [7. 开发模式与环境](#7-开发模式与环境)
  - [7.1 开发环境配置](#71-开发环境配置)
  - [7.2 启动命令](#72-启动命令)
  - [7.3 Mock 模式说明](#73-mock-模式说明)
- [8. 数据流向](#8-数据流向)
  - [8.1 用户操作 → 数据展示](#81-用户操作--数据展示)
  - [8.2 AI 解析数据流](#82-ai-解析数据流)
- [9. 安全与数据管理](#9-安全与数据管理)
  - [9.1 敏感数据处理](#91-敏感数据处理)
  - [9.2 数据管理功能](#92-数据管理功能)
- [10. 开发状态与待办](#10-开发状态与待办)
  - [10.1 已完成 ✅](#101-已完成-)
  - [10.2 待开发 ⏳](#102-待开发-)
  - [10.3 技术债务](#103-技术债务)
- [11. 参考资料](#11-参考资料)
  - [11.1 文档索引](#111-文档索引)
  - [11.2 外部资源](#112-外部资源)
- [12. 快速开始指南](#12-快速开始指南)
  - [12.1 环境要求](#121-环境要求)
  - [12.2 启动项目](#122-启动项目)
  - [12.3 纯前端预览 (Mock 模式)](#123-纯前端预览-mock-模式)
  - [12.4 开发工作流](#124-开发工作流)
- [13. 架构优势总结](#13-架构优势总结)
  - [13.1 设计亮点](#131-设计亮点)
  - [13.2 开发效率](#132-开发效率)

</details>

---

## 1. 项目概述

**项目名称**: SmartReconcile AI (智能银行对账单管理系统)

**核心价值**: 基于 LLM (大语言模型) 技术，实现银行对账单的自动化解析、智能提取交易明细、自动对账及财务报表生成。

**技术栈**:
- **前端**: React 18 + TypeScript + Tailwind CSS + Vite 6
- **运行时**: Wails v2 (Go + WebView2)
- **AI 服务**: OpenAI API / Google Gemini API
- **数据存储**: 本地文件系统 (规划中: SQLite/BadgerDB)

---

## 2. 整体架构设计

### 2.1 分层架构图

```mermaid
graph TB
    subgraph "View Layer"
        A[React Components]
        A1[Dashboard]
        A2[Statements]
        A3[Files]
        A4[Transactions]
        A5[Settings]
        A --> A1
        A --> A2
        A --> A3
        A --> A4
        A --> A5
        style A fill:#e1f5ff,stroke:#007acc,stroke-width:2px
    end

    subgraph "Service Layer"
        B[ServiceFactory]
        B1[USE_MOCK = true]
        B2[工厂模式]
        B --> B1
        B --> B2
        style B fill:#fff2cc,stroke:#f57c00,stroke-width:2px
    end

    subgraph "Implementation Layer"
        C[Mock Implementation]
        D[Real Implementation]
        C1[MockAuthService]
        C2[MockStatementService]
        C3[... 10个模块]
        D1[AuthServiceImpl]
        D2[StatementServiceImpl]
        D3[... 10个模块]
        C --> C1
        C --> C2
        C --> C3
        D --> D1
        D --> D2
        D --> D3
        style C fill:#e8f5e9,stroke:#4caf50,stroke-width:2px
        style D fill:#fce4ec,stroke:#e91e63,stroke-width:2px
    end

    subgraph "Runtime Layer"
        E[Wails Runtime]
        E1[Go Backend]
        E2[AI Integration]
        E3[PDF Parser]
        E --> E1
        E --> E2
        E --> E3
        style E fill:#f3e5f5,stroke:#9c27b0,stroke-width:2px
    end

    A --> B
    B --> C
    B --> D
    C --> E
    D --> E
```

### 2.2 数据流向图

```mermaid
flowchart TD
    User[用户操作] --> Component[React 组件]
    Component --> Service[services.module.method]
    Service --> Factory[ServiceFactory]

    Factory -->|USE_MOCK=true| Mock[Mock 实现]
    Factory -->|USE_MOCK=false| Impl[Impl 实现]

    Mock -->|Promise.resolve| Data1[模拟数据]
    Impl -->|window.go.main.App| Wails[Wails Go 后端]

    Wails -->|AI 解析| AI[OpenAI/Gemini]
    Wails -->|文件操作| File[本地文件系统]
    Wails -->|数据查询| DB[(数据库)]

    AI --> Result1[JSON 结构]
    File --> Result2[文件对象]
    DB --> Result3[业务数据]

    Result1 --> Wails
    Result2 --> Wails
    Result3 --> Wails

    Wails -->|返回结果| Impl
    Mock -->|返回结果| Data1

    Impl --> Promise1[Promise]
    Data1 --> Promise2[Promise]

    Promise1 --> Component
    Promise2 --> Component

    Component -->|setState| UI[UI 更新]
```

### 2.3 核心设计模式示意图

```mermaid
classDiagram
    class IAuthService {
        <<interface>>
        +login(credentials) Promise<User>
        +logout() Promise<void>
        +getCurrentUser() Promise<User | null>
        +changePassword(params) Promise<Object>
    }

    class MockAuthService {
        +login(credentials) Promise<User>
        +logout() Promise<void>
        +getCurrentUser() Promise<User | null>
        +changePassword(params) Promise<Object>
    }

    class AuthServiceImpl {
        +login(credentials) Promise<User>
        +logout() Promise<void>
        +getCurrentUser() Promise<User | null>
        +changePassword(params) Promise<Object>
    }

    class ServiceFactory {
        -USE_MOCK: boolean
        +get auth(): IAuthService
        +get dashboard(): IDashboardService
        +get statement(): IStatementService
    }

    class ReactComponent {
        +services: ServiceFactory
        +callAuth()
    }

    IAuthService <|.. MockAuthService : implements
    IAuthService <|.. AuthServiceImpl : implements
    ServiceFactory --> IAuthService : creates
    ReactComponent --> ServiceFactory : uses
```

### 2.4 文件解析流程图

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant ServiceFactory
    participant Wails
    participant AI
    participant Storage

    User->>Frontend: 上传 PDF/图片
    Frontend->>ServiceFactory: services.file.uploadFile(file)
    ServiceFactory->>Wails: window.go.main.App.UploadFile(file)

    Wails->>Storage: 保存原始文件
    Wails->>AI: 调用 OpenAI/Gemini
    AI-->>Wails: 返回 JSON 结构

    Wails->>Storage: 存储解析结果
    Wails-->>ServiceFactory: 返回 StatementFile
    ServiceFactory-->>Frontend: Promise<StatementFile>
    Frontend-->>User: 显示解析详情
```

### 2.5 对账业务流程图

```mermaid
flowchart TD
    Start[开始对账] --> Input1[银行流水数据]
    Start --> Input2[实扣消费数据]

    Input1 --> Process1[按公司+月份聚合]
    Input2 --> Process1

    Process1 --> Calc1[计算预缴金额]
    Process1 --> Calc2[计算实扣金额]
    Process1 --> Calc3[计算期初余额]

    Calc1 --> Matrix[生成对账矩阵]
    Calc2 --> Matrix
    Calc3 --> Matrix

    Matrix --> Calc4[期末余额 = 期初 + 预缴 - 实扣]

    Calc4 --> Check{余额是否异常?}

    Check -->|是| Alert[标记红点预警]
    Check -->|否| Normal[正常数据]

    Alert --> Export[导出 Excel]
    Normal --> Export

    Export --> End[完成]
```

### 2.6 Mock vs Impl 切换流程

```mermaid
flowchart LR
    Config[factory.ts 配置]

    Config --> Decision{USE_MOCK?}

    Decision -->|true| Mock[Mock 实现]
    Decision -->|false| Impl[Impl 实现]

    Mock --> Data1[模拟数据]
    Impl --> Wails[Wails Go 后端]

    Data1 --> Promise1[Promise.resolve]
    Wails --> Promise2[window.go.main.App]

    Promise1 --> Component[React 组件]
    Promise2 --> Component

    style Config fill:#fff2cc
    style Mock fill:#e8f5e9
    style Impl fill:#fce4ec
```

### 2.7 核心设计模式

#### **工厂模式 (Factory Pattern)**
```typescript
// frontend/services/factory.ts
class ServiceFactory {
  get auth(): IAuthService {
    return USE_MOCK ? new MockAuthService() : new AuthServiceImpl();
  }
  // ... 其他服务
}
export const services = new ServiceFactory();
```

#### **依赖倒置原则 (Dependency Inversion)**
- **高层模块** (React 组件) 依赖 **抽象接口** (IAuthService)
- **低层模块** (Mock/Impl) 实现 **抽象接口**
- **工厂** 负责依赖注入和对象创建

#### **接口隔离原则 (Interface Segregation)**
- 10 个独立的服务接口，每个接口职责单一
- 组件只依赖需要的接口，不依赖全局大对象

---

## 3. 核心服务模块详解

### 3.1 服务模块总览

| 模块 | 接口名 | 文件位置 | 核心职责 |
|------|--------|----------|----------|
| **1. 认证** | `IAuthService` | `services/interfaces/index.ts` | 用户登录/登出/会话管理 |
| **2. 工作台** | `IDashboardService` | 同上 | KPI 指标 & 趋势分析 |
| **3. 对账** | `IStatementService` | 同上 | **核心业务** - 对账矩阵视图 |
| **4. 单据文件** | `IFileService` | 同上 | 文件上传 & AI 解析管理 |
| **5. 交易流水** | `ITransactionService` | 同上 | 银行流水查询与统计 |
| **6. 实扣消费** | `IBillingService` | 同上 | 实际扣费记录管理 |
| **7. 公司管理** | `ICompanyService` | 同上 | 企业档案维护 |
| **8. 报表** | `IReportService` | 同上 | 财务报表生成与导出 |
| **9. 预警** | `IAlertService` | 同上 | 系统异常与消息处理 |
| **10. 配置** | `IConfigService` | 同上 | AI 模型 & 系统设置 |

### 3.2 详细接口定义

#### **3.2.1 认证服务 (AuthService)**
```typescript
interface IAuthService {
  login(credentials: LoginCredentials): Promise<User>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<User | null>;
  changePassword(params: ChangePasswordParams): Promise<{ success: boolean; message: string }>;
}
```

#### **3.2.2 工作台服务 (DashboardService)**
```typescript
interface IDashboardService {
  getStats(): Promise<DashboardStats>;  // KPI 卡片数据
  getTrendData(year: number): Promise<{ name: string; income: number; expense: number }[]>;
}
```

#### **3.2.3 对账服务 (StatementService) - 核心**
```typescript
interface IStatementService {
  // 获取按公司聚合的对账矩阵
  getMonthlySummaries(year: number, searchQuery?: string): Promise<MonthlySummary[]>;

  // 获取特定公司年度详情
  getCompanyStatementDetail(companyId: string, year: number): Promise<MonthlySummary | null>;

  // 导出 Excel
  exportStatements(year: number, type: ('prepaid' | 'consumption' | 'balance')[]): Promise<void>;
}
```

#### **3.2.4 单据文件服务 (FileService)**
```typescript
interface IFileService {
  getFiles(searchQuery?: string): Promise<StatementFile[]>;
  uploadFile(file: File): Promise<StatementFile>;  // 触发 AI 解析
  deleteFile(id: string): Promise<void>;
  getFileDetail(id: string): Promise<StatementFile | null>;
  reparseFile(id: string): Promise<StatementFile>;  // 重新解析
}
```

#### **3.2.5 交易流水服务 (TransactionService)**
```typescript
interface ITransactionService {
  getTransactions(filter: {
    startDate?: string;
    endDate?: string;
    type?: string;
    search?: string;
  }): Promise<BankTransaction[]>;

  getTransactionSummary(filter: any): Promise<{ debit: number; credit: number }>;
}
```

#### **3.2.6 实扣消费服务 (BillingService)**
```typescript
interface IBillingService {
  getBillingData(year: number, searchQuery?: string): Promise<MonthlySummary[]>;

  addManualEntry(entry: {
    companyName: string;
    date: string;
    amount: number;
    description?: string;
  }): Promise<boolean>;

  importBillingFile(file: File): Promise<{ success: boolean; count: number }>;
}
```

#### **3.2.7 公司管理服务 (CompanyService)**
```typescript
interface ICompanyService {
  getCompanies(searchQuery?: string): Promise<Company[]>;
  getCompanyById(id: string): Promise<Company | null>;
  createCompany(company: Omit<Company, 'id' | 'createdAt'>): Promise<Company>;
  updateCompany(id: string, company: Partial<Company>): Promise<Company>;
  deleteCompany(id: string): Promise<void>;
}
```

#### **3.2.8 报表服务 (ReportService)**
```typescript
interface IReportService {
  getFinancialReport(range: {
    startYear: number;
    startMonth: number;
    endYear: number;
    endMonth: number;
  }, searchQuery?: string): Promise<FinancialReportItem[]>;

  exportReport(range: any): Promise<void>;
}
```

#### **3.2.9 预警服务 (AlertService)**
```typescript
interface IAlertService {
  getAlerts(status?: 'pending' | 'resolved'): Promise<SystemAlert[]>;
  markAsResolved(id: string): Promise<void>;
  getUnreadCount(): Promise<number>;
}
```

#### **3.2.10 配置服务 (ConfigService)**
```typescript
interface IConfigService {
  getLLMConfig(): Promise<LLMConfig>;
  saveLLMConfig(config: LLMConfig): Promise<void>;
  getAppConfig(): Promise<AppConfig>;
  saveAppConfig(config: AppConfig): Promise<void>;
  backupData(): Promise<Blob>;
  clearData(): Promise<void>;
}
```

---

## 4. 数据类型定义

### 4.1 核心业务实体

#### **银行交易流水 (BankTransaction)**
```typescript
interface BankTransaction {
  id: string;
  fileId: string;              // 溯源到原始文件
  date: string;                // YYYY-MM-DD
  type: string;                // 交易类型: "转账收入", "网上支付"
  amount: number;              // 金额
  direction: 'debit' | 'credit'; // 借/贷
  balance: number;             // 余额
  description: string;         // 摘要
  oppositeAccountName: string; // 对方户名 (用于识别公司)
  voucherNo: string;           // 凭证号
  referenceNo?: string;        // 银行参考号
}
```

#### **月度对账汇总 (MonthlySummary) - 核心数据结构**
```typescript
interface MonthlySummary {
  id: string;
  companyName: string;
  year: number;
  data: { [month: number]: number };  // 1-12月数据映射
  total: number;                      // 年度总计
}
```

#### **对账单文件 (StatementFile)**
```typescript
interface StatementFile {
  id: string;
  fileName: string;
  uploadDate: string;
  status: 'processing' | 'completed' | 'error';
  recordCount: number;

  // 解析的表头信息
  bankName?: string;
  accountName?: string;
  accountNo?: string;
  currency?: string;
  periodStart?: string;
  periodEnd?: string;
  previousBalance?: number;

  // 解析的表尾汇总
  debitTotal?: number;
  creditTotal?: number;
  closingBalance?: number;
}
```

#### **财务报表项 (FinancialReportItem)**
```typescript
interface FinancialReportItem {
  companyId: string;
  companyName: string;
  month: string;                // YYYY-MM
  openingBalance: number;       // 期初余额
  prepaidAmount: number;        // 预缴 (银行贷方)
  deductedAmount: number;       // 实扣 (消费)
  closingBalance: number;       // 期末余额 = 期初 + 预缴 - 实扣
}
```

#### **公司档案 (Company)**
```typescript
interface Company {
  id: string;
  name: string;
  shortName?: string;           // 公司简称
  taxId?: string;               // 纳税人识别号
  contactPerson?: string;       // 联系人
  phone?: string;               // 电话
  address?: string;             // 地址
  createdAt: string;
}
```

#### **系统预警 (SystemAlert)**
```typescript
interface SystemAlert {
  id: string;
  title: string;
  message: string;
  type: 'warning' | 'error' | 'info' | 'success';
  time: string;
  status: 'pending' | 'resolved';
  companyId?: string;           // 可选的公司关联
}
```

#### **AI 配置 (LLMConfig)**
```typescript
interface LLMConfig {
  provider: 'openai' | 'gemini' | 'custom';
  apiKey: string;
  baseUrl: string;
  modelName: string;
}
```

#### **应用配置 (AppConfig)**
```typescript
interface AppConfig {
  language: string;
  theme: 'light' | 'dark' | 'system';
  notifications: boolean;
}
```

---

## 5. 核心业务流程

### 5.1 文件解析与 AI 处理流程

```mermaid
flowchart TD
    Start[用户上传 PDF/图片] --> Service[FileService.uploadFile(file)]
    Service --> Wails[Wails Go 后端接收文件]
    Wails --> AI[调用 AI 服务]

    subgraph "AI 解析文档结构"
        AI --> Header[提取表头信息]
        AI --> Detail[提取交易明细]
        AI --> Footer[提取表尾汇总]

        Header --> H1[银行名称]
        Header --> H2[账号]
        Header --> H3[余额等]

        Detail --> D1[日期]
        Detail --> D2[金额]
        Detail --> D3[摘要]
        Detail --> D4[对方户名]

        Footer --> F1[借贷总额]
        Footer --> F2[期末余额]
    end

    AI --> Storage[存储解析结果到本地]
    Storage --> Return[返回 StatementFile 对象]
    Return --> Display[前端展示解析详情]

    style Start fill:#e1f5ff
    style Display fill:#fff2cc
```

### 5.2 Mock vs Impl 切换流程

```mermaid
flowchart TD
    Config[factory.ts: const USE_MOCK = true]
    Config --> Decision{USE_MOCK?}

    Decision -->|true| Mock[Mock 实现]
    Decision -->|false| Impl[Impl 实现]

    Mock --> MockData[返回模拟数据]
    Impl --> Wails[调用 Wails Go]

    MockData --> Promise1[Promise.resolve(mockData)]
    Wails --> Promise2[window.go.main.App.*]

    Promise1 --> Component[React 组件]
    Promise2 --> Component

    Component --> UI[UI 渲染]

    style Config fill:#fff2cc
    style Mock fill:#e8f5e9
    style Impl fill:#fce4ec
```

### 5.3 对账业务流程

```mermaid
flowchart TD
    Start[开始对账] --> Data1[银行流水数据]
    Start --> Data2[实扣消费数据]

    Data1 --> Process[按公司+月份聚合]
    Data2 --> Process

    Process --> Calc1[计算预缴金额]
    Process --> Calc2[计算实扣金额]
    Process --> Calc3[计算期初余额]

    Calc1 --> Matrix[生成对账矩阵]
    Calc2 --> Matrix
    Calc3 --> Matrix

    Matrix --> Calc4[期末余额 = 期初 + 预缴 - 实扣]

    Calc4 --> Check{余额是否异常?}

    Check -->|是| Alert[标记红点预警]
    Check -->|否| Normal[正常数据]

    Alert --> Export[导出 Excel]
    Normal --> Export

    Export --> End[完成]

    style Start fill:#e1f5ff
    style Export fill:#fff2cc
    style End fill:#c8e6c9
```

### 5.4 数据流向全景图

```mermaid
flowchart TD
    User[用户操作]

    User --> Component[React 组件]
    Component --> Hook[useState/useEffect]

    Hook --> Call[services.module.method(params)]
    Call --> Factory[ServiceFactory]

    Factory --> Decision{USE_MOCK?}

    Decision -->|true| Mock[Mock 实现]
    Decision -->|false| Impl[Impl 实现]

    Mock --> MockData[模拟数据]
    MockData --> Promise1[Promise.resolve]

    Impl --> Wails[window.go.main.App]
    Wails --> Go[Go 后端]

    subgraph "Go 后端处理"
        Go --> AI[AI 解析]
        Go --> File[文件操作]
        Go --> DB[数据库查询]
    end

    AI --> Result1[JSON]
    File --> Result2[文件对象]
    DB --> Result3[数据记录]

    Result1 --> Go
    Result2 --> Go
    Result3 --> Go

    Go --> Return[返回结果]
    Return --> Promise2[Promise]

    Promise1 --> State[更新状态]
    Promise2 --> State

    State --> Render[UI 重新渲染]
    Render --> User

    style User fill:#e1f5ff
    style Mock fill:#e8f5e9
    style Impl fill:#fce4ec
    style Go fill:#f3e5f5
```

### 5.5 核心服务调用链

```mermaid
sequenceDiagram
    participant Page as React Page
    participant Factory as ServiceFactory
    participant Mock as Mock Service
    participant Impl as Impl Service
    participant Wails as Wails Go
    participant AI as AI Service
    participant Storage as Storage

    Page->>Factory: services.statement.getMonthlySummaries(2024)
    Factory->>Factory: USE_MOCK = true?

    alt USE_MOCK = true
        Factory->>Mock: 调用 MockStatementService
        Mock->>Storage: 读取模拟数据
        Storage-->>Mock: 返回数据
        Mock-->>Factory: Promise<MonthlySummary[]>
    else USE_MOCK = false
        Factory->>Impl: 调用 StatementServiceImpl
        Impl->>Wails: window.go.main.App.GetMonthlySummaries(2024)
        Wails->>AI: 解析 PDF/查询数据库
        AI-->>Wails: 返回结构化数据
        Wails-->>Impl: 返回结果
        Impl-->>Factory: Promise<MonthlySummary[]>
    end

    Factory-->>Page: 返回数据
    Page->>Page: setState 更新 UI
```

### 5.6 AI 解析详细流程

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Wails
    participant Parser
    participant LLM
    participant Storage

    User->>Frontend: 上传银行对账单 PDF
    Frontend->>Wails: services.file.uploadFile(file)

    Wails->>Parser: 读取 PDF 文件
    Parser->>LLM: 构造 Prompt + PDF 内容

    Note over LLM: Prompt 示例:<br/>"请解析这个银行对账单，提取：<br/>1. 表头：银行名称、账号、余额<br/>2. 交易明细：日期、金额、摘要、对方户名<br/>3. 返回 JSON 格式"

    LLM-->>Parser: JSON 结构化数据
    Parser->>Storage: 保存到本地文件/DB
    Storage-->>Wails: 保存成功
    Wails-->>Frontend: 返回 StatementFile 对象
    Frontend-->>User: 显示解析详情

    Note over Frontend: 用户可查看：<br/>- 账户信息<br/>- 交易明细列表<br/>- 原始文件预览
```

### 5.7 对账矩阵生成流程

```mermaid
flowchart TD
    Start[开始] --> Query1[查询银行流水]
    Start --> Query2[查询实扣消费]

    Query1 --> Filter1[按公司分组]
    Query2 --> Filter2[按公司分组]

    Filter1 --> Group1[按月份聚合]
    Filter2 --> Group2[按月份聚合]

    Group1 --> Merge[合并数据]
    Group2 --> Merge

    Merge --> Calc1[预缴总额 = sum(贷方)]
    Merge --> Calc2[实扣总额 = sum(消费)]
    Merge --> Calc3[期初余额]

    Calc1 --> Matrix[生成矩阵]
    Calc2 --> Matrix
    Calc3 --> Matrix

    Matrix --> Calc4[期末余额 = 期初 + 预缴 - 实扣]

    Calc4 --> Check{余额 < 0?}

    Check -->|是| Alert[标记异常]
    Check -->|否| Normal[正常]

    Alert --> Export[导出 Excel]
    Normal --> Export

    Export --> End[完成]

    style Start fill:#e1f5ff
    style Export fill:#fff2cc
    style End fill:#c8e6c9
```

### 5.8 数据备份与恢复流程

```mermaid
sequenceDiagram
    participant User
    participant Settings as Settings Page
    participant Config as ConfigService
    participant Wails as Wails Go
    participant Storage as Local Storage

    User->>Settings: 点击"备份数据"
    Settings->>Config: services.config.backupData()
    Config->>Wails: window.go.main.App.BackupData()

    Wails->>Storage: 读取所有业务数据
    Storage-->>Wails: 返回数据集合

    Wails->>Wails: 序列化为 JSON
    Wails->>Wails: 压缩为 Blob
    Wails-->>Config: 返回 Blob 文件

    Config-->>Settings: Promise<Blob>
    Settings->>User: 触发文件下载

    Note over User: 用户获得 backup_20240105.zip

    User->>Settings: 点击"清空数据"
    Settings->>Config: services.config.clearData()
    Config->>Wails: window.go.main.App.ClearData()

    Wails->>Storage: 删除所有业务数据
    Storage-->>Wails: 确认删除
    Wails-->>Config: 返回成功

    Config-->>Settings: Promise<void>
    Settings->>User: 显示"数据已清空"
```

### 5.9 Mock 开发工作流

```mermaid
flowchart LR
    Read[阅读接口文档] --> Define[定义数据类型]
    Define --> Mock[编写 Mock 数据]
    Mock --> Service[实现 Mock Service]
    Service --> Factory[注册到工厂]
    Factory --> Component[组件调用测试]
    Component --> Verify[验证 UI 效果]
    Verify --> Complete[完成开发]

    style Read fill:#e1f5ff
    style Complete fill:#c8e6c9
```

### 5.10 生产切换工作流

```mermaid
flowchart TD
    Start[Mock 开发完成] --> Check1{后端就绪?}

    Check1 -->|否| Wait[等待后端开发]
    Check1 -->|是| Step1[实现 Impl 层]

    Step1 --> Step2[实现 Go 绑定方法]
    Step2 --> Step3[测试 Wails 调用]
    Step3 --> Step4[修改 USE_MOCK = false]
    Step4 --> Step5[集成测试]
    Step5 --> Step6[修复问题]
    Step6 --> Step7[重新测试]
    Step7 --> End[生产就绪]

    Wait --> Step1

    style Start fill:#e1f5ff
    style End fill:#c8e6c9
```


---

## 6. 页面路由映射

### 6.1 路由与页面组件

| 路由路径 | 页面组件 | 功能描述 | 服务依赖 |
|----------|----------|----------|----------|
| `/login` | `Login.tsx` | 登录页 | `services.auth` |
| `/dashboard` | `Dashboard.tsx` | 工作台 (KPI + 趋势图 + 预警) | `services.dashboard`, `services.alert` |
| `/statements` | `StatementList.tsx` | **核心** - 对账矩阵视图 | `services.statement` |
| `/files` | `StatementFiles.tsx` | 单据文件管理 | `services.file` |
| `/transactions` | `TransactionList.tsx` | 银行流水 (预收停车费) | `services.transaction` |
| `/billing` | `Billing.tsx` | 实扣消费管理 | `services.billing` |
| `/companies` | `CompanyManagement.tsx` | 公司档案维护 | `services.company` |
| `/reports` | `ReportManagement.tsx` | 财务报表生成 | `services.report` |
| `/settings` | `Settings.tsx` | 系统设置 (AI + 常规) | `services.config` |

### 6.2 页面功能概览

#### **Dashboard (工作台)**
- **KPI 卡片**: 本月收入、处理单据数、待对账公司数、年度累计
- **趋势图表**: 年度收支柱状图
- **预警中心**: 实时异常消息、对账不平、解析错误

#### **StatementList (对账管理) - 核心**
- **矩阵视图**: 各公司 × 各月份的资金汇总
- **字段切换**: 显示/隐藏 预缴/消费/余额
- **导入功能**: 上传 PDF/图片，触发 AI 解析
- **详情查看**: 点击公司查看年度概览和交易流水
- **导出**: Excel 导出当前视图

#### **TransactionList (预收停车费)**
- **交易列表**: 所有银行流水记录
- **多维筛选**: 日期范围、交易类型、关键词
- **实时统计**: 记录数、贷方总额、借方总额
- **来源溯源**: 链接回原始对账单文件

#### **Billing (实扣停车费)**
- **消费管理**: 各企业每月实际扣费记录
- **手动录入**: 新增消费记录，支持自动建档
- **批量导入**: Excel/CSV 格式导入
- **矩阵展示**: 按年份和公司展示月度明细

#### **StatementFiles (单据管理)**
- **文件列表**: 所有上传的原始文件
- **状态追踪**: 解析中/已完成/失败
- **解析详情**: 账户信息、交易明细、原始预览
- **文件操作**: 上传、删除、重新解析

#### **CompanyManagement (公司管理)**
- **档案维护**: 增删改查企业基础信息
- **字段**: 公司名称、简称、税号、联系人、电话、地址
- **自动建档**: 解析或录入时遇到新公司自动创建

#### **ReportManagement (报表管理)**
- **财务报表**: 月度/季度/年度报表
- **自定义账期**: 任意起始/结束年月
- **报表逻辑**: 期初 + 预缴 - 实扣 = 期末
- **导出**: Excel 导出

#### **Settings (系统设置)**
- **AI 配置**: LLM 提供商、API Key、Base URL、模型名称
- **常规设置**: 语言、主题 (深色/浅色)、通知开关
- **数据管理**: 数据备份、清空所有数据
- **账号安全**: 修改管理员密码

#### **Help (帮助中心)**
- **上下文帮助**: 根据当前页面提供针对性指南
- **全局索引**: 所有功能模块的帮助文档

---

## 7. 开发模式与环境

### 7.1 开发环境配置

```bash
# 项目结构
SmartReconcile/
├── app.go                    # Wails 后端主逻辑
├── main.go                   # 程序入口
├── wails.json                # Wails 配置
├── go.mod / go.sum           # Go 依赖
├── frontend/                 # 前端源代码
│   ├── components/           # UI 组件
│   ├── pages/                # 页面组件
│   ├── services/             # 服务层
│   │   ├── interfaces/       # 接口定义
│   │   ├── mock/             # Mock 实现
│   │   ├── impl/             # 真实实现
│   │   └── factory.ts        # 工厂
│   ├── contexts/             # React Context
│   ├── types.ts              # 全局类型
│   └── ...
└── docs/                     # 文档
```

### 7.2 启动命令

```bash
# 开发模式 (Linux + WebKit2GTK 4.1)
cd /home/fzxs/workspaces/demo/SmartReconcile
wails dev -tags webkit2_41

# 纯前端预览 (Mock 模式)
cd frontend
npm run dev

# 构建生产版本
wails build
```

### 7.3 Mock 模式说明

**当前状态**: `USE_MOCK = true`

**优势**:
- ✅ 无需 Go 环境即可开发前端
- ✅ 模拟网络延迟，测试加载状态
- ✅ 快速原型验证和演示
- ✅ 前后端并行开发

**切换到生产**:
1. 修改 `factory.ts` 中的 `USE_MOCK = false`
2. 实现 `services/impl/` 中的所有方法
3. 确保 Go 后端已实现对应绑定方法
4. 重新运行 `wails dev`

---

## 8. 数据流向

### 8.1 用户操作 → 数据展示

```mermaid
flowchart TD
    User[用户操作<br/>点击/输入] --> Component[React 组件调用]
    Component --> Service[services.module.method(params)]
    Service --> Factory[ServiceFactory]

    Factory --> Decision{USE_MOCK?}

    Decision -->|Mock| MockData[返回模拟数据]
    Decision -->|Impl| WailsCall[window.go.main.App.*]

    MockData --> Promise1[Promise.resolve(mockData)]
    WailsCall --> Wails[Wails Go 后端处理]

    Wails --> Backend[AI 解析 / 文件操作 / 数据库查询]
    Backend --> Result[返回结果]
    Result --> Promise2[Promise]

    Promise1 --> React[React 组件]
    Promise2 --> React

    React --> State[useState 更新状态]
    State --> Render[UI 重新渲染]
    Render --> User

    style User fill:#e1f5ff
    style MockData fill:#e8f5e9
    style Wails fill:#f3e5f5
```

### 8.2 AI 解析数据流

```mermaid
flowchart TD
    File[PDF/图片文件] --> Go[Go 后端文件读取]
    Go --> Prompt[AI Prompt 构造]
    Prompt --> API[OpenAI/Gemini API]
    API --> JSON[JSON 结构化输出]
    JSON --> Verify[Go 数据验证与转换]
    Verify --> Storage[存储到本地文件/数据库]
    Storage --> Return[返回 StatementFile 对象]
    Return --> Display[前端展示解析结果]

    style File fill:#e1f5ff
    style API fill:#f3e5f5
    style Display fill:#fff2cc
```

---

## 9. 安全与数据管理

### 9.1 敏感数据处理

```typescript
// LLM 配置 (API Key)
interface LLMConfig {
  provider: 'openai' | 'gemini' | 'custom';
  apiKey: string;        // 本地加密存储
  baseUrl: string;
  modelName: string;
}

// 用户密码
interface ChangePasswordParams {
  oldPass: string;
  newPass: string;       // 哈希存储
}
```

### 9.2 数据管理功能

| 功能 | 服务方法 | 描述 |
|------|----------|------|
| **数据备份** | `services.config.backupData()` | 导出全量数据为 Blob 文件 |
| **数据清空** | `services.config.clearData()` | 清空所有本地业务数据 |
| **AI 配置** | `services.config.saveLLMConfig()` | 保存 LLM API 配置 |
| **系统设置** | `services.config.saveAppConfig()` | 保存主题、语言等设置 |

---

## 10. 开发状态与待办

### 10.1 已完成 ✅

| 模块 | 状态 | 说明 |
|------|------|------|
| **前端 UI** | ✅ 100% | 所有页面组件已实现 |
| **Mock 服务** | ✅ 100% | 完整的模拟数据实现 |
| **Interface 定义** | ✅ 100% | 10 个服务接口完整定义 |
| **TypeScript 类型** | ✅ 100% | 所有业务实体类型定义 |
| **Service Factory** | ✅ 100% | 工厂模式实现 |
| **文档** | ✅ 80% | 需要补充实现细节 |

### 10.2 待开发 ⏳

| 模块 | 状态 | 优先级 | 任务 |
|------|------|--------|------|
| **Go 后端框架** | ⏳ 20% | 🔴 高 | 完善 app.go 绑定方法 |
| **AI 解析逻辑** | ⏳ 0% | 🔴 高 | PDF 解析 + Prompt 设计 |
| **Impl 层实现** | ⏳ 0% | 🔴 高 | 替换 Mock 为真实 Wails 调用 |
| **数据持久化** | ⏳ 0% | 🟡 中 | SQLite/BadgerDB 集成 |
| **错误处理** | ⏳ 10% | 🟡 中 | 统一错误处理和 Toast 提示 |
| **单元测试** | ⏳ 0% | 🟢 低 | 服务层和组件测试 |
| **构建优化** | ⏳ 0% | 🟢 低 | 打包、代码分割 |

### 10.3 技术债务

- [ ] `types.ts` 中的 `MonthlySummary` 结构需要扩展以支持预缴/消费/余额三栏数据
- [ ] `factory.ts` 中的 `USE_MOCK` 应改为环境变量配置
- [ ] 需要实现统一的错误边界和加载状态管理
- [ ] 缺少 API 请求重试和超时机制

---

## 11. 参考资料

### 11.1 文档索引

```
docs/
├── 01_service_interface_design.md    # 服务接口详细设计
├── 02_architecture_overview.md       # 本文档 - 架构概览
└── requirements.md                   # 业务需求文档
```

### 11.2 外部资源

- **Wails 官方文档**: https://wails.io/
- **React 18 文档**: https://react.dev/
- **Tailwind CSS**: https://tailwindcss.com/
- **Vite 文档**: https://vitejs.dev/
- **TypeScript**: https://www.typescriptlang.org/

---

## 12. 快速开始指南

### 12.1 环境要求

- **Go**: 1.18+
- **Node.js**: 16+
- **NPM**: 8+
- **Wails CLI**: `go install github.com/wailsapp/wails/v2/cmd/wails@latest`

### 12.2 启动项目

```bash
# 1. 进入项目目录
cd /home/fzxs/workspaces/demo/SmartReconcile

# 2. 安装前端依赖 (如果未安装)
cd frontend
npm install
cd ..

# 3. 启动开发模式
wails dev -tags webkit2_41

# 4. 访问应用
# - Vite 开发服务器: http://localhost:5173/
# - Wails 应用: http://localhost:34115/
```

### 12.3 纯前端预览 (Mock 模式)

```bash
cd frontend
npm run dev
# 访问: http://localhost:5173/
# 无需 Go 环境，仅用于 UI 开发和演示
```

### 12.4 开发工作流

1. **阅读文档**: 理解需求和架构
2. **查看接口**: 阅读 `frontend/services/interfaces/index.ts`
3. **Mock 开发**: 在 `services/mock/` 中添加模拟数据
4. **UI 实现**: 在 `pages/` 和 `components/` 中实现界面
5. **测试**: 使用 Mock 数据验证功能
6. **后端对接**: 实现 `services/impl/` 和 Go 绑定方法
7. **切换模式**: 修改 `USE_MOCK = false` 进行集成测试

---

## 13. 架构优势总结

### 13.1 设计亮点

✅ **接口隔离**: 10 个独立服务接口，职责清晰
✅ **依赖倒置**: 高层组件不依赖低层实现
✅ **工厂模式**: 灵活切换 Mock/Impl，支持并行开发
✅ **类型安全**: TypeScript 全类型覆盖，减少运行时错误
✅ **文档驱动**: 完整的接口文档和类型定义
✅ **可扩展性**: 新增服务只需实现接口 + 注册到工厂

### 13.2 开发效率

- **前端独立开发**: 无需等待后端，Mock 模式即可完整开发
- **无缝切换**: 后端就绪后，一行配置切换到真实环境
- **类型提示**: IDE 智能提示，减少拼写错误
- **模块化**: 每个服务独立，易于测试和维护

---

**文档版本**: v1.0
**最后更新**: 2026-01-05
**维护者**: fzxs
