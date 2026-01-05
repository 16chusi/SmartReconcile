import { IAuthService, IDashboardService } from '../interfaces';
import { User, LoginCredentials, ChangePasswordParams, DashboardStats } from '../../types';

// TODO: Import actual Wails bindings when generated
// import { Login, Logout, ... } from '../../wailsjs/go/main/App';

export class AuthServiceImpl implements IAuthService {
  async login(credentials: LoginCredentials): Promise<User> {
    // return window['go']['main']['App']['Login'](credentials);
    throw new Error('Wails implementation pending');
  }

  async logout(): Promise<void> {
    // return window['go']['main']['App']['Logout']();
    throw new Error('Wails implementation pending');
  }

  async getCurrentUser(): Promise<User | null> {
    // return window['go']['main']['App']['GetCurrentUser']();
    return null; 
  }

  async changePassword(params: ChangePasswordParams): Promise<{ success: boolean; message: string }> {
    throw new Error('Wails implementation pending');
  }
}

export class DashboardServiceImpl implements IDashboardService {
  async getStats(): Promise<DashboardStats> {
    throw new Error('Wails implementation pending');
  }

  async getTrendData(year: number): Promise<{ name: string; income: number; expense: number }[]> {
    throw new Error('Wails implementation pending');
  }
}
