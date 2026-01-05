package models

import (
	"time"
)

// Company 公司档案模型
type Company struct {
	ID            uint      `gorm:"primaryKey" json:"id"`
	UserID        uint      `gorm:"index;not null" json:"userId"`
	Name          string    `gorm:"index;not null" json:"name"` // 公司全称
	ShortName     string    `json:"shortName"`                  // 简称
	TaxID         string    `gorm:"index" json:"taxId"`         // 纳税人识别号
	ContactPerson string    `json:"contactPerson"`              // 联系人
	Phone         string    `json:"phone"`                      // 电话
	Address       string    `json:"address"`                    // 地址
	AutoCreated   bool      `gorm:"default:false" json:"autoCreated"`
	CreatedAt     time.Time `json:"createdAt"`
	UpdatedAt     time.Time `json:"updatedAt"`
}
