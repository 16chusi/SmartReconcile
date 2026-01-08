package services

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/storage"
	"fmt"
	"time"
)

// ReportService 报表服务
type ReportService struct {
	db             *storage.DatabaseManager
	prepaidService *PrepaidParkingService
	parkingService *ParkingFeeService
}

func NewReportService(db *storage.DatabaseManager, prepaidService *PrepaidParkingService, parkingService *ParkingFeeService) *ReportService {
	return &ReportService{
		db:             db,
		prepaidService: prepaidService,
		parkingService: parkingService,
	}
}

// GetFinancialSummary 获取财务汇总报表
func (s *ReportService) GetFinancialSummary(userID uint, req models.ReportRequest) (*models.FinancialSummary, error) {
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

// getMonthlySummary 月度汇总
func (s *ReportService) getMonthlySummary(userID uint, year, month string) (*models.FinancialSummary, error) {
	monthStr := fmt.Sprintf("%s-%s", year, month)

	// 1. 总收入（预收停车费）- 从 bank_transactions 获取
	prepaidTotal, err := s.getPrepaidTotal(userID, monthStr)
	if err != nil {
		return nil, err
	}

	// 2. 总支出（实扣停车费）- 从 parking_fee_records 获取
	consumptionTotal, err := s.getConsumptionTotal(userID, monthStr)
	if err != nil {
		return nil, err
	}

	// 3. 统计公司数量（涉及的公司总数）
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

// getQuarterlySummary 季度汇总
func (s *ReportService) getQuarterlySummary(userID uint, year, quarter string) (*models.FinancialSummary, error) {
	months := getMonthsByQuarter(quarter)

	var summary models.FinancialSummary
	companyMap := make(map[string]bool) // 用于去重统计公司数量

	for _, month := range months {
		monthly, err := s.getMonthlySummary(userID, year, month)
		if err != nil {
			continue // 跳过错误的月份
		}
		summary.TotalIncome += monthly.TotalIncome
		summary.TotalExpense += monthly.TotalExpense
		summary.TransactionCount += monthly.TransactionCount

		// 收集公司名称用于去重
		monthStr := fmt.Sprintf("%s-%s", year, month)
		records, _ := s.parkingService.GetRecords(userID, monthStr, "")
		for _, record := range records {
			companyMap[record.CompanyName] = true
		}
		// 也统计预缴费的公司
		prepaidRecords, _ := s.prepaidService.GetAvailableTransactions(userID)
		for _, record := range prepaidRecords {
			// 检查是否是该月的记录
			if record.BookingDate[:6] == monthStr[2:4]+monthStr[5:7] || record.BookingDate[:4]+record.BookingDate[4:6] == monthStr[:4]+monthStr[5:7] {
				if record.CompanyName != "" {
					companyMap[record.CompanyName] = true
				}
			}
		}
	}

	summary.NetBalance = summary.TotalIncome - summary.TotalExpense
	summary.CompanyCount = len(companyMap)

	return &summary, nil
}

// getYearlySummary 年度汇总
func (s *ReportService) getYearlySummary(userID uint, year string) (*models.FinancialSummary, error) {
	var summary models.FinancialSummary
	companyMap := make(map[string]bool)

	for i := 1; i <= 12; i++ {
		month := fmt.Sprintf("%02d", i)
		monthly, err := s.getMonthlySummary(userID, year, month)
		if err != nil {
			continue
		}
		summary.TotalIncome += monthly.TotalIncome
		summary.TotalExpense += monthly.TotalExpense
		summary.TransactionCount += monthly.TransactionCount

		// 收集公司名称
		monthStr := fmt.Sprintf("%s-%s", year, month)
		records, _ := s.parkingService.GetRecords(userID, monthStr, "")
		for _, record := range records {
			companyMap[record.CompanyName] = true
		}
		prepaidRecords, _ := s.prepaidService.GetAvailableTransactions(userID)
		for _, record := range prepaidRecords {
			if record.BookingDate[:6] == monthStr[2:4]+monthStr[5:7] || record.BookingDate[:4]+record.BookingDate[4:6] == monthStr[:4]+monthStr[5:7] {
				if record.CompanyName != "" {
					companyMap[record.CompanyName] = true
				}
			}
		}
	}

	summary.NetBalance = summary.TotalIncome - summary.TotalExpense
	summary.CompanyCount = len(companyMap)

	return &summary, nil
}

// getCustomRangeSummary 自定义日期范围汇总
func (s *ReportService) getCustomRangeSummary(userID uint, startDate, endDate string) (*models.FinancialSummary, error) {
	// 解析日期
	start, err := time.Parse("2006-01-02", startDate)
	if err != nil {
		return nil, fmt.Errorf("开始日期格式错误: %v", err)
	}
	end, err := time.Parse("2006-01-02", endDate)
	if err != nil {
		return nil, fmt.Errorf("结束日期格式错误: %v", err)
	}

	var summary models.FinancialSummary
	companyMap := make(map[string]bool)

	// 按月循环计算
	current := start
	for current.Before(end) || current.Equal(end) {
		year := current.Format("2006")
		month := current.Format("01")

		monthly, err := s.getMonthlySummary(userID, year, month)
		if err == nil {
			summary.TotalIncome += monthly.TotalIncome
			summary.TotalExpense += monthly.TotalExpense
			summary.TransactionCount += monthly.TransactionCount

			// 收集公司名称
			monthStr := fmt.Sprintf("%s-%s", year, month)
			records, _ := s.parkingService.GetRecords(userID, monthStr, "")
			for _, record := range records {
				companyMap[record.CompanyName] = true
			}
			prepaidRecords, _ := s.prepaidService.GetAvailableTransactions(userID)
			for _, record := range prepaidRecords {
				if record.BookingDate[:6] == monthStr[2:4]+monthStr[5:7] || record.BookingDate[:4]+record.BookingDate[4:6] == monthStr[:4]+monthStr[5:7] {
					if record.CompanyName != "" {
						companyMap[record.CompanyName] = true
					}
				}
			}
		}

		// 移动到下个月
		current = current.AddDate(0, 1, 0)
		// 跳过当前月的剩余天数，直接跳到下个月1号
		current = time.Date(current.Year(), current.Month(), 1, 0, 0, 0, 0, current.Location())
	}

	summary.NetBalance = summary.TotalIncome - summary.TotalExpense
	summary.CompanyCount = len(companyMap)

	return &summary, nil
}

// GetCompanyComparison 公司缴费消费对比
func (s *ReportService) GetCompanyComparison(userID uint, year, month string) ([]models.CompanyComparison, error) {
	monthStr := fmt.Sprintf("%s-%s", year, month)

	// 1. 获取消费数据（按消费公司分组）
	consumptionRecords, err := s.parkingService.GetRecords(userID, monthStr, "")
	if err != nil {
		return nil, err
	}

	// 2. 获取预缴费数据（从 bank_transactions）
	prepaidTransactions, err := s.prepaidService.GetAvailableTransactions(userID)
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
	for _, tx := range prepaidTransactions {
		// 检查是否是该月的记录
		txMonth := ""
		if len(tx.BookingDate) == 6 {
			txMonth = "20" + tx.BookingDate[:2] + "-" + tx.BookingDate[2:4]
		} else if len(tx.BookingDate) == 8 {
			txMonth = tx.BookingDate[:4] + "-" + tx.BookingDate[4:6]
		}

		if txMonth != monthStr {
			continue
		}

		// 代缴场景处理
		// 如果 company_id 存在，表示已分配到消费公司
		// 如果 company_id 为 nil 或 0，表示未分配，使用 company_name
		consumptionCompany := tx.CompanyName
		if tx.CompanyID != nil && *tx.CompanyID > 0 {
			// 从 company_id 查找消费公司名称
			var company models.Company
			if s.db.DB.First(&company, *tx.CompanyID).Error == nil {
				consumptionCompany = company.Name
			}
		}

		if _, exists := companyMap[consumptionCompany]; !exists {
			companyMap[consumptionCompany] = &models.CompanyComparison{
				CompanyName: consumptionCompany,
			}
		}

		companyMap[consumptionCompany].PrepaidAmount += tx.CreditAmount
		companyMap[consumptionCompany].PrepaidTimes += 1

		// 标记代缴：如果原始的 company_name 与最终的消费公司不一致
		if tx.CompanyName != consumptionCompany {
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

// GetOverdueDetails 欠费明细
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

// GetYearlyTrendData 年度趋势数据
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

// GetCompanyConsumptionTrend 公司消费次数趋势
func (s *ReportService) GetCompanyConsumptionTrend(userID uint, year string) ([]models.CompanyConsumptionTrend, error) {
	// 获取该年所有消费记录
	monthStr := fmt.Sprintf("%s-%%", year)
	records, err := s.parkingService.GetRecords(userID, monthStr, "")
	if err != nil {
		return nil, err
	}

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

// ==================== 辅助方法 ====================

// getPrepaidTotal 获取预收停车费总额（从 bank_transactions）
func (s *ReportService) getPrepaidTotal(userID uint, monthStr string) (float64, error) {
	// 获取该月的所有预缴费记录
	transactions, err := s.prepaidService.GetAvailableTransactions(userID)
	if err != nil {
		return 0, err
	}

	var total float64
	for _, tx := range transactions {
		// 检查是否是该月的记录
		txMonth := ""
		if len(tx.BookingDate) == 6 {
			txMonth = "20" + tx.BookingDate[:2] + "-" + tx.BookingDate[2:4]
		} else if len(tx.BookingDate) == 8 {
			txMonth = tx.BookingDate[:4] + "-" + tx.BookingDate[4:6]
		}

		if txMonth == monthStr {
			total += tx.CreditAmount
		}
	}

	return total, nil
}

// getConsumptionTotal 获取消费总额（从 parking_fee_records）
func (s *ReportService) getConsumptionTotal(userID uint, monthStr string) (float64, error) {
	records, err := s.parkingService.GetRecords(userID, monthStr, "")
	if err != nil {
		return 0, err
	}

	var total float64
	for _, record := range records {
		total += record.Amount
	}

	return total, nil
}

// countDistinctCompanies 统计涉及的公司数量
func (s *ReportService) countDistinctCompanies(userID uint, monthStr string) int {
	companyMap := make(map[string]bool)

	// 统计消费公司
	consumptionRecords, _ := s.parkingService.GetRecords(userID, monthStr, "")
	for _, record := range consumptionRecords {
		companyMap[record.CompanyName] = true
	}

	// 统计缴费公司
	prepaidTransactions, _ := s.prepaidService.GetAvailableTransactions(userID)
	for _, tx := range prepaidTransactions {
		// 检查是否是该月的记录
		txMonth := ""
		if len(tx.BookingDate) == 6 {
			txMonth = "20" + tx.BookingDate[:2] + "-" + tx.BookingDate[2:4]
		} else if len(tx.BookingDate) == 8 {
			txMonth = tx.BookingDate[:4] + "-" + tx.BookingDate[4:6]
		}

		if txMonth == monthStr && tx.CompanyName != "" {
			companyMap[tx.CompanyName] = true
		}
	}

	return len(companyMap)
}

// countTransactions 统计交易笔数
func (s *ReportService) countTransactions(userID uint, monthStr string) int {
	// 预缴笔数
	prepaidTransactions, _ := s.prepaidService.GetAvailableTransactions(userID)
	prepaidCount := 0
	for _, tx := range prepaidTransactions {
		txMonth := ""
		if len(tx.BookingDate) == 6 {
			txMonth = "20" + tx.BookingDate[:2] + "-" + tx.BookingDate[2:4]
		} else if len(tx.BookingDate) == 8 {
			txMonth = tx.BookingDate[:4] + "-" + tx.BookingDate[4:6]
		}
		if txMonth == monthStr {
			prepaidCount++
		}
	}

	// 消费笔数
	consumptionRecords, _ := s.parkingService.GetRecords(userID, monthStr, "")
	consumptionCount := len(consumptionRecords)

	return prepaidCount + consumptionCount
}

// determineOverdueReason 判断欠费原因
func (s *ReportService) determineOverdueReason(comp models.CompanyComparison) string {
	if comp.PrepaidAmount == 0 {
		return "无预缴记录"
	} else if comp.PrepaidAmount < comp.ConsumptionAmount {
		return "消费超支"
	}
	return "未知"
}

// getLastConsumptionDate 获取最后消费日期
func (s *ReportService) getLastConsumptionDate(userID uint, companyName, year, month string) string {
	monthStr := fmt.Sprintf("%s-%s", year, month)
	records, err := s.parkingService.GetRecords(userID, monthStr, companyName)
	if err != nil || len(records) == 0 {
		return ""
	}

	// 返回该月最后一条记录的月份（简化处理）
	return monthStr
}

// getMonthsByQuarter 根据季度获取月份列表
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
