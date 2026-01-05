import { 
  IStatementService, IFileService, ITransactionService, IBillingService 
} from '../interfaces';
import { 
  MonthlySummary, StatementFile, BankTransaction 
} from '../../types';

export class StatementServiceImpl implements IStatementService {
  async getMonthlySummaries(year: number, searchQuery: string = ''): Promise<MonthlySummary[]> {
    throw new Error('Wails implementation pending');
  }

  async getCompanyStatementDetail(companyId: string, year: number): Promise<MonthlySummary | null> {
    throw new Error('Wails implementation pending');
  }

  async exportStatements(year: number, type: string[]): Promise<void> {
    throw new Error('Wails implementation pending');
  }
}

export class FileServiceImpl implements IFileService {
  async getFiles(searchQuery: string = ''): Promise<StatementFile[]> {
    throw new Error('Wails implementation pending');
  }

  async uploadFile(file: File): Promise<StatementFile> {
    // Should convert File to base64 or handle path in Wails
    throw new Error('Wails implementation pending');
  }

  async deleteFile(id: string): Promise<void> {
    throw new Error('Wails implementation pending');
  }

  async getFileDetail(id: string): Promise<StatementFile | null> {
    throw new Error('Wails implementation pending');
  }

  async reparseFile(id: string): Promise<StatementFile> {
    throw new Error('Wails implementation pending');
  }
}

export class TransactionServiceImpl implements ITransactionService {
  async getTransactions(filter: any): Promise<BankTransaction[]> {
    throw new Error('Wails implementation pending');
  }

  async getTransactionSummary(filter: any): Promise<{ debit: number; credit: number }> {
    throw new Error('Wails implementation pending');
  }
}

export class BillingServiceImpl implements IBillingService {
  async getBillingData(year: number, searchQuery: string = ''): Promise<MonthlySummary[]> {
    throw new Error('Wails implementation pending');
  }

  async addManualEntry(entry: any): Promise<boolean> {
    throw new Error('Wails implementation pending');
  }

  async importBillingFile(file: File): Promise<{ success: boolean; count: number }> {
    throw new Error('Wails implementation pending');
  }
}
