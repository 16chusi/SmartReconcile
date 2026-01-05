import { 
  ICompanyService, IReportService, IAlertService, IConfigService 
} from '../interfaces';
import { 
  Company, FinancialReportItem, SystemAlert, LLMConfig, AppConfig 
} from '../../types';

export class CompanyServiceImpl implements ICompanyService {
  async getCompanies(searchQuery: string = ''): Promise<Company[]> {
    throw new Error('Wails implementation pending');
  }

  async getCompanyById(id: string): Promise<Company | null> {
    throw new Error('Wails implementation pending');
  }

  async createCompany(company: any): Promise<Company> {
    throw new Error('Wails implementation pending');
  }

  async updateCompany(id: string, company: Partial<Company>): Promise<Company> {
    throw new Error('Wails implementation pending');
  }

  async deleteCompany(id: string): Promise<void> {
    throw new Error('Wails implementation pending');
  }
}

export class ReportServiceImpl implements IReportService {
  async getFinancialReport(range: any, searchQuery: string = ''): Promise<FinancialReportItem[]> {
    throw new Error('Wails implementation pending');
  }

  async exportReport(range: any): Promise<void> {
    throw new Error('Wails implementation pending');
  }
}

export class AlertServiceImpl implements IAlertService {
  async getAlerts(status?: 'pending' | 'resolved'): Promise<SystemAlert[]> {
    throw new Error('Wails implementation pending');
  }

  async markAsResolved(id: string): Promise<void> {
    throw new Error('Wails implementation pending');
  }

  async getUnreadCount(): Promise<number> {
    return 0;
  }
}

export class ConfigServiceImpl implements IConfigService {
  async getLLMConfig(): Promise<LLMConfig> {
    throw new Error('Wails implementation pending');
  }

  async saveLLMConfig(config: LLMConfig): Promise<void> {
    throw new Error('Wails implementation pending');
  }

  async getAppConfig(): Promise<AppConfig> {
    throw new Error('Wails implementation pending');
  }

  async saveAppConfig(config: AppConfig): Promise<void> {
    throw new Error('Wails implementation pending');
  }

  async backupData(): Promise<Blob> {
    throw new Error('Wails implementation pending');
  }

  async clearData(): Promise<void> {
    throw new Error('Wails implementation pending');
  }
}
