# 银行对账单PDF分析报告

## 文件信息
- **文件名**: BOCVC154085703583-2025-00012.pdf
- **页数**: 6页
- **格式**: PDF 1.4 (iText生成)
- **旋转**: 90度（横向）

## 数据结构分析

### 1. 头部信息（每页重复）
```
账号: 154085703583
账户名称: 内蒙古甘润贸易有限公司
开户行: 中国银行巴彦淖尔市甘其毛都口岸支行
起始日期: 20251201
币种: 人民币(CNY)
账户类型: 单位人民币活期专用账户存款
承前页余额: 1,952,038.99
截止日期: 20251231
出账周期: 月
```

### 2. 表格结构（固定列）
| 列名 | 字段名 | 说明 |
|------|--------|------|
| 序号 | No. | 行号 |
| 记账日 | Bk.D. | 记账日期 (YYYYMMDD) |
| 起息日 | Val.D. | 起息日期 (YYYYMMDD) |
| 交易类型 | Type | 网上支付/转账收入/小额普通/大额支付/国内汇款等 |
| 凭证 | Vou. | 凭证类型 |
| 凭证号码/业务编号/用途/摘要 | Vou. No./Trans. No./Details | 交易详情 |
| 借方发生额 | Debit Amount | 借方金额 |
| 贷方发生额 | Credit Amount | 贷方金额 |
| 余额 | Balance | 交易后余额 |
| 机构/柜员/流水 | Reference No. | 参考号 |
| 备注 | Notes | 交易对手信息 |

### 3. 尾部信息（每页）
```
借方合计: 0.00
贷方合计: XXXX.XX
本页余额: XXXX.XX
本对账期末余额: 1,941,095.55
```

## 提取方案对比

### 方案A: 直接文本提取 (推荐) ✅
**优势**:
- PDF是结构化文本，非扫描件
- 使用 `pdftotext -layout` 可完美保留表格结构
- 准确率100%
- 速度快，无需AI模型
- 零成本

**实现方式**:
```bash
pdftotext -layout input.pdf - | grep -v "^─" | grep -v "^\f" | awk处理
```

**潜在问题**:
- 多行合并字段需要特殊处理（如备注跨行）
- 需要解析页眉页脚

### 方案B: OCR视觉识别 ❌
**劣势**:
- 本PDF是文本型，OCR反而引入误差
- 需要GPU资源，成本高
- 速度慢
- 对于这种清晰文本，OCR准确率可能只有95-98%

**适用场景**:
- 扫描件/图片型PDF
- 手写体
- 模糊打印件

## 推荐方案：混合策略

### 1. 主要方案：文本提取
使用 `pdfplumber` 或 `pypdf` 直接提取文本

### 2. 验证方案：双重校验
- 提取后计算每页的余额连续性
- 验证借方合计、贷方合计
- 对比期初余额和期末余额

### 3. 容错方案：AI辅助
仅在以下情况触发AI审核：
- 文本提取失败
- 余额计算不连续
- 关键字段缺失

## 数据库设计建议

### 文件表 (statement_files)
```sql
CREATE TABLE statement_files (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    original_name TEXT NOT NULL,           -- 原始文件名
    storage_path TEXT NOT NULL,            -- 存储路径 (年月/MD5.pdf)
    md5 TEXT UNIQUE NOT NULL,              -- 文件指纹
    file_size INTEGER,                     -- 文件大小
    file_type TEXT,                        -- 文件类型
    status TEXT,                           -- processing/completed/error
    parse_error TEXT,                      -- 解析错误信息

    -- 头部信息
    account_no TEXT,                       -- 账号
    account_name TEXT,                     -- 账户名称
    bank_name TEXT,                        -- 开户行
    currency TEXT,                         -- 币种
    account_type TEXT,                     -- 账户类型
    period_start DATE,                     -- 起始日期
    period_end DATE,                       -- 截止日期
    reconciliation_period TEXT,            -- 对账周期

    -- 汇总信息
    opening_balance DECIMAL(15,2),         -- 期初余额
    closing_balance DECIMAL(15,2),         -- 期末余额
    debit_total DECIMAL(15,2),             -- 借方合计
    credit_total DECIMAL(15,2),            -- 贷方合计
    record_count INTEGER,                  -- 记录条数

    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

### 交易明细表 (bank_transactions)
```sql
CREATE TABLE bank_transactions (
    id INTEGER PRIMARY KEY,
    file_id INTEGER NOT NULL,              -- 关联文件
    user_id INTEGER NOT NULL,

    -- 表格字段
    sequence_no INTEGER,                   -- 序号
    booking_date DATE,                     -- 记账日
    value_date DATE,                       -- 起息日
    transaction_type TEXT,                 -- 交易类型
    voucher_type TEXT,                     -- 凭证类型
    voucher_no TEXT,                       -- 凭证号码/业务编号
    details TEXT,                          -- 用途/摘要
    debit_amount DECIMAL(15,2),            -- 借方发生额
    credit_amount DECIMAL(15,2),           -- 贷方发生额
    balance DECIMAL(15,2),                 -- 余额
    reference_no TEXT,                     -- 机构/柜员/流水
    notes TEXT,                            -- 备注

    -- 关联信息
    company_name TEXT,                     -- 从备注中提取的公司名
    company_id INTEGER,                    -- 关联公司ID（如果匹配）

    created_at TIMESTAMP,

    INDEX idx_file_id (file_id),
    INDEX idx_booking_date (booking_date),
    INDEX idx_company_name (company_name)
);
```

## 内容审核校验机制

### 1. 上传时校验
```go
// 1. MD5去重
if exists, _ := db.GetFileByMD5(md5); exists {
    return error("文件已存在")
}

// 2. 文件完整性检查
if pdf.PageCount == 0 {
    return error("空文件")
}
```

### 2. 解析时校验
```go
// 1. 头部字段完整性
requiredFields := []string{"账号", "账户名称", "开户行", "起始日期", "截止日期"}
for _, field := range requiredFields {
    if !strings.Contains(text, field) {
        return error("缺少关键字段: " + field)
    }
}

// 2. 余额连续性验证
// 第一页期初 = 上页余额
// 每页期末 = 下页期初
// 最后一页期末 = 总期末余额

// 3. 数值计算验证
// 本页余额 = 上页余额 + 贷方 - 借方
// 每页验证一次

// 4. 页码连续性
// 第1页/共6页 -> 第6页/共6页
```

### 3. 人工审核界面
提供UI让用户确认：
- 显示提取的头部信息
- 显示前5-10条交易记录
- 显示汇总数据
- 高亮异常数据（余额不连续、金额异常等）

### 4. AI辅助审核（可选）
仅在以下情况使用：
- 文本提取失败
- 余额计算不一致
- 金额字段包含非数字字符

## 实现步骤

### Phase 1: 文件存储
1. 计算文件MD5
2. 创建年月目录 (202512)
3. 保存文件 (MD5.pdf)
4. 记录数据库

### Phase 2: 文本提取
1. 使用 pdfplumber 提取文本
2. 解析头部信息
3. 解析表格数据
4. 计算汇总

### Phase 3: 数据验证
1. 余额连续性检查
2. 页码完整性检查
3. 金额计算验证

### Phase 4: 数据存储
1. 保存到 statement_files
2. 保存到 bank_transactions
3. 建立公司关联

## 技术栈建议

### 后端 (Go)
- **PDF解析**: `github.com/signintech/gopdf` 或 调用Python脚本
- **MD5**: `crypto/md5`
- **文件操作**: `os`, `path/filepath`

### 前端 (React)
- **文件上传**: 分片上传，进度显示
- **预览**: PDF.js
- **审核界面**: 表格展示，异常高亮

### 备选方案
如果Go的PDF库不够强大，可以：
1. 调用Python脚本处理PDF
2. 使用 `pdftotext` 命令行工具
3. 使用云服务（阿里云OCR等）

## 结论

**推荐方案**: 文本提取 + 双重校验
- 准确率: 100%（针对文本型PDF）
- 成本: 零
- 速度: 快
- 可维护性: 高

**不推荐**: OCR方案（除非处理扫描件）

---

**下一步**: 开始实现文件上传和解析功能
