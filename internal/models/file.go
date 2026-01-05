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
	MD5          string `gorm:"index" json:"md5"` // 文件 MD5（用于去重）
	FileSize     int64  `json:"fileSize"`         // 文件大小（字节）
	FileType     string `json:"fileType"`         // pdf/image

	// 解析状态
	Status     string `gorm:"default:processing" json:"status"` // processing/completed/error
	ParseError string `json:"parseError"`                       // 解析错误信息

	// 解析结果 - 表头信息
	BankName        string  `json:"bankName"`
	AccountName     string  `json:"accountName"`
	AccountNo       string  `json:"accountNo"`
	Currency        string  `json:"currency"`
	PeriodStart     string  `json:"periodStart"`
	PeriodEnd       string  `json:"periodEnd"`
	PreviousBalance float64 `json:"previousBalance"`

	// 解析结果 - 表尾汇总
	DebitTotal     float64 `json:"debitTotal"`
	CreditTotal    float64 `json:"creditTotal"`
	ClosingBalance float64 `json:"closingBalance"`
	RecordCount    int     `json:"recordCount"` // 交易记录数

	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`

	// 关联数据
	Transactions []BankTransaction `gorm:"foreignKey:FileID" json:"transactions,omitempty"`
}
