import { IStatementFileService } from '../interfaces';
import { StatementFile, BankTransaction, TransactionFilters, ValidationResult, TransactionListResponse } from '../../types';
import { UploadStatementFile, GetStatementFiles, GetStatementFile, DeleteStatementFile, ReparseStatementFile, GetStatementTransactions, GetStatementSummary, ValidateStatementFile, GetStatementFileContent } from '../../wailsjs/go/main/App';
import { models, services } from '../../wailsjs/go/models';

/**
 * Convert Go-generated StatementFile to frontend StatementFile type
 */
function convertStatementFile(goFile: models.StatementFile): StatementFile {
  return {
    id: goFile.id,
    userId: goFile.userId,
    originalName: goFile.originalName,
    storagePath: goFile.storagePath,
    md5: goFile.md5,
    fileSize: goFile.fileSize,
    fileType: goFile.fileType,
    status: goFile.status as 'pending' | 'processing' | 'completed' | 'error',
    parseError: goFile.parseError,
    accountNo: goFile.accountNo,
    accountName: goFile.accountName,
    bankName: goFile.bankName,
    currency: goFile.currency,
    accountType: goFile.accountType,
    periodStart: goFile.periodStart,
    periodEnd: goFile.periodEnd,
    reconciliationPeriod: goFile.reconciliationPeriod,
    openingBalance: goFile.openingBalance,
    debitTotal: goFile.debitTotal,
    creditTotal: goFile.creditTotal,
    closingBalance: goFile.closingBalance,
    recordCount: goFile.recordCount,
    createdAt: goFile.createdAt ? new Date(goFile.createdAt).toISOString() : '',
    updatedAt: goFile.updatedAt ? new Date(goFile.updatedAt).toISOString() : '',
    transactions: goFile.transactions ? goFile.transactions.map(convertBankTransaction) : undefined,
  };
}

/**
 * Convert Go-generated BankTransaction to frontend BankTransaction type
 */
function convertBankTransaction(goTx: models.BankTransaction): BankTransaction {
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

/**
 * 对账单文件服务实现
 * 使用 Wails 后端绑定
 */
export class StatementFileServiceImpl implements IStatementFileService {

  /**
   * 上传对账单文件
   * @param file 文件对象
   * @returns 上传的文件信息
   */
  async uploadFile(file: File): Promise<StatementFile> {
    try {
      // 读取文件为 ArrayBuffer
      const buffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(buffer);
      // 转换为 number[] 以兼容 Go
      const fileData = Array.from(uint8Array);

      // 调用后端上传接口
      const result = await UploadStatementFile(fileData, file.name);
      return convertStatementFile(result);
    } catch (error) {
      console.error('上传文件失败:', error);
      throw new Error(`上传失败: ${error}`);
    }
  }

  /**
   * 获取文件列表
   * @param searchQuery 搜索关键词
   * @returns 文件列表
   */
  async getFiles(searchQuery?: string): Promise<StatementFile[]> {
    try {
      const result = await GetStatementFiles(searchQuery || '');
      return (result || []).map(convertStatementFile);
    } catch (error) {
      console.error('获取文件列表失败:', error);
      return [];
    }
  }

  /**
   * 获取单个文件详情
   * @param id 文件ID
   * @returns 文件详情
   */
  async getFileById(id: number): Promise<StatementFile | null> {
    try {
      const result = await GetStatementFile(id);
      return result ? convertStatementFile(result) : null;
    } catch (error) {
      console.error('获取文件详情失败:', error);
      return null;
    }
  }

  /**
   * 删除文件
   * @param id 文件ID
   */
  async deleteFile(id: number): Promise<void> {
    try {
      await DeleteStatementFile(id);
    } catch (error) {
      console.error('删除文件失败:', error);
      throw new Error(`删除失败: ${error}`);
    }
  }

  /**
   * 重新解析文件
   * @param id 文件ID
   * @returns 解析后的文件信息
   */
  async reparseFile(id: number): Promise<StatementFile> {
    try {
      const result = await ReparseStatementFile(id);
      return convertStatementFile(result);
    } catch (error) {
      console.error('重新解析失败:', error);
      throw new Error(`重新解析失败: ${error}`);
    }
  }

  /**
   * 获取交易记录
   * @param fileId 文件ID
   * @param filters 筛选条件
   * @returns 交易记录列表和总数
   */
  async getTransactions(fileId: number, filters?: TransactionFilters): Promise<{
    transactions: BankTransaction[];
    total: number;
  }> {
    try {
      // 构建筛选条件 - 使用 Go struct 的字段名
      const filter: services.TransactionFilters = {
        StartDate: filters?.startDate || '',
        EndDate: filters?.endDate || '',
        TransactionType: filters?.transactionType || '',
        MinAmount: filters?.minAmount || 0,
        MaxAmount: filters?.maxAmount || 0,
        Search: filters?.search || '',
        SortBy: filters?.sortBy || 'booking_date',
        SortOrder: filters?.sortOrder || 'desc',
        Page: filters?.page || 1,
        PageSize: filters?.pageSize || 50,
      };

      const result = await GetStatementTransactions(fileId, filter);

      // result is now a TransactionListResponse with transactions and total
      return {
        transactions: (result.transactions || []).map(convertBankTransaction),
        total: Number(result.total || 0)
      };
    } catch (error) {
      console.error('获取交易记录失败:', error);
      return { transactions: [], total: 0 };
    }
  }

  /**
   * 获取文件汇总信息
   * @param fileId 文件ID
   * @returns 汇总信息
   */
  async getSummary(fileId: number): Promise<{
    debitTotal: number;
    creditTotal: number;
    recordCount: number;
    minDate: string;
    maxDate: string;
    minBalance: number;
    maxBalance: number;
  }> {
    try {
      const result = await GetStatementSummary(fileId);
      return {
        debitTotal: result.debitTotal || 0,
        creditTotal: result.creditTotal || 0,
        recordCount: result.recordCount || 0,
        minDate: result.minDate || '',
        maxDate: result.maxDate || '',
        minBalance: result.minBalance || 0,
        maxBalance: result.maxBalance || 0,
      };
    } catch (error) {
      console.error('获取汇总信息失败:', error);
      return {
        debitTotal: 0,
        creditTotal: 0,
        recordCount: 0,
        minDate: '',
        maxDate: '',
        minBalance: 0,
        maxBalance: 0,
      };
    }
  }

  /**
   * 验证文件数据
   * @param id 文件ID
   * @returns 验证结果
   */
  async validateFile(id: number): Promise<ValidationResult> {
    try {
      const result = await ValidateStatementFile(id);
      // Convert Go ValidationResult to frontend type
      return {
        isValid: result.IsValid,
        errors: result.Errors || [],
        warnings: result.Warnings || [],
      };
    } catch (error) {
      console.error('验证文件失败:', error);
      return {
        isValid: false,
        errors: [`验证失败: ${error}`],
        warnings: [],
      };
    }
  }

  /**
   * 获取文件内容（用于PDF预览）
   * @param id 文件ID
   * @returns 文件内容（二进制数据）
   */
  async getFileContent(id: number): Promise<Uint8Array> {
    console.log(`[Service] ===== getFileContent 开始 =====`);
    console.log(`[Service] 输入参数 id: ${id}, 类型: ${typeof id}`);

    try {
      console.log(`[Service] 步骤1: 调用 GetStatementFileContent(${id})`);

      // 添加超时保护
      const timeoutPromise = new Promise<Array<number>>((_, reject) => {
        setTimeout(() => reject(new Error('Wails 调用超时 (10秒)')), 10000);
      });

      const result: Array<number> = await Promise.race([
        GetStatementFileContent(id),
        timeoutPromise
      ]);

      console.log(`[Service] 步骤2: 接收到Wails返回`);
      console.log(`[Service]   - 类型: ${typeof result}`);
      console.log(`[Service]   - 构造函数: ${(result as any)?.constructor?.name}`);
      console.log(`[Service]   - 是否为数组: ${Array.isArray(result)}`);
      console.log(`[Service]   - 长度: ${result?.length}`);
      console.log(`[Service]   - 为null/undefined: ${result === null || result === undefined}`);

      if (result !== null && result !== undefined && result.length > 0) {
        console.log(`[Service]   - 前10个元素: [${Array.from(result.slice(0, 10)).join(', ')}]`);
        console.log(`[Service]   - 前4字节转字符: ${String.fromCharCode(...result.slice(0, 4))}`);
      }

      if (!result || result.length === 0) {
        console.log(`[Service] ❌ 检测到空数据，抛出错误`);
        throw new Error('后端返回空数据');
      }

      console.log(`[Service] 步骤3: 数据验证通过，开始转换`);

      // Go 返回的是 number[]，转换为 Uint8Array
      const uint8Array = new Uint8Array(result);
      console.log(`[Service] 步骤4: 转换完成`);
      console.log(`[Service]   - Uint8Array 长度: ${uint8Array.length}`);
      console.log(`[Service]   - 前4字节: ${String.fromCharCode(...uint8Array.slice(0, 4))}`);
      console.log(`[Service] ✅ ===== getFileContent 成功 =====`);

      return uint8Array;
    } catch (error: any) {
      console.log(`[Service] ❌ ===== getFileContent 失败 =====`);
      console.log(`[Service] 错误类型: ${error?.constructor?.name}`);
      console.log(`[Service] 错误消息: ${error?.message}`);
      console.log(`[Service] 错误对象:`, error);
      console.error('获取文件内容失败:', error);
      throw new Error(`获取文件内容失败: ${error?.message || error}`);
    }
  }
}
