import {
  ICompanyService, IReportService, IAlertService
} from '../interfaces';
import {
  Company, FinancialReportItem, SystemAlert
} from '../../types';
import {
  GetCompanies, GetCompany, CreateCompany, UpdateCompany, DeleteCompany,
  GetPendingAlerts, MarkAlertAsResolved, GetUnreadAlertCount
} from '../../wailsjs/go/main/App';
import { models } from '../../wailsjs/go/models';

export class CompanyServiceImpl implements ICompanyService {
  async getCompanies(searchQuery: string = ''): Promise<Company[]> {
    try {
      const result = await GetCompanies(searchQuery || '');
      return result.map(c => ({
        id: c.id.toString(),
        name: c.name,
        shortName: c.shortName,
        taxId: c.taxId,
        contactPerson: c.contactPerson,
        phone: c.phone,
        address: c.address,
        createdAt: new Date(c.createdAt).toISOString().split('T')[0]
      }));
    } catch (error) {
      console.error('获取公司列表失败:', error);
      throw error;
    }
  }

  async getCompanyById(id: string): Promise<Company | null> {
    try {
      const result = await GetCompany(parseInt(id));
      if (!result) return null;
      return {
        id: result.id.toString(),
        name: result.name,
        shortName: result.shortName,
        taxId: result.taxId,
        contactPerson: result.contactPerson,
        phone: result.phone,
        address: result.address,
        createdAt: new Date(result.createdAt).toISOString().split('T')[0]
      };
    } catch (error) {
      console.error('获取公司详情失败:', error);
      return null;
    }
  }

  async createCompany(company: Omit<Company, 'id' | 'createdAt'>): Promise<Company> {
    try {
      const goCompany = new models.Company({
        name: company.name,
        shortName: company.shortName || '',
        taxId: company.taxId || '',
        contactPerson: company.contactPerson || '',
        phone: company.phone || '',
        address: company.address || '',
        autoCreated: false
      });
      const result = await CreateCompany(goCompany);
      return {
        id: result.id.toString(),
        name: result.name,
        shortName: result.shortName,
        taxId: result.taxId,
        contactPerson: result.contactPerson,
        phone: result.phone,
        address: result.address,
        createdAt: new Date(result.createdAt).toISOString().split('T')[0]
      };
    } catch (error) {
      console.error('创建公司失败:', error);
      throw error;
    }
  }

  async updateCompany(id: string, company: Partial<Company>): Promise<Company> {
    try {
      const updates: Record<string, any> = {};
      if (company.name) updates.name = company.name;
      if (company.shortName !== undefined) updates.short_name = company.shortName;
      if (company.taxId !== undefined) updates.tax_id = company.taxId;
      if (company.contactPerson !== undefined) updates.contact_person = company.contactPerson;
      if (company.phone !== undefined) updates.phone = company.phone;
      if (company.address !== undefined) updates.address = company.address;

      const result = await UpdateCompany(parseInt(id), updates);
      return {
        id: result.id.toString(),
        name: result.name,
        shortName: result.shortName,
        taxId: result.taxId,
        contactPerson: result.contactPerson,
        phone: result.phone,
        address: result.address,
        createdAt: new Date(result.createdAt).toISOString().split('T')[0]
      };
    } catch (error) {
      console.error('更新公司失败:', error);
      throw error;
    }
  }

  async deleteCompany(id: string): Promise<void> {
    try {
      await DeleteCompany(parseInt(id));
    } catch (error) {
      console.error('删除公司失败:', error);
      throw error;
    }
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
    try {
      const alerts = await GetPendingAlerts();
      // Filter by status if provided
      if (status) {
        return alerts
          .filter(a => a.status === status)
          .map(a => ({
            id: a.id.toString(),
            title: a.title,
            message: a.message,
            type: a.type as 'error' | 'warning' | 'info' | 'success',
            status: a.status as 'pending' | 'resolved',
            time: new Date(a.created_at).toLocaleString('zh-CN')
          }));
      }
      return alerts.map(a => ({
        id: a.id.toString(),
        title: a.title,
        message: a.message,
        type: a.type as 'error' | 'warning' | 'info' | 'success',
        status: a.status as 'pending' | 'resolved',
        time: new Date(a.created_at).toLocaleString('zh-CN')
      }));
    } catch (error) {
      console.error('获取告警列表失败:', error);
      throw error;
    }
  }

  async markAsResolved(id: string): Promise<void> {
    try {
      await MarkAlertAsResolved(parseInt(id));
    } catch (error) {
      console.error('标记告警为已解决失败:', error);
      throw error;
    }
  }

  async getUnreadCount(): Promise<number> {
    try {
      return await GetUnreadAlertCount();
    } catch (error) {
      console.error('获取未读告警数量失败:', error);
      return 0;
    }
  }
}
