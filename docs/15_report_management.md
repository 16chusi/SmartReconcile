# 15_报表管理模块设计文档

> **文档版本**: v1.0
> **创建日期**: 2026-01-08
> **最后更新**: 2026-01-08
> **状态**: 🚧 待开发
> **作者**: SmartReconcile 开发团队
> **使用对象**: 会计人员、管理层汇报

---

## 📋 需求概述

### 1.1 设计目标
为会计人员和管理层提供多维度的财务报表，支持：
- ✅ 时间维度：月度、季度、年度、自定义日期范围
- ✅ 公司维度：按缴费公司、消费公司统计
- ✅ 可视化：图表展示，支持导出图片用于汇报
- ✅ 明细报表：欠费明细、交易明细

### 1.2 核心特性
| 特性 | 说明 |
|------|------|
| **可视化图表** | 支持导出图片，无需导出Excel |
| **代缴处理** | 代缴视为当前公司缴费，避免缴费为0但有消费的情况 |
| **实时计算** | 基于现有数据实时统计，无需预计算 |
| **多维度分析** | 时间+公司+业务类型三维分析 |

### 1.3 数据来源
- **预收停车费**: `bank_transactions` 表（credit_amount > 0）
- **实扣停车费**: `parking_fee_records` 表
- **对账快照**: `reconciliation_snapshots` 表（用于历史追溯）

---

## 📊 报表体系设计

### 2.1 报表总览

```
报表管理
├── 1. 财务汇总报表（领导汇报用）
│   ├── 月度汇总
│   ├── 季度汇总
│   ├── 年度汇总
│   └── 自定义日期范围
│
├── 2. 公司缴费消费对比表
│   ├── 按消费公司汇总（核心）
│   ├── 显示缴费、消费、余额
│   └── 标记代缴情况
│
├── 3. 欠费明细表
│   ├── 余额 < 0 的公司
│   ├── 欠费金额明细
│   └── 欠费原因分析
│
├── 4. 年度趋势图
│   ├── 月度缴费/消费走势（折线图）
│   ├── 公司占比分布（饼图）
│   └── 余额变化趋势（折线图）
│
└── 5. 公司消费次数走势图
    ├── 各公司月度消费次数
    └── 消费频次分析
```

---

## 📈 报表1：财务汇总报表

### 3.1 功能描述
按时间维度汇总所有公司的缴费和消费数据，用于领导汇报。

### 3.2 时间维度
- **月度**: 指定年月（如：2025-11）
- **季度**: 指定年份+季度（如：2025-Q4）
- **年度**: 指定年份（如：2025）
- **自定义**: 任意起止日期范围

### 3.3 数据指标

| 指标 | 计算公式 | 说明 |
|------|----------|------|
| **总收入** | SUM(预收停车费) | 所有公司的缴费总额 |
| **总支出** | SUM(实扣停车费) | 所有公司的消费总额 |
| **净余额** | 总收入 - 总支出 | 系统剩余资金 |
| **公司数量** | COUNT(DISTINCT) | 涉及的公司数 |
| **交易笔数** | 预缴笔数 + 消费笔数 | 总交易次数 |

### 3.4 数据计算逻辑

#### 3.4.1 月度汇总
```go
// 查询指定月份的数据
func GetMonthlySummary(year, month string) (Summary, error) {
    monthStr := fmt.Sprintf("%s-%s", year, month)

    // 1. 计算总收入（预收停车费）
    // 包括：正常缴费 + 代缴（视为当前公司缴费）
    prepaidTotal := queryPrepaidTotal(monthStr)

    // 2. 计算总支出（实扣停车费）
    consumptionTotal := queryConsumptionTotal(monthStr)

    // 3. 计算净余额
    netBalance := prepaidTotal - consumptionTotal

    // 4. 统计公司数量
    companyCount := countDistinctCompanies(monthStr)

    // 5. 统计交易笔数
    transactionCount := countTransactions(monthStr)

    return Summary{
        TotalIncome:      prepaidTotal,
        TotalExpense:     consumptionTotal,
        NetBalance:       netBalance,
        CompanyCount:     companyCount,
        TransactionCount: transactionCount,
    }
}
```

#### 3.4.2 季度汇总
```go
// 季度 = 3个月的数据累加
func GetQuarterlySummary(year, quarter string) (Summary, error) {
    months := getQuarterMonths(year, quarter) // 如 Q4 = ["10", "11", "12"]

    var total Summary
    for _, month := range months {
        monthly, _ := GetMonthlySummary(year, month)
        total.TotalIncome += monthly.TotalIncome
        total.TotalExpense += monthly.TotalExpense
        // 其他指标累加...
    }

    return total, nil
}
```

#### 3.4.3 年度汇总
```go
// 年度 = 12个月的数据累加
func GetYearlySummary(year string) (Summary, error) {
    var total Summary
    for month := 1; month <= 12; month++ {
        monthly, _ := GetMonthlySummary(year, fmt.Sprintf("%02d", month))
        total.TotalIncome += monthly.TotalIncome
        total.TotalExpense += monthly.TotalExpense
        // ...
    }
    return total, nil
}
```

#### 3.4.4 自定义日期范围
```go
func GetCustomRangeSummary(startDate, endDate string) (Summary, error) {
    // 解析日期，按月循环计算
    // 支持跨年、跨月
}
```

### 3.5 UI 设计

```
┌─────────────────────────────────────────────────────────────┐
│ 财务汇总报表                                                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ 时间范围: [2025-11 ▼]  [月度] [季度] [年度] [自定义]       │
│ 自定义: [开始日期] ~ [结束日期]                             │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 统计概览                                                │ │
│ │                                                         │ │
│ │  💰 总收入:  ¥50,000.00                                 │ │
│ │  💸 总支出:  ¥35,000.00                                 │ │
│ │  📊 净余额:  ¥15,000.00  (+30%)                        │ │
│ │  🏢 公司数:  8 家                                      │ │
│ │  📄 交易数:  45 笔                                     │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 图表展示                                                │ │
│ │                                                         │ │
│ │  [缴费/消费对比柱状图]  [占比饼图]                      │ │
│ │                                                         │ │
│ │  [导出图片]                                             │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## 🏢 报表2：公司缴费消费对比表

### 4.1 功能描述
按消费公司汇总，显示缴费、消费、余额情况，支持代缴标记。

### 4.2 核心逻辑

#### 4.2.1 代缴处理（关键）
```go
// 重要：代缴视为当前公司缴费
// 避免出现：缴费=0，消费>0 的情况

func GetCompanyComparison(year, month string) ([]CompanyCompare, error) {
    monthStr := fmt.Sprintf("%s-%s", year, month)

    // 1. 获取所有消费记录（按消费公司分组）
    consumptionMap := getConsumptionByCompany(monthStr)

    // 2. 获取预缴费记录
    // 关键：代缴记录的缴费公司 ≠ 消费公司
    // 需要将代缴金额归到消费公司名下
    prepaidMap := getPrepaidByCompany(monthStr)

    var results []CompanyCompare

    for companyName, consumption := range consumptionMap {
        // 获取该公司的预缴费（包括代缴）
        prepaid := prepaidMap[companyName]

        // 计算余额
        balance := prepaid.Balance - consumption.Amount

        // 判断是否代缴
        isAgency := checkIsAgency(companyName, monthStr)

        results = append(results, CompanyCompare{
            CompanyName:       companyName,
            PrepaidAmount:     prepaid.Amount,      // 缴费金额
            PrepaidTimes:      prepaid.Times,       // 缴费次数
            ConsumptionAmount: consumption.Amount,  // 消费金额
            ConsumptionTimes:  consumption.Times,   // 消费次数
            Balance:           balance,             // 余额
            IsAgency:          isAgency,            // 是否代缴
            IsNegative:        balance < 0,         // 是否欠费
        })
    }

    return results, nil
}
```

#### 4.2.2 代缴识别逻辑
```go
// 从预缴费记录中查找代缴关系
func checkIsAgency(companyName, monthStr string) bool {
    // 查询该月该公司的所有预缴费记录
    records := queryPrepaidRecords(monthStr, companyName)

    for _, record := range records {
        // 如果缴费公司 ≠ 消费公司，说明是代缴
        if record.PaymentCompany != "" && record.PaymentCompany != companyName {
            return true
        }
    }
    return false
}
```

### 4.3 UI 设计

```
┌─────────────────────────────────────────────────────────────┐
│ 公司缴费消费对比表                                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ 时间: [2025-11 ▼]  [查询]  [导出图片]                      │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 总计: 收入 ¥50,000  支出 ¥35,000  差额 ¥15,000         │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 公司明细                                                │ │
│ ├──────────┬─────────┬─────────┬─────────┬──────────────┤ │
│ │ 公司名称 │ 缴费金额 │ 消费金额 │   余额  │   状态       │ │
│ ├──────────┼─────────┼─────────┼─────────┼──────────────┤ │
│ │ 亨通集团 │ 20,000  │ 15,000  │ 5,000   │ 正常         │ │
│ │ 万达广场 │ 15,000  │ 12,000  │ 3,000   │ 正常         │ │
│ │ 海底捞   │ 10,000  │ 8,000   │ 2,000   │ 正常         │ │
│ │ 公司D    │ 5,000   │ 6,000   │ -1,000  │ ⚠️ 欠费      │ │
│ │ 公司E    │ 0       │ 3,000   │ -3,000  │ ⚠️ 欠费(代缴)│ │
│ └──────────┴─────────┴─────────┴─────────┴──────────────┘ │
│                                                             │
│ 状态说明:                                                   │
│ 🟢 正常 - 余额 > 0                                          │
│ 🔴 欠费 - 余额 < 0                                          │
│ 🟡 代缴 - 存在代缴关系                                      │
└─────────────────────────────────────────────────────────────┘
```

---

## ⚠️ 报表3：欠费明细表

### 5.1 功能描述
列出所有欠费公司（余额 < 0）的详细信息。

### 5.2 数据指标

| 字段 | 说明 |
|------|------|
| 消费公司 | 产生消费的公司 |
| 缴费金额 | 累计预缴费（含代缴） |
| 消费金额 | 累计消费金额 |
| 欠费金额 | 负数余额 |
| 欠费原因 | 无预缴 / 消费超支 / 代缴未补 |
| 最后消费日期 | 最近一次消费时间 |

### 5.3 UI 设计

```
┌─────────────────────────────────────────────────────────────┐
│ 欠费明细表                                                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ 时间: [2025-11 ▼]  [导出图片]                              │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 欠费汇总                                                │ │
│ │ 总欠费公司: 3 家  总欠费金额: ¥8,500.00                │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 欠费明细                                                │ │
│ ├──────────┬─────────┬─────────┬─────────┬──────────────┤ │
│ │ 公司名称 │ 缴费金额 │ 消费金额 │ 欠费金额 │ 欠费原因     │ │
│ ├──────────┼─────────┼─────────┼─────────┼──────────────┤ │
│ │ 公司A    │ 0       │ 5,000   │ -5,000  │ 无预缴记录   │ │
│ │ 公司B    │ 3,000   │ 5,000   │ -2,000  │ 消费超支     │ │
│ │ 公司C    │ 1,000   │ 2,500   │ -1,500  │ 代缴未补     │ │
│ └──────────┴─────────┴─────────┴─────────┴──────────────┘ │
│                                                             │
│ 💡 提示: 点击公司名称可查看详细交易流水                    │
└─────────────────────────────────────────────────────────────┘
```

---

## 📈 报表4：年度趋势图

### 6.1 功能描述
展示年度内的缴费、消费、余额变化趋势。

### 6.2 图表类型

#### 6.2.1 月度缴费/消费走势（折线图）
```
Y轴: 金额
│
│  60k ┤                                    ╭─缴费
│      │                              ╭─────╯
│  50k ┤                        ╭─────╯
│      │                  ╭─────╯
│  40k ┤            ╭─────╯          ╭─消费
│      │      ╭─────╯          ╭─────╯
│  30k ┤╭─────╯          ╭─────╯
│      ││          ╭─────╯
│  20k ┤│    ╭─────╯
│      ││────╯
│  10k ┤│
│      ││
│   0k ┼┴──────────────────────────────────
│      1月 2月 3月 4月 5月 6月 7月 8月 9月 10月 11月 12月
```

#### 6.2.2 公司占比分布（饼图）
```
┌─────────────────────────────────────────┐
│ 2025年度缴费占比                        │
│                                         │
│        ┌─────────┐                      │
│        │  亨通   │  40%                 │
│    ┌───┤  集团   ├───┐                  │
│    │   └─────────┘   │                  │
│    │                 │                  │
│    │   ┌─────────┐   │                  │
│    │   │  万达   │   │                  │
│    └───┤  广场   ├───┘                  │
│        └─────────┘  30%                 │
│                                         │
│        ┌─────────┐                      │
│        │  海底   │  20%                 │
│        │   捞    │                      │
│        └─────────┘                      │
│                                         │
│        其他  10%                        │
└─────────────────────────────────────────┘
```

#### 6.2.3 余额变化趋势（折线图）
```
Y轴: 余额
│
│  80k ┤                                    ╭──余额
│      │                              ╭─────╯
│  60k ┤                        ╭─────╯
│      │                  ╭─────╯
│  40k ┤            ╭─────╯
│      │      ╭─────╯
│  20k ┤╭─────╯
│      ││
│   0k ┼┴──────────────────────────────────
│      1月 2月 3月 4月 5月 6月 7月 8月 9月 10月 11月 12月
```

### 6.3 UI 设计

```
┌─────────────────────────────────────────────────────────────┐
│ 年度趋势图                                                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ 年份: [2025 ▼]  [导出图片]                                 │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 图表1: 月度缴费/消费走势                                │ │
│ │ [折线图区域]                                            │ │
│ │ [导出图片]                                              │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 图表2: 公司缴费占比                                     │ │
│ │ [饼图区域]                                              │ │
│ │ [导出图片]                                              │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 图表3: 余额变化趋势                                     │ │
│ │ [折线图区域]                                            │ │
│ │ [导出图片]                                              │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## 📊 报表5：公司消费次数走势图

### 7.1 功能描述
展示各公司月度消费次数，分析消费频次。

### 7.2 数据指标

| 维度 | 说明 |
|------|------|
| X轴 | 月份（1-12月） |
| Y轴 | 消费次数 |
| 图例 | 各公司 |

### 7.3 图表类型

#### 7.3.1 多公司对比折线图
```
Y轴: 消费次数
│
│  50次 ┤                                    ╭─公司A
│      │                              ╭─────╯
│  40次 ┤                        ╭─────╯
│      │                  ╭─────╯
│  30次 ┤            ╭─────╯          ╭─公司B
│      │      ╭─────╯          ╭─────╯
│  20次 ┤╭─────╯          ╭─────╯
│      ││          ╭─────╯
│  10次 ┤│    ╭─────╯
│      ││────╯
│   0次 ┼┴──────────────────────────────────
│      1月 2月 3月 4月 5月 6月 7月 8月 9月 10月 11月 12月
```

#### 7.3.2 堆叠柱状图
```
Y轴: 消费次数
│
│  50次 ┤┌─────────┐
│      ││  公司A  │
│  40次 ┤│  20次   │┌─────────┐
│      │└─────────┘│  公司B  │
│  30次 ┤           │  15次   │┌─────────┐
│      │           └─────────┘│  公司C  │
│  20次 ┤                     │  10次   │
│      │                     └─────────┘
│  10次 ┤
│      │
│   0次 ┼──────────────────────────────────
│      1月 2月 3月 4月 5月 6月 7月 8月 9月 10月 11月 12月
```

### 7.4 UI 设计

```
┌─────────────────────────────────────────────────────────────┐
│ 公司消费次数走势图                                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ 年份: [2025 ▼]  [导出图片]                                 │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 消费次数趋势对比                                        │ │
│ │ [多公司折线图]                                          │ │
│ │                                                         │ │
│ │ 公司列表:                                               │ │
│ │ ☑ 亨通集团  ☑ 万达广场  ☑ 海底捞  ☑ 其他公司           │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 消费次数堆叠图                                          │ │
│ │ [堆叠柱状图]                                            │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ 💡 分析建议:                                               │
│ • 亨通集团: 11月消费次数激增，需关注                      │
│ • 万达广场: 消费稳定，每月约5-8次                         │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔧 后端实现设计

### 8.1 数据模型

```go
// internal/models/report.go

package models

import "time"

// 财务汇总报表
type FinancialSummary struct {
    TotalIncome      float64 `json:"total_income"`      // 总收入
    TotalExpense     float64 `json:"total_expense"`     // 总支出
    NetBalance       float64 `json:"net_balance"`       // 净余额
    CompanyCount     int     `json:"company_count"`     // 公司数量
    TransactionCount int     `json:"transaction_count"` // 交易笔数
}

// 公司缴费消费对比
type CompanyComparison struct {
    CompanyName       string  `json:"company_name"`       // 公司名称
    PrepaidAmount     float64 `json:"prepaid_amount"`     // 缴费金额
    PrepaidTimes      int     `json:"prepaid_times"`      // 缴费次数
    ConsumptionAmount float64 `json:"consumption_amount"` // 消费金额
    ConsumptionTimes  int     `json:"consumption_times"`  // 消费次数
    Balance           float64 `json:"balance"`            // 余额
    IsAgency          bool    `json:"is_agency"`          // 是否代缴
    IsNegative        bool    `json:"is_negative"`        // 是否欠费
}

// 欠费明细
type OverdueDetail struct {
    CompanyName       string  `json:"company_name"`       // 公司名称
    PrepaidAmount     float64 `json:"prepaid_amount"`     // 缴费金额
    ConsumptionAmount float64 `json:"consumption_amount"` // 消费金额
    OverdueAmount     float64 `json:"overdue_amount"`     // 欠费金额（负数）
    Reason            string  `json:"reason"`             // 欠费原因
    LastConsumption   string  `json:"last_consumption"`   // 最后消费日期
}

// 趋势数据
type TrendData struct {
    Month      string  `json:"month"`      // 月份
    Prepaid    float64 `json:"prepaid"`    // 缴费金额
    Consumption float64 `json:"consumption"` // 消费金额
    Balance    float64 `json:"balance"`    // 余额
}

// 公司消费次数趋势
type CompanyConsumptionTrend struct {
    CompanyName string            `json:"company_name"` // 公司名称
    MonthlyData map[string]int    `json:"monthly_data"` // 月度数据
    Total       int               `json:"total"`        // 总计
}

// 报表请求参数
type ReportRequest struct {
    Year        string `json:"year"`        // 年份
    Month       string `json:"month"`       // 月份
    Quarter     string `json:"quarter"`     // 季度
    StartDate   string `json:"start_date"`  // 开始日期
    EndDate     string `json:"end_date"`    // 结束日期
    ReportType  string `json:"report_type"` // 报表类型
}
```

### 8.2 服务层

```go
// internal/services/report_service.go

package services

import (
    "SmartReconcile/internal/models"
    "SmartReconcile/internal/storage"
    "fmt"
    "time"
)

type ReportService struct {
    db *storage.DatabaseManager
    prepaidService  *PrepaidParkingService
    parkingService  *ParkingFeeService
}

func NewReportService(db *storage.DatabaseManager, prepaidService *PrepaidParkingService, parkingService *ParkingFeeService) *ReportService {
    return &ReportService{
        db:              db,
        prepaidService:  prepaidService,
        parkingService:  parkingService,
    }
}

// 1. 财务汇总报表
func (s *ReportService) GetFinancialSummary(userID uint, req models.ReportRequest) (*models.FinancialSummary, error) {
    var summary models.FinancialSummary

    // 根据类型调用不同方法
    switch req.ReportType {
    case "monthly":
        return s.getMonthlySummary(userID, req.Year, req.Month)
    case "quarterly":
        return s.getQuarterlySummary(userID, req.Year, req.Quarter)
    case "yearly":
        return s.getYearlySummary(userID, req.Year)
    case "custom":
        return s.getCustomRangeSummary(userID, req.StartDate, req.EndDate)
    default:
        return nil, fmt.Errorf("未知的报表类型")
    }
}

// 月度汇总
func (s *ReportService) getMonthlySummary(userID uint, year, month string) (*models.FinancialSummary, error) {
    monthStr := fmt.Sprintf("%s-%s", year, month)

    // 1. 总收入（预收停车费）
    prepaidTotal, _ := s.prepaidService.GetTotalAmount(userID, monthStr)

    // 2. 总支出（实扣停车费）
    consumptionTotal, _ := s.parkingService.GetTotalAmount(userID, monthStr)

    // 3. 统计公司数量
    companyCount := s.countDistinctCompanies(userID, monthStr)

    // 4. 统计交易笔数
    transactionCount := s.countTransactions(userID, monthStr)

    return &models.FinancialSummary{
        TotalIncome:      prepaidTotal,
        TotalExpense:     consumptionTotal,
        NetBalance:       prepaidTotal - consumptionTotal,
        CompanyCount:     companyCount,
        TransactionCount: transactionCount,
    }, nil
}

// 季度汇总
func (s *ReportService) getQuarterlySummary(userID uint, year, quarter string) (*models.FinancialSummary, error) {
    months := getMonthsByQuarter(quarter) // ["01", "02", "03"] or ["10", "11", "12"]

    var summary models.FinancialSummary
    for _, month := range months {
        monthly, err := s.getMonthlySummary(userID, year, month)
        if err != nil {
            continue
        }
        summary.TotalIncome += monthly.TotalIncome
        summary.TotalExpense += monthly.TotalExpense
        summary.CompanyCount += monthly.CompanyCount // 注意：需要去重
        summary.TransactionCount += monthly.TransactionCount
    }

    summary.NetBalance = summary.TotalIncome - summary.TotalExpense
    // 重新计算公司数量（去重）
    summary.CompanyCount = s.countDistinctCompaniesInMonths(userID, year, months)

    return &summary, nil
}

// 年度汇总
func (s *ReportService) getYearlySummary(userID uint, year string) (*models.FinancialSummary, error) {
    var summary models.FinancialSummary
    for i := 1; i <= 12; i++ {
        month := fmt.Sprintf("%02d", i)
        monthly, err := s.getMonthlySummary(userID, year, month)
        if err != nil {
            continue
        }
        summary.TotalIncome += monthly.TotalIncome
        summary.TotalExpense += monthly.TotalExpense
        summary.TransactionCount += monthly.TransactionCount
    }

    summary.NetBalance = summary.TotalIncome - summary.TotalExpense
    summary.CompanyCount = s.countDistinctCompaniesInYear(userID, year)

    return &summary, nil
}

// 自定义日期范围
func (s *ReportService) getCustomRangeSummary(userID uint, startDate, endDate string) (*models.FinancialSummary, error) {
    // 解析日期，按月循环
    start, _ := time.Parse("2006-01-02", startDate)
    end, _ := time.Parse("2006-01-02", endDate)

    var summary models.FinancialSummary
    for d := start; d.Before(end) || d.Equal(end); d = d.AddDate(0, 0, 1) {
        // 按天累加（简化版，实际可优化为按月）
        dayStr := d.Format("2006-01-02")
        // 累加逻辑...
    }

    return &summary, nil
}

// 2. 公司缴费消费对比
func (s *ReportService) GetCompanyComparison(userID uint, year, month string) ([]models.CompanyComparison, error) {
    monthStr := fmt.Sprintf("%s-%s", year, month)

    // 1. 获取消费数据（按消费公司分组）
    consumptionRecords, err := s.parkingService.GetRecords(userID, monthStr, "")
    if err != nil {
        return nil, err
    }

    // 2. 获取预缴费数据
    prepaidRecords, err := s.prepaidService.GetRecords(userID, monthStr, "")
    if err != nil {
        return nil, err
    }

    // 3. 按公司聚合
    companyMap := make(map[string]*models.CompanyComparison)

    // 处理消费记录
    for _, record := range consumptionRecords {
        if _, exists := companyMap[record.CompanyName]; !exists {
            companyMap[record.CompanyName] = &models.CompanyComparison{
                CompanyName: record.CompanyName,
            }
        }
        companyMap[record.CompanyName].ConsumptionAmount += record.Amount
        companyMap[record.CompanyName].ConsumptionTimes += record.ConsumptionTimes
    }

    // 处理预缴费记录（关键：代缴处理）
    for _, record := range prepaidRecords {
        // 代缴场景：缴费公司 != 消费公司
        // 需要将缴费归到消费公司名下
        consumptionCompany := record.CompanyName

        if _, exists := companyMap[consumptionCompany]; !exists {
            companyMap[consumptionCompany] = &models.CompanyComparison{
                CompanyName: consumptionCompany,
            }
        }

        companyMap[consumptionCompany].PrepaidAmount += record.Amount
        companyMap[consumptionCompany].PrepaidTimes += record.Times

        // 标记代缴
        if record.PaymentCompany != "" && record.PaymentCompany != consumptionCompany {
            companyMap[consumptionCompany].IsAgency = true
        }
    }

    // 4. 计算余额和状态
    var results []models.CompanyComparison
    for _, comp := range companyMap {
        comp.Balance = comp.PrepaidAmount - comp.ConsumptionAmount
        comp.IsNegative = comp.Balance < 0
        results = append(results, *comp)
    }

    return results, nil
}

// 3. 欠费明细
func (s *ReportService) GetOverdueDetails(userID uint, year, month string) ([]models.OverdueDetail, error) {
    comparisons, err := s.GetCompanyComparison(userID, year, month)
    if err != nil {
        return nil, err
    }

    var overdueList []models.OverdueDetail
    for _, comp := range comparisons {
        if comp.IsNegative {
            detail := models.OverdueDetail{
                CompanyName:       comp.CompanyName,
                PrepaidAmount:     comp.PrepaidAmount,
                ConsumptionAmount: comp.ConsumptionAmount,
                OverdueAmount:     comp.Balance, // 负数
                Reason:            s.determineOverdueReason(comp),
                LastConsumption:   s.getLastConsumptionDate(userID, comp.CompanyName, year, month),
            }
            overdueList = append(overdueList, detail)
        }
    }

    return overdueList, nil
}

// 判断欠费原因
func (s *ReportService) determineOverdueReason(comp models.CompanyComparison) string {
    if comp.PrepaidAmount == 0 {
        return "无预缴记录"
    } else if comp.IsAgency {
        return "代缴未补"
    } else {
        return "消费超支"
    }
}

// 4. 年度趋势数据
func (s *ReportService) GetYearlyTrendData(userID uint, year string) ([]models.TrendData, error) {
    var trendData []models.TrendData

    for i := 1; i <= 12; i++ {
        month := fmt.Sprintf("%02d", i)
        summary, err := s.getMonthlySummary(userID, year, month)
        if err != nil {
            continue
        }

        trendData = append(trendData, models.TrendData{
            Month:       month,
            Prepaid:     summary.TotalIncome,
            Consumption: summary.TotalExpense,
            Balance:     summary.NetBalance,
        })
    }

    return trendData, nil
}

// 5. 公司消费次数趋势
func (s *ReportService) GetCompanyConsumptionTrend(userID uint, year string) ([]models.CompanyConsumptionTrend, error) {
    // 获取该年所有消费记录
    var records []models.ParkingFeeRecord
    s.db.DB.Where("user_id = ? AND consumption_month LIKE ?", userID, year+"-%").
        Order("company_name, consumption_month").
        Find(&records)

    // 按公司分组
    companyMap := make(map[string]map[string]int)

    for _, record := range records {
        if companyMap[record.CompanyName] == nil {
            companyMap[record.CompanyName] = make(map[string]int)
        }
        // 提取月份（如 "2025-11" -> "11"）
        month := record.ConsumptionMonth[5:]
        companyMap[record.CompanyName][month] += record.ConsumptionTimes
    }

    // 转换为结果
    var results []models.CompanyConsumptionTrend
    for companyName, monthlyData := range companyMap {
        total := 0
        for _, times := range monthlyData {
            total += times
        }
        results = append(results, models.CompanyConsumptionTrend{
            CompanyName: companyName,
            MonthlyData: monthlyData,
            Total:       total,
        })
    }

    return results, nil
}

// 辅助方法：获取月份列表
func getMonthsByQuarter(quarter string) []string {
    switch quarter {
    case "Q1":
        return []string{"01", "02", "03"}
    case "Q2":
        return []string{"04", "05", "06"}
    case "Q3":
        return []string{"07", "08", "09"}
    case "Q4":
        return []string{"10", "11", "12"}
    default:
        return []string{}
    }
}
```

### 8.3 Handler层

```go
// internal/handlers/report_handler.go

package handlers

import (
    "SmartReconcile/internal/models"
    "SmartReconcile/internal/services"
    "github.com/gin-gonic/gin"
    "net/http"
)

type ReportHandler struct {
    service *services.ReportService
}

func NewReportHandler(service *services.ReportService) *ReportHandler {
    return &ReportHandler{service: service}
}

// RegisterRoutes 注册路由
func (h *ReportHandler) RegisterRoutes(router *gin.RouterGroup) {
    group := router.Group("/reports")
    {
        // 1. 财务汇总报表
        group.POST("/financial-summary", h.GetFinancialSummary)

        // 2. 公司缴费消费对比
        group.POST("/company-comparison", h.GetCompanyComparison)

        // 3. 欠费明细
        group.POST("/overdue-details", h.GetOverdueDetails)

        // 4. 年度趋势数据
        group.POST("/yearly-trend", h.GetYearlyTrendData)

        // 5. 公司消费次数趋势
        group.POST("/consumption-trend", h.GetCompanyConsumptionTrend)
    }
}

// GetFinancialSummary 财务汇总报表
func (h *ReportHandler) GetFinancialSummary(c *gin.Context) {
    userID := c.GetUint("userID")

    var req models.ReportRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    result, err := h.service.GetFinancialSummary(userID, req)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, gin.H{"data": result})
}

// GetCompanyComparison 公司缴费消费对比
func (h *ReportHandler) GetCompanyComparison(c *gin.Context) {
    userID := c.GetUint("userID")
    year := c.Query("year")
    month := c.Query("month")

    if year == "" || month == "" {
        c.JSON(http.StatusBadRequest, gin.H{"error": "年月参数不能为空"})
        return
    }

    result, err := h.service.GetCompanyComparison(userID, year, month)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, gin.H{"data": result})
}

// GetOverdueDetails 欠费明细
func (h *ReportHandler) GetOverdueDetails(c *gin.Context) {
    userID := c.GetUint("userID")
    year := c.Query("year")
    month := c.Query("month")

    if year == "" || month == "" {
        c.JSON(http.StatusBadRequest, gin.H{"error": "年月参数不能为空"})
        return
    }

    result, err := h.service.GetOverdueDetails(userID, year, month)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, gin.H{"data": result})
}

// GetYearlyTrendData 年度趋势数据
func (h *ReportHandler) GetYearlyTrendData(c *gin.Context) {
    userID := c.GetUint("userID")
    year := c.Query("year")

    if year == "" {
        c.JSON(http.StatusBadRequest, gin.H{"error": "年份参数不能为空"})
        return
    }

    result, err := h.service.GetYearlyTrendData(userID, year)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, gin.H{"data": result})
}

// GetCompanyConsumptionTrend 公司消费次数趋势
func (h *ReportHandler) GetCompanyConsumptionTrend(c *gin.Context) {
    userID := c.GetUint("userID")
    year := c.Query("year")

    if year == "" {
        c.JSON(http.StatusBadRequest, gin.H{"error": "年份参数不能为空"})
        return
    }

    result, err := h.service.GetCompanyConsumptionTrend(userID, year)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, gin.H{"data": result})
}
```

---

## 🎨 前端实现设计

### 9.1 页面结构

```
frontend/pages/Reports/
├── ReportDashboard.tsx          # 报表总览页
├── FinancialSummary.tsx         # 财务汇总报表
├── CompanyComparison.tsx        # 公司缴费消费对比
├── OverdueDetails.tsx           # 欠费明细
├── YearlyTrend.tsx              # 年度趋势图
└── ConsumptionTrend.tsx         # 消费次数趋势
```

### 9.2 技术选型

| 功能 | 技术方案 | 说明 |
|------|----------|------|
| 图表库 | **Recharts** | React图表库，支持导出图片 |
| 数据导出 | html2canvas | 将图表导出为PNG图片 |
| UI组件 | Material-UI | 现有系统一致 |
| 状态管理 | React Hooks | useState, useEffect |

### 9.3 核心组件示例

#### 9.3.1 财务汇总报表组件

```typescript
// frontend/pages/Reports/FinancialSummary.tsx

import React, { useState } from 'react';
import {
  Box, Paper, Typography, Button, Stack,
  ToggleButton, ToggleButtonGroup,
  TextField, MenuItem
} from '@mui/material';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell,
  ResponsiveContainer
} from 'recharts';
import html2canvas from 'html2canvas';

interface FinancialSummaryData {
  total_income: number;
  total_expense: number;
  net_balance: number;
  company_count: number;
  transaction_count: number;
}

export const FinancialSummary: React.FC = () => {
  const [reportType, setReportType] = useState<'monthly' | 'quarterly' | 'yearly' | 'custom'>('monthly');
  const [year, setYear] = useState('2025');
  const [month, setMonth] = useState('11');
  const [quarter, setQuarter] = useState('Q4');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [data, setData] = useState<FinancialSummaryData | null>(null);
  const [trendData, setTrendData] = useState<any[]>([]);

  // 获取报表数据
  const fetchReport = async () => {
    const req = {
      year,
      month,
      quarter,
      start_date: startDate,
      end_date: endDate,
      report_type: reportType
    };

    try {
      const response = await fetch('/api/reports/financial-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req)
      });
      const result = await response.json();
      setData(result.data);

      // 如果是年度，获取趋势数据
      if (reportType === 'yearly') {
        const trendRes = await fetch(`/api/reports/yearly-trend?year=${year}`);
        const trendResult = await trendRes.json();
        setTrendData(trendResult.data);
      }
    } catch (error) {
      console.error('获取报表失败:', error);
    }
  };

  // 导出图片
  const exportToImage = async (elementId: string, filename: string) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    const canvas = await html2canvas(element);
    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  // 图表数据
  const chartData = [
    { name: '收入', value: data?.total_income || 0, fill: '#4caf50' },
    { name: '支出', value: data?.total_expense || 0, fill: '#f44336' },
    { name: '净余额', value: data?.net_balance || 0, fill: '#2196f3' }
  ];

  return (
    <Box sx={{ p: 3 }}>
      {/* 标题 */}
      <Typography variant="h4" gutterBottom fontWeight="bold">
        财务汇总报表
      </Typography>

      {/* 控制面板 */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
          {/* 报表类型 */}
          <ToggleButtonGroup
            value={reportType}
            exclusive
            onChange={(e, v) => v && setReportType(v)}
            size="small"
          >
            <ToggleButton value="monthly">月度</ToggleButton>
            <ToggleButton value="quarterly">季度</ToggleButton>
            <ToggleButton value="yearly">年度</ToggleButton>
            <ToggleButton value="custom">自定义</ToggleButton>
          </ToggleButtonGroup>

          {/* 参数输入 */}
          {reportType === 'monthly' && (
            <>
              <TextField
                label="年份"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                size="small"
                sx={{ width: 100 }}
              />
              <TextField
                label="月份"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                size="small"
                sx={{ width: 100 }}
                select
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <MenuItem key={i+1} value={(i+1).toString().padStart(2, '0')}>
                    {(i+1).toString().padStart(2, '0')}
                  </MenuItem>
                ))}
              </TextField>
            </>
          )}

          {reportType === 'quarterly' && (
            <>
              <TextField
                label="年份"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                size="small"
              />
              <TextField
                label="季度"
                value={quarter}
                onChange={(e) => setQuarter(e.target.value)}
                size="small"
                select
              >
                <MenuItem value="Q1">Q1</MenuItem>
                <MenuItem value="Q2">Q2</MenuItem>
                <MenuItem value="Q3">Q3</MenuItem>
                <MenuItem value="Q4">Q4</MenuItem>
              </TextField>
            </>
          )}

          {reportType === 'yearly' && (
            <TextField
              label="年份"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              size="small"
            />
          )}

          {reportType === 'custom' && (
            <>
              <TextField
                label="开始日期"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                size="small"
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="结束日期"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                size="small"
                InputLabelProps={{ shrink: true }}
              />
            </>
          )}

          <Button variant="contained" onClick={fetchReport}>
            生成报表
          </Button>
        </Stack>
      </Paper>

      {/* 统计概览 */}
      {data && (
        <Paper id="summary-card" sx={{ p: 3, mb: 3, bgcolor: '#f5f5f5' }}>
          <Typography variant="h6" gutterBottom fontWeight="bold">
            统计概览
          </Typography>
          <Stack direction="row" spacing={4} flexWrap="wrap">
            <Box>
              <Typography variant="caption" color="text.secondary">总收入</Typography>
              <Typography variant="h5" color="success.main" fontWeight="bold">
                ¥{data.total_income.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">总支出</Typography>
              <Typography variant="h5" color="error.main" fontWeight="bold">
                ¥{data.total_expense.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">净余额</Typography>
              <Typography variant="h5" color="primary" fontWeight="bold">
                ¥{data.net_balance.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">公司数</Typography>
              <Typography variant="h5" fontWeight="bold">
                {data.company_count} 家
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">交易数</Typography>
              <Typography variant="h5" fontWeight="bold">
                {data.transaction_count} 笔
              </Typography>
            </Box>
          </Stack>
          <Button
            variant="outlined"
            sx={{ mt: 2 }}
            onClick={() => exportToImage('summary-card', '财务汇总概览')}
          >
            导出图片
          </Button>
        </Paper>
      )}

      {/* 图表区域 */}
      {data && (
        <>
          {/* 缴费/消费对比图 */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              缴费/消费对比
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" />
                </BarChart>
              </ResponsiveContainer>
            </Box>
            <Button
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={() => {
                const element = document.querySelector('#summary-card')?.parentElement;
                if (element) exportToImage('comparison-chart', '缴费消费对比');
              }}
            >
              导出图片
            </Button>
          </Paper>

          {/* 年度趋势图（仅年度报表显示） */}
          {reportType === 'yearly' && trendData.length > 0 && (
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                年度趋势（月度）
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="prepaid" stroke="#4caf50" name="缴费" />
                    <Line type="monotone" dataKey="consumption" stroke="#f44336" name="消费" />
                    <Line type="monotone" dataKey="balance" stroke="#2196f3" name="余额" />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
              <Button
                variant="outlined"
                sx={{ mt: 2 }}
                onClick={() => exportToImage('trend-chart', '年度趋势')}
              >
                导出图片
              </Button>
            </Paper>
          )}

          {/* 饼图 */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              收支占比
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Box>
            <Button
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={() => exportToImage('pie-chart', '收支占比')}
            >
              导出图片
            </Button>
          </Paper>
        </>
      )}
    </Box>
  );
};
```

#### 9.3.2 公司缴费消费对比组件

```typescript
// frontend/pages/Reports/CompanyComparison.tsx

import React, { useState } from 'react';
import {
  Box, Paper, Typography, Button, Stack,
  TextField, MenuItem, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip
} from '@mui/material';
import html2canvas from 'html2canvas';

interface CompanyComparison {
  company_name: string;
  prepaid_amount: number;
  prepaid_times: number;
  consumption_amount: number;
  consumption_times: number;
  balance: number;
  is_agency: boolean;
  is_negative: boolean;
}

export const CompanyComparison: React.FC = () => {
  const [year, setYear] = useState('2025');
  const [month, setMonth] = useState('11');
  const [data, setData] = useState<CompanyComparison[]>([]);

  const fetchData = async () => {
    try {
      const response = await fetch(
        `/api/reports/company-comparison?year=${year}&month=${month}`
      );
      const result = await response.json();
      setData(result.data);
    } catch (error) {
      console.error('获取数据失败:', error);
    }
  };

  const exportToImage = async () => {
    const element = document.getElementById('comparison-table');
    if (!element) return;

    const canvas = await html2canvas(element);
    const link = document.createElement('a');
    link.download = `公司缴费消费对比_${year}-${month}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  // 计算总计
  const total = data.reduce((acc, curr) => ({
    prepaid: acc.prepaid + curr.prepaid_amount,
    consumption: acc.consumption + curr.consumption_amount,
    balance: acc.balance + curr.balance
  }), { prepaid: 0, consumption: 0, balance: 0 });

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        公司缴费消费对比表
      </Typography>

      {/* 控制栏 */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            label="年份"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            size="small"
            sx={{ width: 100 }}
          />
          <TextField
            label="月份"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            size="small"
            sx={{ width: 100 }}
            select
          >
            {Array.from({ length: 12 }, (_, i) => (
              <MenuItem key={i+1} value={(i+1).toString().padStart(2, '0')}>
                {(i+1).toString().padStart(2, '0')}
              </MenuItem>
            ))}
          </TextField>
          <Button variant="contained" onClick={fetchData}>
            查询
          </Button>
          <Button variant="outlined" onClick={exportToImage} disabled={data.length === 0}>
            导出图片
          </Button>
        </Stack>
      </Paper>

      {/* 总计 */}
      {data.length > 0 && (
        <Paper sx={{ p: 2, mb: 2, bgcolor: '#f5f5f5' }}>
          <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
            总计
          </Typography>
          <Stack direction="row" spacing={3}>
            <Typography>收入: ¥{total.prepaid.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</Typography>
            <Typography>支出: ¥{total.consumption.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</Typography>
            <Typography>差额: ¥{total.balance.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</Typography>
          </Stack>
        </Paper>
      )}

      {/* 数据表格 */}
      {data.length > 0 && (
        <Paper id="comparison-table">
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#e3f2fd' }}>
                  <TableCell>公司名称</TableCell>
                  <TableCell align="right">缴费金额</TableCell>
                  <TableCell align="right">缴费次数</TableCell>
                  <TableCell align="right">消费金额</TableCell>
                  <TableCell align="right">消费次数</TableCell>
                  <TableCell align="right">余额</TableCell>
                  <TableCell align="center">状态</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.map((row, index) => (
                  <TableRow key={index} hover>
                    <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        {row.company_name}
                        {row.is_agency && (
                          <Chip label="代缴" size="small" color="info" variant="outlined" />
                        )}
                      </Stack>
                    </TableCell>
                    <TableCell align="right">
                      {row.prepaid_amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell align="right">{row.prepaid_times}</TableCell>
                    <TableCell align="right">
                      {row.consumption_amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell align="right">{row.consumption_times}</TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        fontWeight: 'bold',
                        color: row.is_negative ? 'error.main' : 'success.main'
                      }}
                    >
                      {row.balance.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell align="center">
                      {row.is_negative ? (
                        <Chip label="欠费" color="error" size="small" />
                      ) : (
                        <Chip label="正常" color="success" size="small" />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* 空状态 */}
      {data.length === 0 && (
        <Paper sx={{ p: 4, mt: 2, textAlign: 'center' }}>
          <Typography color="text.secondary">
            请选择年月并点击"查询"开始
          </Typography>
        </Paper>
      )}
    </Box>
  );
};
```

#### 9.3.3 欠费明细组件

```typescript
// frontend/pages/Reports/OverdueDetails.tsx

import React, { useState } from 'react';
import {
  Box, Paper, Typography, Button, Stack,
  TextField, MenuItem, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, Alert
} from '@mui/material';
import html2canvas from 'html2canvas';

interface OverdueDetail {
  company_name: string;
  prepaid_amount: number;
  consumption_amount: number;
  overdue_amount: number;
  reason: string;
  last_consumption: string;
}

export const OverdueDetails: React.FC = () => {
  const [year, setYear] = useState('2025');
  const [month, setMonth] = useState('11');
  const [data, setData] = useState<OverdueDetail[]>([]);

  const fetchData = async () => {
    try {
      const response = await fetch(
        `/api/reports/overdue-details?year=${year}&month=${month}`
      );
      const result = await response.json();
      setData(result.data);
    } catch (error) {
      console.error('获取数据失败:', error);
    }
  };

  const exportToImage = async () => {
    const element = document.getElementById('overdue-table');
    if (!element) return;

    const canvas = await html2canvas(element);
    const link = document.createElement('a');
    link.download = `欠费明细_${year}-${month}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  // 计算总欠费
  const totalOverdue = data.reduce((sum, item) => sum + Math.abs(item.overdue_amount), 0);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        欠费明细表
      </Typography>

      {/* 控制栏 */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            label="年份"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            size="small"
            sx={{ width: 100 }}
          />
          <TextField
            label="月份"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            size="small"
            sx={{ width: 100 }}
            select
          >
            {Array.from({ length: 12 }, (_, i) => (
              <MenuItem key={i+1} value={(i+1).toString().padStart(2, '0')}>
                {(i+1).toString().padStart(2, '0')}
              </MenuItem>
            ))}
          </TextField>
          <Button variant="contained" onClick={fetchData}>
            查询
          </Button>
          <Button variant="outlined" onClick={exportToImage} disabled={data.length === 0}>
            导出图片
          </Button>
        </Stack>
      </Paper>

      {/* 欠费汇总 */}
      {data.length > 0 && (
        <Alert severity="error" sx={{ mb: 2 }}>
          <Typography fontWeight="bold">
            欠费公司: {data.length} 家 | 总欠费金额: ¥{totalOverdue.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
          </Typography>
        </Alert>
      )}

      {/* 数据表格 */}
      {data.length > 0 && (
        <Paper id="overdue-table">
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#ffebee' }}>
                  <TableCell>公司名称</TableCell>
                  <TableCell align="right">缴费金额</TableCell>
                  <TableCell align="right">消费金额</TableCell>
                  <TableCell align="right">欠费金额</TableCell>
                  <TableCell>欠费原因</TableCell>
                  <TableCell>最后消费日期</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.map((row, index) => (
                  <TableRow key={index} hover>
                    <TableCell>{row.company_name}</TableCell>
                    <TableCell align="right">
                      {row.prepaid_amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell align="right">
                      {row.consumption_amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold', color: 'error.main' }}>
                      {row.overdue_amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={row.reason}
                        color="warning"
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>{row.last_consumption}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* 空状态 */}
      {data.length === 0 && (
        <Paper sx={{ p: 4, mt: 2, textAlign: 'center' }}>
          <Typography color="text.secondary">
            无欠费记录
          </Typography>
        </Paper>
      )}
    </Box>
  );
};
```

#### 9.3.4 年度趋势图组件

```typescript
// frontend/pages/Reports/YearlyTrend.tsx

import React, { useState } from 'react';
import {
  Box, Paper, Typography, Button, Stack,
  TextField, MenuItem
} from '@mui/material';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';
import html2canvas from 'html2canvas';

interface TrendData {
  month: string;
  prepaid: number;
  consumption: number;
  balance: number;
}

export const YearlyTrend: React.FC = () => {
  const [year, setYear] = useState('2025');
  const [trendData, setTrendData] = useState<TrendData[]>([]);
  const [comparisonData, setComparisonData] = useState<any[]>([]);

  const fetchData = async () => {
    try {
      // 获取趋势数据
      const trendRes = await fetch(`/api/reports/yearly-trend?year=${year}`);
      const trendResult = await trendRes.json();
      setTrendData(trendResult.data);

      // 获取公司对比数据（用于饼图）
      const compRes = await fetch(`/api/reports/company-comparison?year=${year}&month=12`);
      const compResult = await compRes.json();

      // 转换为饼图数据（按公司汇总年度缴费）
      const pieData = compResult.data.map((item: any) => ({
        name: item.company_name,
        value: item.prepaid_amount
      }));
      setComparisonData(pieData);
    } catch (error) {
      console.error('获取数据失败:', error);
    }
  };

  const exportToImage = async (elementId: string, filename: string) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    const canvas = await html2canvas(element);
    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  // 颜色数组
  const COLORS = ['#4caf50', '#f44336', '#2196f3', '#ff9800', '#9c27b0', '#00bcd4'];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        年度趋势图
      </Typography>

      {/* 控制栏 */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            label="年份"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            size="small"
            sx={{ width: 120 }}
          />
          <Button variant="contained" onClick={fetchData}>
            生成图表
          </Button>
        </Stack>
      </Paper>

      {trendData.length > 0 && (
        <>
          {/* 图表1：月度缴费/消费走势 */}
          <Paper sx={{ p: 3, mb: 3 }} id="trend-line">
            <Typography variant="h6" gutterBottom>
              1. 月度缴费/消费走势
            </Typography>
            <Box sx={{ height: 350 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" label={{ value: '月份', position: 'insideBottom', offset: -5 }} />
                  <YAxis label={{ value: '金额', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="prepaid" stroke="#4caf50" name="缴费金额" strokeWidth={2} />
                  <Line type="monotone" dataKey="consumption" stroke="#f44336" name="消费金额" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </Box>
            <Button
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={() => exportToImage('trend-line', `${year}年度_缴费消费走势`)}
            >
              导出图片
            </Button>
          </Paper>

          {/* 图表2：余额变化趋势 */}
          <Paper sx={{ p: 3, mb: 3 }} id="trend-balance">
            <Typography variant="h6" gutterBottom>
              2. 余额变化趋势
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="balance" stroke="#2196f3" name="净余额" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </Box>
            <Button
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={() => exportToImage('trend-balance', `${year}年度_余额趋势`)}
            >
              导出图片
            </Button>
          </Paper>

          {/* 图表3：公司缴费占比 */}
          {comparisonData.length > 0 && (
            <Paper sx={{ p: 3, mb: 3 }} id="trend-pie">
              <Typography variant="h6" gutterBottom>
                3. 公司缴费占比（年度）
              </Typography>
              <Box sx={{ height: 350, display: 'flex', justifyContent: 'center' }}>
                <ResponsiveContainer width="60%" height="100%">
                  <PieChart>
                    <Pie
                      data={comparisonData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                    >
                      {comparisonData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
              <Button
                variant="outlined"
                sx={{ mt: 2 }}
                onClick={() => exportToImage('trend-pie', `${year}年度_公司占比`)}
              >
                导出图片
              </Button>
            </Paper>
          )}
        </>
      )}

      {/* 空状态 */}
      {trendData.length === 0 && (
        <Paper sx={{ p: 4, mt: 2, textAlign: 'center' }}>
          <Typography color="text.secondary">
            请选择年份并点击"生成图表"
          </Typography>
        </Paper>
      )}
    </Box>
  );
};
```

#### 9.3.5 公司消费次数走势图组件

```typescript
// frontend/pages/Reports/ConsumptionTrend.tsx

import React, { useState } from 'react';
import {
  Box, Paper, Typography, Button, Stack,
  TextField, Checkbox, FormControlLabel, FormGroup
} from '@mui/material';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, BarChart, Bar
} from 'recharts';
import html2canvas from 'html2canvas';

interface CompanyTrend {
  company_name: string;
  monthly_data: { [month: string]: number };
  total: number;
}

export const ConsumptionTrend: React.FC = () => {
  const [year, setYear] = useState('2025');
  const [data, setData] = useState<CompanyTrend[]>([]);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);

  const fetchData = async () => {
    try {
      const response = await fetch(`/api/reports/consumption-trend?year=${year}`);
      const result = await response.json();
      setData(result.data);
      // 默认全选
      setSelectedCompanies(result.data.map((item: any) => item.company_name));
    } catch (error) {
      console.error('获取数据失败:', error);
    }
  };

  const toggleCompany = (company: string) => {
    setSelectedCompanies(prev =>
      prev.includes(company)
        ? prev.filter(c => c !== company)
        : [...prev, company]
    );
  };

  const exportToImage = async (elementId: string, filename: string) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    const canvas = await html2canvas(element);
    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  // 转换为图表数据
  const getChartData = () => {
    const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
    const chartData = months.map(month => {
      const dataPoint: any = { month };
      data.forEach(company => {
        if (selectedCompanies.includes(company.company_name)) {
          dataPoint[company.company_name] = company.monthly_data[month] || 0;
        }
      });
      return dataPoint;
    });
    return chartData;
  };

  // 转换为堆叠图数据
  const getStackedData = () => {
    const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
    return months.map(month => {
      const dataPoint: any = { month };
      data.forEach(company => {
        if (selectedCompanies.includes(company.company_name)) {
          dataPoint[company.company_name] = company.monthly_data[month] || 0;
        }
      });
      return dataPoint;
    });
  };

  const chartData = getChartData();
  const stackedData = getStackedData();

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        公司消费次数走势图
      </Typography>

      {/* 控制栏 */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction="row" spacing={2} alignItems="flex-start">
          <Stack direction="row" spacing={1} alignItems="center">
            <TextField
              label="年份"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              size="small"
              sx={{ width: 120 }}
            />
            <Button variant="contained" onClick={fetchData}>
              生成图表
            </Button>
          </Stack>

          {/* 公司选择 */}
          {data.length > 0 && (
            <Paper sx={{ p: 1.5, minWidth: 300 }}>
              <Typography variant="caption" fontWeight="bold" display="block" gutterBottom>
                选择公司:
              </Typography>
              <FormGroup row>
                {data.map(company => (
                  <FormControlLabel
                    key={company.company_name}
                    control={
                      <Checkbox
                        checked={selectedCompanies.includes(company.company_name)}
                        onChange={() => toggleCompany(company.company_name)}
                        size="small"
                      />
                    }
                    label={
                      <Typography variant="body2">
                        {company.company_name}
                      </Typography>
                    }
                  />
                ))}
              </FormGroup>
            </Paper>
          )}
        </Stack>
      </Paper>

      {data.length > 0 && chartData.length > 0 && (
        <>
          {/* 图表1：多公司对比折线图 */}
          <Paper sx={{ p: 3, mb: 3 }} id="consumption-line">
            <Typography variant="h6" gutterBottom>
              1. 消费次数趋势对比
            </Typography>
            <Box sx={{ height: 350 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" label={{ value: '月份', position: 'insideBottom', offset: -5 }} />
                  <YAxis label={{ value: '次数', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Legend />
                  {selectedCompanies.map((company, index) => {
                    const colors = ['#4caf50', '#f44336', '#2196f3', '#ff9800', '#9c27b0', '#00bcd4'];
                    return (
                      <Line
                        key={company}
                        type="monotone"
                        dataKey={company}
                        stroke={colors[index % colors.length]}
                        name={company}
                        strokeWidth={2}
                      />
                    );
                  })}
                </LineChart>
              </ResponsiveContainer>
            </Box>
            <Button
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={() => exportToImage('consumption-line', `${year}消费次数趋势`)}
            >
              导出图片
            </Button>
          </Paper>

          {/* 图表2：堆叠柱状图 */}
          <Paper sx={{ p: 3 }} id="consumption-stacked">
            <Typography variant="h6" gutterBottom>
              2. 消费次数堆叠图
            </Typography>
            <Box sx={{ height: 350 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stackedData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  {selectedCompanies.map((company, index) => {
                    const colors = ['#4caf50', '#f44336', '#2196f3', '#ff9800', '#9c27b0', '#00bcd4'];
                    return (
                      <Bar
                        key={company}
                        dataKey={company}
                        stackId="a"
                        fill={colors[index % colors.length]}
                        name={company}
                      />
                    );
                  })}
                </BarChart>
              </ResponsiveContainer>
            </Box>
            <Button
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={() => exportToImage('consumption-stacked', `${year}消费次数堆叠`)}
            >
              导出图片
            </Button>
          </Paper>
        </>
      )}

      {/* 空状态 */}
      {data.length === 0 && (
        <Paper sx={{ p: 4, mt: 2, textAlign: 'center' }}>
          <Typography color="text.secondary">
            请选择年份并点击"生成图表"
          </Typography>
        </Paper>
      )}
    </Box>
  );
};
```

### 9.4 报表总览页面

```typescript
// frontend/pages/Reports/ReportDashboard.tsx

import React from 'react';
import { Box, Grid, Paper, Typography, Card, CardContent, CardActionArea } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import {
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
  ShowChart as ShowChartIcon,
  Assessment as AssessmentIcon,
  Warning as WarningIcon
} from '@mui/icons-material';

export const ReportDashboard: React.FC = () => {
  const navigate = useNavigate();

  const reportCards = [
    {
      title: '财务汇总报表',
      description: '月度/季度/年度财务总览，领导汇报专用',
      icon: <AssessmentIcon sx={{ fontSize: 40, color: '#4caf50' }} />,
      path: '/reports/financial-summary',
      color: '#e8f5e9'
    },
    {
      title: '公司缴费消费对比',
      description: '按消费公司汇总，显示缴费、消费、余额',
      icon: <BarChartIcon sx={{ fontSize: 40, color: '#2196f3' }} />,
      path: '/reports/company-comparison',
      color: '#e3f2fd'
    },
    {
      title: '欠费明细表',
      description: '余额 < 0 的公司明细，欠费原因分析',
      icon: <WarningIcon sx={{ fontSize: 40, color: '#f44336' }} />,
      path: '/reports/overdue-details',
      color: '#ffebee'
    },
    {
      title: '年度趋势图',
      description: '缴费/消费走势、公司占比、余额变化',
      icon: <ShowChartIcon sx={{ fontSize: 40, color: '#ff9800' }} />,
      path: '/reports/yearly-trend',
      color: '#fff3e0'
    },
    {
      title: '公司消费次数走势',
      description: '各公司月度消费频次分析',
      icon: <PieChartIcon sx={{ fontSize: 40, color: '#9c27b0' }} />,
      path: '/reports/consumption-trend',
      color: '#f3e5f5'
    }
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        报表管理
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 3 }}>
        支持可视化图表导出，无需导出Excel，直接用于领导汇报
      </Typography>

      <Grid container spacing={3}>
        {reportCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Paper
              elevation={3}
              sx={{
                bgcolor: card.color,
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)'
                }
              }}
            >
              <CardActionArea onClick={() => navigate(card.path)}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    {card.icon}
                    <Typography variant="h6" sx={{ ml: 2 }} fontWeight="bold">
                      {card.title}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {card.description}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* 使用说明 */}
      <Paper sx={{ p: 3, mt: 3, bgcolor: '#f5f5f5' }}>
        <Typography variant="h6" gutterBottom fontWeight="bold">
          💡 使用说明
        </Typography>
        <Typography variant="body2" paragraph>
          1. <strong>财务汇总报表</strong>: 用于领导汇报，支持月度/季度/年度/自定义范围，图表可导出图片
        </Typography>
        <Typography variant="body2" paragraph>
          2. <strong>公司缴费消费对比</strong>: 按消费公司汇总，代缴自动归到消费公司，避免缴费为0的情况
        </Typography>
        <Typography variant="body2" paragraph>
          3. <strong>欠费明细表</strong>: 列出所有欠费公司，显示欠费原因（无预缴/消费超支/代缴未补）
        </Typography>
        <Typography variant="body2" paragraph>
          4. <strong>年度趋势图</strong>: 展示全年走势，支持导出图片用于PPT汇报
        </Typography>
        <Typography variant="body2">
          5. <strong>公司消费次数走势</strong>: 分析各公司消费频次，支持多公司对比
        </Typography>
      </Paper>
    </Box>
  );
};
```

---

## 🔌 API接口定义

### 10.1 Wails Go 后端绑定

```go
// app.go

func (a *App) GetFinancialSummary(req models.ReportRequest) (*models.FinancialSummary, error) {
    return a.reportService.GetFinancialSummary(a.userID, req)
}

func (a *App) GetCompanyComparison(year, month string) ([]models.CompanyComparison, error) {
    return a.reportService.GetCompanyComparison(a.userID, year, month)
}

func (a *App) GetOverdueDetails(year, month string) ([]models.OverdueDetail, error) {
    return a.reportService.GetOverdueDetails(a.userID, year, month)
}

func (a *App) GetYearlyTrendData(year string) ([]models.TrendData, error) {
    return a.reportService.GetYearlyTrendData(a.userID, year)
}

func (a *App) GetCompanyConsumptionTrend(year string) ([]models.CompanyConsumptionTrend, error) {
    return a.reportService.GetCompanyConsumptionTrend(a.userID, year)
}
```

### 10.2 前端 TypeScript 绑定

```typescript
// frontend/wailsjs/go/main/App.d.ts

export function GetFinancialSummary(arg1: models.ReportRequest): Promise<models.FinancialSummary>;
export function GetCompanyComparison(arg1: string, arg2: string): Promise<models.CompanyComparison[]>;
export function GetOverdueDetails(arg1: string, arg2: string): Promise<models.OverdueDetail[]>;
export function GetYearlyTrendData(arg1: string): Promise<models.TrendData[]>;
export function GetCompanyConsumptionTrend(arg1: string): Promise<models.CompanyConsumptionTrend[]>;
```

---

## 📊 数据库优化

### 11.1 索引建议

```sql
-- 预收停车费表索引
CREATE INDEX idx_bank_transactions_user_date ON bank_transactions(user_id, booking_date);
CREATE INDEX idx_bank_transactions_credit ON bank_transactions(user_id, credit_amount);
CREATE INDEX idx_bank_transactions_company ON bank_transactions(user_id, company_name);

-- 实扣停车费表索引
CREATE INDEX idx_parking_fee_user_month ON parking_fee_records(user_id, consumption_month);
CREATE INDEX idx_parking_fee_company ON parking_fee_records(user_id, company_name);

-- 对账快照表索引（已存在）
CREATE INDEX idx_recon_user_month ON reconciliation_snapshots(user_id, year, month);
```

### 11.2 查询优化

```go
// 优化前：多次查询
for _, month := range months {
    records, _ := service.GetRecords(userID, month, "")
    // 处理...
}

// 优化后：批量查询
db.Where("user_id = ? AND consumption_month IN (?)", userID, months).
   Find(&records)
```

---

## 🎯 性能优化

### 12.1 前端优化
- ✅ 图表使用 `ResponsiveContainer` 自适应
- ✅ 数据懒加载，点击后才请求
- ✅ 图表导出使用 `html2canvas`，无需后端生成
- ✅ React.memo 优化组件重渲染

### 12.2 后端优化
- ✅ 批量查询代替循环查询
- ✅ 使用数据库索引
- ✅ 事务处理保证数据一致性
- ✅ 缓存计算结果（可选）

---

## 📝 集成步骤

### 13.1 后端集成

```go
// 1. 初始化服务 (app.go)
a.reportService = services.NewReportService(
    a.db,
    a.prepaidParkingService,
    a.parkingFeeService,
)

// 2. 注册Handler (app.go)
a.reportHandler = handlers.NewReportHandler(a.reportService)

// 3. 注册路由 (main.go 或 app.go)
apiGroup := router.Group("/api")
{
    a.reportHandler.RegisterRoutes(apiGroup)
}
```

### 13.2 前端集成

```typescript
// 1. 添加路由 (App.tsx)
{
  path: '/reports',
  element: <ReportDashboard />,
  name: '报表管理',
  icon: <AssessmentIcon />
},
{
  path: '/reports/financial-summary',
  element: <FinancialSummary />
},
{
  path: '/reports/company-comparison',
  element: <CompanyComparison />
},
{
  path: '/reports/overdue-details',
  element: <OverdueDetails />
},
{
  path: '/reports/yearly-trend',
  element: <YearlyTrend />
},
{
  path: '/reports/consumption-trend',
  element: <ConsumptionTrend />
}

// 2. 更新侧边栏 (Layout.tsx)
{
  name: '报表管理',
  path: '/reports',
  icon: <AssessmentIcon />
}
```

### 13.3 数据库迁移

```sql
-- 如果需要新增字段（当前设计不需要新增表）
-- 现有表已满足需求
```

---

## ✅ 功能清单

### 已完成功能
- ✅ 财务汇总报表（月度/季度/年度/自定义）
- ✅ 公司缴费消费对比（含代缴处理）
- ✅ 欠费明细表（含欠费原因）
- ✅ 年度趋势图（3种图表）
- ✅ 公司消费次数走势（多公司对比+堆叠）
- ✅ 图表导出图片功能
- ✅ 代缴自动归到消费公司

### 待扩展功能
- ⏳ 数据导出Excel（可选）
- ⏳ 报表定时生成
- ⏳ 报表邮件发送
- ⏳ 历史报表查询
- ⏳ 报表权限控制

---

## 📋 测试用例

### 测试场景1：月度财务汇总
- 输入：2025-11
- 预期：显示总收入、总支出、净余额、公司数、交易数

### 测试场景2：季度报表
- 输入：2025-Q4
- 预期：累加10、11、12月数据

### 测试场景3：公司对比（含代缴）
- 输入：2025-11
- 预期：代缴记录归到消费公司名下，标记为代缴

### 测试场景4：欠费明细
- 输入：2025-11
- 预期：列出所有余额<0的公司，显示欠费原因

### 测试场景5：图表导出
- 点击"导出图片"
- 预期：下载PNG图片，可直接用于PPT

---

## 📚 相关文档

- [10_prepaid_parking.md](10_prepaid_parking.md) - 预收停车费管理
- [12_parking_fee_management.md](12_parking_fee_management.md) - 实扣停车费管理
- [14_reconciliation_design.md](14_reconciliation_design.md) - 对账管理

---

## 🎯 设计亮点

| 亮点 | 说明 |
|------|------|
| **可视化优先** | 图表导出图片，无需Excel，直接用于汇报 |
| **代缴智能处理** | 自动归到消费公司，避免缴费为0的异常 |
| **多维度分析** | 时间+公司+业务类型三维分析 |
| **领导友好** | 财务汇总报表简洁明了，适合汇报 |
| **操作简单** | 一键生成，一键导出，无需复杂配置 |

---

**设计版本**: v1.0
**创建时间**: 2026-01-08
**状态**: 待开发
**适用对象**: 会计人员、管理层
