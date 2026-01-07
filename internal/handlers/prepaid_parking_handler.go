package handlers

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/services"
	"SmartReconcile/internal/storage"
)

// PrepaidParkingHandler 预收停车费处理器
type PrepaidParkingHandler struct {
	service *services.PrepaidParkingService
}

// NewPrepaidParkingHandler 创建处理器
func NewPrepaidParkingHandler(db *storage.DatabaseManager, companyService *services.CompanyService) (*PrepaidParkingHandler, error) {
	service := services.NewPrepaidParkingService(db, companyService)
	return &PrepaidParkingHandler{service: service}, nil
}

// GetList 获取预收停车费列表
func (h *PrepaidParkingHandler) GetList(userID uint, filter models.PrepaidParkingFilter) (*models.PrepaidParkingListResponse, error) {
	return h.service.GetList(userID, filter)
}

// GetDetail 获取预收停车费详情
func (h *PrepaidParkingHandler) GetDetail(userID uint, id uint) (*models.PrepaidParkingDetailResponse, error) {
	return h.service.GetDetail(id, userID)
}

// UpdateConsumptionCompany 更新消费公司
func (h *PrepaidParkingHandler) UpdateConsumptionCompany(userID uint, id uint, consumptionCompanyID uint, notes string) (*models.PrepaidParkingRecord, error) {
	return h.service.UpdateConsumptionCompany(id, userID, consumptionCompanyID, notes)
}

// GetAvailableTransactions 获取可用于创建预收停车费的原始交易记录（所有文件）
func (h *PrepaidParkingHandler) GetAvailableTransactions(userID uint) ([]models.BankTransaction, error) {
	return h.service.GetAvailableTransactions(userID)
}

// GetDetailsByConsumptionCompany 获取指定消费公司的所有明细记录
func (h *PrepaidParkingHandler) GetDetailsByConsumptionCompany(userID uint, consumptionCompanyName string, filter models.PrepaidParkingFilter) ([]models.BankTransaction, error) {
	return h.service.GetDetailsByConsumptionCompany(userID, consumptionCompanyName, filter)
}

// CreateFromTransaction 从原始交易创建预收停车费记录 - 不再需要
func (h *PrepaidParkingHandler) CreateFromTransaction(userID uint, transactionID uint, fileID uint, sequenceNo string, paymentCompanyID uint, paymentCompanyName string, amount float64, paymentDate string, originalDetails string) (*models.PrepaidParkingRecord, error) {
	return nil, nil
}
