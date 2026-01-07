package models

import (
	"time"
)

// PrepaidParkingRecord 预收停车费记录（直接映射 bank_transactions）
type PrepaidParkingRecord struct {
	ID                  uint      `json:"id"`
	UserID              uint      `json:"userId"`
	FileID              uint      `json:"fileId"`
	SequenceNo          string    `json:"sequenceNo"`
	BookingDate         string    `json:"bookingDate"`         // 日期 (YYYY-MM-DD)
	CompanyName         string    `json:"companyName"`         // 缴费公司名称
	CompanyID           *uint     `json:"companyID"`           // 消费公司ID (可为空)
	CreditAmount        float64   `json:"creditAmount"`        // 预收金额
	Details             string    `json:"details"`             // 交易详情
	Notes               string    `json:"notes"`               // 备注
	ReferenceNo         string    `json:"referenceNo"`         // 参考号
	BookingDateOriginal string    `json:"bookingDateOriginal"` // 原始日期 (YYYYMMDD)
	DetailsOriginal     string    `json:"detailsOriginal"`     // 原始详情
	UpdatedAt           time.Time `json:"updatedAt"`           // 更新时间
}

// PrepaidParkingFilter 筛选条件
type PrepaidParkingFilter struct {
	ConsumptionCompanyID   *uint  `form:"consumptionCompanyId"`
	ConsumptionCompanyName string `form:"consumptionCompanyName"` // 消费公司名称模糊查询
	StartDate              string `form:"startDate"`
	EndDate                string `form:"endDate"`
	Page                   int    `form:"page"`
	PageSize               int    `form:"pageSize"`
}

// PrepaidParkingSummary 汇总信息
type PrepaidParkingSummary struct {
	TotalAmount      float64          `json:"totalAmount"`
	TotalCount       int64            `json:"totalCount"`
	CompanySummaries []CompanySummary `json:"companySummaries"`
}

type CompanySummary struct {
	CompanyID       uint    `json:"companyId"`
	CompanyName     string  `json:"companyName"`
	TotalAmount     float64 `json:"totalAmount"`
	Count           int64   `json:"count"`
	LastPaymentDate string  `json:"lastPaymentDate"`
}

// PrepaidParkingListResponse 列表响应
type PrepaidParkingListResponse struct {
	List       []PrepaidParkingRecord `json:"list"`
	Summary    PrepaidParkingSummary  `json:"summary"`
	Pagination Pagination             `json:"pagination"`
}

type Pagination struct {
	Page     int   `json:"page"`
	PageSize int   `json:"pageSize"`
	Total    int64 `json:"total"`
}

// PrepaidParkingDetailResponse 详情响应
type PrepaidParkingDetailResponse struct {
	Record             PrepaidParkingRecord `json:"record"`
	ConsumptionDetails []BankTransaction    `json:"consumptionDetails"`
}

// UpdateConsumptionRequest 更新消费公司请求
type UpdateConsumptionRequest struct {
	ConsumptionCompanyID uint   `json:"consumptionCompanyID"`
	Notes                string `json:"notes"`
}
