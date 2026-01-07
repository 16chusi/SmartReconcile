package models

import "time"

// ReconciliationSnapshot 对账快照记录
type ReconciliationSnapshot struct {
	ID      uint   `gorm:"primaryKey" json:"id"`
	UserID  uint   `gorm:"index:idx_recon_user_month" json:"user_id"`
	Year    string `gorm:"size:4;index:idx_recon_user_month" json:"year"`
	Month   string `gorm:"size:2;index:idx_recon_user_month" json:"month"`
	Company string `gorm:"size:100;index:idx_recon_company" json:"company"`

	PrepaidBalance    float64 `json:"prepaid_balance"`
	PrepaidTimes      int     `json:"prepaid_times"`
	ConsumptionAmount float64 `json:"consumption_amount"`
	ConsumptionTimes  int     `json:"consumption_times"`

	FinalBalance float64 `json:"final_balance"`
	IsNegative   bool    `json:"is_negative"`
	IsAgency     bool    `json:"is_agency"`

	SnapshotTime time.Time `json:"snapshot_time"`
	AlertCreated bool      `gorm:"default:false" json:"alert_created"`

	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// ReconciliationResult 对账结果(前端展示用)
type ReconciliationResult struct {
	Company           string  `json:"company"`
	PrepaidBalance    float64 `json:"prepaid_balance"`
	ConsumptionAmount float64 `json:"consumption_amount"`
	FinalBalance      float64 `json:"final_balance"`
	IsNegative        bool    `json:"is_negative"`
	IsAgency          bool    `json:"is_agency"`
	PrepaidTimes      int     `json:"prepaid_times"`
	ConsumptionTimes  int     `json:"consumption_times"`
}

// ReconciliationRequest 对账请求
type ReconciliationRequest struct {
	Year  string `json:"year"`
	Month string `json:"month"`
}

// AgencyMapping 代缴映射
type AgencyMapping struct {
	PaymentCompany     string `json:"payment_company"`
	ConsumptionCompany string `json:"consumption_company"`
}
