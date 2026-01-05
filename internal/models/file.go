package models

import (
	"time"
)

// StatementFile 银行对账单文件模型
type StatementFile struct {
	ID     uint `gorm:"primaryKey" json:"id"`
	UserID uint `gorm:"index;not null" json:"userId"` // 上传用户

	// 文件信息
	OriginalName string `json:"originalName"` // 原始文件名
	StoragePath  string `gorm:"uniqueIndex" json:"storagePath"`
	MD5          string `gorm:"uniqueIndex;not null" json:"md5"` // 文件 MD5（用于去重）
	FileSize     int64  `json:"fileSize"`                        // 文件大小（字节）
	FileType     string `json:"fileType"`                        // application/pdf

	// 解析状态
	Status     string `gorm:"default:pending" json:"status"` // pending/processing/completed/error
	ParseError string `json:"parseError"`                    // 解析错误信息

	// 解析结果 - 表头信息
	AccountNo            string  `json:"accountNo"`            // 账号
	AccountName          string  `json:"accountName"`          // 账户名称
	BankName             string  `json:"bankName"`             // 开户行
	Currency             string  `json:"currency"`             // 币种
	AccountType          string  `json:"accountType"`          // 账户类型
	PeriodStart          string  `json:"periodStart"`          // 起始日期 YYYYMMDD
	PeriodEnd            string  `json:"periodEnd"`            // 截止日期 YYYYMMDD
	ReconciliationPeriod string  `json:"reconciliationPeriod"` // 对账周期
	OpeningBalance       float64 `json:"openingBalance"`       // 期初余额

	// 解析结果 - 表尾汇总
	DebitTotal     float64 `json:"debitTotal"`     // 借方合计
	CreditTotal    float64 `json:"creditTotal"`    // 贷方合计
	ClosingBalance float64 `json:"closingBalance"` // 期末余额
	RecordCount    int     `json:"recordCount"`    // 交易记录数

	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`

	// 关联数据
	Transactions []BankTransaction `gorm:"foreignKey:FileID" json:"transactions,omitempty"`
}
