import {
  User, LoginCredentials, SystemAlert, StatementFile,
  BankTransaction, MonthlySummary, Company, FinancialReportItem,
  LLMConfig, AppConfig, DashboardStats, ChangePasswordParams,
  Config, WindowConfig, LogConfig, AppSettings, UISettings, SecurityConfig, ExportConfig,
  ModelConfig, CreateModelConfig, UpdateModelConfig, ModelType,
  TransactionFilters, ValidationResult,
  PrepaidParkingFilter, PrepaidParkingListResponse, PrepaidParkingDetailResponse,
  PrepaidParkingRecord,
  ParkingFeeRecord, CreateFeeRequest, CompanyMonthlySummary, ParkingFeeSummary,
  ReconciliationResult, ReconciliationSnapshot
} from '../../types';

// 1. 认证服务接口
export interface IAuthService {
  login(credentials: LoginCredentials): Promise<User>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<User | null>;
  changePassword(params: ChangePasswordParams): Promise<{ success: boolean; message: string }>;
}

// 2. 工作台服务接口
export interface IDashboardService {
  getStats(): Promise<DashboardStats>;
  getTrendData(year: number): Promise<{ name: string; income: number; expense: number }[]>;
}

// 3. 对账服务接口 (StatementList)
export interface IStatementService {
  getMonthlySummaries(year: number, searchQuery?: string): Promise<MonthlySummary[]>;
  getCompanyStatementDetail(companyId: string, year: number): Promise<MonthlySummary | null>;
  exportStatements(year: number, type: ('prepaid' | 'consumption' | 'balance')[]): Promise<void>;
}

// 4. 对账单文件服务接口 (StatementFileService)
export interface IStatementFileService {
  // 文件管理
  uploadFile(file: File): Promise<StatementFile>;
  getFiles(searchQuery?: string, startDate?: string, endDate?: string): Promise<StatementFile[]>;
  getFileById(id: number): Promise<StatementFile | null>;
  deleteFile(id: number): Promise<void>;
  reparseFile(id: number): Promise<StatementFile>;

  // 交易记录
  getTransactions(fileId: number, filters?: TransactionFilters): Promise<{
    transactions: BankTransaction[];
    total: number;
  }>;

  // 汇总信息
  getSummary(fileId: number): Promise<{
    debitTotal: number;
    creditTotal: number;
    recordCount: number;
    minDate: string;
    maxDate: string;
    minBalance: number;
    maxBalance: number;
  }>;

  // 验证
  validateFile(id: number): Promise<ValidationResult>;

  // 获取文件内容（用于PDF预览）
  getFileContent(id: number): Promise<Uint8Array>;
}

// 5. 交易流水服务接口 (TransactionService) - 保留兼容
export interface ITransactionService {
  getTransactions(filter: {
    startDate?: string;
    endDate?: string;
    type?: string;
    search?: string;
  }): Promise<BankTransaction[]>;
  getTransactionSummary(filter: any): Promise<{ debit: number; credit: number }>;
}

// 6. 实扣/消费服务接口 (BillingService)
export interface IBillingService {
  getBillingData(year: number, searchQuery?: string): Promise<MonthlySummary[]>;
  addManualEntry(entry: {
    companyName: string;
    date: string;
    amount: number;
    description?: string;
  }): Promise<boolean>;
  importBillingFile(file: File): Promise<{ success: boolean; count: number }>;
}

// 7. 公司管理服务接口 (CompanyService)
export interface ICompanyService {
  getCompanies(searchQuery?: string): Promise<Company[]>;
  getCompanyById(id: string): Promise<Company | null>;
  createCompany(company: Omit<Company, 'id' | 'createdAt'>): Promise<Company>;
  updateCompany(id: string, company: Partial<Company>): Promise<Company>;
  deleteCompany(id: string): Promise<void>;
}

// 8. 报表服务接口 (ReportService)
export interface IReportService {
  getFinancialReport(range: {
    startYear: number;
    startMonth: number;
    endYear: number;
    endMonth: number;
  }, searchQuery?: string): Promise<FinancialReportItem[]>;
  exportReport(range: any): Promise<void>;
}

// 9. 预警服务接口 (AlertService)
export interface IAlertService {
  getAlerts(status?: 'pending' | 'resolved'): Promise<SystemAlert[]>;
  markAsResolved(id: number): Promise<void>;
  getUnreadCount(): Promise<number>;
}

// 10. 系统配置服务接口 (ConfigService)
export interface IConfigService {
  // 完整配置操作
  getConfig(): Promise<Config>;
  updateConfig(updates: Partial<Config>): Promise<void>;
  saveConfig(): Promise<void>;
  resetConfig(): Promise<void>;

  // 快捷方法
  getLLMConfig(): Promise<LLMConfig>;
  updateLLMConfig(config: Partial<LLMConfig>): Promise<void>;

  getWindowConfig(): Promise<WindowConfig>;
  updateWindowConfig(config: Partial<WindowConfig>): Promise<void>;

  getLogConfig(): Promise<LogConfig>;
  updateLogConfig(config: Partial<LogConfig>): Promise<void>;

  getAppSettings(): Promise<AppSettings>;
  updateAppSettings(settings: Partial<AppSettings>): Promise<void>;

  getUISettings(): Promise<UISettings>;
  updateUISettings(settings: Partial<UISettings>): Promise<void>;

  getSecurityConfig(): Promise<SecurityConfig>;
  updateSecurityConfig(config: Partial<SecurityConfig>): Promise<void>;

  getExportConfig(): Promise<ExportConfig>;
  updateExportConfig(config: Partial<ExportConfig>): Promise<void>;

  // 旧方法（兼容）
  getLLMConfigOld(): Promise<LLMConfig>;
  saveLLMConfig(config: LLMConfig): Promise<void>;
  getAppConfig(): Promise<AppConfig>;
  saveAppConfig(config: AppConfig): Promise<void>;
  backupData(): Promise<Blob>;
  clearData(): Promise<void>;
}

// 11. AI 模型配置服务接口 (ModelConfigService)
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

// 12. 预收停车费服务接口 (PrepaidParkingService)
export interface IPrepaidParkingService {
  // 获取列表
  getList(filter: PrepaidParkingFilter): Promise<PrepaidParkingListResponse>;

  // 获取详情
  getDetail(id: number): Promise<PrepaidParkingDetailResponse>;

  // 更新消费公司
  updateConsumptionCompany(id: number, consumptionCompanyID: number, notes?: string): Promise<PrepaidParkingRecord>;

  // 获取可用于创建预收停车费的原始交易记录（所有文件）
  getAvailableTransactions(): Promise<BankTransaction[]>;

  // 获取指定消费公司的所有明细记录（贷方记录 - 充值记录）
  getDetailsByConsumptionCompany(consumptionCompanyName: string, filter: PrepaidParkingFilter): Promise<BankTransaction[]>;
}

// 13. 实扣停车费服务接口 (ParkingFeeService)
export interface IParkingFeeService {
  // 导入Excel/CSV文件
  importExcel(month: string, fileData: Uint8Array): Promise<void>;

  // 手动创建单条记录
  createManual(request: CreateFeeRequest): Promise<void>;

  // 批量创建记录
  batchCreate(requests: CreateFeeRequest[]): Promise<void>;

  // 批量更新记录
  batchUpdate(requests: CreateFeeRequest[]): Promise<void>;

  // 获取记录列表
  getRecords(month?: string, companyName?: string): Promise<ParkingFeeRecord[]>;

  // 获取公司维度的月度汇总（用于表格展示）
  getCompanyMonthlySummary(year: string): Promise<CompanyMonthlySummary[]>;

  // 获取汇总数据
  getSummary(month?: string): Promise<ParkingFeeSummary>;

  // 删除单条记录
  deleteRecord(id: number): Promise<void>;

  // 删除某公司的所有记录
  deleteByCompany(companyName: string): Promise<void>;

  // 纯解析Excel/CSV文件，返回解析结果（不导入数据库）
  parseExcel(fileData: Uint8Array): Promise<CreateFeeRequest[]>;

  // 获取指定公司和年份的月度数据（用于编辑）
  getCompanyMonthlyData(companyName: string, year: string): Promise<Record<string, { amount: number; times: number }>>;
}

// 14. 对账服务接口 (ReconciliationService)
export interface IReconciliationService {
  // 执行对账
  performReconciliation(year: string, month: string): Promise<ReconciliationResult[]>;

  // 获取对账历史
  getHistory(year: string, month: string): Promise<ReconciliationSnapshot[]>;
}
