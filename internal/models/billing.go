package models

import (
	"time"
)

// BillingRecord 实扣消费记录模型
type BillingRecord struct {
	ID          uint    `gorm:"primaryKey" json:"id"`
	UserID      uint    `gorm:"index;not null" json:"userId"`
	CompanyID   uint    `gorm:"index;not null" json:"companyId"`
	CompanyName string  `json:"companyName"` // 冗余字段，方便查询
	BillingDate string  `gorm:"index" json:"billingDate"`
	Amount      float64 `json:"amount"`
	Description string  `json:"description"`
	Source      string  `gorm:"default:manual" json:"source"` // manual/import

	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}
