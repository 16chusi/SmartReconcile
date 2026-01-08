package models

// DashboardStats 首页工作台统计数据
type DashboardStats struct {
	MonthlyIncome         float64 `json:"monthly_income"`          // 本月总收入
	ProcessedCount        int     `json:"processed_count"`         // 本月处理单据数
	PendingReconcileCount int     `json:"pending_reconcile_count"` // 待对账公司数
	YearlyTotal           float64 `json:"yearly_total"`            // 年度累计停车费
	IncomeTrend           float64 `json:"income_trend"`            // 收入趋势（百分比）
	ProcessedTrend        float64 `json:"processed_trend"`         // 处理单据趋势（百分比）
	ReconcileTrend        float64 `json:"reconcile_trend"`         // 对账趋势（百分比）
	YearlyTrend           float64 `json:"yearly_trend"`            // 年度趋势（百分比）
}

// MonthlyTrend 月度趋势数据
type MonthlyTrend struct {
	Month   string  `json:"month"`   // 月份（MM）
	Income  float64 `json:"income"`  // 收入
	Expense float64 `json:"expense"` // 支出
	Balance float64 `json:"balance"` // 余额
}

// DashboardSummary 首页汇总数据
type DashboardSummary struct {
	Stats         DashboardStats `json:"stats"`          // 关键指标
	TrendData     []MonthlyTrend `json:"trend_data"`     // 趋势数据
	PendingAlerts []SystemAlert  `json:"pending_alerts"` // 待处理预警
	QuickActions  []QuickAction  `json:"quick_actions"`  // 快速操作
}

// QuickAction 快速操作项
type QuickAction struct {
	Title       string `json:"title"`       // 标题
	Description string `json:"description"` // 描述
	Icon        string `json:"icon"`        // 图标
	Action      string `json:"action"`      // 动作类型
}
