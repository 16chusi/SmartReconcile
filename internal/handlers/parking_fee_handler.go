package handlers

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/services"
	"SmartReconcile/internal/storage"
)

// ParkingFeeHandler 实扣停车费处理器
type ParkingFeeHandler struct {
	service *services.ParkingFeeService
}

// NewParkingFeeHandler 创建处理器
func NewParkingFeeHandler(db *storage.DatabaseManager) *ParkingFeeHandler {
	companyService := services.NewCompanyService(db)
	return &ParkingFeeHandler{
		service: services.NewParkingFeeService(db, companyService),
	}
}

// ImportExcel 导入Excel/CSV文件
func (h *ParkingFeeHandler) ImportExcel(userID uint, month string, fileData []byte) error {
	return h.service.ImportExcel(userID, month, fileData)
}

// CreateManual 手动创建单条记录
func (h *ParkingFeeHandler) CreateManual(userID uint, req services.CreateFeeRequest) error {
	return h.service.CreateManual(userID, req)
}

// BatchCreate 批量创建记录
func (h *ParkingFeeHandler) BatchCreate(userID uint, reqs []services.CreateFeeRequest) error {
	return h.service.BatchCreate(userID, reqs)
}

// BatchUpdate 批量更新记录
func (h *ParkingFeeHandler) BatchUpdate(userID uint, reqs []services.CreateFeeRequest) error {
	return h.service.BatchUpdate(userID, reqs)
}

// GetRecords 获取记录列表
func (h *ParkingFeeHandler) GetRecords(userID uint, month string, companyName string) ([]models.ParkingFeeRecord, error) {
	return h.service.GetRecords(userID, month, companyName)
}

// GetCompanyMonthlySummary 获取公司维度的月度汇总
func (h *ParkingFeeHandler) GetCompanyMonthlySummary(userID uint, year string) ([]map[string]interface{}, error) {
	return h.service.GetCompanyMonthlySummary(userID, year)
}

// GetSummary 获取汇总数据
func (h *ParkingFeeHandler) GetSummary(userID uint, month string) (map[string]interface{}, error) {
	return h.service.GetSummary(userID, month)
}

// DeleteRecord 删除单条记录
func (h *ParkingFeeHandler) DeleteRecord(userID uint, id uint) error {
	return h.service.DeleteRecord(userID, id)
}

// DeleteByCompany 删除某公司的所有记录
func (h *ParkingFeeHandler) DeleteByCompany(userID uint, companyName string) error {
	return h.service.DeleteByCompany(userID, companyName)
}

// ParseExcelFile 纯解析Excel/CSV文件
func (h *ParkingFeeHandler) ParseExcelFile(fileData []byte) ([]services.CreateFeeRequest, error) {
	return h.service.ParseExcelFile(fileData)
}

// GetCompanyMonthlyData 获取指定公司和年份的月度数据（用于编辑）
func (h *ParkingFeeHandler) GetCompanyMonthlyData(userID uint, companyName string, year string) (map[string]map[string]interface{}, error) {
	return h.service.GetCompanyMonthlyData(userID, companyName, year)
}

// RemoveDuplicates 清理重复记录
func (h *ParkingFeeHandler) RemoveDuplicates(userID uint) error {
	return h.service.RemoveDuplicates(userID)
}
