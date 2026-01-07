package services

import (
	"regexp"
	"strings"
	"time"

	"SmartReconcile/internal/models"
	"SmartReconcile/internal/storage"
)

// TransactionService 交易记录服务
type TransactionService struct {
	db             *storage.DatabaseManager
	companyService *CompanyService
}

// NewTransactionService 创建交易服务
func NewTransactionService(db *storage.DatabaseManager, companyService *CompanyService) *TransactionService {
	return &TransactionService{
		db:             db,
		companyService: companyService,
	}
}

// SaveTransactions 批量保存交易记录
func (s *TransactionService) SaveTransactions(fileID uint, userID uint, transactions []TransactionRecord) error {
	if len(transactions) == 0 {
		return nil
	}

	// 批量插入
	batchSize := 100 // 分批插入避免单次数据过大
	for i := 0; i < len(transactions); i += batchSize {
		end := i + batchSize
		if end > len(transactions) {
			end = len(transactions)
		}

		batch := transactions[i:end]
		var dbTransactions []models.BankTransaction

		for _, tx := range batch {
			// 智能提取公司名称
			companyName := s.extractCompanyName(tx.Notes)
			var companyID *uint
			if companyName != "" {
				// 尝试关联现有公司
				companyID = s.findCompanyByName(companyName, userID)
			}

			dbTx := models.BankTransaction{
				FileID:          fileID,
				UserID:          userID,
				SequenceNo:      tx.SequenceNo,
				BookingDate:     tx.BookingDate,
				ValueDate:       tx.ValueDate,
				TransactionType: tx.TransactionType,
				VoucherType:     tx.VoucherType,
				VoucherNo:       tx.VoucherNo,
				Details:         tx.Details,
				DebitAmount:     tx.DebitAmount,
				CreditAmount:    tx.CreditAmount,
				Balance:         tx.Balance,
				ReferenceNo:     tx.ReferenceNo,
				Notes:           tx.Notes,
				CompanyName:     companyName,
				CompanyID:       companyID,
				CreatedAt:       time.Now(),
			}
			dbTransactions = append(dbTransactions, dbTx)
		}

		// 批量插入
		if err := s.db.DB.CreateInBatches(dbTransactions, batchSize).Error; err != nil {
			return err
		}
	}

	return nil
}

// extractCompanyName 从备注中智能提取公司名称
func (s *TransactionService) extractCompanyName(notes string) string {
	if notes == "" {
		return ""
	}

	// 简化的公司名称模式
	patterns := []string{
		`^([A-Z0-9\x{4e00}-\x{9fa5}]{2,20})(?:股份|集团|有限|责任|公司|厂|店|行|社|中心|机构)`,
		`^([A-Z0-9\x{4e00}-\x{9fa5}]{2,20})`,
	}

	for _, pattern := range patterns {
		re := regexp.MustCompile(pattern)
		matches := re.FindStringSubmatch(notes)
		if len(matches) > 1 {
			name := strings.TrimSpace(matches[1])
			if len(name) >= 2 && len(name) <= 50 {
				return name
			}
		}
	}

	// 如果没有匹配到,尝试简单的关键词提取
	keywords := []string{"公司", "集团", "厂", "店", "行", "社", "部", "中心"}
	for _, keyword := range keywords {
		if strings.Contains(notes, keyword) {
			// 提取关键词前的文字
			idx := strings.Index(notes, keyword)
			if idx > 0 {
				name := notes[:idx+len(keyword)]
				if len(name) >= 2 && len(name) <= 50 {
					return name
				}
			}
		}
	}

	return ""
}

// findCompanyByName 根据公司名称查找公司ID，如果不存在则自动创建
func (s *TransactionService) findCompanyByName(companyName string, userID uint) *uint {
	if companyName == "" {
		return nil
	}

	// 使用 CompanyService 自动创建公司（如果不存在）
	company, err := s.companyService.AutoCreateCompany(userID, companyName)
	if err != nil {
		// 创建失败，返回 nil
		return nil
	}

	return &company.ID
}

// GetTransactions 获取交易记录列表
func (s *TransactionService) GetTransactions(fileID uint, userID uint, filters TransactionFilters) ([]models.BankTransaction, int64, error) {
	query := s.db.DB.Where("file_id = ? AND user_id = ?", fileID, userID)

	// 日期筛选
	if filters.StartDate != "" {
		query = query.Where("booking_date >= ?", filters.StartDate)
	}
	if filters.EndDate != "" {
		query = query.Where("booking_date <= ?", filters.EndDate)
	}

	// 交易类型筛选
	if filters.TransactionType != "" {
		query = query.Where("transaction_type = ?", filters.TransactionType)
	}

	// 金额范围筛选
	if filters.MinAmount > 0 {
		query = query.Where("(debit_amount >= ? OR credit_amount >= ?)", filters.MinAmount, filters.MinAmount)
	}
	if filters.MaxAmount > 0 {
		query = query.Where("(debit_amount <= ? OR credit_amount <= ?)", filters.MaxAmount, filters.MaxAmount)
	}

	// 搜索关键词
	if filters.Search != "" {
		search := "%" + filters.Search + "%"
		query = query.Where("details LIKE ? OR notes LIKE ? OR voucher_no LIKE ? OR reference_no LIKE ?",
			search, search, search, search)
	}

	// 排序
	orderBy := "booking_date DESC, sequence_no DESC"
	if filters.SortBy != "" {
		orderBy = filters.SortBy + " " + filters.SortOrder
	}
	query = query.Order(orderBy)

	// 分页
	var total int64
	query.Model(&models.BankTransaction{}).Count(&total)

	offset := (filters.Page - 1) * filters.PageSize
	query = query.Offset(offset).Limit(filters.PageSize)

	var transactions []models.BankTransaction
	err := query.Find(&transactions).Error

	return transactions, total, err
}

// GetSummary 获取汇总信息
func (s *TransactionService) GetSummary(fileID uint, userID uint) (map[string]interface{}, error) {
	var result struct {
		DebitTotal  float64
		CreditTotal float64
		RecordCount int64
		MinDate     string
		MaxDate     string
		MinBalance  float64
		MaxBalance  float64
	}

	query := s.db.DB.Model(&models.BankTransaction{}).
		Where("file_id = ? AND user_id = ?", fileID, userID).
		Select(`
			SUM(debit_amount) as debit_total,
			SUM(credit_amount) as credit_total,
			COUNT(*) as record_count,
			MIN(booking_date) as min_date,
			MAX(booking_date) as max_date,
			MIN(balance) as min_balance,
			MAX(balance) as max_balance
		`)

	if err := query.Scan(&result).Error; err != nil {
		return nil, err
	}

	return map[string]interface{}{
		"debitTotal":  result.DebitTotal,
		"creditTotal": result.CreditTotal,
		"recordCount": result.RecordCount,
		"minDate":     result.MinDate,
		"maxDate":     result.MaxDate,
		"minBalance":  result.MinBalance,
		"maxBalance":  result.MaxBalance,
	}, nil
}

// TransactionFilters 交易筛选条件
type TransactionFilters struct {
	StartDate       string
	EndDate         string
	TransactionType string
	MinAmount       float64
	MaxAmount       float64
	Search          string
	SortBy          string
	SortOrder       string
	Page            int
	PageSize        int
}

// DeleteByFileID 删除指定文件的所有交易记录
func (s *TransactionService) DeleteByFileID(fileID uint) error {
	return s.db.DB.Where("file_id = ?", fileID).Delete(&models.BankTransaction{}).Error
}
