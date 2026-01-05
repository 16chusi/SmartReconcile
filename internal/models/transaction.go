package models

import (
	"time"
)

// BankTransaction 银行交易流水模型
type BankTransaction struct {
	ID     uint `gorm:"primaryKey" json:"id"`
	FileID uint `gorm:"index;not null" json:"fileId"` // 关联文件
	UserID uint `gorm:"index;not null" json:"userId"` // 关联用户

	// 交易信息
	TransactionDate string  `gorm:"index" json:"date"` // 交易日期 YYYY-MM-DD
	TransactionType string  `json:"type"`              // 交易类型
	Amount          float64 `json:"amount"`            // 交易金额
	Direction       string  `gorm:"index" json:"direction"`
	Balance         float64 `json:"balance"` // 余额

	// 交易详情
	Description         string `json:"description"` // 摘要
	OppositeAccountName string `gorm:"index" json:"oppositeAccountName"`
	VoucherNo           string `json:"voucherNo"`   // 凭证号
	ReferenceNo         string `json:"referenceNo"` // 参考号

	// 关联公司
	CompanyID *uint `gorm:"index" json:"companyId,omitempty"`

	CreatedAt time.Time `json:"createdAt"`
}
