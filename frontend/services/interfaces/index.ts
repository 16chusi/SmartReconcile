import { 
  User, LoginCredentials, SystemAlert, StatementFile, 
  BankTransaction, MonthlySummary, Company, FinancialReportItem,
  LLMConfig, AppConfig, DashboardStats, ChangePasswordParams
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

// 4. 单据文件服务接口 (FileService)
export interface IFileService {
  getFiles(searchQuery?: string): Promise<StatementFile[]>;
  uploadFile(file: File): Promise<StatementFile>;
  deleteFile(id: string): Promise<void>;
  getFileDetail(id: string): Promise<StatementFile | null>;
  reparseFile(id: string): Promise<StatementFile>;
}

// 5. 交易流水服务接口 (TransactionService)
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
  markAsResolved(id: string): Promise<void>;
  getUnreadCount(): Promise<number>;
}

// 10. 系统配置服务接口 (ConfigService)
export interface IConfigService {
  getLLMConfig(): Promise<LLMConfig>;
  saveLLMConfig(config: LLMConfig): Promise<void>;
  getAppConfig(): Promise<AppConfig>;
  saveAppConfig(config: AppConfig): Promise<void>;
  backupData(): Promise<Blob>;
  clearData(): Promise<void>;
}
