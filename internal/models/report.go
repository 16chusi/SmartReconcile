package models

// FinancialSummary 财务汇总报表
type FinancialSummary struct {
	TotalIncome      float64 `json:"total_income"`      // 总收入
	TotalExpense     float64 `json:"total_expense"`     // 总支出
	NetBalance       float64 `json:"net_balance"`       // 净余额
	CompanyCount     int     `json:"company_count"`     // 公司数量
	TransactionCount int     `json:"transaction_count"` // 交易笔数
}

// CompanyComparison 公司缴费消费对比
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

// OverdueDetail 欠费明细
type OverdueDetail struct {
	CompanyName       string  `json:"company_name"`       // 公司名称
	PrepaidAmount     float64 `json:"prepaid_amount"`     // 缴费金额
	ConsumptionAmount float64 `json:"consumption_amount"` // 消费金额
	OverdueAmount     float64 `json:"overdue_amount"`     // 欠费金额（负数）
	Reason            string  `json:"reason"`             // 欠费原因
	LastConsumption   string  `json:"last_consumption"`   // 最后消费日期
}

// TrendData 趋势数据
type TrendData struct {
	Month       string  `json:"month"`       // 月份
	Prepaid     float64 `json:"prepaid"`     // 缴费金额
	Consumption float64 `json:"consumption"` // 消费金额
	Balance     float64 `json:"balance"`     // 余额
}

// CompanyConsumptionTrend 公司消费次数趋势
type CompanyConsumptionTrend struct {
	CompanyName string         `json:"company_name"` // 公司名称
	MonthlyData map[string]int `json:"monthly_data"` // 月度数据
	Total       int            `json:"total"`        // 总计
}

// ReportRequest 报表请求参数
type ReportRequest struct {
	Year       string `json:"year"`        // 年份
	Month      string `json:"month"`       // 月份
	Quarter    string `json:"quarter"`     // 季度
	StartDate  string `json:"start_date"`  // 开始日期
	EndDate    string `json:"end_date"`    // 结束日期
	ReportType string `json:"report_type"` // 报表类型: monthly/quarterly/yearly/custom
}

// 辅助类型（内部使用）
type PrepaidData struct {
	Balance float64
	Times   int
	Amount  float64 // 该时间段内的缴费总额
}

type ConsumptionData struct {
	Amount float64
	Times  int
}
