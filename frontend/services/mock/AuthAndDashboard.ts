import { IAuthService, IDashboardService } from '../interfaces';
import { User, LoginCredentials, ChangePasswordParams, DashboardStats } from '../../types';

export class MockAuthService implements IAuthService {
  private readonly STORAGE_KEY_LOGGED_IN = 'sra_is_logged_in';
  private readonly DEFAULT_USER = 'admin';
  private readonly DEFAULT_PASS = 'admin';

  async login(credentials: LoginCredentials): Promise<User> {
    await new Promise(resolve => setTimeout(resolve, 800)); // Simulate delay
    if (credentials.username === this.DEFAULT_USER && credentials.password === this.DEFAULT_PASS) {
      localStorage.setItem(this.STORAGE_KEY_LOGGED_IN, 'true');
      return { username: 'admin', name: '财务管理员', role: 'admin' };
    }
    throw new Error('用户名或密码错误');
  }

  async logout(): Promise<void> {
    localStorage.removeItem(this.STORAGE_KEY_LOGGED_IN);
  }

  async getCurrentUser(): Promise<User | null> {
    const loggedIn = localStorage.getItem(this.STORAGE_KEY_LOGGED_IN) === 'true';
    return loggedIn ? { username: 'admin', name: '财务管理员', role: 'admin' } : null;
  }

  async changePassword(params: ChangePasswordParams): Promise<{ success: boolean; message: string }> {
    await new Promise(resolve => setTimeout(resolve, 800));
    if (params.oldPass !== this.DEFAULT_PASS) {
        return { success: false, message: '旧密码错误' };
    }
    return { success: true, message: '密码修改成功' };
  }
}

export class MockDashboardService implements IDashboardService {
  async getStats(): Promise<DashboardStats> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return {
      monthly_income: 1294095,
      processed_count: 128,
      pending_reconcile_count: 14,
      yearly_total: 2442701,
      income_trend: 12,
      processed_trend: 5,
      reconcile_trend: -2,
      yearly_trend: 8
    };
  }

  async getTrendData(year: number): Promise<{ name: string; income: number; expense: number }[]> {
     return [
        { name: 'Jan', income: 4000, expense: 2400 },
        { name: 'Feb', income: 3000, expense: 1398 },
        { name: 'Mar', income: 2000, expense: 9800 },
        { name: 'Apr', income: 2780, expense: 3908 },
        { name: 'May', income: 1890, expense: 4800 },
        { name: 'Jun', income: 2390, expense: 3800 },
        { name: 'Jul', income: 3490, expense: 4300 },
     ];
  }
}
