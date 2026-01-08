# 15_报表管理模块 - 完整文档

> **文档版本**: v1.0
> **创建日期**: 2026-01-08
> **最后更新**: 2026-01-08
> **状态**: ✅ 已完成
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
│   └── 代缴标记
│
├── 3. 欠费明细表
│   ├── 余额 < 0 的公司
│   ├── 欠费原因分析
│   └── 详细消费记录
│
├── 4. 年度趋势图
│   ├── 月度趋势（折线/柱状）
│   ├── 收支占比（饼图）
│   └── 详细数据表格
│
└── 5. 公司消费次数走势
    ├── 多公司对比
    ├── 消费次数排行榜
    └── 月度详细数据
```

### 2.2 代缴处理逻辑

**核心问题**: 缴费公司 ≠ 消费公司时，如何避免"缴费=0但有消费"？

**解决方案**:
```go
// 1. 以消费公司为基准
for _, 消费记录 := range 消费记录列表 {
    消费公司 := 消费记录.公司名

    // 2. 查找该消费公司的缴费记录
    缴费记录 := 查询缴费(消费公司)

    if 缴费记录.公司名 != 消费公司 {
        // 3. 代缴情况：归到消费公司
        结果.缴费 += 缴费记录.金额
        结果.代缴 = true
    }
}
```

**结果**: 消费公司 = 缴费公司 + 消费公司，避免数据不一致

---

## 🛠️ 技术实现

### 3.1 后端实现 (Go)

#### 数据模型 (`internal/models/report.go`)
```go
type FinancialSummary struct {
    TotalIncome    float64 // 总收入
    TotalExpense   float64 // 总支出
    NetBalance     float64 // 净余额
    CompanyCount   int     // 公司数
    TransactionNum int     // 交易数
}

type CompanyComparison struct {
    CompanyName        string  // 公司名称
    PrepaidAmount      float64 // 缴费金额
    PrepaidTimes       int     // 缴费次数
    ConsumptionAmount  float64 // 消费金额
    ConsumptionTimes   int     // 消费次数
    Balance            float64 // 余额
    IsNegative         bool    // 是否欠费
    IsAgency           bool    // 是否代缴
}

type OverdueDetail struct {
    CompanyName       string  // 公司名称
    PrepaidAmount     float64 // 缴费金额
    ConsumptionAmount float64 // 消费金额
    OverdueAmount     float64 // 欠费金额
    Reason            string  // 欠费原因
    LastConsumption   string  // 最后消费日期
}

type TrendData struct {
    Month       string  // 月份
    Prepaid     float64 // 缴费
    Consumption float64 // 消费
    Balance     float64 // 余额
}

type CompanyConsumptionTrend struct {
    CompanyName  string           // 公司名称
    MonthlyData  map[string]int   // 月度消费次数
    Total        int              // 总次数
}
```

#### 服务层 (`internal/services/report_service.go`)
核心方法：
- `GetFinancialSummary()`: 获取财务汇总（支持月度/季度/年度/自定义范围）
- `GetCompanyComparison()`: 获取公司缴费消费对比
- `GetOverdueDetails()`: 获取欠费明细
- `GetYearlyTrendData()`: 获取年度趋势数据
- `GetCompanyConsumptionTrend()`: 获取公司消费次数趋势

**关键特性**：
- 代缴处理：当缴费公司 ≠ 消费公司时，自动归到消费公司
- 数据聚合：从 `bank_transactions` (预收) 和 `parking_fee_records` (实扣) 两个表聚合数据
- 实时计算：每次请求实时计算，保证数据准确性

#### 处理器层 (`internal/handlers/report_handler.go`)
```go
// 5个API端点，全部通过Wails绑定
func (a *App) GetFinancialSummary(req ReportRequest) (*models.FinancialSummary, error)
func (a *App) GetCompanyComparison(year, month string) ([]models.CompanyComparison, error)
func (a *App) GetOverdueDetails(year, month string) ([]models.OverdueDetail, error)
func (a *App) GetYearlyTrendData(year string) ([]models.TrendData, error)
func (a *App) GetCompanyConsumptionTrend(year string) ([]models.CompanyConsumptionTrend, error)
```

#### 应用集成 (`app.go`)
```go
type App struct {
    ctx             context.Context
    db              *storage.DatabaseManager
    reportService   *services.ReportService  // ← 新增
    // ... 其他字段
}

func (a *App) Startup(ctx context.Context) {
    // ... 初始化其他服务

    a.reportService = services.NewReportService(a.db, prepaidService, parkingService)
}
```

### 3.2 前端实现 (React + TypeScript + Material-UI)

#### 类型定义 (`frontend/types.ts`)
```typescript
// 报表请求参数
interface ReportRequest {
  year: string;
  month: string;
  quarter: string;
  start_date: string;
  end_date: string;
  report_type: 'monthly' | 'quarterly' | 'yearly' | 'custom';
}

// 路由扩展
enum AppRoute {
  // ... 现有路由
  REPORTS = '/reports',
}

type ReportSubRoute =
  | 'dashboard'
  | 'financial-summary'
  | 'company-comparison'
  | 'overdue-details'
  | 'yearly-trend'
  | 'consumption-trend';
```

#### 服务封装 (`frontend/services/reportService.ts`)
```typescript
class ReportService {
  // 获取财务汇总
  async getFinancialSummary(req: ReportRequest): Promise<FinancialSummaryType | null> {
    return await window.go.main.App.GetFinancialSummary(req);
  }

  // 获取公司缴费消费对比
  async getCompanyComparison(year: string, month: string): Promise<CompanyComparison[]> {
    const result = await window.go.main.App.GetCompanyComparison(year, month);
    return Array.isArray(result) ? result : [];
  }

  // 获取欠费明细
  async getOverdueDetails(year: string, month: string): Promise<OverdueDetail[]> {
    const result = await window.go.main.App.GetOverdueDetails(year, month);
    return Array.isArray(result) ? result : [];
  }

  // 获取年度趋势
  async getYearlyTrendData(year: string): Promise<TrendData[]> {
    const result = await window.go.main.App.GetYearlyTrendData(year);
    return Array.isArray(result) ? result : [];
  }

  // 获取消费次数趋势
  async getCompanyConsumptionTrend(year: string): Promise<CompanyConsumptionTrend[]> {
    const result = await window.go.main.App.GetCompanyConsumptionTrend(year);
    return Array.isArray(result) ? result : [];
  }
}

export const reportService = new ReportService();
```

#### 页面组件 (6个)

##### 1. ReportDashboard.tsx (报表管理首页)
- 5个报表卡片导航
- 每个卡片有图标、标题、描述
- 点击跳转到对应报表页面
- 使用说明区域

##### 2. FinancialSummary.tsx (财务汇总报表)
- **参数控制**: 年份、月份、季度、日期范围选择
- **统计卡片**: 总收入、总支出、净余额、公司数、交易数
- **图表**:
  - 柱状图：收入vs支出
  - 折线图：月度趋势
  - 饼图：收支占比
- **导出功能**: 每个图表独立导出PNG

##### 3. CompanyComparison.tsx (公司缴费消费对比)
- **参数控制**: 年份、月份选择
- **统计概览**: 缴费公司数、消费公司数、欠费公司数、代缴公司数
- **图表**: 前10家公司缴费/消费/余额柱状图
- **表格**: 完整数据，支持按列排序
- **状态标签**: 欠费、代缴、正常
- **导出功能**: 图表和表格分别导出

##### 4. OverdueDetails.tsx (欠费明细表)
- **参数控制**: 年份、月份选择
- **欠费概览**: 欠费公司总数、总欠费金额、平均欠费
- **警告提示**: 欠费原因分析（无预缴/消费超支/代缴未补）
- **表格**: 详细欠费明细
- **导出功能**: 表格导出PNG

##### 5. YearlyTrend.tsx (年度趋势图)
- **参数控制**: 年份选择
- **年度汇总**: 总缴费、总消费、净余额
- **图表**:
  - 月度趋势折线图
  - 月度趋势柱状图
  - 年度收支占比饼图
- **表格**: 详细月度数据（含收支比）
- **导出功能**: 所有图表和表格分别导出

##### 6. ConsumptionTrend.tsx (公司消费次数走势)
- **参数控制**: 年份选择
- **公司选择**: 多选芯片（默认选中前5家）
- **消费次数排行榜**: 前10名
- **图表**:
  - 消费次数折线图
  - 消费次数柱状图
- **表格**: 详细月度数据
- **导出功能**: 所有图表和表格分别导出

#### 路由集成 (`frontend/App.tsx`)
```typescript
// 添加报告子路由类型
type ReportSubRoute = 'dashboard' | 'financial-summary' | 'company-comparison' |
                      'overdue-details' | 'yearly-trend' | 'consumption-trend';

// 添加导航函数
const backToDashboard = () => {
  setReportSubRoute('dashboard');
};

// 在 renderContent() 中处理报告子路由
const renderContent = () => {
  if (currentRoute === AppRoute.REPORTS) {
    switch (reportSubRoute) {
      case 'dashboard':
        return <ReportDashboard onSelect={setReportSubRoute} />;
      case 'financial-summary':
        return <FinancialSummary onBack={backToDashboard} />;
      case 'company-comparison':
        return <CompanyComparison onBack={backToDashboard} />;
      case 'overdue-details':
        return <OverdueDetails onBack={backToDashboard} />;
      case 'yearly-trend':
        return <YearlyTrend onBack={backToDashboard} />;
      case 'consumption-trend':
        return <ConsumptionTrend onBack={backToDashboard} />;
    }
  }
  // ... 其他路由
};
```

#### 菜单集成 (`frontend/components/Layout.tsx`)
```typescript
// 已有报表管理菜单项
{
  key: AppRoute.REPORTS,
  icon: <PieChartOutlined />,
  label: '报表管理',
}
```

### 3.3 依赖安装
```bash
npm install html2canvas --save
```

---

## 📁 文件清单

### 新增文件
```
internal/
├── models/
│   └── report.go                    # 报表数据模型
├── services/
│   └── report_service.go            # 报表服务层
└── handlers/
    └── report_handler.go            # 报表API处理器

frontend/
├── pages/
│   ├── ReportDashboard.tsx          # 报表仪表板
│   ├── FinancialSummary.tsx         # 财务汇总
│   ├── CompanyComparison.tsx        # 公司对比
│   ├── OverdueDetails.tsx           # 欠费明细
│   ├── YearlyTrend.tsx              # 年度趋势
│   └── ConsumptionTrend.tsx         # 消费次数趋势
├── services/
│   └── reportService.ts             # 报表服务封装
└── wailsjs/go/
    ├── main/App.d.ts                # 自动生成的API定义
    ├── main/App.js                  # 自动生成的API实现
    └── models.ts                    # 自动生成的数据模型

docs/
└── 15_report_management.md          # 本完整文档
```

### 修改文件
```
app.go                              # 添加reportService和API方法
frontend/App.tsx                    # 添加报告路由和导航逻辑
frontend/types.ts                   # 添加ReportRequest和REPORTS路由
frontend/components/Layout.tsx      # 确认菜单集成（已存在）
frontend/package.json               # 添加html2canvas依赖
```

---

## 🔄 使用流程

1. 用户点击左侧菜单"报表管理"
2. 进入报表仪表板，显示5个报表卡片
3. 点击任意卡片进入对应报表页面
4. 设置查询参数（年份、月份等）
5. 点击"生成"或"查询"按钮获取数据
6. 查看图表和表格
7. 点击"导出图片"按钮下载PNG
8. 点击"返回"按钮回到报表仪表板

---

## ✅ 验证结果

### 编译验证
- ✅ 后端Go代码编译通过
- ✅ 前端TypeScript编译通过
- ✅ 前端Vite构建成功

### 数据验证
- ✅ 数据库存在测试数据
  - 106条银行交易记录
  - 45条停车费记录
  - 89家公司
- ✅ 数据格式正确（日期格式：251201 = 2025-12-01）

### API验证
- ✅ 所有5个API函数在Wails生成的定义中存在
- ✅ 所有数据模型在Wails生成的models.ts中正确

### Null处理验证
- ✅ 所有报告页面添加null安全处理
- ✅ API调用使用 `Array.isArray(result) ? result : []`
- ✅ 计算使用 `(data || []).reduce(...)`
- ✅ 渲染使用 `data && (...)` 或 `data.length > 0 && (...)`

---

## 🎯 设计亮点

1. **可视化优先**: 所有报表以图表为主，支持PNG导出，无需Excel
2. **领导友好**: 专为领导汇报设计，简洁明了
3. **数据准确**: 实时代缴处理，避免数据不一致
4. **用户体验**:
   - 参数化查询
   - 多维度展示
   - 一键导出
   - 返回导航
5. **技术规范**:
   - 完整的类型定义
   - 清晰的代码结构
   - 良好的错误处理
   - 自动化构建
   - Null安全处理

---

## ⚠️ 注意事项

1. **数据依赖**: 报表需要银行流水和停车费记录数据，确保已导入相关数据
2. **日期格式**: 数据库中的日期格式为 `YYYYMMDD`（如251201）
3. **导出功能**: 需要浏览器支持html2canvas，现代浏览器均支持
4. **性能**: 实时计算，大数据量可能稍慢，建议按月查询
5. **代缴逻辑**: 系统会自动处理代缴情况，无需手动干预
6. **Null处理**: 前端已添加完善的null安全处理，防止API返回null时出错

---

## 🧪 测试建议

1. 启动Wails开发服务器：`wails dev`
2. 登录系统（默认账号：admin/admin）
3. 点击"报表管理"菜单
4. 依次测试每个报表：
   - 设置参数
   - 点击查询/生成
   - 验证图表显示
   - 测试导出功能
   - 测试返回按钮
5. **Edge Cases**:
   - 无数据时的显示
   - API返回null时的处理
   - 大数据量性能测试
   - 代缴场景验证

---

## 📊 数据逻辑详解

### 财务汇总计算
- **收入**: 银行流水中的 `credit_amount` (贷方金额)
- **支出**: 停车费记录中的 `amount`
- **余额**: 收入 - 支出
- **公司数**: 消费记录中的唯一公司数
- **交易数**: 收入交易数 + 支出交易数

### 欠费判断
- 余额 < 0 的公司
- 欠费原因：
  - 无预缴：缴费金额 = 0
  - 消费超支：消费 > 缴费
  - 代缴未补：代缴未及时补缴

### 代缴处理核心逻辑
```go
// 核心逻辑：消费公司 = 消费记录中的公司名
// 缴费公司 ≠ 消费公司 → 归到消费公司
// 避免出现：缴费=0, 消费>0 的情况
```

---

**开发完成时间**: 2026-01-08
**状态**: ✅ 开发完成，可直接运行测试
**版本**: v1.0.0
