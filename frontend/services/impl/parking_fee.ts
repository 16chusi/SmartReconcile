import { IParkingFeeService } from '../interfaces/parking_fee';
import {
  ParkingFeeRecord,
  CreateFeeRequest,
  CompanyMonthlySummary,
  ParkingFeeSummary,
  CompanyMonthlyData
} from '../../types';
import {
  ParkingFeeImportExcel,
  ParkingFeeCreateManual,
  ParkingFeeBatchCreate,
  ParkingFeeBatchUpdate,
  ParkingFeeGetRecords,
  ParkingFeeGetCompanyMonthlySummary,
  ParkingFeeGetSummary,
  ParkingFeeDeleteRecord,
  ParkingFeeDeleteByCompany,
  ParkingFeeParseExcel,
  ParkingFeeGetCompanyMonthlyData,
  ParkingFeeRemoveDuplicates
} from '../../wailsjs/go/main/App';
import { models, services } from '../../wailsjs/go/models';

/**
 * 实扣停车费服务实现
 * 使用 Wails 后端绑定
 */
export class ParkingFeeServiceImpl implements IParkingFeeService {

  /**
   * 导入Excel/CSV文件
   * @param month 消费月份 (YYYY-MM)
   * @param fileData 文件数据 (Uint8Array)
   */
  async importExcel(month: string, fileData: Uint8Array): Promise<void> {
    try {
      console.log('[ParkingFeeService] Importing Excel for month:', month);
      // 将 Uint8Array 转换为 number[]
      const fileArray = Array.from(fileData);
      await ParkingFeeImportExcel(month, fileArray);
      console.log('[ParkingFeeService] Import successful');
    } catch (error) {
      console.error('导入Excel失败:', error);
      throw new Error(`导入失败: ${error}`);
    }
  }

  /**
   * 手动创建单条记录
   * @param request 创建请求
   */
  async createManual(request: CreateFeeRequest): Promise<void> {
    try {
      const goRequest: services.CreateFeeRequest = {
        company_name: request.companyName,
        consumption_month: request.consumptionMonth,
        consumption_times: request.consumptionTimes,
        amount: request.amount,
      };
      await ParkingFeeCreateManual(goRequest);
    } catch (error) {
      console.error('手动创建记录失败:', error);
      throw new Error(`创建失败: ${error}`);
    }
  }

  /**
   * 批量创建记录
   * @param requests 创建请求列表
   */
  async batchCreate(requests: CreateFeeRequest[]): Promise<void> {
    try {
      const goRequests: services.CreateFeeRequest[] = requests.map(req => ({
        company_name: req.companyName,
        consumption_month: req.consumptionMonth,
        consumption_times: req.consumptionTimes,
        amount: req.amount,
      }));
      await ParkingFeeBatchCreate(goRequests);
    } catch (error) {
      console.error('批量创建记录失败:', error);
      throw new Error(`批量创建失败: ${error}`);
    }
  }

  /**
   * 批量更新记录
   * @param requests 更新请求列表
   */
  async batchUpdate(requests: CreateFeeRequest[]): Promise<void> {
    try {
      const goRequests: services.CreateFeeRequest[] = requests.map(req => ({
        company_name: req.companyName,
        consumption_month: req.consumptionMonth,
        consumption_times: req.consumptionTimes,
        amount: req.amount,
      }));
      await ParkingFeeBatchUpdate(goRequests);
    } catch (error) {
      console.error('批量更新记录失败:', error);
      throw new Error(`批量更新失败: ${error}`);
    }
  }

  /**
   * 获取记录列表
   * @param month 月份 (可选)
   * @param companyName 公司名称 (可选, 支持模糊搜索)
   */
  async getRecords(month?: string, companyName?: string): Promise<ParkingFeeRecord[]> {
    try {
      const result = await ParkingFeeGetRecords(month || '', companyName || '');
      return result.map(this.convertRecord);
    } catch (error) {
      console.error('获取记录列表失败:', error);
      return [];
    }
  }

  /**
   * 获取公司维度的月度汇总（用于表格展示）
   * @param year 年份
   */
  async getCompanyMonthlySummary(year: string): Promise<CompanyMonthlySummary[]> {
    try {
      const result = await ParkingFeeGetCompanyMonthlySummary(year);
      return result.map(item => ({
        company_name: item.company_name as string,
        total: item.total as number,
        ...Object.keys(item)
          .filter(key => key !== 'company_name' && key !== 'total')
          .reduce((acc, key) => {
            acc[key] = (item[key] as number) || 0;
            return acc;
          }, {} as Record<string, number | string>),
      }));
    } catch (error) {
      console.error('获取公司月度汇总失败:', error);
      return [];
    }
  }

  /**
   * 获取汇总数据
   * @param month 月份 (可选)
   */
  async getSummary(month?: string): Promise<ParkingFeeSummary> {
    try {
      const result = await ParkingFeeGetSummary(month || '');
      return {
        total_amount: result.total_amount as number,
        total_count: result.total_count as number,
      };
    } catch (error) {
      console.error('获取汇总数据失败:', error);
      return {
        total_amount: 0,
        total_count: 0,
      };
    }
  }

  /**
   * 删除单条记录
   * @param id 记录ID
   */
  async deleteRecord(id: number): Promise<void> {
    try {
      await ParkingFeeDeleteRecord(id);
    } catch (error) {
      console.error('删除记录失败:', error);
      throw new Error(`删除失败: ${error}`);
    }
  }

  /**
   * 删除某公司的所有记录
   * @param companyName 公司名称
   */
  async deleteByCompany(companyName: string): Promise<void> {
    try {
      await ParkingFeeDeleteByCompany(companyName);
    } catch (error) {
      console.error('删除公司记录失败:', error);
      throw new Error(`删除失败: ${error}`);
    }
  }

  /**
   * 纯解析Excel/CSV文件，返回解析结果（不导入数据库）
   * @param fileData 文件数据 (Uint8Array)
   * @returns 解析后的记录列表
   */
  async parseExcel(fileData: Uint8Array): Promise<CreateFeeRequest[]> {
    try {
      console.log('[ParkingFeeService] Parsing Excel file');
      // 将 Uint8Array 转换为 number[]
      const fileArray = Array.from(fileData);
      const result = await ParkingFeeParseExcel(fileArray);
      // 转换为前端格式
      return result.map(req => ({
        companyName: req.company_name,
        consumptionMonth: req.consumption_month,
        consumptionTimes: req.consumption_times,
        amount: req.amount,
      }));
    } catch (error) {
      console.error('解析Excel失败:', error);
      throw new Error(`解析失败: ${error}`);
    }
  }

  /**
   * 获取指定公司和年份的月度数据（用于编辑）
   * @param companyName 公司名称
   * @param year 年份
   */
  async getCompanyMonthlyData(companyName: string, year: string): Promise<CompanyMonthlyData> {
    try {
      const result = await ParkingFeeGetCompanyMonthlyData(companyName, year);
      // 转换为前端格式
      const data: CompanyMonthlyData = {};
      for (const month in result) {
        data[month] = {
          amount: result[month].amount as number,
          times: result[month].times as number,
        };
      }
      return data;
    } catch (error) {
      console.error('获取公司月度数据失败:', error);
      return {};
    }
  }

  /**
   * 清理数据库中的重复记录
   * 保留每条记录的最新一条（根据 id 最大）
   */
  async removeDuplicates(): Promise<void> {
    try {
      console.log('[ParkingFeeService] Removing duplicates');
      await ParkingFeeRemoveDuplicates();
      console.log('[ParkingFeeService] Duplicates removed successfully');
    } catch (error) {
      console.error('清理重复记录失败:', error);
      throw new Error(`清理失败: ${error}`);
    }
  }

  /**
   * 转换停车费记录
   */
  private convertRecord(goRecord: models.ParkingFeeRecord): ParkingFeeRecord {
    return {
      id: goRecord.id,
      userId: goRecord.user_id,
      companyId: goRecord.company_id,
      companyName: goRecord.company_name,
      consumptionMonth: goRecord.consumption_month,
      consumptionTimes: goRecord.consumption_times,
      amount: goRecord.amount,
      createdAt: goRecord.created_at ? new Date(goRecord.created_at).toISOString() : '',
      updatedAt: goRecord.updated_at ? new Date(goRecord.updated_at).toISOString() : '',
    };
  }
}
