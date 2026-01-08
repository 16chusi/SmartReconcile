package services

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/repository"
	"SmartReconcile/internal/storage"
	"log"
)

// PrepaidParkingService 预收停车费业务服务
type PrepaidParkingService struct {
	repo *repository.PrepaidParkingRepository
}

// NewPrepaidParkingService 创建服务实例
func NewPrepaidParkingService(db *storage.DatabaseManager, companyService *CompanyService) *PrepaidParkingService {
	return &PrepaidParkingService{
		repo: repository.NewPrepaidParkingRepository(db),
	}
}

// GetList 查询预收停车费列表
func (s *PrepaidParkingService) GetList(userID uint, filter models.PrepaidParkingFilter) (*models.PrepaidParkingListResponse, error) {
	log.Printf("[Service GetList] UserID: %d, Filter: %+v", userID, filter)

	// 设置默认分页
	if filter.Page == 0 {
		filter.Page = 1
	}
	if filter.PageSize == 0 {
		filter.PageSize = 20
	}

	return s.repo.GetList(userID, filter)
}

// GetDetail 获取详情
func (s *PrepaidParkingService) GetDetail(id uint, userID uint) (*models.PrepaidParkingDetailResponse, error) {
	return s.repo.GetDetail(id, userID)
}

// UpdateConsumptionCompany 更新消费公司
func (s *PrepaidParkingService) UpdateConsumptionCompany(id uint, userID uint, consumptionCompanyID uint, notes string) (*models.PrepaidParkingRecord, error) {
	return s.repo.UpdateConsumptionCompany(id, userID, consumptionCompanyID, notes)
}

// GetAvailableTransactions 获取可用于创建预收停车费的原始交易记录（所有文件）
func (s *PrepaidParkingService) GetAvailableTransactions(userID uint) ([]models.BankTransaction, error) {
	log.Printf("[Service GetAvailableTransactions] UserID: %d", userID)
	result, err := s.repo.GetAvailableTransactions(userID)
	if err != nil {
		log.Printf("[Service GetAvailableTransactions] Error: %v", err)
	} else {
		log.Printf("[Service GetAvailableTransactions] Found %d transactions", len(result))
	}
	return result, err
}

// GetDetailsByConsumptionCompany 获取指定消费公司的所有明细记录
func (s *PrepaidParkingService) GetDetailsByConsumptionCompany(userID uint, consumptionCompanyName string, filter models.PrepaidParkingFilter) ([]models.BankTransaction, error) {
	log.Printf("[Service GetDetailsByConsumptionCompany] UserID: %d, CompanyName: %s", userID, consumptionCompanyName)
	return s.repo.GetDetailsByConsumptionCompany(userID, consumptionCompanyName, filter)
}

// GetRecordsForReconciliation 获取用于对账的预收记录（按月份筛选）
func (s *PrepaidParkingService) GetRecordsForReconciliation(userID uint, monthStr string) ([]models.BankTransaction, error) {
	// monthStr format: YYYY-MM
	// 需要转换为银行交易的日期格式 YYMMDD 或 YYYYMMDD
	// 这里我们查询所有记录，然后在上层进行月份筛选
	// 或者直接查询 bank_transactions 表

	// 简化：直接查询该用户的所有预收记录（贷方记录）
	// 日期筛选在调用方处理
	return s.repo.GetRecordsForReconciliation(userID)
}

// CreateFromTransaction 从原始交易创建预收停车费记录 - 不再需要，直接操作 bank_transactions
func (s *PrepaidParkingService) CreateFromTransaction(userID uint, transactionID uint, fileID uint, sequenceNo string, paymentCompanyID uint, paymentCompanyName string, amount float64, paymentDate string, originalDetails string) (*models.PrepaidParkingRecord, error) {
	return nil, nil
}

// GetMonthlyTotal 获取指定月份的预收总额
func (s *PrepaidParkingService) GetMonthlyTotal(userID uint, year, month string) (float64, error) {
	return s.repo.GetMonthlyTotal(userID, year, month)
}
