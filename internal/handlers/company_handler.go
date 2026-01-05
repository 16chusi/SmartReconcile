package handlers

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/services"
)

// CompanyHandler 公司处理器
type CompanyHandler struct {
	companyService *services.CompanyService
}

// NewCompanyHandler 创建公司处理器
func NewCompanyHandler(companyService *services.CompanyService) *CompanyHandler {
	return &CompanyHandler{
		companyService: companyService,
	}
}

// GetCompanies 获取公司列表
func (h *CompanyHandler) GetCompanies(searchQuery string) ([]models.Company, error) {
	userID := uint(1)
	return h.companyService.GetCompanies(userID, searchQuery)
}

// GetCompany 获取单个公司
func (h *CompanyHandler) GetCompany(id uint) (*models.Company, error) {
	userID := uint(1)
	return h.companyService.GetCompanyByID(userID, id)
}

// CreateCompany 创建公司
func (h *CompanyHandler) CreateCompany(company *models.Company) (*models.Company, error) {
	userID := uint(1)
	return h.companyService.CreateCompany(userID, company)
}

// UpdateCompany 更新公司
func (h *CompanyHandler) UpdateCompany(id uint, updates map[string]interface{}) (*models.Company, error) {
	userID := uint(1)
	return h.companyService.UpdateCompany(userID, id, updates)
}

// DeleteCompany 删除公司
func (h *CompanyHandler) DeleteCompany(id uint) error {
	userID := uint(1)
	return h.companyService.DeleteCompany(userID, id)
}
