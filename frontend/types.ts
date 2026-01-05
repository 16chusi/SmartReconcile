export enum AppRoute {
  DASHBOARD = 'dashboard',
  STATEMENTS = 'statements', // Reconciliation (Aggregated)
  FILES = 'files',           // Raw Statement Files
  TRANSACTIONS = 'transactions', // Renamed UI to "预收停车费"
  SETTINGS = 'settings',
  BILLING = 'billing',       // Renamed UI to "实扣停车费"
  COMPANIES = 'companies',   // New Company Management
  REPORTS = 'reports',       // New Report Management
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

// Config Types
export interface LLMConfig {
  provider: 'openai' | 'gemini' | 'custom';
  apiKey: string;
  baseUrl: string;
  modelName: string;
}

export interface AppConfig {
  language: string;
  theme: 'light' | 'dark' | 'system';
  notifications: boolean;
}

// Dashboard Types
export interface DashboardStats {
  monthlyIncome: number;
  processedCount: number;
  pendingReconcileCount: number;
  yearlyTotal: number;
  incomeTrend: number; // percentage
  processedTrend: number;
  reconcileTrend: number;
  yearlyTrend: number;
}

// Domain Types
export interface StatementFile {
  id: string;
  fileName: string;
  uploadDate: string;
  status: 'processing' | 'completed' | 'error';
  recordCount: number;
  
  // Parsed Header Info
  bankName?: string;
  accountName?: string;
  accountNo?: string;
  currency?: string;
  accountType?: string;
  periodStart?: string;
  periodEnd?: string;
  previousBalance?: number;

  // Parsed Footer/Summary Info
  debitTotal?: number;
  creditTotal?: number;
  closingBalance?: number;
  
  // Legacy field support if needed, though creditTotal is preferred
  totalAmount?: number; 
}

export interface BankTransaction {
  id: string;
  fileId: string; // Link to source file
  date: string; // YYYY-MM-DD
  type: string; // e.g., "转账收入", "网上支付"
  amount: number; 
  direction: 'debit' | 'credit';
  balance: number;
  description: string;
  oppositeAccountName: string; // Extracted Company Name
  voucherNo: string;
  referenceNo?: string; // Bank Reference / Flow No.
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
  id: string;
  title: string;
  message: string;
  type: AlertType;
  time: string;
  status: 'pending' | 'resolved';
  companyId?: string; // Optional link to company
}
