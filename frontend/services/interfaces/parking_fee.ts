import {
  ParkingFeeRecord,
  CreateFeeRequest,
  CompanyMonthlySummary,
  ParkingFeeSummary,
  CompanyMonthlyData
} from '../../types';

/**
 * 实扣停车费服务接口
 */
export interface IParkingFeeService {
  /**
   * 导入Excel/CSV文件
   * @param month 消费月份 (YYYY-MM)
   * @param fileData 文件数据 (Uint8Array)
   */
  importExcel(month: string, fileData: Uint8Array): Promise<void>;

  /**
   * 手动创建单条记录
   * @param request 创建请求
   */
  createManual(request: CreateFeeRequest): Promise<void>;

  /**
   * 批量创建记录
   * @param requests 创建请求列表
   */
  batchCreate(requests: CreateFeeRequest[]): Promise<void>;

  /**
   * 批量更新记录
   * @param requests 更新请求列表
   */
  batchUpdate(requests: CreateFeeRequest[]): Promise<void>;

  /**
   * 获取记录列表
   * @param month 月份 (可选)
   * @param companyName 公司名称 (可选, 支持模糊搜索)
   */
  getRecords(month?: string, companyName?: string): Promise<ParkingFeeRecord[]>;

  /**
   * 获取公司维度的月度汇总（用于表格展示）
   * @param year 年份
   */
  getCompanyMonthlySummary(year: string): Promise<CompanyMonthlySummary[]>;

  /**
   * 获取汇总数据
   * @param month 月份 (可选)
   */
  getSummary(month?: string): Promise<ParkingFeeSummary>;

  /**
   * 删除单条记录
   * @param id 记录ID
   */
  deleteRecord(id: number): Promise<void>;

  /**
   * 删除某公司的所有记录
   * @param companyName 公司名称
   */
  deleteByCompany(companyName: string): Promise<void>;

  /**
   * 纯解析Excel/CSV文件，返回解析结果（不导入数据库）
   * @param fileData 文件数据 (Uint8Array)
   * @returns 解析后的记录列表
   */
  parseExcel(fileData: Uint8Array): Promise<CreateFeeRequest[]>;

  /**
   * 获取指定公司和年份的月度数据（用于编辑）
   * @param companyName 公司名称
   * @param year 年份
   * @returns 月度数据（月份 -> {amount, times}）
   */
  getCompanyMonthlyData(companyName: string, year: string): Promise<CompanyMonthlyData>;

  /**
   * 清理数据库中的重复记录
   * 保留每条记录的最新一条（根据 id 最大）
   */
  removeDuplicates(): Promise<void>;
}
