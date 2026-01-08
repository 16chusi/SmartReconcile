import { models } from '../wailsjs/go/models';
import { GetDashboardSummary } from '../wailsjs/go/main/App';

// 使用 Wails 生成的模型类型
export type DashboardSummary = models.DashboardSummary;
export type DashboardStats = models.DashboardStats;
export type MonthlyTrend = models.MonthlyTrend;
export type QuickAction = models.QuickAction;

/**
 * 首页工作台服务
 */
export class DashboardService {
  /**
   * 获取首页工作台汇总数据
   * @returns 首页汇总数据
   */
  async getDashboardSummary(): Promise<DashboardSummary | null> {
    try {
      return await GetDashboardSummary();
    } catch (error) {
      console.error('获取首页工作台数据失败:', error);
      return null;
    }
  }
}

// 导出单例实例
export const dashboardService = new DashboardService();
