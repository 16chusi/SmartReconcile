package models

import (
	"time"
)

// Alert 系统预警模型
type Alert struct {
	ID          uint   `gorm:"primaryKey" json:"id"`
	UserID      uint   `gorm:"index;not null" json:"userId"`
	Title       string `json:"title"`
	Message     string `json:"message"`
	Type        string `gorm:"index" json:"type"` // warning/error/info/success
	Status      string `gorm:"default:pending" json:"status"`
	CompanyID   *uint  `gorm:"index" json:"companyId,omitempty"`
	ReferenceID uint   `json:"referenceId"` // 关联数据 ID

	CreatedAt  time.Time  `json:"createdAt"`
	ResolvedAt *time.Time `json:"resolvedAt,omitempty"`
}
