import { IReconciliationService } from '../interfaces';
import { ReconciliationResult, ReconciliationSnapshot } from '../../types';
import {
  PerformReconciliation,
  GetReconciliationHistory
} from '../../wailsjs/go/main/App';

/**
 * 对账服务实现
 */
export class ReconciliationService implements IReconciliationService {

  /**
   * 执行对账计算
   * @param year 年份 (如 "2025")
   * @param month 月份 (如 "01")
   * @returns 对账结果列表
   */
  async performReconciliation(year: string, month: string): Promise<ReconciliationResult[]> {
    try {
      const results = await PerformReconciliation(year, month);
      return results;
    } catch (error) {
      console.error('[ReconciliationService] 执行对账失败:', error);
      throw new Error(`执行对账失败: ${error}`);
    }
  }

  /**
   * 获取对账历史记录
   * @param year 年份 (如 "2025")
   * @param month 月份 (如 "01")
   * @returns 对账历史快照列表
   */
  async getHistory(year: string, month: string): Promise<ReconciliationSnapshot[]> {
    try {
      const snapshots = await GetReconciliationHistory(year, month);
      return snapshots;
    } catch (error) {
      console.error('[ReconciliationService] 获取对账历史失败:', error);
      throw new Error(`获取对账历史失败: ${error}`);
    }
  }
}

// 单例实例
export const reconciliationService = new ReconciliationService();
