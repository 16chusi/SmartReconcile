import { IPrepaidParkingService } from '../interfaces';
import {
  PrepaidParkingFilter,
  PrepaidParkingListResponse,
  PrepaidParkingDetailResponse,
  PrepaidParkingRecord,
  PrepaidParkingSummary,
  CompanySummary,
  BankTransaction
} from '../../types';
import {
  GetPrepaidParkingList,
  GetPrepaidParkingDetail,
  UpdatePrepaidParkingConsumption,
  GetAvailableTransactions,
  GetPrepaidParkingDetailsByCompany
} from '../../wailsjs/go/main/App';
import { models } from '../../wailsjs/go/models';

/**
 * 预收停车费服务实现
 * 使用 Wails 后端绑定
 */
export class PrepaidParkingServiceImpl implements IPrepaidParkingService {

  /**
   * 获取预收停车费列表
   * @param filter 筛选条件
   * @returns 列表响应
   */
  async getList(filter: PrepaidParkingFilter): Promise<PrepaidParkingListResponse> {
    try {
      // 构建 Go struct 的筛选条件
      // 注意：Go 使用 *uint (指针) 表示可选参数，undefined 会被转换为 nil
      const goFilter: models.PrepaidParkingFilter = {
        ConsumptionCompanyID: filter.consumptionCompanyId,
        ConsumptionCompanyName: filter.consumptionCompanyName || '',
        StartDate: filter.startDate || '',
        EndDate: filter.endDate || '',
        Page: filter.page || 1,
        PageSize: filter.pageSize || 20,
      };

      console.log('[PrepaidParkingService] Frontend filter:', filter);
      console.log('[PrepaidParkingService] Go filter:', goFilter);
      console.log('[PrepaidParkingService] Go filter JSON:', JSON.stringify(goFilter));

      const result = await GetPrepaidParkingList(goFilter);

      console.log('[PrepaidParkingService] Result:', result);

      // 转换响应格式
      return {
        list: (result.list || []).map(this.convertRecord),
        summary: this.convertSummary(result.summary),
        pagination: result.pagination,
      };
    } catch (error) {
      console.error('获取预收停车费列表失败:', error);
      return {
        list: [],
        summary: {
          totalAmount: 0,
          totalCount: 0,
          companySummaries: [],
        },
        pagination: {
          page: 1,
          pageSize: 20,
          total: 0,
        },
      };
    }
  }

  /**
   * 获取预收停车费详情
   * @param id 记录ID
   * @returns 详情响应
   */
  async getDetail(id: number): Promise<PrepaidParkingDetailResponse> {
    try {
      const result = await GetPrepaidParkingDetail(id);
      return {
        record: this.convertRecord(result.record),
        consumptionDetails: (result.consumptionDetails || []).map(this.convertBankTransaction),
      };
    } catch (error) {
      console.error('获取预收停车费详情失败:', error);
      throw new Error(`获取详情失败: ${error}`);
    }
  }

  /**
   * 更新消费公司
   * @param id 记录ID
   * @param consumptionCompanyID 消费公司ID
   * @param notes 备注
   * @returns 更新后的记录
   */
  async updateConsumptionCompany(id: number, consumptionCompanyID: number, notes?: string): Promise<PrepaidParkingRecord> {
    try {
      const result = await UpdatePrepaidParkingConsumption(id, consumptionCompanyID, notes || '');
      return this.convertRecord(result);
    } catch (error) {
      console.error('更新消费公司失败:', error);
      throw new Error(`更新失败: ${error}`);
    }
  }

  /**
   * 获取可用于创建预收停车费的原始交易记录（所有文件）
   * @returns 交易记录列表
   */
  async getAvailableTransactions(): Promise<BankTransaction[]> {
    try {
      const result = await GetAvailableTransactions();
      return result.map(this.convertBankTransaction);
    } catch (error) {
      console.error('获取可用交易失败:', error);
      return [];
    }
  }

  /**
   * 获取指定消费公司的所有明细记录（贷方记录 - 充值记录）
   * @param consumptionCompanyName 消费公司名称
   * @param filter 筛选条件
   * @returns 交易记录列表
   */
  async getDetailsByConsumptionCompany(consumptionCompanyName: string, filter: PrepaidParkingFilter): Promise<BankTransaction[]> {
    try {
      const goFilter: models.PrepaidParkingFilter = {
        ConsumptionCompanyID: undefined, // 详情查看时不使用筛选器中的公司ID
        ConsumptionCompanyName: consumptionCompanyName,
        StartDate: filter.startDate || '',
        EndDate: filter.endDate || '',
        Page: filter.page || 1,
        PageSize: filter.pageSize || 20,
      };

      console.log('[PrepaidParkingService] Getting details for company:', consumptionCompanyName);
      console.log('[PrepaidParkingService] Filter:', goFilter);
      const result = await GetPrepaidParkingDetailsByCompany(consumptionCompanyName, goFilter);
      console.log('[PrepaidParkingService] Raw result:', result);
      const converted = result.map(this.convertBankTransaction);
      console.log('[PrepaidParkingService] Converted result:', converted);
      return converted;
    } catch (error) {
      console.error('获取消费公司明细失败:', error);
      return [];
    }
  }

  /**
   * 转换预收停车费记录（直接映射 bank_transactions）
   */
  private convertRecord(goRecord: models.PrepaidParkingRecord): PrepaidParkingRecord {
    return {
      id: goRecord.id,
      userId: goRecord.userId,
      fileId: goRecord.fileId,
      sequenceNo: goRecord.sequenceNo,
      bookingDate: goRecord.bookingDate,
      companyName: goRecord.companyName,
      companyID: goRecord.companyID,
      creditAmount: goRecord.creditAmount,
      details: goRecord.details,
      notes: goRecord.notes,
      referenceNo: goRecord.referenceNo,
      bookingDateOriginal: goRecord.bookingDateOriginal,
      detailsOriginal: goRecord.detailsOriginal,
      updatedAt: goRecord.updatedAt ? new Date(goRecord.updatedAt).toISOString() : '',
    };
  }

  /**
   * 转换汇总信息
   */
  private convertSummary(goSummary: models.PrepaidParkingSummary): PrepaidParkingSummary {
    return {
      totalAmount: goSummary.totalAmount,
      totalCount: goSummary.totalCount,
      companySummaries: (goSummary.companySummaries || []).map(goSummary => ({
        companyId: goSummary.companyId,
        companyName: goSummary.companyName,
        totalAmount: goSummary.totalAmount,
        count: goSummary.count,
        lastPaymentDate: goSummary.lastPaymentDate,
      })),
    };
  }

  /**
   * 转换银行交易记录
   */
  private convertBankTransaction(goTx: models.BankTransaction): any {
    return {
      id: goTx.id,
      fileId: goTx.fileId,
      userId: goTx.userId,
      sequenceNo: goTx.sequenceNo,
      bookingDate: goTx.bookingDate,
      valueDate: goTx.valueDate,
      transactionType: goTx.transactionType,
      voucherType: goTx.voucherType,
      voucherNo: goTx.voucherNo,
      details: goTx.details,
      debitAmount: goTx.debitAmount,
      creditAmount: goTx.creditAmount,
      balance: goTx.balance,
      referenceNo: goTx.referenceNo,
      notes: goTx.notes,
      companyName: goTx.companyName,
      companyId: goTx.companyId,
      createdAt: goTx.createdAt ? new Date(goTx.createdAt).toISOString() : '',
    };
  }
}
