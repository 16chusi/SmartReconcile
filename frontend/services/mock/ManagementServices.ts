import { 
  ICompanyService, IReportService, IAlertService, IConfigService 
} from '../interfaces';
import { 
  Company, FinancialReportItem, SystemAlert, LLMConfig, AppConfig 
} from '../../types';
import { 
  MOCK_COMPANIES, MOCK_BILLING_DATA, MOCK_TRANSACTIONS, MOCK_ALERTS 
} from '../../services/mockData';

const SIMULATE_DELAY = 500;

export class MockCompanyService implements ICompanyService {
  async getCompanies(searchQuery: string = ''): Promise<Company[]> {
    await new Promise(r => setTimeout(r, SIMULATE_DELAY));
    return MOCK_COMPANIES.filter(c => 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (c.shortName && c.shortName.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }

  async getCompanyById(id: string): Promise<Company | null> {
    await new Promise(r => setTimeout(r, SIMULATE_DELAY));
    return MOCK_COMPANIES.find(c => c.id === id) || null;
  }

  async createCompany(company: Omit<Company, 'id' | 'createdAt'>): Promise<Company> {
    await new Promise(r => setTimeout(r, SIMULATE_DELAY));
    return {
      ...company,
      id: `c${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0]
    };
  }

  async updateCompany(id: string, company: Partial<Company>): Promise<Company> {
    await new Promise(r => setTimeout(r, SIMULATE_DELAY));
    const exist = MOCK_COMPANIES.find(c => c.id === id);
    if (!exist) throw new Error('Company not found');
    return { ...exist, ...company };
  }

  async deleteCompany(id: string): Promise<void> {
    await new Promise(r => setTimeout(r, SIMULATE_DELAY));
    console.log(`[Mock] Deleted company ${id}`);
  }
}

export class MockReportService implements IReportService {
  async getFinancialReport(range: { startYear: number; startMonth: number; endYear: number; endMonth: number; }, searchQuery: string = ''): Promise<FinancialReportItem[]> {
    await new Promise(r => setTimeout(r, 800));
    // Simulate report generation logic similar to ReportManagement.tsx
    const companies = MOCK_COMPANIES.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    // Simplified logic for mock: return one row per company for the period
    return companies.map(c => {
        const opening = 5000;
        const prepaid = 2000; 
        const deducted = 1500;
        return {
            companyId: c.id,
            companyName: c.name,
            month: `${range.startYear}-${range.startMonth}`,
            openingBalance: opening,
            prepaidAmount: prepaid,
            deductedAmount: deducted,
            closingBalance: opening + prepaid - deducted
        };
    });
  }

  async exportReport(range: any): Promise<void> {
    await new Promise(r => setTimeout(r, 1000));
    console.log('[Mock] Exported report', range);
  }
}

export class MockAlertService implements IAlertService {
  async getAlerts(status?: 'pending' | 'resolved'): Promise<SystemAlert[]> {
    await new Promise(r => setTimeout(r, SIMULATE_DELAY));
    if (status) {
        return MOCK_ALERTS.filter(a => a.status === status);
    }
    return MOCK_ALERTS;
  }

  async markAsResolved(id: string): Promise<void> {
    await new Promise(r => setTimeout(r, SIMULATE_DELAY));
    console.log(`[Mock] Alert ${id} resolved`);
  }

  async getUnreadCount(): Promise<number> {
      return MOCK_ALERTS.filter(a => a.status === 'pending').length;
  }
}

export class MockConfigService implements IConfigService {
  async getLLMConfig(): Promise<LLMConfig> {
    return {
        provider: 'openai',
        apiKey: 'sk-mock-key',
        baseUrl: 'https://api.openai.com/v1',
        modelName: 'gpt-4o'
    };
  }

  async saveLLMConfig(config: LLMConfig): Promise<void> {
    await new Promise(r => setTimeout(r, 500));
    console.log('[Mock] Saved LLM Config', config);
  }

  async getAppConfig(): Promise<AppConfig> {
    return {
        language: 'zh-CN',
        theme: 'light',
        notifications: true
    };
  }

  async saveAppConfig(config: AppConfig): Promise<void> {
    await new Promise(r => setTimeout(r, 500));
    console.log('[Mock] Saved App Config', config);
  }

  async backupData(): Promise<Blob> {
    return new Blob(['mock-backup-data'], { type: 'application/json' });
  }

  async clearData(): Promise<void> {
    await new Promise(r => setTimeout(r, 1000));
    console.log('[Mock] Data cleared');
  }
}
