import {
  ICompanyService, IReportService, IAlertService
} from '../interfaces';
import {
  Company, FinancialReportItem, SystemAlert
} from '../../types';
import {
  MOCK_COMPANIES, MOCK_ALERTS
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

  async markAsResolved(id: number): Promise<void> {
    await new Promise(r => setTimeout(r, SIMULATE_DELAY));
    console.log(`[Mock] Alert ${id} resolved`);
  }

  async getUnreadCount(): Promise<number> {
      return MOCK_ALERTS.filter(a => a.status === 'pending').length;
  }
}
