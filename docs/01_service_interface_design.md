# 01_Service Interface Design (服务接口设计)

## 1. 概述
本文档详细描述了 SmartReconcile AI 前端服务层的接口设计。采用抽象接口层 (Interface) 与实现层 (Mock/Impl) 分离的架构，以支持前后端并行开发及环境切换。

**架构模式**: Factory Pattern (工厂模式) + Dependency Inversion (依赖倒置)
**调用方式**: `services.[moduleName].[methodName](params)`

## 2. 核心服务模块

### 2.1 认证服务 (AuthService)
负责用户登录、登出及会话管理。

| 方法名 | 参数 | 返回值 | 描述 |
| :--- | :--- | :--- | :--- |
| `login` | `credentials: LoginCredentials` | `Promise<User>` | 用户登录，成功返回用户信息，失败抛出异常 |
| `logout` | - | `Promise<void>` | 退出登录，清除本地会话 |
| `getCurrentUser` | - | `Promise<User \| null>` | 获取当前登录用户，若无登录返回 null |
| `changePassword` | `params: ChangePasswordParams` | `Promise<{ success: boolean; message: string }>` | 修改当前用户密码 |

### 2.2 工作台服务 (DashboardService)
提供首页仪表盘所需的统计数据。

| 方法名 | 参数 | 返回值 | 描述 |
| :--- | :--- | :--- | :--- |
| `getStats` | - | `Promise<DashboardStats>` | 获取关键指标卡片数据（收入、单据数、预警数等） |
| `getTrendData` | `year: number` | `Promise<{ name: string; income: number; expense: number }[]>` | 获取指定年份的收支趋势图表数据 |

### 2.3 对账服务 (StatementService)
核心业务模块，负责展示按公司聚合的对账矩阵。

| 方法名 | 参数 | 返回值 | 描述 |
| :--- | :--- | :--- | :--- |
| `getMonthlySummaries` | `year: number, searchQuery?: string` | `Promise<MonthlySummary[]>` | 获取指定年份所有公司的对账汇总矩阵（预缴/消费/余额） |
| `getCompanyStatementDetail` | `companyId: string, year: number` | `Promise<MonthlySummary \| null>` | 获取特定公司的年度详细对账数据 |
| `exportStatements` | `year: number, type: string[]` | `Promise<void>` | 导出对账总表为 Excel，支持选择导出字段 |

### 2.4 单据文件服务 (FileService)
管理上传的银行对账单原始文件。

| 方法名 | 参数 | 返回值 | 描述 |
| :--- | :--- | :--- | :--- |
| `getFiles` | `searchQuery?: string` | `Promise<StatementFile[]>` | 获取文件列表，支持按文件名搜索 |
| `uploadFile` | `file: File` | `Promise<StatementFile>` | 上传并触发 AI 解析，返回解析后的文件对象 |
| `deleteFile` | `id: string` | `Promise<void>` | 删除指定文件及其关联的解析记录 |
| `getFileDetail` | `id: string` | `Promise<StatementFile \| null>` | 获取单个文件的详细解析信息（表头/表尾） |
| `reparseFile` | `id: string` | `Promise<StatementFile>` | 重新触发文件的 AI 解析流程 |

### 2.5 交易流水服务 (TransactionService)
查询和管理解析后的具体交易记录（预收停车费）。

| 方法名 | 参数 | 返回值 | 描述 |
| :--- | :--- | :--- | :--- |
| `getTransactions` | `filter: TransactionFilter` | `Promise<BankTransaction[]>` | 多条件查询交易流水（日期范围、类型、关键词） |
| `getTransactionSummary` | `filter: TransactionFilter` | `Promise<{ debit: number; credit: number }>` | 获取当前筛选条件下的借贷方总额统计 |

### 2.6 实扣/消费服务 (BillingService)
管理实际扣费记录（实扣停车费）。

| 方法名 | 参数 | 返回值 | 描述 |
| :--- | :--- | :--- | :--- |
| `getBillingData` | `year: number, searchQuery?: string` | `Promise<MonthlySummary[]>` | 获取消费数据列表 |
| `addManualEntry` | `entry: ManualEntryParams` | `Promise<boolean>` | 手动新增一笔消费记录（自动建档） |
| `importBillingFile` | `file: File` | `Promise<{ success: boolean; count: number }>` | 批量导入 Excel 格式的消费明细 |

### 2.7 公司管理服务 (CompanyService)
维护合作企业的基础档案。

| 方法名 | 参数 | 返回值 | 描述 |
| :--- | :--- | :--- | :--- |
| `getCompanies` | `searchQuery?: string` | `Promise<Company[]>` | 获取公司列表 |
| `getCompanyById` | `id: string` | `Promise<Company \| null>` | 获取特定公司详情 |
| `createCompany` | `company: Omit<Company, 'id'>` | `Promise<Company>` | 创建新公司档案 |
| `updateCompany` | `id: string, company: Partial<Company>` | `Promise<Company>` | 更新公司信息 |
| `deleteCompany` | `id: string` | `Promise<void>` | 删除公司档案 |

### 2.8 报表服务 (ReportService)
生成和导出财务报表。

| 方法名 | 参数 | 返回值 | 描述 |
| :--- | :--- | :--- | :--- |
| `getFinancialReport` | `range: DateRange, searchQuery?: string` | `Promise<FinancialReportItem[]>` | 生成指定账期范围内的财务报表数据 |
| `exportReport` | `range: DateRange` | `Promise<void>` | 导出报表为 Excel 文件 |

### 2.9 预警服务 (AlertService)
系统消息与异常处理。

| 方法名 | 参数 | 返回值 | 描述 |
| :--- | :--- | :--- | :--- |
| `getAlerts` | `status?: 'pending' \| 'resolved'` | `Promise<SystemAlert[]>` | 获取预警消息列表 |
| `markAsResolved` | `id: string` | `Promise<void>` | 将预警标记为已解决 |
| `getUnreadCount` | - | `Promise<number>` | 获取待处理预警数量 |

### 2.10 系统配置服务 (ConfigService)
全局设置与数据管理。

| 方法名 | 参数 | 返回值 | 描述 |
| :--- | :--- | :--- | :--- |
| `getLLMConfig` | - | `Promise<LLMConfig>` | 获取 AI 模型配置 |
| `saveLLMConfig` | `config: LLMConfig` | `Promise<void>` | 保存 AI 模型配置 |
| `getAppConfig` | - | `Promise<AppConfig>` | 获取应用常规设置（语言、主题等） |
| `saveAppConfig` | `config: AppConfig` | `Promise<void>` | 保存应用常规设置 |
| `backupData` | - | `Promise<Blob>` | 导出全量数据备份文件 |
| `clearData` | - | `Promise<void>` | 清空所有本地业务数据 |

## 3. 类型定义索引
所有接口引用的数据类型定义在 `frontend/types.ts` 中。关键类型包括：
- `User`: 用户信息
- `StatementFile`: 对账单文件
- `BankTransaction`: 银行交易流水
- `MonthlySummary`: 月度汇总数据 (包含预缴、消费、余额)
- `Company`: 公司档案
- `SystemAlert`: 系统预警
- `LLMConfig`: AI 配置信息
