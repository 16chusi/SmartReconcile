package models

import (
	"time"
)

// AlertType 告警类型
type AlertType string

const (
	AlertTypeWarning AlertType = "warning"
	AlertTypeError   AlertType = "error"
	AlertTypeInfo    AlertType = "info"
	AlertTypeSuccess AlertType = "success"
)

// AlertStatus 告警状态
type AlertStatus string

const (
	AlertStatusPending  AlertStatus = "pending"
	AlertStatusResolved AlertStatus = "resolved"
)

// SystemAlert 系统告警模型
type SystemAlert struct {
	ID          uint        `gorm:"primaryKey" json:"id"`
	UserID      uint        `gorm:"index;not null" json:"user_id"`
	Title       string      `json:"title"`
	Message     string      `json:"message"`
	Type        AlertType   `gorm:"index" json:"type"`
	Status      AlertStatus `gorm:"default:pending" json:"status"`
	Source      string      `gorm:"default:system" json:"source"` // 来源: reconciliation, system, etc
	CompanyID   *uint       `gorm:"index" json:"company_id,omitempty"`
	ReferenceID uint        `json:"reference_id"` // 关联数据 ID

	CreatedAt  time.Time  `json:"created_at"`
	ResolvedAt *time.Time `json:"resolved_at,omitempty"`
}

// Alert 系统预警模型 (兼容旧代码)
type Alert = SystemAlert
