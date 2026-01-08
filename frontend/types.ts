export enum AppRoute {
  DASHBOARD = 'dashboard',
  STATEMENTS = 'statements', // Reconciliation (Aggregated)
  FILES = 'files',           // Raw Statement Files
  FILE_DETAIL = 'file_detail', // File Detail View
  TRANSACTIONS = 'transactions', // 预收停车费 (Prepaid Parking Fee Management)
  SETTINGS = 'settings',
  BILLING = 'billing',       // 实扣停车费 (Actual Deducted Parking Fee)
  COMPANIES = 'companies',   // Company Management
  REPORTS = 'reports',       // Report Management
  RECONCILIATION = 'reconciliation', // 对账管理
}

// Auth Types
export interface User {
  username: string;
  name: string;
  avatar?: string;
  role?: 'admin' | 'user';
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface ChangePasswordParams {
  oldPass: string;
  newPass: string;
}

// ==================== 配置系统类型定义 ====================

// 窗口配置
export interface WindowConfig {
  width: number;
  height: number;
  x: number;
  y: number;
  maximized: boolean;
  alwaysOnTop: boolean;
}

// 日志配置
export interface LogConfig {
  level: 'debug' | 'info' | 'warn' | 'error';
  path: string;
  maxSize: number;      // MB
  maxBackups: number;
  maxAge: number;       // 天
}

// AI 模型配置
export interface LLMConfig {
  provider: 'openai' | 'gemini' | 'custom';
  apiKey: string;
  baseUrl: string;
  model: string;
  temperature: number;  // 0-2
  maxTokens: number;
}

// 应用设置
export interface AppSettings {
  language: string;     // 'zh-CN' / 'en-US'
  theme: 'light' | 'dark';
  checkUpdate: boolean;
  autoSave: boolean;
  saveInterval: number; // 秒
}

// UI 设置
export interface UISettings {
  sidebarCollapsed: boolean;
  tablePageSize: number;
  showWelcome: boolean;
  enableAnimation: boolean;
}

// 安全配置
export interface SecurityConfig {
  passwordHash: string;
  sessionTimeout: number; // 秒
  encryptData: boolean;
}

// 导出配置
export interface ExportConfig {
  defaultFormat: 'excel' | 'csv';
  exportPath: string;
  includeHeaders: boolean;
}

// 完整配置结构
export interface Config {
  window: WindowConfig;
  log: LogConfig;
  llm: LLMConfig;
  app: AppSettings;
  ui: UISettings;
  security: SecurityConfig;
  export: ExportConfig;
}

// ==================== AI 模型配置类型（Dify 风格） ====================

export type ModelType = 'llm' | 'vision' | 'embed' | 'tts' | 'stt';

export type ModelProvider = 'openai' | 'gemini' | 'claude' | 'azure' | 'custom';

export interface ModelConfig {
  id: number;
  userId: number;
  name: string;              // 模型显示名称
  type: ModelType;           // 模型类型
  provider: ModelProvider;   // 提供商
  apiKey?: string;           // API 密钥
  baseUrl?: string;          // 基础 URL
  modelName: string;         // 模型名称
  temperature: number;       // 温度参数 (0-2)
  maxTokens: number;         // 最大令牌数
  extraConfig?: string;      // 额外配置（JSON）
  isDefault: boolean;        // 是否默认模型
  isEnabled: boolean;        // 是否启用
  testPassed: boolean;       // 测试是否通过
  isTesting?: boolean;       // 前端临时状态: 是否正在测试
  createdAt: string;         // 创建时间
  updatedAt: string;         // 更新时间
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

// ==================== 旧配置类型（兼容） ====================

export interface AppConfig {
  language: string;
  theme: 'light' | 'dark' | 'system';
  notifications: boolean;
}

// Dashboard Types
export interface DashboardStats {
  monthly_income: number;
  processed_count: number;
  pending_reconcile_count: number;
  yearly_total: number;
  income_trend: number; // percentage
  processed_trend: number;
  reconcile_trend: number;
  yearly_trend: number;
}

export interface MonthlyTrend {
  month: string;      // 月份（MM）
  income: number;     // 收入
  expense: number;    // 支出
  balance: number;    // 余额
}

export interface QuickAction {
  title: string;       // 标题
  description: string; // 描述
  icon: string;        // 图标
  action: string;      // 动作类型
}

export interface DashboardSummary {
  stats: DashboardStats;
  trend_data: MonthlyTrend[];
  pending_alerts: SystemAlert[];
  quick_actions: QuickAction[];
}

// Domain Types
export interface StatementFile {
  id: number;
  userId: number;
  originalName: string;
  storagePath: string;
  md5: string;
  fileSize: number;
  fileType: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  parseError?: string;

  // 解析结果 - 表头信息
  accountNo?: string;
  accountName?: string;
  bankName?: string;
  currency?: string;
  accountType?: string;
  periodStart?: string;
  periodEnd?: string;
  reconciliationPeriod?: string;
  openingBalance?: number;

  // 解析结果 - 表尾汇总
  debitTotal?: number;
  creditTotal?: number;
  closingBalance?: number;
  recordCount?: number;

  createdAt: string;
  updatedAt: string;

  // 关联数据
  transactions?: BankTransaction[];
}

export interface BankTransaction {
  id: number;
  fileId: number;
  userId: number;

  // 表格字段
  sequenceNo: number;
  bookingDate: string;
  valueDate: string;
  transactionType: string;
  voucherType: string;
  voucherNo: string;
  details: string;
  debitAmount: number;
  creditAmount: number;
  balance: number;
  referenceNo: string;
  notes: string;

  // 智能提取字段
  companyName?: string;
  companyId?: number;

  createdAt: string;
}

// 交易记录列表响应
export interface TransactionListResponse {
  transactions: BankTransaction[];
  total: number;
}

// 交易筛选条件
export interface TransactionFilters {
  startDate?: string;
  endDate?: string;
  transactionType?: string;
  minAmount?: number;
  maxAmount?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
  page?: number;
  pageSize?: number;
}

// 验证结果
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface MonthlySummary {
  id: string;
  companyName: string;
  year: number;
  data: {
    [month: number]: number; // month 1-12 : total amount
  };
  total: number;
}

export interface Company {
  id: string;
  name: string;
  shortName?: string; // Company Abbreviation
  taxId?: string; // Tax Identification Number
  contactPerson?: string;
  phone?: string;
  address?: string;
  createdAt: string;
}

export interface FinancialReportItem {
  companyId: string;
  companyName: string;
  month: string; // YYYY-MM
  openingBalance: number; // 期初
  prepaidAmount: number; // 预缴 (From Transactions)
  deductedAmount: number; // 实扣 (From Billing)
  closingBalance: number; // 期末
}

export type AlertType = 'warning' | 'error' | 'info' | 'success';

export interface SystemAlert {
  id: number;
  user_id: number;
  title: string;
  message: string;
  type: string;  // Can be 'warning' | 'error' | 'info' | 'success' but stored as string for compatibility
  status: string;
  source: string;
  company_id?: number;
  reference_id: number;
  created_at: any;
  resolved_at?: any;
  // Display-only fields
  time?: string;
}

// ==================== 预收停车费类型定义 ====================

// 预收停车费记录（直接映射 bank_transactions）
export interface PrepaidParkingRecord {
  id: number;
  userId: number;
  fileId: number;
  sequenceNo: string;
  bookingDate: string;           // 日期 (YYYY-MM-DD)
  companyName: string;           // 缴费公司名称
  companyID?: number;            // 消费公司ID (可为空)
  creditAmount: number;          // 预收金额
  details: string;               // 交易详情
  notes?: string;                // 备注
  referenceNo: string;           // 参考号
  bookingDateOriginal: string;   // 原始日期 (YYYYMMDD)
  detailsOriginal: string;       // 原始详情
  updatedAt: string;             // 更新时间
}

export interface PrepaidParkingFilter {
  consumptionCompanyId?: number;
  consumptionCompanyName?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  pageSize?: number;
}

export interface CompanySummary {
  companyId: number;
  companyName: string;
  totalAmount: number;
  count: number;
  lastPaymentDate: string;
}

export interface PrepaidParkingSummary {
  totalAmount: number;
  totalCount: number;
  companySummaries: CompanySummary[];
}

export interface PrepaidParkingListResponse {
  list: PrepaidParkingRecord[];
  summary: PrepaidParkingSummary;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
}

export interface PrepaidParkingDetailResponse {
  record: PrepaidParkingRecord;
  consumptionDetails: BankTransaction[]; // 同一公司同一天的借方记录
}

export interface UpdateConsumptionRequest {
  consumptionCompanyID: number;
  notes?: string;
}

// ==================== 实扣停车费类型定义 ====================

// 实扣停车费记录
export interface ParkingFeeRecord {
  id: number;
  userId: number;
  companyId?: number;
  companyName: string;
  consumptionMonth: string;       // 消费月份 (YYYY-MM)
  consumptionTimes: number;       // 消费次数
  amount: number;                 // 消费金额
  createdAt: string;
  updatedAt: string;
}

// 创建实扣停车费请求
export interface CreateFeeRequest {
  companyName: string;
  consumptionMonth: string;       // 消费月份 (YYYY-MM)
  consumptionTimes: number;
  amount: number;
}

// 月度汇总（公司维度）
export interface CompanyMonthlySummary {
  company_name: string;
  total: number;
  [key: string]: number | string; // 动态月份字段: "01", "02", ... "12"
}

// 汇总数据
export interface ParkingFeeSummary {
  total_amount: number;
  total_count: number;
}

// 公司月度数据（用于编辑）
export interface CompanyMonthlyData {
  [month: string]: {
    amount: number;
    times: number;
  };
}

// ==================== 对账管理类型定义 ====================

// 对账结果
export interface ReconciliationResult {
  company: string;              // 消费公司名称
  prepaid_balance: number;      // 预缴费余额
  consumption_amount: number;   // 消费金额
  final_balance: number;        // 最终余额 (余额 - 消费)
  is_negative: boolean;         // 是否负值 (欠费)
  is_agency: boolean;           // 是否代缴
  prepaid_times: number;        // 预缴费次数
  consumption_times: number;    // 消费次数
}

// 对账快照记录
export interface ReconciliationSnapshot {
  id: number;
  user_id: number;
  year: string;
  month: string;
  company: string;
  prepaid_balance: number;
  prepaid_times: number;
  consumption_amount: number;
  consumption_times: number;
  final_balance: number;
  is_negative: boolean;
  is_agency: boolean;
  snapshot_time: string;
  alert_created: boolean;
  created_at: string;
  updated_at: string;
  // Display-only fields (aggregated for history view)
  date?: string;
  total_companies?: number;
  total_prepaid?: number;
  total_consumption?: number;
  negative_companies?: number;
}

// 对账请求
export interface ReconciliationRequest {
  year: string;
  month: string;
}

// 代缴映射
export interface AgencyMapping {
  payment_company: string;
  consumption_company: string;
}

// ==================== 报表管理类型定义 ====================

// 报表请求参数
export interface ReportRequest {
  year?: string;           // 年份
  month?: string;          // 月份
  quarter?: string;        // 季度 (Q1, Q2, Q3, Q4)
  startDate?: string;      // 开始日期 (YYYY-MM-DD)
  endDate?: string;        // 结束日期 (YYYY-MM-DD)
  report_type: 'monthly' | 'quarterly' | 'yearly' | 'custom'; // 报表类型
}

// 财务汇总报表
export interface FinancialSummary {
  total_income: number;       // 总收入
  total_expense: number;      // 总支出
  net_balance: number;        // 净余额
  company_count: number;      // 公司数量
  transaction_count: number;  // 交易笔数
}

// 公司缴费消费对比
export interface CompanyComparison {
  company_name: string;       // 公司名称
  prepaid_amount: number;     // 缴费金额
  prepaid_times: number;      // 缴费次数
  consumption_amount: number; // 消费金额
  consumption_times: number;  // 消费次数
  balance: number;            // 余额
  is_agency: boolean;         // 是否代缴
  is_negative: boolean;       // 是否欠费
}

// 欠费明细
export interface OverdueDetail {
  company_name: string;       // 公司名称
  prepaid_amount: number;     // 缴费金额
  consumption_amount: number; // 消费金额
  overdue_amount: number;     // 欠费金额（负数）
  reason: string;             // 欠费原因
  last_consumption: string;   // 最后消费日期
}

// 趋势数据
export interface TrendData {
  month: string;              // 月份
  prepaid: number;            // 缴费金额
  consumption: number;        // 消费金额
  balance: number;            // 余额
}

// 公司消费次数趋势
export interface CompanyConsumptionTrend {
  company_name: string;       // 公司名称
  monthly_data: {             // 月度数据
    [month: string]: number;  // key: "01", "02", ... "12"
  };
  total: number;              // 总计
}
