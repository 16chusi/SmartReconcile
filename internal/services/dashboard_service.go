package services

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/storage"
	"fmt"
	"time"
)

// DashboardService 首页工作台服务
type DashboardService struct {
	db                    *storage.DatabaseManager
	prepaidService        *PrepaidParkingService
	parkingService        *ParkingFeeService
	fileService           *FileService
	reconciliationService *ReconciliationService
	alertService          *AlertService
}

// NewDashboardService 创建首页工作台服务
func NewDashboardService(
	db *storage.DatabaseManager,
	prepaidService *PrepaidParkingService,
	parkingService *ParkingFeeService,
	fileService *FileService,
	reconciliationService *ReconciliationService,
	alertService *AlertService,
) *DashboardService {
	return &DashboardService{
		db:                    db,
		prepaidService:        prepaidService,
		parkingService:        parkingService,
		fileService:           fileService,
		reconciliationService: reconciliationService,
		alertService:          alertService,
	}
}

// GetDashboardSummary 获取首页汇总数据
func (s *DashboardService) GetDashboardSummary(userID uint) (*models.DashboardSummary, error) {
	// 获取当前时间
	now := time.Now()
	currentYear := now.Format("2006")
	currentMonth := now.Format("01")
	previousMonth := now.AddDate(0, -1, 0).Format("01")

	// 1. 获取关键指标
	stats, err := s.getDashboardStats(userID, currentYear, currentMonth, previousMonth)
	if err != nil {
		return nil, fmt.Errorf("获取统计数据失败: %v", err)
	}

	// 2. 获取最近6个月的趋势数据
	trendData, err := s.getMonthlyTrendData(userID, currentYear)
	if err != nil {
		return nil, fmt.Errorf("获取趋势数据失败: %v", err)
	}

	// 3. 获取待处理预警
	pendingAlerts, err := s.alertService.GetPendingAlerts(userID)
	if err != nil {
		return nil, fmt.Errorf("获取预警数据失败: %v", err)
	}

	// 4. 快速操作项
	quickActions := s.getQuickActions()

	return &models.DashboardSummary{
		Stats:         *stats,
		TrendData:     trendData,
		PendingAlerts: pendingAlerts,
		QuickActions:  quickActions,
	}, nil
}

// getDashboardStats 获取关键指标统计
func (s *DashboardService) getDashboardStats(userID uint, currentYear, currentMonth, previousMonth string) (*models.DashboardStats, error) {
	// 1. 本月总收入（预收停车费）
	monthlyIncome, err := s.prepaidService.GetMonthlyTotal(userID, currentYear, currentMonth)
	if err != nil {
		return nil, err
	}

	// 2. 上月总收入（用于计算趋势）
	previousIncome, err := s.prepaidService.GetMonthlyTotal(userID, currentYear, previousMonth)
	if err != nil {
		previousIncome = 0 // 如果上月无数据，趋势为0
	}

	// 3. 本月处理单据数（银行流水文件）
	processedCount, err := s.fileService.GetMonthlyFileCount(userID, currentYear, currentMonth)
	if err != nil {
		return nil, err
	}

	// 4. 上月处理单据数
	previousProcessedCount, err := s.fileService.GetMonthlyFileCount(userID, currentYear, previousMonth)
	if err != nil {
		previousProcessedCount = 0
	}

	// 5. 待对账公司数（负余额公司）
	pendingReconcileCount, err := s.reconciliationService.GetPendingReconcileCount(userID, currentYear, currentMonth)
	if err != nil {
		return nil, err
	}

	// 6. 上月待对账公司数
	previousPendingCount, err := s.reconciliationService.GetPendingReconcileCount(userID, currentYear, previousMonth)
	if err != nil {
		previousPendingCount = 0
	}

	// 7. 年度累计停车费（实扣）
	yearlyTotal, err := s.parkingService.GetYearlyTotal(userID, currentYear)
	if err != nil {
		return nil, err
	}

	// 8. 去年同期累计停车费
	previousYear := fmt.Sprintf("%d", mustAtoi(currentYear)-1)
	previousYearlyTotal, err := s.parkingService.GetYearlyTotal(userID, previousYear)
	if err != nil {
		previousYearlyTotal = 0
	}

	// 计算趋势百分比
	incomeTrend := calculateTrend(monthlyIncome, previousIncome)
	processedTrend := calculateTrend(float64(processedCount), float64(previousProcessedCount))
	reconcileTrend := calculateTrend(float64(pendingReconcileCount), float64(previousPendingCount))
	yearlyTrend := calculateTrend(yearlyTotal, previousYearlyTotal)

	return &models.DashboardStats{
		MonthlyIncome:         monthlyIncome,
		ProcessedCount:        processedCount,
		PendingReconcileCount: pendingReconcileCount,
		YearlyTotal:           yearlyTotal,
		IncomeTrend:           incomeTrend,
		ProcessedTrend:        processedTrend,
		ReconcileTrend:        reconcileTrend,
		YearlyTrend:           yearlyTrend,
	}, nil
}

// getMonthlyTrendData 获取最近6个月的趋势数据
func (s *DashboardService) getMonthlyTrendData(userID uint, currentYear string) ([]models.MonthlyTrend, error) {
	var trendData []models.MonthlyTrend

	// 获取最近6个月的数据
	now := time.Now()
	for i := 5; i >= 0; i-- {
		date := now.AddDate(0, -i, 0)
		year := date.Format("2006")
		month := date.Format("01")

		// 获取该月收入和支出
		income, _ := s.prepaidService.GetMonthlyTotal(userID, year, month)
		expense, _ := s.parkingService.GetMonthlyTotal(userID, year, month)

		trendData = append(trendData, models.MonthlyTrend{
			Month:   month,
			Income:  income,
			Expense: expense,
			Balance: income - expense,
		})
	}

	return trendData, nil
}

// getQuickActions 获取快速操作项
func (s *DashboardService) getQuickActions() []models.QuickAction {
	return []models.QuickAction{
		{
			Title:       "上传对账单",
			Description: "导入银行对账单文件",
			Icon:        "Upload",
			Action:      "upload_statement",
		},
		{
			Title:       "执行对账",
			Description: "对指定月份进行对账",
			Icon:        "RefreshCw",
			Action:      "reconciliation",
		},
		{
			Title:       "查看报表",
			Description: "查看财务统计报表",
			Icon:        "BarChart3",
			Action:      "reports",
		},
		{
			Title:       "管理公司",
			Description: "维护公司信息",
			Icon:        "Building",
			Action:      "companies",
		},
	}
}

// calculateTrend 计算趋势百分比
func calculateTrend(current, previous float64) float64 {
	if previous == 0 {
		if current == 0 {
			return 0
		}
		return 100 // 从0到有，视为100%增长
	}
	return ((current - previous) / previous) * 100
}

// 辅助函数：字符串转整数
func mustAtoi(s string) int {
	var result int
	fmt.Sscanf(s, "%d", &result)
	return result
}
