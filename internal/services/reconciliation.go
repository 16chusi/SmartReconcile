package services

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/storage"
	"errors"
	"fmt"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
	"time"
)

// ReconciliationService 对账服务
type ReconciliationService struct {
	db             *storage.DatabaseManager
	prepaidService *PrepaidParkingService
	parkingService *ParkingFeeService
	companyService *CompanyService
	alertService   *AlertService
}

func NewReconciliationService(
	db *storage.DatabaseManager,
	prepaidService *PrepaidParkingService,
	parkingService *ParkingFeeService,
	companyService *CompanyService,
	alertService *AlertService,
) *ReconciliationService {
	// 自动迁移表
	db.DB.AutoMigrate(&models.ReconciliationSnapshot{})

	// 创建唯一索引
	db.DB.Exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_recon_user_company_month ON reconciliation_snapshots(user_id, year, month, company)")

	return &ReconciliationService{
		db:             db,
		prepaidService: prepaidService,
		parkingService: parkingService,
		companyService: companyService,
		alertService:   alertService,
	}
}

// PerformReconciliation 执行对账
func (s *ReconciliationService) PerformReconciliation(userID uint, year, month string) ([]models.ReconciliationResult, error) {
	fmt.Printf("[Reconciliation] 开始对账 - 用户:%d, 年月:%s-%s\n", userID, year, month)

	// 1. 获取该月所有消费记录
	consumptionMap, err := s.getConsumptionData(userID, year, month)
	if err != nil {
		return nil, fmt.Errorf("获取消费数据失败: %v", err)
	}

	if len(consumptionMap) == 0 {
		return nil, errors.New("该月没有消费记录")
	}

	// 2. 获取预缴费余额
	prepaidMap, err := s.getPrepaidBalanceMap(userID, year, month)
	if err != nil {
		return nil, fmt.Errorf("获取预缴费数据失败: %v", err)
	}

	// 3. 处理代缴映射
	agencyMap := s.getAgencyMapping(userID, year, month)

	// 4. 计算对账结果
	var results []models.ReconciliationResult
	var alerts []AlertRequest

	for companyName, consumption := range consumptionMap {
		// 查找实际缴费公司（处理代缴）
		paymentCompany := companyName
		isAgency := false

		if mapping, ok := agencyMap[companyName]; ok {
			paymentCompany = mapping.PaymentCompany
			isAgency = true
		}

		// 获取预缴费余额
		prepaid, exists := prepaidMap[paymentCompany]
		if !exists {
			// 没有预缴费记录
			results = append(results, models.ReconciliationResult{
				Company:           companyName,
				PrepaidBalance:    0,
				ConsumptionAmount: consumption.Amount,
				FinalBalance:      -consumption.Amount,
				IsNegative:        true,
				IsAgency:          isAgency,
				PrepaidTimes:      0,
				ConsumptionTimes:  consumption.Times,
			})

			// 检查是否需要创建告警
			hasAlert, err := s.hasAlertCreated(userID, year, month, companyName)
			if err == nil && !hasAlert {
				alerts = append(alerts, AlertRequest{
					Title:   "欠费告警",
					Message: fmt.Sprintf("公司[%s]无预缴费记录，消费金额:%.2f", companyName, consumption.Amount),
					Type:    models.AlertTypeError,
				})
			}

			continue
		}

		// 计算余额
		finalBalance := prepaid.Balance - consumption.Amount
		isNegative := finalBalance < 0

		result := models.ReconciliationResult{
			Company:           companyName,
			PrepaidBalance:    prepaid.Balance,
			ConsumptionAmount: consumption.Amount,
			FinalBalance:      finalBalance,
			IsNegative:        isNegative,
			IsAgency:          isAgency,
			PrepaidTimes:      prepaid.Times,
			ConsumptionTimes:  consumption.Times,
		}

		results = append(results, result)

		// 检查是否需要告警
		if isNegative {
			hasAlert, err := s.hasAlertCreated(userID, year, month, companyName)
			if err == nil && !hasAlert {
				alerts = append(alerts, AlertRequest{
					Title: "欠费告警",
					Message: fmt.Sprintf("公司[%s]余额不足: 余额%.2f, 消费%.2f",
						companyName, prepaid.Balance, consumption.Amount),
					Type: models.AlertTypeError,
				})
			}
		}
	}

	// 5. 保存快照
	snapshotTime := time.Now()
	err = s.saveSnapshots(userID, year, month, results, snapshotTime)
	if err != nil {
		fmt.Printf("[Reconciliation] 保存快照失败: %v\n", err)
	}

	// 6. 创建告警
	for _, alertReq := range alerts {
		s.alertService.CreateAlert(userID, alertReq)
	}

	fmt.Printf("[Reconciliation] 对账完成，共%d家公司\n", len(results))
	return results, nil
}

// 获取消费数据
func (s *ReconciliationService) getConsumptionData(userID uint, year, month string) (map[string]ConsumptionData, error) {
	monthStr := fmt.Sprintf("%s-%s", year, month)
	records, err := s.parkingService.GetRecords(userID, monthStr, "")
	if err != nil {
		return nil, err
	}

	consumptionMap := make(map[string]ConsumptionData)
	for _, record := range records {
		data := consumptionMap[record.CompanyName]
		data.Amount += record.Amount
		data.Times += record.ConsumptionTimes
		consumptionMap[record.CompanyName] = data
	}

	return consumptionMap, nil
}

// 获取预缴费余额映射
func (s *ReconciliationService) getPrepaidBalanceMap(userID uint, year, month string) (map[string]PrepaidData, error) {
	// 简化逻辑：
	// 1. 查询所有预收停车费记录
	// 2. 如果有消费公司ID，使用消费公司名称；否则使用缴费公司名称
	// 3. 汇总金额和次数
	// 4. 减去已消费金额

	// 获取所有预收记录
	var records []models.PrepaidParkingRecord
	err := s.db.DB.Where("user_id = ?", userID).Find(&records).Error
	if err != nil {
		return nil, err
	}

	prepaidMap := make(map[string]PrepaidData)

	// 汇总预缴费数据
	for _, record := range records {
		var companyName string

		if record.CompanyID != nil {
			// 有消费公司ID，查询公司名称
			var company models.Company
			if err := s.db.DB.First(&company, *record.CompanyID).Error; err == nil {
				companyName = company.Name
			}
		}

		if companyName == "" {
			// 没有消费公司，使用缴费公司名称
			companyName = record.CompanyName
		}

		if companyName != "" {
			data := prepaidMap[companyName]
			data.Balance += record.CreditAmount
			data.Times += 1
			prepaidMap[companyName] = data
		}
	}

	// 减去已消费金额（截至对账月份）
	monthStr := fmt.Sprintf("%s-%s", year, month)
	consumptionRecords, err := s.parkingService.GetRecords(userID, monthStr, "")
	if err != nil {
		return nil, err
	}

	for _, record := range consumptionRecords {
		if data, ok := prepaidMap[record.CompanyName]; ok {
			data.Balance -= record.Amount
			data.Times -= record.ConsumptionTimes
			prepaidMap[record.CompanyName] = data
		}
	}

	return prepaidMap, nil
}

// 获取代缴映射
func (s *ReconciliationService) getAgencyMapping(userID uint, year, month string) map[string]models.AgencyMapping {
	monthStr := fmt.Sprintf("%s-%s", year, month)
	records, _ := s.prepaidService.GetRecordsForReconciliation(userID, monthStr)

	agencyMap := make(map[string]models.AgencyMapping)

	for _, record := range records {
		// 检查日期是否匹配指定月份
		if !s.isRecordInMonth(record.BookingDate, year, month) {
			continue
		}

		// 获取消费公司名称
		var consumptionCompany string
		if record.CompanyID != nil {
			var company models.Company
			if err := s.db.DB.First(&company, *record.CompanyID).Error; err == nil {
				consumptionCompany = company.Name
			}
		}
		if consumptionCompany == "" {
			consumptionCompany = record.CompanyName
		}

		// 检查是否为代缴（缴费公司 != 消费公司）
		if record.CompanyName != "" && record.CompanyName != consumptionCompany {
			agencyMap[consumptionCompany] = models.AgencyMapping{
				PaymentCompany:     record.CompanyName,
				ConsumptionCompany: consumptionCompany,
			}
		}
	}

	return agencyMap
}

// 检查交易日期是否在指定月份
func (s *ReconciliationService) isRecordInMonth(bookingDate, year, month string) bool {
	// bookingDate format: YYMMDD or YYYYMMDD
	var recordYear, recordMonth string

	if len(bookingDate) == 6 {
		// YYMMDD -> 20YY-MM
		recordYear = "20" + bookingDate[:2]
		recordMonth = bookingDate[2:4]
	} else if len(bookingDate) == 8 {
		// YYYYMMDD -> YYYY-MM
		recordYear = bookingDate[:4]
		recordMonth = bookingDate[4:6]
	} else {
		return false
	}

	return recordYear == year && recordMonth == month
}

// 保存快照
func (s *ReconciliationService) saveSnapshots(userID uint, year, month string, results []models.ReconciliationResult, snapshotTime time.Time) error {
	return s.db.DB.Transaction(func(tx *gorm.DB) error {
		for _, result := range results {
			snapshot := models.ReconciliationSnapshot{
				UserID:            userID,
				Year:              year,
				Month:             month,
				Company:           result.Company,
				PrepaidBalance:    result.PrepaidBalance,
				PrepaidTimes:      result.PrepaidTimes,
				ConsumptionAmount: result.ConsumptionAmount,
				ConsumptionTimes:  result.ConsumptionTimes,
				FinalBalance:      result.FinalBalance,
				IsNegative:        result.IsNegative,
				IsAgency:          result.IsAgency,
				SnapshotTime:      snapshotTime,
				AlertCreated:      result.IsNegative,
			}

			err := tx.Clauses(clause.OnConflict{
				Columns: []clause.Column{
					{Name: "user_id"},
					{Name: "year"},
					{Name: "month"},
					{Name: "company"},
				},
				DoUpdates: clause.Assignments(map[string]interface{}{
					"prepaid_balance":    snapshot.PrepaidBalance,
					"prepaid_times":      snapshot.PrepaidTimes,
					"consumption_amount": snapshot.ConsumptionAmount,
					"consumption_times":  snapshot.ConsumptionTimes,
					"final_balance":      snapshot.FinalBalance,
					"is_negative":        snapshot.IsNegative,
					"is_agency":          snapshot.IsAgency,
					"snapshot_time":      snapshot.SnapshotTime,
					"alert_created":      snapshot.AlertCreated,
				}),
			}).Create(&snapshot)

			if err.Error != nil {
				return err.Error
			}
		}
		return nil
	})
}

// 检查是否已创建告警
func (s *ReconciliationService) hasAlertCreated(userID uint, year, month, company string) (bool, error) {
	var count int64
	err := s.db.DB.Model(&models.ReconciliationSnapshot{}).
		Where("user_id = ? AND year = ? AND month = ? AND company = ? AND alert_created = true",
			userID, year, month, company).
		Count(&count).Error

	return count > 0, err
}

// 获取历史对账记录
func (s *ReconciliationService) GetHistory(userID uint, year, month string) ([]models.ReconciliationSnapshot, error) {
	var snapshots []models.ReconciliationSnapshot
	err := s.db.DB.Where("user_id = ? AND year = ? AND month = ?", userID, year, month).
		Order("company").Find(&snapshots).Error
	return snapshots, err
}

// ConsumptionData 消费数据
type ConsumptionData struct {
	Amount float64
	Times  int
}

// PrepaidData 预缴费数据
type PrepaidData struct {
	Balance float64
	Times   int
}

// GetPendingReconcileCount 获取待对账公司数量（负余额公司）
func (s *ReconciliationService) GetPendingReconcileCount(userID uint, year, month string) (int, error) {
	// 查询该月的对账快照中，余额为负的公司数量
	var count int64
	err := s.db.DB.Model(&models.ReconciliationSnapshot{}).
		Where("user_id = ? AND year = ? AND month = ? AND is_negative = true",
			userID, year, month).
		Count(&count).Error
	return int(count), err
}
