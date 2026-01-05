package models

import (
	"time"
)

// TransactionListResponse 交易记录列表响应结构
type TransactionListResponse struct {
	Transactions []BankTransaction `json:"transactions"`
	Total        int64             `json:"total"`
}

// BankTransaction 银行交易流水模型
type BankTransaction struct {
	ID     uint `gorm:"primaryKey" json:"id"`
	FileID uint `gorm:"index;not null" json:"fileId"` // 关联文件
	UserID uint `gorm:"index;not null" json:"userId"` // 关联用户

	// 表格字段
	SequenceNo      int     `json:"sequenceNo"`               // 序号
	BookingDate     string  `gorm:"index" json:"bookingDate"` // 记账日 YYYYMMDD
	ValueDate       string  `gorm:"index" json:"valueDate"`   // 起息日 YYYYMMDD
	TransactionType string  `json:"transactionType"`          // 交易类型
	VoucherType     string  `json:"voucherType"`              // 凭证类型
	VoucherNo       string  `json:"voucherNo"`                // 凭证号码/业务编号
	Details         string  `json:"details"`                  // 用途/摘要
	DebitAmount     float64 `json:"debitAmount"`              // 借方发生额
	CreditAmount    float64 `json:"creditAmount"`             // 贷方发生额
	Balance         float64 `json:"balance"`                  // 余额
	ReferenceNo     string  `json:"referenceNo"`              // 机构/柜员/流水
	Notes           string  `json:"notes"`                    // 备注

	// 智能提取字段
	CompanyName string `gorm:"index" json:"companyName"`         // 从备注提取的公司名
	CompanyID   *uint  `gorm:"index" json:"companyId,omitempty"` // 关联公司ID

	CreatedAt time.Time `json:"createdAt"`
}
