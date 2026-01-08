package repository

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/storage"
	"log"
	"strconv"
	"time"
)

// PrepaidParkingRepository 预收停车费数据访问层
type PrepaidParkingRepository struct {
	db *storage.DatabaseManager
}

// NewPrepaidParkingRepository 创建仓库实例
func NewPrepaidParkingRepository(db *storage.DatabaseManager) *PrepaidParkingRepository {
	return &PrepaidParkingRepository{db: db}
}

// GetList 查询预收停车费列表 - 按消费公司汇总
func (r *PrepaidParkingRepository) GetList(userID uint, filter models.PrepaidParkingFilter) (*models.PrepaidParkingListResponse, error) {
	log.Printf("[GetList] Start - UserID: %d, Filter: %+v", userID, filter)

	// 获取汇总信息（按消费公司分组）
	summary := r.getSummaryFromTransactions(userID, filter)
	log.Printf("[GetList] Summary: TotalAmount=%.2f, TotalCount=%d, CompanyCount=%d",
		summary.TotalAmount, summary.TotalCount, len(summary.CompanySummaries))

	// 构建返回数据 - 汇总视图不需要分页列表，只需要汇总数据
	// 但为了兼容性，返回空列表
	return &models.PrepaidParkingListResponse{
		List:    []models.PrepaidParkingRecord{},
		Summary: summary,
		Pagination: models.Pagination{
			Page:     1,
			PageSize: 20,
			Total:    int64(len(summary.CompanySummaries)),
		},
	}, nil
}

// getSummary 获取汇总数据
func (r *PrepaidParkingRepository) getSummary(userID uint, filter models.PrepaidParkingFilter) models.PrepaidParkingSummary {
	type CompanySummaryDB struct {
		CompanyID   uint    `gorm:"column:company_id"`
		CompanyName string  `gorm:"column:company_name"`
		TotalAmount float64 `gorm:"column:total_amount"`
		Count       int64   `gorm:"column:count"`
	}

	var summaries []CompanySummaryDB
	query := r.db.DB.Model(&models.PrepaidParkingRecord{}).
		Select("payment_company_id as company_id, payment_company_name as company_name, SUM(amount) as total_amount, COUNT(*) as count").
		Where("user_id = ?", userID)

	// 应用相同筛选
	if filter.StartDate != "" {
		query = query.Where("payment_date >= ?", filter.StartDate)
	}
	if filter.EndDate != "" {
		query = query.Where("payment_date <= ?", filter.EndDate)
	}
	if filter.ConsumptionCompanyID != nil {
		if *filter.ConsumptionCompanyID == 0 {
			query = query.Where("consumption_company_id IS NULL")
		} else {
			query = query.Where("consumption_company_id = ?", *filter.ConsumptionCompanyID)
		}
	}

	query.Group("payment_company_id, payment_company_name").Find(&summaries)
	log.Printf("[getSummary] Company summaries: %+v", summaries)

	var totalAmount float64
	var totalCount int64
	companySummaries := make([]models.CompanySummary, 0, len(summaries))

	for _, s := range summaries {
		totalAmount += s.TotalAmount
		totalCount += s.Count
		companySummaries = append(companySummaries, models.CompanySummary{
			CompanyID:   s.CompanyID,
			CompanyName: s.CompanyName,
			TotalAmount: s.TotalAmount,
			Count:       s.Count,
		})
	}

	return models.PrepaidParkingSummary{
		TotalAmount:      totalAmount,
		TotalCount:       totalCount,
		CompanySummaries: companySummaries,
	}
}

// getSummaryFromTransactions 从 bank_transactions 获取汇总数据
// 修改逻辑：按 company_id 分组，但如果 company_id 为 NULL，则按 company_name 分组
// 同时获取最后缴费日期，并支持消费公司名称模糊查询
func (r *PrepaidParkingRepository) getSummaryFromTransactions(userID uint, filter models.PrepaidParkingFilter) models.PrepaidParkingSummary {
	type CompanySummaryDB struct {
		CompanyID       *uint   `gorm:"column:company_id"`
		CompanyName     string  `gorm:"column:company_name"`
		TotalAmount     float64 `gorm:"column:total_amount"`
		Count           int64   `gorm:"column:count"`
		LastPaymentDate string  `gorm:"column:last_payment_date"`
	}

	var summaries []CompanySummaryDB

	// 构建查询：需要分别处理有 company_id 和没有 company_id 的情况
	// 1. 有 company_id 的记录：按 company_id 分组
	// 2. 没有 company_id 的记录：按 company_name 分组

	queryPart1 := r.db.DB.Model(&models.BankTransaction{}).
		Select("company_id, '' as company_name, SUM(credit_amount) as total_amount, COUNT(*) as count, MAX(booking_date) as last_payment_date").
		Where("user_id = ? AND credit_amount > 0 AND company_id IS NOT NULL AND company_id > 0", userID)

	queryPart2 := r.db.DB.Model(&models.BankTransaction{}).
		Select("NULL as company_id, company_name, SUM(credit_amount) as total_amount, COUNT(*) as count, MAX(booking_date) as last_payment_date").
		Where("user_id = ? AND credit_amount > 0 AND (company_id IS NULL OR company_id = 0)", userID)

	// 应用日期筛选（按最后缴费日期筛选）
	if filter.StartDate != "" {
		startDate := filter.StartDate[2:4] + filter.StartDate[5:7] + filter.StartDate[8:10]
		queryPart1 = queryPart1.Where("booking_date >= ?", startDate)
		queryPart2 = queryPart2.Where("booking_date >= ?", startDate)
	}
	if filter.EndDate != "" {
		endDate := filter.EndDate[2:4] + filter.EndDate[5:7] + filter.EndDate[8:10]
		queryPart1 = queryPart1.Where("booking_date <= ?", endDate)
		queryPart2 = queryPart2.Where("booking_date <= ?", endDate)
	}

	// 应用消费公司筛选（支持 ID 或名称模糊查询）
	if filter.ConsumptionCompanyID != nil {
		if *filter.ConsumptionCompanyID == 0 {
			// 只显示未分配（company_id IS NULL）
			queryPart1 = queryPart1.Where("1 = 0") // 不返回任何结果
			// queryPart2 保持不变
		} else {
			// 只显示指定消费公司ID
			queryPart1 = queryPart1.Where("company_id = ?", *filter.ConsumptionCompanyID)
			queryPart2 = queryPart2.Where("1 = 0") // 不返回任何结果
		}
	}

	// 消费公司名称模糊查询
	if filter.ConsumptionCompanyName != "" {
		// 先查找是否有匹配的公司（消费公司）
		var companyIDs []uint
		r.db.DB.Model(&models.Company{}).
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

	queryPart1 = queryPart1.Group("company_id")
	queryPart2 = queryPart2.Group("company_name")

	// 合并两个查询结果
	var summariesPart1 []CompanySummaryDB
	var summariesPart2 []CompanySummaryDB
	queryPart1.Find(&summariesPart1)
	queryPart2.Find(&summariesPart2)

	summaries = append(summariesPart1, summariesPart2...)

	log.Printf("[getSummaryFromTransactions] Part1 (by company_id): %+v", summariesPart1)
	log.Printf("[getSummaryFromTransactions] Part2 (by company_name): %+v", summariesPart2)

	var totalAmount float64
	var totalCount int64
	companySummaries := make([]models.CompanySummary, 0, len(summaries))

	for _, s := range summaries {
		totalAmount += s.TotalAmount
		totalCount += s.Count

		var companyID uint
		var companyName string
		var lastPaymentDate string

		if s.CompanyID != nil && *s.CompanyID > 0 {
			// 有 company_id：查找公司表获取名称
			companyID = *s.CompanyID
			var company models.Company
			if err := r.db.DB.First(&company, *s.CompanyID).Error; err == nil {
				companyName = company.Name
			} else {
				companyName = "未知公司"
			}
			log.Printf("[getSummaryFromTransactions] Company ID %d -> name: %s", companyID, companyName)
		} else {
			// 没有 company_id：使用 company_name
			companyID = 0
			companyName = s.CompanyName
			if companyName == "" {
				companyName = "未分配"
			}
			log.Printf("[getSummaryFromTransactions] Unassigned, using company_name: %s", companyName)
		}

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

		companySummaries = append(companySummaries, models.CompanySummary{
			CompanyID:       companyID,
			CompanyName:     companyName,
			TotalAmount:     s.TotalAmount,
			Count:           s.Count,
			LastPaymentDate: lastPaymentDate,
		})
	}

	return models.PrepaidParkingSummary{
		TotalAmount:      totalAmount,
		TotalCount:       totalCount,
		CompanySummaries: companySummaries,
	}
}

// GetDetail 获取详情 - 从 bank_transactions 查询
func (r *PrepaidParkingRepository) GetDetail(id uint, userID uint) (*models.PrepaidParkingDetailResponse, error) {
	// 获取银行交易记录
	var tx models.BankTransaction
	err := r.db.DB.Where("id = ? AND user_id = ? AND credit_amount > 0", id, userID).First(&tx).Error
	if err != nil {
		return nil, err
	}

	// 格式化日期：YYMMDD -> YYYY-MM-DD
	// 例如：251231 -> 2025-12-31
	formattedDate := ""
	if len(tx.BookingDate) == 6 {
		formattedDate = "20" + tx.BookingDate[:2] + "-" + tx.BookingDate[2:4] + "-" + tx.BookingDate[4:6]
	} else if len(tx.BookingDate) == 8 {
		formattedDate = tx.BookingDate[:4] + "-" + tx.BookingDate[4:6] + "-" + tx.BookingDate[6:8]
	} else {
		formattedDate = tx.BookingDate
	}

	// 构建 PrepaidParkingRecord
	record := models.PrepaidParkingRecord{
		ID:                  tx.ID,
		UserID:              tx.UserID,
		FileID:              tx.FileID,
		SequenceNo:          strconv.Itoa(tx.SequenceNo),
		BookingDate:         formattedDate,
		CompanyName:         tx.CompanyName,
		CompanyID:           tx.CompanyID,
		CreditAmount:        tx.CreditAmount,
		Details:             tx.Details,
		Notes:               tx.Notes,
		ReferenceNo:         tx.ReferenceNo,
		BookingDateOriginal: tx.BookingDate,
		DetailsOriginal:     tx.Details,
		UpdatedAt:           tx.CreatedAt,
	}

	// 获取关联的消费明细（借方记录）- 同一公司同一天的借方记录
	var consumptionDetails []models.BankTransaction
	if tx.CompanyID != nil {
		r.db.DB.Where("user_id = ? AND company_id = ? AND booking_date = ? AND debit_amount > 0",
			userID, *tx.CompanyID, tx.BookingDate).Find(&consumptionDetails)
	}

	return &models.PrepaidParkingDetailResponse{
		Record:             record,
		ConsumptionDetails: consumptionDetails,
	}, nil
}

// UpdateConsumptionCompany 更新消费公司 - 直接更新 bank_transactions
func (r *PrepaidParkingRepository) UpdateConsumptionCompany(id uint, userID uint, consumptionCompanyID uint, notes string) (*models.PrepaidParkingRecord, error) {
	var tx models.BankTransaction
	err := r.db.DB.Where("id = ? AND user_id = ? AND credit_amount > 0", id, userID).First(&tx).Error
	if err != nil {
		return nil, err
	}

	tx.CompanyID = &consumptionCompanyID
	tx.Notes = notes
	tx.CreatedAt = time.Now() // 更新时间戳

	err = r.db.DB.Save(&tx).Error
	if err != nil {
		return nil, err
	}

	// 返回更新后的记录
	// 格式化日期：YYMMDD -> YYYY-MM-DD
	formattedDate := ""
	if len(tx.BookingDate) == 6 {
		formattedDate = "20" + tx.BookingDate[:2] + "-" + tx.BookingDate[2:4] + "-" + tx.BookingDate[4:6]
	} else if len(tx.BookingDate) == 8 {
		formattedDate = tx.BookingDate[:4] + "-" + tx.BookingDate[4:6] + "-" + tx.BookingDate[6:8]
	} else {
		formattedDate = tx.BookingDate
	}

	record := models.PrepaidParkingRecord{
		ID:                  tx.ID,
		UserID:              tx.UserID,
		FileID:              tx.FileID,
		SequenceNo:          strconv.Itoa(tx.SequenceNo),
		BookingDate:         formattedDate,
		CompanyName:         tx.CompanyName,
		CompanyID:           tx.CompanyID,
		CreditAmount:        tx.CreditAmount,
		Details:             tx.Details,
		Notes:               tx.Notes,
		ReferenceNo:         tx.ReferenceNo,
		BookingDateOriginal: tx.BookingDate,
		DetailsOriginal:     tx.Details,
		UpdatedAt:           tx.CreatedAt,
	}

	return &record, nil
}

// Create 创建记录 - 不再需要，直接操作 bank_transactions
func (r *PrepaidParkingRepository) Create(record *models.PrepaidParkingRecord) error {
	return r.db.DB.Create(record).Error
}

// ExistsBySequenceNo 检查交易流水号是否已存在 - 不再需要
func (r *PrepaidParkingRepository) ExistsBySequenceNo(sequenceNo string, paymentCompanyID uint) (bool, error) {
	var count int64
	err := r.db.DB.Model(&models.PrepaidParkingRecord{}).
		Where("sequence_no = ? AND payment_company_id = ?", sequenceNo, paymentCompanyID).
		Count(&count).Error
	return count > 0, err
}

// GetAvailableTransactions 获取可用于创建预收停车费的原始交易记录（所有文件）- 不再需要
func (r *PrepaidParkingRepository) GetAvailableTransactions(userID uint) ([]models.BankTransaction, error) {
	log.Printf("[GetAvailableTransactions] Start - UserID: %d", userID)

	// DEBUG: Check total bank transactions
	var totalTx int64
	r.db.DB.Model(&models.BankTransaction{}).Where("user_id = ?", userID).Count(&totalTx)
	log.Printf("[GetAvailableTransactions] Total BankTransaction for user %d: %d", userID, totalTx)

	// DEBUG: Check credit transactions
	var creditTx int64
	r.db.DB.Model(&models.BankTransaction{}).Where("user_id = ? AND credit_amount > 0", userID).Count(&creditTx)
	log.Printf("[GetAvailableTransactions] Credit transactions for user %d: %d", userID, creditTx)

	var transactions []models.BankTransaction
	err := r.db.DB.Where("user_id = ? AND credit_amount > 0", userID).Order("booking_date ASC").Find(&transactions).Error
	log.Printf("[GetAvailableTransactions] Found %d available transactions", len(transactions))
	return transactions, err
}

// GetDetailsByConsumptionCompany 获取指定消费公司的所有明细记录（贷方记录 - 充值记录）
// 消费公司显示名称可能来自：
// 1. company_id 对应的公司名称（已分配）
// 2. company_name 字段（未分配，即缴费公司）
func (r *PrepaidParkingRepository) GetDetailsByConsumptionCompany(userID uint, consumptionCompanyName string, filter models.PrepaidParkingFilter) ([]models.BankTransaction, error) {
	log.Printf("[GetDetailsByConsumptionCompany] UserID: %d, CompanyName: '%s', Filter: %+v", userID, consumptionCompanyName, filter)

	// 查询该消费公司的所有贷方记录（充值明细）- 注意是 credit_amount > 0
	query := r.db.DB.Where("user_id = ? AND credit_amount > 0", userID)
	log.Printf("[GetDetailsByConsumptionCompany] Initial query: user_id = %d AND credit_amount > 0", userID)

	// 特殊处理：如果显示名称是"未分配"，则查询 company_id IS NULL
	if consumptionCompanyName == "未分配" {
		query = query.Where("company_id IS NULL")
		log.Printf("[GetDetailsByConsumptionCompany] Querying unassigned records (company_id IS NULL)")
	} else {
		// 先查找是否有匹配的公司（消费公司）
		var company models.Company
		if err := r.db.DB.Where("user_id = ? AND name = ?", userID, consumptionCompanyName).First(&company).Error; err == nil {
			// 找到消费公司，按 company_id 查询
			query = query.Where("company_id = ?", company.ID)
			log.Printf("[GetDetailsByConsumptionCompany] Found consumption company ID: %d, name: '%s', querying by company_id = %d", company.ID, company.Name, company.ID)
		} else {
			// 没找到消费公司，说明是缴费公司名称（company_name）
			// 查询 company_name 匹配且 company_id IS NULL 的记录
			query = query.Where("company_name = ? AND (company_id IS NULL OR company_id = 0)", consumptionCompanyName)
			log.Printf("[GetDetailsByConsumptionCompany] No consumption company found, querying by company_name = '%s' with company_id IS NULL", consumptionCompanyName)
		}
	}

	// 日期筛选
	if filter.StartDate != "" {
		startDate := filter.StartDate[2:4] + filter.StartDate[5:7] + filter.StartDate[8:10]
		query = query.Where("booking_date >= ?", startDate)
		log.Printf("[GetDetailsByConsumptionCompany] Date filter: booking_date >= %s", startDate)
	}
	if filter.EndDate != "" {
		endDate := filter.EndDate[2:4] + filter.EndDate[5:7] + filter.EndDate[8:10]
		query = query.Where("booking_date <= ?", endDate)
		log.Printf("[GetDetailsByConsumptionCompany] Date filter: booking_date <= %s", endDate)
	}

	// 排序：按日期升序
	query = query.Order("booking_date ASC, id ASC")

	var txs []models.BankTransaction
	err := query.Find(&txs).Error

	// Debug: 查看前几条记录的详细信息
	if len(txs) > 0 {
		log.Printf("[GetDetailsByConsumptionCompany] First 3 records:")
		for i := 0; i < 3 && i < len(txs); i++ {
			log.Printf("  [%d] ID=%d, Date=%s, CompanyName='%s', CompanyID=%v, Debit=%.2f, Credit=%.2f, Details=%s",
				i+1, txs[i].ID, txs[i].BookingDate, txs[i].CompanyName, txs[i].CompanyID, txs[i].DebitAmount, txs[i].CreditAmount, txs[i].Details)
		}
	}

	log.Printf("[GetDetailsByConsumptionCompany] Found %d records", len(txs))
	return txs, err
}

// GetRecordsForReconciliation 获取用于对账的预收记录（所有贷方记录）
func (r *PrepaidParkingRepository) GetRecordsForReconciliation(userID uint) ([]models.BankTransaction, error) {
	var transactions []models.BankTransaction
	err := r.db.DB.Where("user_id = ? AND credit_amount > 0", userID).Find(&transactions).Error
	return transactions, err
}

// GetMonthlyTotal 获取指定月份的预收总额
func (r *PrepaidParkingRepository) GetMonthlyTotal(userID uint, year, month string) (float64, error) {
	var total float64

	// 银行交易的日期格式可能是 YYMMDD 或 YYYYMMDD
	// 需要查询该月份的所有贷方记录
	monthPattern := ""
	if len(year) == 4 {
		// YYYY-MM 格式，转换为 YYMM 或 YYYYMM
		monthPattern = year[2:4] + month // YYMM
		monthPatternFull := year + month // YYYYMM
		err := r.db.DB.Model(&models.BankTransaction{}).
			Where("user_id = ? AND credit_amount > 0 AND (booking_date LIKE ? OR booking_date LIKE ?)",
				userID, monthPattern+"%", monthPatternFull+"%").
			Select("COALESCE(SUM(credit_amount), 0)").
			Scan(&total).Error
		return total, err
	}

	// 如果 year 是 2 位数
	monthPattern = year + month
	err := r.db.DB.Model(&models.BankTransaction{}).
		Where("user_id = ? AND credit_amount > 0 AND booking_date LIKE ?",
			userID, monthPattern+"%").
		Select("COALESCE(SUM(credit_amount), 0)").
		Scan(&total).Error
	return total, err
}
