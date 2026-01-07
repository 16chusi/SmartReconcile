package models

import "time"

// ParkingFeeRecord 实扣停车费记录
// 唯一约束: user_id + company_name + consumption_month
type ParkingFeeRecord struct {
	ID               uint      `gorm:"primaryKey" json:"id"`
	UserID           uint      `gorm:"index;not null;uniqueIndex:idx_user_company_month;priority:1" json:"user_id"`
	CompanyID        *uint     `gorm:"index" json:"company_id"`
	CompanyName      string    `gorm:"size:100;uniqueIndex:idx_user_company_month;priority:2" json:"company_name"`
	ConsumptionMonth string    `gorm:"size:7;index;uniqueIndex:idx_user_company_month;priority:3" json:"consumption_month"`
	ConsumptionTimes int       `gorm:"default:0" json:"consumption_times"`
	Amount           float64   `gorm:"type:decimal(10,2)" json:"amount"`
	CreatedAt        time.Time `json:"created_at"`
	UpdatedAt        time.Time `json:"updated_at"`
}

func (ParkingFeeRecord) TableName() string {
	return "parking_fee_records"
}
