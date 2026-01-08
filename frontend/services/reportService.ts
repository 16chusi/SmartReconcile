import { models } from '../wailsjs/go/models';
import {
  GetFinancialSummary,
  GetCompanyComparison,
  GetOverdueDetails,
  GetYearlyTrendData,
  GetCompanyConsumptionTrend
} from '../wailsjs/go/main/App';

// 使用 Wails 生成的模型类型
export type ReportRequest = models.ReportRequest;
export type FinancialSummary = models.FinancialSummary;
export type CompanyComparison = models.CompanyComparison;
export type OverdueDetail = models.OverdueDetail;
export type TrendData = models.TrendData;
export type CompanyConsumptionTrend = models.CompanyConsumptionTrend;

/**
 * 报表服务 - 封装所有报表相关的 API 调用
 */
export class ReportService {

  /**
   * 获取财务汇总报表
   * @param req 报表请求参数
   * @returns 财务汇总数据
   */
  async getFinancialSummary(req: ReportRequest): Promise<FinancialSummary> {
    try {
      return await GetFinancialSummary(req);
    } catch (error) {
      console.error('获取财务汇总报表失败:', error);
      throw error;
    }
  }

  /**
   * 获取公司缴费消费对比
   * @param year 年份
   * @param month 月份
   * @returns 公司对比数据列表
   */
  async getCompanyComparison(year: string, month: string): Promise<CompanyComparison[]> {
    try {
      return await GetCompanyComparison(year, month);
    } catch (error) {
      console.error('获取公司缴费消费对比失败:', error);
      throw error;
    }
  }

  /**
   * 获取欠费明细
   * @param year 年份
   * @param month 月份
   * @returns 欠费明细列表
   */
  async getOverdueDetails(year: string, month: string): Promise<OverdueDetail[]> {
    try {
      return await GetOverdueDetails(year, month);
    } catch (error) {
      console.error('获取欠费明细失败:', error);
      throw error;
    }
  }

  /**
   * 获取年度趋势数据
   * @param year 年份
   * @returns 趋势数据列表
   */
  async getYearlyTrendData(year: string): Promise<TrendData[]> {
    try {
      return await GetYearlyTrendData(year);
    } catch (error) {
      console.error('获取年度趋势数据失败:', error);
      throw error;
    }
  }

  /**
   * 获取公司消费次数趋势
   * @param year 年份
   * @returns 公司消费次数趋势列表
   */
  async getCompanyConsumptionTrend(year: string): Promise<CompanyConsumptionTrend[]> {
    try {
      return await GetCompanyConsumptionTrend(year);
    } catch (error) {
      console.error('获取公司消费次数趋势失败:', error);
      throw error;
    }
  }
}

// 导出单例实例
export const reportService = new ReportService();
