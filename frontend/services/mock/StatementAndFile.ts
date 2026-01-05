import { 
  IStatementService, IFileService, ITransactionService, IBillingService 
} from '../interfaces';
import { 
  MonthlySummary, StatementFile, BankTransaction, Company 
} from '../../types';
import { 
  MOCK_TRANSACTIONS, MOCK_BILLING_DATA, MOCK_FILES, MOCK_COMPANIES 
} from '../../services/mockData';

const SIMULATE_DELAY = 600;

export class MockStatementService implements IStatementService {
  async getMonthlySummaries(year: number, searchQuery: string = ''): Promise<MonthlySummary[]> {
    await new Promise(r => setTimeout(r, SIMULATE_DELAY));
    
    const companies = MOCK_COMPANIES.filter(c => 
      c.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return companies.map(company => {
      // Mock aggregations like in the original StatementList.tsx
      const initialBalance = company.name.length * 5000 + 2000;
      let currentBalance = initialBalance;
      const data: Record<number, number> = {}; // Actually StatementList used MonthlySummary which has `data: { [month]: number }` BUT processedData had more complex structure.
      // The MonthlySummary type in types.ts is: { id, companyName, year, data: { month: number }, total: number }
      // The MockData provided billing data which matches this structure.
      
      // However, IStatementService expects aggregated view? 
      // Let's stick to what the UI needs. The UI logic was calculating balance on the fly.
      // For this MockService, let's return MOCK_BILLING_DATA for now as a base, filtering by year/company
      
      const billing = MOCK_BILLING_DATA.find(b => b.companyName === company.name && b.year === year);
      
      return billing || {
          id: `empty_${company.id}`,
          companyName: company.name,
          year: year,
          data: {},
          total: 0
      };
    });
  }

  async getCompanyStatementDetail(companyId: string, year: number): Promise<MonthlySummary | null> {
    await new Promise(r => setTimeout(r, SIMULATE_DELAY));
    // Find company name first
    const company = MOCK_COMPANIES.find(c => c.id === companyId);
    if (!company) return null;
    
    const billing = MOCK_BILLING_DATA.find(b => b.companyName === company.name && b.year === year);
    return billing || null;
  }

  async exportStatements(year: number, type: string[]): Promise<void> {
     await new Promise(r => setTimeout(r, 1000));
     console.log(`[Mock] Exported ${year} statements with fields: ${type.join(', ')}`);
  }
}

export class MockFileService implements IFileService {
  async getFiles(searchQuery: string = ''): Promise<StatementFile[]> {
    await new Promise(r => setTimeout(r, SIMULATE_DELAY));
    return MOCK_FILES.filter(f => f.fileName.toLowerCase().includes(searchQuery.toLowerCase()));
  }

  async uploadFile(file: File): Promise<StatementFile> {
    await new Promise(r => setTimeout(r, 2000)); // Simulate upload + AI parsing
    return {
      id: `f${Date.now()}`,
      fileName: file.name,
      uploadDate: new Date().toLocaleString(),
      status: 'completed',
      recordCount: Math.floor(Math.random() * 20) + 1,
      creditTotal: 50000.00,
      debitTotal: 0,
      totalAmount: 50000.00,
      bankName: 'Mock Bank',
      accountName: 'Mock Account',
      periodStart: '20250101',
      periodEnd: '20250131'
    };
  }

  async deleteFile(id: string): Promise<void> {
    await new Promise(r => setTimeout(r, SIMULATE_DELAY));
    console.log(`[Mock] Deleted file ${id}`);
  }

  async getFileDetail(id: string): Promise<StatementFile | null> {
    await new Promise(r => setTimeout(r, SIMULATE_DELAY));
    return MOCK_FILES.find(f => f.id === id) || null;
  }

  async reparseFile(id: string): Promise<StatementFile> {
    await new Promise(r => setTimeout(r, 3000));
    const file = MOCK_FILES.find(f => f.id === id);
    if (!file) throw new Error('File not found');
    return { ...file, status: 'completed' };
  }
}

export class MockTransactionService implements ITransactionService {
  async getTransactions(filter: { startDate?: string; endDate?: string; type?: string; search?: string; }): Promise<BankTransaction[]> {
    await new Promise(r => setTimeout(r, SIMULATE_DELAY));
    return MOCK_TRANSACTIONS.filter(t => {
      const matchStart = filter.startDate ? t.date >= filter.startDate : true;
      const matchEnd = filter.endDate ? t.date <= filter.endDate : true;
      const matchType = filter.type && filter.type !== 'all' ? t.type === filter.type : true;
      const matchSearch = filter.search 
        ? (t.description.includes(filter.search) || t.oppositeAccountName.includes(filter.search))
        : true;
      return matchStart && matchEnd && matchType && matchSearch;
    });
  }

  async getTransactionSummary(filter: any): Promise<{ debit: number; credit: number }> {
     const txs = await this.getTransactions(filter);
     return txs.reduce((acc, curr) => {
        if (curr.direction === 'debit') acc.debit += curr.amount;
        else acc.credit += curr.amount;
        return acc;
     }, { debit: 0, credit: 0 });
  }
}

export class MockBillingService implements IBillingService {
  async getBillingData(year: number, searchQuery: string = ''): Promise<MonthlySummary[]> {
    await new Promise(r => setTimeout(r, SIMULATE_DELAY));
    return MOCK_BILLING_DATA.filter(b => 
       b.year === year && b.companyName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  async addManualEntry(entry: { companyName: string; date: string; amount: number; description?: string; }): Promise<boolean> {
    await new Promise(r => setTimeout(r, 800));
    console.log('[Mock] Added manual entry:', entry);
    return true;
  }

  async importBillingFile(file: File): Promise<{ success: boolean; count: number }> {
    await new Promise(r => setTimeout(r, 1500));
    return { success: true, count: 12 };
  }
}
