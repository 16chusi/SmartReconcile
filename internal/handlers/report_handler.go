package handlers

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/services"
	"github.com/gin-gonic/gin"
	"net/http"
)

type ReportHandler struct {
	service *services.ReportService
}

func NewReportHandler(service *services.ReportService) *ReportHandler {
	return &ReportHandler{service: service}
}

// RegisterRoutes 注册路由
func (h *ReportHandler) RegisterRoutes(router *gin.RouterGroup) {
	group := router.Group("/reports")
	{
		// 1. 财务汇总报表
		group.POST("/financial-summary", h.GetFinancialSummary)

		// 2. 公司缴费消费对比
		group.POST("/company-comparison", h.GetCompanyComparison)

		// 3. 欠费明细
		group.POST("/overdue-details", h.GetOverdueDetails)

		// 4. 年度趋势数据
		group.POST("/yearly-trend", h.GetYearlyTrendData)

		// 5. 公司消费次数趋势
		group.POST("/consumption-trend", h.GetCompanyConsumptionTrend)
	}
}

// GetFinancialSummary 财务汇总报表
func (h *ReportHandler) GetFinancialSummary(c *gin.Context) {
	userID := c.GetUint("userID")

	var req models.ReportRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	result, err := h.service.GetFinancialSummary(userID, req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": result})
}

// GetCompanyComparison 公司缴费消费对比
func (h *ReportHandler) GetCompanyComparison(c *gin.Context) {
	userID := c.GetUint("userID")
	year := c.Query("year")
	month := c.Query("month")

	if year == "" || month == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "年月参数不能为空"})
		return
	}

	result, err := h.service.GetCompanyComparison(userID, year, month)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": result})
}

// GetOverdueDetails 欠费明细
func (h *ReportHandler) GetOverdueDetails(c *gin.Context) {
	userID := c.GetUint("userID")
	year := c.Query("year")
	month := c.Query("month")

	if year == "" || month == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "年月参数不能为空"})
		return
	}

	result, err := h.service.GetOverdueDetails(userID, year, month)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": result})
}

// GetYearlyTrendData 年度趋势数据
func (h *ReportHandler) GetYearlyTrendData(c *gin.Context) {
	userID := c.GetUint("userID")
	year := c.Query("year")

	if year == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "年份参数不能为空"})
		return
	}

	result, err := h.service.GetYearlyTrendData(userID, year)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": result})
}

// GetCompanyConsumptionTrend 公司消费次数趋势
func (h *ReportHandler) GetCompanyConsumptionTrend(c *gin.Context) {
	userID := c.GetUint("userID")
	year := c.Query("year")

	if year == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "年份参数不能为空"})
		return
	}

	result, err := h.service.GetCompanyConsumptionTrend(userID, year)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": result})
}
