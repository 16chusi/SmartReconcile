package services

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/storage"
)

type CompanyService struct {
	db *storage.DatabaseManager
}

func NewCompanyService(db *storage.DatabaseManager) *CompanyService {
	return &CompanyService{db: db}
}

// GetCompanies 获取公司列表
func (s *CompanyService) GetCompanies(userID uint, searchQuery string) ([]models.Company, error) {
	query := s.db.DB.Where("user_id = ?", userID).Order("created_at DESC")

	if searchQuery != "" {
		query = query.Where("name LIKE ? OR short_name LIKE ?", "%"+searchQuery+"%", "%"+searchQuery+"%")
	}

	var companies []models.Company
	err := query.Find(&companies).Error
	return companies, err
}

// GetCompanyByID 获取单个公司
func (s *CompanyService) GetCompanyByID(userID uint, id uint) (*models.Company, error) {
	var company models.Company
	err := s.db.DB.Where("user_id = ? AND id = ?", userID, id).First(&company).Error
	if err != nil {
		return nil, err
	}
	return &company, nil
}

// CreateCompany 创建公司
func (s *CompanyService) CreateCompany(userID uint, company *models.Company) (*models.Company, error) {
	company.UserID = userID
	if err := s.db.DB.Create(company).Error; err != nil {
		return nil, err
	}
	return company, nil
}

// UpdateCompany 更新公司
func (s *CompanyService) UpdateCompany(userID uint, id uint, updates map[string]interface{}) (*models.Company, error) {
	var company models.Company
	err := s.db.DB.Where("user_id = ? AND id = ?", userID, id).First(&company).Error
	if err != nil {
		return nil, err
	}

	// 只允许更新特定字段
	allowedFields := []string{"name", "short_name", "tax_id", "contact_person", "phone", "address"}
	for _, field := range allowedFields {
		if val, ok := updates[field]; ok {
			s.db.DB.Model(&company).Update(field, val)
		}
	}

	return &company, nil
}

// DeleteCompany 删除公司
func (s *CompanyService) DeleteCompany(userID uint, id uint) error {
	return s.db.DB.Where("user_id = ? AND id = ?", userID, id).Delete(&models.Company{}).Error
}

// AutoCreateCompany 自动创建公司（用于解析时）
func (s *CompanyService) AutoCreateCompany(userID uint, name string) (*models.Company, error) {
	// 检查是否已存在
	var existing models.Company
	err := s.db.DB.Where("user_id = ? AND name = ?", userID, name).First(&existing).Error
	if err == nil {
		return &existing, nil
	}

	// 创建新公司
	company := models.Company{
		UserID:      userID,
		Name:        name,
		AutoCreated: true,
	}

	if err := s.db.DB.Create(&company).Error; err != nil {
		return nil, err
	}

	return &company, nil
}
