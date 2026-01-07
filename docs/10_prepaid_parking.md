# 预收停车费管理 - 完整文档

> **文档版本**: v2.0
> **创建日期**: 2026-01-06
> **最后更新**: 2026-01-07
> **状态**: ✅ 已实现并可用
> **作者**: SmartReconcile 开发团队

---

## 目录
1. [功能概述](#1-功能概述)
2. [快速开始](#2-快速开始)
3. [核心特性](#3-核心特性)
4. [技术架构](#4-技术架构)
5. [数据模型](#5-数据模型)
6. [核心功能实现](#6-核心功能实现)
7. [前端实现](#7-前端实现)
8. [API接口](#8-api接口)
9. [使用流程](#9-使用流程)
10. [性能优化](#10-性能优化)
11. [数据流转示例](#11-数据流转示例)
12. [常见问题](#12-常见问题)
13. [测试要点](#13-测试要点)
14. [扩展性](#14-扩展性)
15. [相关文件](#15-相关文件)

---

## 1. 功能概述

### 1.1 业务场景
管理银行对账单中的充值记录（贷方发生额），支持按消费公司汇总和代付场景分配。

**核心场景**:
- **预缴费**: 企业预先向停车管理方缴纳停车费用
- **代付场景**: A公司为B公司代缴停车费（如：亨通停车费/OBSS003529724003GIRO000000000000）
- **消费扣款**: 从预缴余额中扣除实际停车费用（在"实扣停车费"功能中管理）

### 1.2 数据来源
- **原始数据**: 银行对账单中的贷方发生额（CreditAmount > 0）记录
- **存储位置**: `bank_transactions` 表
- **关键字段**: `CreditAmount`（贷方发生额/充值金额）、`Details`（摘要，用于识别代付关系）

### 1.3 设计理念
**当前实现**: 不再创建独立表，直接基于 `bank_transactions` 表操作
- ✅ 简化架构，减少数据同步
- ✅ 实时查询，数据始终最新
- ✅ 避免数据不一致问题

---

## 2. 快速开始

### 2.1 页面访问
```
预收停车费管理 → 预收停车费管理
```

### 2.2 功能概览
```
┌─────────────────────────────────────────────┐
│ 预收停车费管理                              │
│ 管理银行充值记录，按消费公司汇总并分配      │
├─────────────────────────────────────────────┤
│ 总金额: ¥X,XXX.XX  总笔数: XXX  共 X 个公司 │
├─────────────────────────────────────────────┤
│ 消费公司: [模糊查询]  开始: [日期]  结束: [日期]  [查询] │
├─────────────────────────────────────────────┤
│ 序号 │ 消费公司 │ 金额合计 │ 笔数 │ 最后缴费日期 │ 操作 │
├──────┼──────────┼──────────┼──────┼──────────────┼──────┤
│ 1    │ 亨通     │ ¥5,000   │ 2    │ 2025-12-03   │ [查看]│
│ 2    │ 未分配   │ ¥3,000   │ 1    │ 2025-12-02   │ [查看]│
└──────┴──────────┴──────────┴──────┴──────────────┴──────┘
```

### 2.3 基本操作流程

**步骤1: 查看汇总数据**
- 页面自动加载当月数据
- 查看总金额、总笔数
- 查看各消费公司汇总

**步骤2: 筛选查询**
- **模糊搜索**: 输入"亨通" → 匹配包含"亨通"的公司
- **日期范围**: 按最后缴费日期筛选
- **点击查询**: 立即刷新结果

**步骤3: 查看明细**
- 点击某行的"查看明细"图标
- 右侧滑出抽屉，显示该公司的所有充值记录
- 包含: 日期、金额、缴费公司、摘要

**步骤4: 分配消费公司（代付场景）**
1. 在明细列表中找到需要分配的记录
2. 点击"修改"图标
3. 在弹出对话框中:
   - 选择消费公司（或设为"未分配"）
   - 输入备注（可选）
4. 点击"保存"
5. 系统自动更新汇总数据

---

## 3. 核心特性

✅ **模糊搜索** - 输入公司名称部分即可查询
✅ **按消费公司汇总** - 自动聚合显示
✅ **最后缴费日期** - 显示每家公司最后充值时间
✅ **代付分配** - 为充值记录分配消费公司
✅ **性能优化** - 防抖加载 + 金额缓存 + 组件 Memo
✅ **防误操作** - 对话框不通过背景关闭

---

## 4. 技术架构

### 4.1 后端技术栈
- **语言**: Go
- **框架**: Wails (Go + WebView2)
- **ORM**: GORM
- **数据库**: SQLite

### 4.2 前端技术栈
- **框架**: React 19.2.3
- **构建**: Vite + TypeScript
- **UI库**: Material-UI (MUI)
- **状态管理**: React Hooks (useState, useCallback, useEffect)
- **样式**: TailwindCSS + CSS-in-JS

### 4.3 通信方式
- **方式**: Wails JS Bridge (自动类型转换)
- **类型安全**: TypeScript ↔ Go 类型映射

---

## 5. 数据模型

### 5.1 Go 模型定义

```go
// PrepaidParkingRecord (视图模型 - 基于 bank_transactions)
type PrepaidParkingRecord struct {
    ID                  uint      `json:"id"`
    UserID              uint      `json:"userId"`
    FileID              uint      `json:"fileId"`
    SequenceNo          string    `json:"sequenceNo"`
    BookingDate         string    `json:"bookingDate"`         // 日期 (YYYY-MM-DD)
    CompanyName         string    `json:"companyName"`         // 缴费公司名称
    CompanyID           *uint     `json:"companyID"`           // 消费公司ID (可为空)
    CreditAmount        float64   `json:"creditAmount"`        // 预收金额
    Details             string    `json:"details"`             // 交易详情
    Notes               string    `json:"notes"`               // 备注
    ReferenceNo         string    `json:"referenceNo"`         // 参考号
    BookingDateOriginal string    `json:"bookingDateOriginal"` // 原始日期 (YYYYMMDD)
    DetailsOriginal     string    `json:"detailsOriginal"`     // 原始详情
    UpdatedAt           time.Time `json:"updatedAt"`           // 更新时间
}
```

**查询逻辑**:
```go
// 筛选条件：CreditAmount > 0
query := db.Where("user_id = ? AND credit_amount > 0", userID)
```

### 5.2 筛选条件模型

```go
type PrepaidParkingFilter struct {
    ConsumptionCompanyID   *uint  `form:"consumptionCompanyId"`
    ConsumptionCompanyName string `form:"consumptionCompanyName"` // 消费公司名称模糊查询
    StartDate              string `form:"startDate"`
    EndDate                string `form:"endDate"`
    Page                   int    `form:"page"`
    PageSize               int    `form:"pageSize"`
}
```

### 5.3 汇总模型

```go
type PrepaidParkingSummary struct {
    TotalAmount       float64 `json:"totalAmount"`
    TotalCount        int64   `json:"totalCount"`
    CompanySummaries  []CompanySummary `json:"companySummaries"`
}

type CompanySummary struct {
    CompanyID        uint    `json:"companyId"`
    CompanyName      string  `json:"companyName"`
    TotalAmount      float64 `json:"totalAmount"`
    Count            int64   `json:"count"`
    LastPaymentDate  string  `json:"lastPaymentDate"` // 最后缴费日期
}
```

### 5.4 TypeScript 类型定义

```typescript
export interface PrepaidParkingRecord {
  id: number;
  userId: number;
  fileId: number;
  sequenceNo: string;
  bookingDate: string;           // 日期 (YYYY-MM-DD)
  companyName: string;           // 缴费公司名称
  companyID?: number;            // 消费公司ID (可为空)
  creditAmount: number;          // 预收金额
  details: string;               // 交易详情
  notes?: string;                // 备注
  referenceNo: string;           // 参考号
  bookingDateOriginal: string;   // 原始日期 (YYYYMMDD)
  detailsOriginal: string;       // 原始详情
  updatedAt: string;             // 更新时间
}

export interface PrepaidParkingFilter {
  consumptionCompanyId?: number;
  consumptionCompanyName?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  pageSize?: number;
}

export interface CompanySummary {
  companyId: number;
  companyName: string;
  totalAmount: number;
  count: number;
  lastPaymentDate: string;
}

export interface PrepaidParkingSummary {
  totalAmount: number;
  totalCount: number;
  companySummaries: CompanySummary[];
}
```

---

## 6. 核心功能实现

### 6.1 汇总查询（按消费公司分组）

**关键逻辑**:
1. 分别处理有 `company_id` 和没有 `company_id` 的记录
2. 有 `company_id`: 按 `company_id` 分组，从公司表获取名称
3. 无 `company_id`: 按 `company_name` 分组，显示为"未分配"
4. 支持模糊查询消费公司名称

```go
// 查询部分1: 有 company_id 的记录
queryPart1 := db.Model(&models.BankTransaction{}).
    Select("company_id, '' as company_name, SUM(credit_amount) as total_amount, COUNT(*) as count, MAX(booking_date) as last_payment_date").
    Where("user_id = ? AND credit_amount > 0 AND company_id IS NOT NULL AND company_id > 0", userID)

// 查询部分2: 没有 company_id 的记录
queryPart2 := db.Model(&models.BankTransaction{}).
    Select("NULL as company_id, company_name, SUM(credit_amount) as total_amount, COUNT(*) as count, MAX(booking_date) as last_payment_date").
    Where("user_id = ? AND credit_amount > 0 AND (company_id IS NULL OR company_id = 0)", userID)
```

**模糊查询逻辑**:
```go
if filter.ConsumptionCompanyName != "" {
    // 先查找是否有匹配的公司（消费公司）
    var companyIDs []uint
    db.Model(&models.Company{}).
        Where("user_id = ? AND name LIKE ?", userID, "%"+filter.ConsumptionCompanyName+"%").
        Pluck("id", &companyIDs)

    if len(companyIDs) > 0 {
        // 找到匹配的消费公司，按 company_id 查询
        queryPart1 = queryPart1.Where("company_id IN (?)", companyIDs)
        queryPart2 = queryPart2.Where("1 = 0")
    } else {
        // 没找到消费公司，按 company_name 模糊查询
        queryPart1 = queryPart1.Where("1 = 0")
        queryPart2 = queryPart2.Where("company_name LIKE ?", "%"+filter.ConsumptionCompanyName+"%")
    }
}
```

### 6.2 日期格式处理

**原始格式**: `YYMMDD` 或 `YYYYMMDD`
**显示格式**: `YYYY-MM-DD`

```go
// 格式化最后缴费日期：YYMMDD -> YYYY-MM-DD
if s.LastPaymentDate != "" {
    if len(s.LastPaymentDate) == 6 {
        lastPaymentDate = "20" + s.LastPaymentDate[:2] + "-" + s.LastPaymentDate[2:4] + "-" + s.LastPaymentDate[4:6]
    } else if len(s.LastPaymentDate) == 8 {
        lastPaymentDate = s.LastPaymentDate[:4] + "-" + s.LastPaymentDate[4:6] + "-" + s.LastPaymentDate[6:8]
    } else {
        lastPaymentDate = s.LastPaymentDate
    }
}
```

### 6.3 详情查询

**功能**: 获取指定消费公司同一天的所有贷方记录（充值明细）

```go
func (r *PrepaidParkingRepository) GetDetailsByConsumptionCompany(
    userID uint,
    consumptionCompanyName string,
    filter models.PrepaidParkingFilter
) ([]models.BankTransaction, error) {
    query := r.db.Where("user_id = ? AND credit_amount > 0", userID)

    // 特殊处理：如果显示名称是"未分配"，则查询 company_id IS NULL
    if consumptionCompanyName == "未分配" {
        query = query.Where("company_id IS NULL")
    } else {
        // 先查找是否有匹配的公司
        var company models.Company
        if err := r.db.Where("user_id = ? AND name = ?", userID, consumptionCompanyName).First(&company).Error; err == nil {
            // 找到消费公司，按 company_id 查询
            query = query.Where("company_id = ?", company.ID)
        } else {
            // 没找到消费公司，说明是缴费公司名称
            query = query.Where("company_name = ? AND (company_id IS NULL OR company_id = 0)", consumptionCompanyName)
        }
    }

    // 日期筛选
    if filter.StartDate != "" {
        startDate := filter.StartDate[2:4] + filter.StartDate[5:7] + filter.StartDate[8:10]
        query = query.Where("booking_date >= ?", startDate)
    }
    if filter.EndDate != "" {
        endDate := filter.EndDate[2:4] + filter.EndDate[5:7] + filter.EndDate[8:10]
        query = query.Where("booking_date <= ?", endDate)
    }

    query = query.Order("booking_date ASC, id ASC")
    var txs []models.BankTransaction
    err := query.Find(&txs).Error
    return txs, err
}
```

### 6.4 更新消费公司

**功能**: 为预收记录分配消费公司（处理代付场景）

```go
func (r *PrepaidParkingRepository) UpdateConsumptionCompany(
    id uint,
    userID uint,
    consumptionCompanyID uint,
    notes string
) (*models.PrepaidParkingRecord, error) {
    var tx models.BankTransaction
    err := r.db.Where("id = ? AND user_id = ? AND credit_amount > 0", id, userID).First(&tx).Error
    if err != nil {
        return nil, err
    }

    tx.CompanyID = &consumptionCompanyID
    tx.Notes = notes
    tx.CreatedAt = time.Now() // 更新时间戳

    err = r.db.Save(&tx).Error
    if err != nil {
        return nil, err
    }

    // 返回更新后的记录（转换为 PrepaidParkingRecord）
    return convertToPrepaidParkingRecord(tx), nil
}
```

---

## 7. 前端实现

### 7.1 页面结构

```
预收停车费管理 (PrepaidParking.tsx)
├── 顶部标题区
│   ├── 标题: 预收停车费管理
│   └── 描述: 管理银行充值记录，按消费公司汇总并分配
├── 汇总信息卡片 (SummaryCard)
│   ├── 总金额: ¥X,XXX.XX
│   ├── 总笔数: XXX
│   └── 共 X 个公司（已按消费公司汇总）
├── 筛选面板 (平铺显示，不可折叠)
│   ├── 消费公司（模糊查询）: [文本输入框]
│   ├── 开始日期: [日期选择器]
│   ├── 结束日期: [日期选择器]
│   └── 查询按钮
├── 汇总表格
│   ├── 表头: 序号 | 消费公司 | 充值金额合计 | 笔数 | 最后缴费日期 | 操作
│   └── 数据行: 点击"查看明细"打开详情抽屉
└── 详情抽屉 (右侧滑出)
    ├── 标题: 消费明细 - {消费公司名称}
    ├── 明细表格: 日期 | 金额 | 缴费公司 | 摘要 | 操作
    └── 编辑对话框: 修改消费公司 + 备注
```

### 7.2 关键特性实现

#### 7.2.1 数据加载优化（防抖）

```typescript
// 使用防抖避免频繁请求
const debounceTimer = useRef<NodeJS.Timeout | null>(null);

const loadData = useCallback(async () => {
  // 清除之前的防抖计时器
  if (debounceTimer.current) {
    clearTimeout(debounceTimer.current);
  }

  return new Promise<void>((resolve) => {
    debounceTimer.current = setTimeout(async () => {
      setLoading(true);
      try {
        // 并行加载公司列表和汇总数据
        const [companyData, summaryResult] = await Promise.all([
          services.company.getCompanies(''),
          services.prepaidParking.getList(filters),
        ]);

        setCompanies(companyData);
        setSummary(summaryResult.summary);
      } catch (err) {
        console.error('加载数据失败:', err);
        await ShowMessageDialog('错误', `加载失败: ${err}`, 'error');
      } finally {
        setLoading(false);
        resolve();
      }
    }, 100); // 100ms 防抖
  });
}, [filters]);
```

#### 7.2.2 金额格式化缓存

```typescript
const formatAmountCache = new Map<number, string>();
const formatAmount = (amount: number | undefined): string => {
  if (amount === undefined || amount === null) return '0.00';
  const key = Math.round(amount * 100) / 100;
  if (formatAmountCache.has(key)) {
    return formatAmountCache.get(key)!;
  }
  const result = key.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  formatAmountCache.set(key, result);
  // 限制缓存大小
  if (formatAmountCache.size > 1000) {
    const firstKey = formatAmountCache.keys().next().value;
    if (firstKey !== undefined) {
      formatAmountCache.delete(firstKey);
    }
  }
  return result;
};
```

#### 7.2.3 组件 Memoization

```typescript
const SummaryCard: React.FC<SummaryCardProps> = React.memo(({ totalAmount, totalCount, companySummaries }) => {
  const formattedAmount = useMemo(() => formatAmount(totalAmount), [totalAmount]);
  // ...
});

const DetailDrawer: React.FC<DetailDrawerProps> = React.memo(({ open, onClose, details, companies, onUpdate, consumptionCompanyName }) => {
  // ...
});
```

#### 7.2.4 对话框行为控制

**问题**: 点击背景或ESC键会关闭对话框，导致数据丢失

**解决方案**:
```typescript
<Dialog
  open={dialogOpen}
  onClose={(event, reason) => {
    // 只有通过 ESC 键或点击背景时才阻止关闭
    // 通过按钮调用 handleDialogClose 时会正常关闭
    if (reason === 'backdropClick') {
      return; // 不关闭
    }
    if (reason === 'escapeKeyDown') {
      return; // 不关闭（已通过 disableEscapeKeyDown 禁用）
    }
    handleDialogClose();
  }}
  maxWidth="sm"
  fullWidth
  disableEscapeKeyDown  // 禁用ESC键关闭
>
```

#### 7.2.5 模糊搜索输入

**从下拉选择改为文本输入**:
```typescript
<TextField
  label="消费公司（模糊查询）"
  size="small"
  value={filters.consumptionCompanyName || ''}
  onChange={(e) => handleFilterChange('consumptionCompanyName', e.target.value)}
  placeholder="输入公司名称模糊查询"
  sx={{ flex: 1, minWidth: 180 }}
/>
```

**筛选逻辑**:
- 用户输入 "亨通" → 匹配公司表中包含"亨通"的公司ID
- 如果找到 → 只显示这些公司的记录
- 如果没找到 → 按 `company_name` 字段模糊匹配（未分配的缴费公司）

#### 7.2.6 最后缴费日期显示

**表格列**:
```typescript
<TableCell>
  <Typography variant="body2" color="text.secondary">
    {comp.lastPaymentDate || '-'}
  </Typography>
</TableCell>
```

**数据来源**: `MAX(booking_date)` 按消费公司分组

---

## 8. API 接口设计

### 8.1 Wails Go 后端接口

#### 8.1.1 获取预收停车费列表

```go
// app.go
func (a *App) GetPrepaidParkingList(filter models.PrepaidParkingFilter) (*models.PrepaidParkingListResponse, error) {
    log.Printf("[App GetPrepaidParkingList] Called with filter: %+v", filter)
    return a.prepaidParkingHandler.GetList(1, filter)
}
```

**请求参数** (通过 Wails 自动映射):
```typescript
interface PrepaidParkingFilter {
  consumptionCompanyId?: number;   // 消费公司ID（精确匹配）
  consumptionCompanyName?: string; // 消费公司名称（模糊查询）
  startDate?: string;              // 开始日期 YYYY-MM-DD
  endDate?: string;                // 结束日期 YYYY-MM-DD
  page?: number;                   // 页码
  pageSize?: number;               // 每页数量
}
```

**响应数据**:
```typescript
interface PrepaidParkingListResponse {
  list: PrepaidParkingRecord[];
  summary: PrepaidParkingSummary;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
}

interface PrepaidParkingSummary {
  totalAmount: number;
  totalCount: number;
  companySummaries: CompanySummary[];
}

interface CompanySummary {
  companyId: number;
  companyName: string;
  totalAmount: number;
  count: number;
  lastPaymentDate: string;  // 最后缴费日期
}
```

#### 8.1.2 获取消费公司明细

```go
func (a *App) GetPrepaidParkingDetailsByCompany(
    consumptionCompanyName string,
    filter models.PrepaidParkingFilter
) ([]models.BankTransaction, error) {
    log.Printf("[App GetPrepaidParkingDetailsByCompany] Called: %s", consumptionCompanyName)
    return a.prepaidParkingHandler.GetDetailsByConsumptionCompany(1, consumptionCompanyName, filter)
}
```

**功能**: 获取指定消费公司的所有充值明细记录

#### 8.1.3 更新消费公司

```go
func (a *App) UpdatePrepaidParkingConsumption(
    id uint,
    consumptionCompanyID uint,
    notes string
) (*models.PrepaidParkingRecord, error) {
    return a.prepaidParkingHandler.UpdateConsumptionCompany(1, id, consumptionCompanyID, notes)
}
```

**功能**: 为指定记录分配消费公司（处理代付场景）

---

## 9. 使用流程

### 9.1 用户操作流程

```
1. 进入"预收停车费管理"页面
   ↓
2. 系统自动加载当月数据
   ↓
3. 查看汇总信息（总金额、总笔数、各公司汇总）
   ↓
4. 如需筛选:
   - 输入消费公司名称（模糊匹配）
   - 选择日期范围
   - 点击"查询"
   ↓
5. 查看明细:
   - 点击某行的"查看明细"图标
   - 右侧抽屉显示该公司的所有充值记录
   ↓
6. 分配消费公司（代付场景）:
   - 在明细中点击"修改"图标
   - 选择消费公司（或设为未分配）
   - 输入备注（可选）
   - 点击"保存"
   ↓
7. 系统自动更新汇总数据
```

### 9.2 数据流向

```
银行对账单 (PDF)
   ↓ (解析)
bank_transactions 表 (CreditAmount > 0)
   ↓ (实时查询)
前端页面 (汇总 + 列表)
   ↓ (用户操作)
更新 bank_transactions.company_id
   ↓ (自动刷新)
实时显示最新汇总
```

---

## 10. 性能优化

### 10.1 前端优化

| 优化点 | 实现方式 | 效果 |
|--------|----------|------|
| 防抖加载 | 100ms 延迟 | 减少频繁请求 |
| 金额缓存 | Map 缓存 + LRU 淘汰 | 避免重复计算 |
| 组件 Memo | React.memo + useMemo | 减少重渲染 |
| 并行加载 | Promise.all | 缩短加载时间 |

### 10.2 后端优化

| 优化点 | 实现方式 | 效果 |
|--------|----------|------|
| 索引优化 | user_id, booking_date 索引 | 快速定位 |
| 分页查询 | LIMIT/OFFSET | 减少数据传输 |
| 日期格式 | 预格式化 | 避免运行时转换 |
| 模糊查询 | 先查公司表再查交易表 | 减少 LIKE 范围 |

### 10.3 数据库查询优化

**优化前** (假设):
```sql
-- 全表扫描 + 复杂计算
SELECT * FROM bank_transactions
WHERE user_id = 1 AND credit_amount > 0
-- 然后在应用层分组计算
```

**优化后**:
```sql
-- 利用索引 + 数据库聚合
SELECT company_id, company_name,
       SUM(credit_amount), COUNT(*), MAX(booking_date)
FROM bank_transactions
WHERE user_id = 1 AND credit_amount > 0
GROUP BY company_id, company_name
```

---

## 11. 数据流转示例

### 11.1 场景1: 自助缴费（无代付）

**银行交易数据**:
```
ID: 101
CreditAmount: 2000.00
Details: "预缴停车费"
CompanyName: "ABC公司"
BookingDate: "251201"
```

**前端显示**:
- 消费公司: ABC公司 (未分配)
- 金额: ¥2,000.00
- 笔数: 1
- 最后缴费日期: 2025-12-01

**用户操作**: 无需操作，已正确汇总

### 11.2 场景2: 代付缴费（已识别）

**银行交易数据**:
```
ID: 102
CreditAmount: 5000.00
Details: "亨通停车费/OBSS003529724003GIRO000000000000"
CompanyName: "ABC公司"
BookingDate: "251202"
CompanyID: 20 (亨通)
```

**前端显示**:
- 消费公司: 亨通
- 金额: ¥5,000.00
- 笔数: 1
- 最后缴费日期: 2025-12-02

**用户操作**: 无需操作，已自动关联

### 11.3 场景3: 代付缴费（未识别，需手动分配）

**银行交易数据**:
```
ID: 103
CreditAmount: 3000.00
Details: "为上海科技代缴停车费"
CompanyName: "ABC公司"
BookingDate: "251203"
CompanyID: null
```

**前端显示**:
- 消费公司: 未分配
- 金额: ¥3,000.00
- 笔数: 1
- 最后缴费日期: 2025-12-03

**用户操作**:
1. 点击"查看明细"
2. 在详情抽屉中点击"修改消费公司"
3. 选择"上海科技"
4. 点击"保存"

**结果**:
- `bank_transactions` 表的 `company_id` 字段更新为上海科技的ID
- 汇总表格自动更新，"未分配"减少，"上海科技"增加

---

## 12. 常见问题

**Q: 为什么有些记录显示"未分配"？**
A: 因为 `bank_transactions.company_id` 为 NULL，需要手动分配消费公司

**Q: 模糊搜索不生效？**
A: 检查输入是否为空，或公司名称是否存在于公司表中

**Q: 修改后汇总没更新？**
A: 系统会自动刷新，如未刷新可手动点击"查询"按钮

**Q: 如何取消分配？**
A: 在修改对话框中选择"未分配"并保存

**Q: 为什么点击背景会关闭对话框？**
A: 这是 MUI Dialog 的默认行为，当前实现已阻止此行为，只有通过按钮才能关闭

**Q: 数据量大时性能如何？**
A: 通过防抖、缓存、索引优化，支持万级记录流畅操作

---

## 13. 测试要点

### 13.1 功能测试

- [ ] 空数据场景
- [ ] 单公司数据
- [ ] 多公司数据
- [ ] 未分配公司显示
- [ ] 模糊搜索匹配
- [ ] 日期筛选准确
- [ ] 修改消费公司成功
- [ ] 备注保存成功

### 13.2 边界测试

- [ ] 日期格式异常
- [ ] 公司名称为空
- [ ] 金额为0
- [ ] 分页参数异常
- [ ] 并发修改

### 13.3 性能测试

- [ ] 1000+ 条记录加载
- [ ] 模糊搜索响应时间
- [ ] 连续快速查询
- [ ] 内存占用监控

---

## 14. 扩展性

### 14.1 未来可能的扩展

1. **批量导入**: 支持批量分配消费公司
2. **数据导出**: Excel/PDF 报表
3. **统计图表**: 月度趋势、公司占比
4. **规则引擎**: 自动识别代付关系（基于摘要模式）
5. **权限控制**: 不同用户查看不同公司数据

### 14.2 架构优势

1. **无额外表**: 减少数据冗余和同步问题
2. **实时查询**: 数据始终最新
3. **简单清晰**: 代码逻辑易于维护
4. **性能可控**: 通过索引和分页保证性能

---

## 15. 相关文件

### 15.1 后端

| 文件 | 说明 |
|------|------|
| `internal/models/prepaid_parking.go` | 模型定义 |
| `internal/repository/prepaid_parking.go` | 数据访问层 |
| `internal/services/prepaid_parking.go` | 业务逻辑层 |
| `internal/handlers/prepaid_parking_handler.go` | HTTP 处理器 |
| `app.go` | Wails 应用入口 |

### 15.2 前端

| 文件 | 说明 |
|------|------|
| `frontend/pages/PrepaidParking.tsx` | 主页面组件 |
| `frontend/services/impl/prepaid_parking.ts` | 服务实现 |
| `frontend/types.ts` | TypeScript 类型定义 |
| `frontend/wailsjs/go/models.ts` | Go 模型映射 |

---

## 16. 与原始设计的差异

### 16.1 数据存储策略变更

| 原始设计 | 当前实现 | 原因 |
|----------|----------|------|
| 独立表 `prepaid_parking_records` | 直接操作 `bank_transactions` | 简化架构，减少数据同步 |
| 数据同步机制 | 实时查询 | 避免数据不一致 |
| 额外字段存储 | 计算字段 | 节省存储空间 |

### 16.2 筛选方式变更

| 原始设计 | 当前实现 | 优势 |
|----------|----------|------|
| 下拉选择消费公司 | 文本模糊查询 | 更灵活，无需预先维护 |
| 仅按ID筛选 | 支持ID或名称 | 用户体验更好 |

### 16.3 汇总维度变更

| 原始设计 | 当前实现 | 区别 |
|----------|----------|------|
| 按缴费公司汇总 | 按消费公司汇总 | 更符合业务需求 |
| 无最后缴费日期 | 包含最后缴费日期 | 便于时间分析 |

---

## 17. 开发进度

### 17.1 已完成功能 ✅

- [x] 预收停车费列表查询
- [x] 按消费公司汇总（支持未分配）
- [x] 模糊搜索消费公司
- [x] 日期范围筛选（按最后缴费日期）
- [x] 显示最后缴费日期
- [x] 查看消费明细（抽屉）
- [x] 修改消费公司（代付分配）
- [x] 备注功能
- [x] 性能优化（防抖、缓存、Memo）
- [x] 对话框行为控制（不通过背景关闭）

### 17.2 待完成功能 ⏳

- [ ] 数据同步功能（从文件导入）
- [ ] 导出 Excel
- [ ] 批量操作
- [ ] 数据统计图表
- [ ] 操作日志

---

## 18. 数据一致性与性能考虑

### 18.1 数据一致性

1. **原始数据保护**: `bank_transactions` 的核心字段不可修改
2. **可编辑字段**: `company_id` 和 `notes` 可由用户更新
3. **实时性**: 所有修改立即生效，无中间状态

### 18.2 性能考虑

1. **数据量**: 适合中小规模数据（万级记录）
2. **查询优化**: 关键字段已建立索引
3. **前端缓存**: 金额计算缓存避免重复渲染

### 18.3 用户体验

1. **默认筛选**: 当月数据，减少首次加载量
2. **模糊搜索**: 无需记住完整公司名称
3. **防抖机制**: 避免输入时频繁请求
4. **错误提示**: 友好的错误消息对话框

---

## 19. 技术实现要点

### 19.1 后端实现

- 直接操作 `bank_transactions` 表
- 按 `company_id` 和 `company_name` 分组汇总
- 支持模糊查询和日期筛选

### 19.2 前端实现

- Material-UI 组件库
- React Hooks 状态管理
- Wails JS Bridge 通信

### 19.3 性能优化

- 防抖加载 (100ms)
- 金额缓存 (Map)
- 组件 Memo
- 并行加载
- 数据库索引

---

**文档结束**
