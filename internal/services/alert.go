package services

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/storage"
	"time"
)

// AlertService 告警服务
type AlertService struct {
	db *storage.DatabaseManager
}

// AlertRequest 告警创建请求
type AlertRequest struct {
	Title   string
	Message string
	Type    models.AlertType
}

func NewAlertService(db *storage.DatabaseManager) *AlertService {
	return &AlertService{db: db}
}

// CreateAlert 创建告警
func (s *AlertService) CreateAlert(userID uint, req AlertRequest) error {
	alert := models.SystemAlert{
		UserID:    userID,
		Title:     req.Title,
		Message:   req.Message,
		Type:      req.Type,
		CreatedAt: time.Now(),
		Status:    models.AlertStatusPending,
		Source:    "reconciliation",
	}

	return s.db.DB.Create(&alert).Error
}

// GetPendingAlerts 获取待处理告警
func (s *AlertService) GetPendingAlerts(userID uint) ([]models.SystemAlert, error) {
	var alerts []models.SystemAlert
	err := s.db.DB.Where("user_id = ? AND status = ?", userID, models.AlertStatusPending).
		Order("created_at DESC").Find(&alerts).Error
	return alerts, err
}

// MarkAsResolved 标记为已解决
func (s *AlertService) MarkAsResolved(id uint, userID uint) error {
	return s.db.DB.Model(&models.SystemAlert{}).
		Where("id = ? AND user_id = ?", id, userID).
		Update("status", models.AlertStatusResolved).Error
}

// GetUnreadCount 获取未读数量
func (s *AlertService) GetUnreadCount(userID uint) (int64, error) {
	var count int64
	err := s.db.DB.Model(&models.SystemAlert{}).
		Where("user_id = ? AND status = ?", userID, models.AlertStatusPending).
		Count(&count).Error
	return count, err
}
