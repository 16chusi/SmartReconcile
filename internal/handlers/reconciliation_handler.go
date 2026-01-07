package handlers

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/services"
	"github.com/gin-gonic/gin"
	"net/http"
)

type ReconciliationHandler struct {
	service *services.ReconciliationService
}

func NewReconciliationHandler(service *services.ReconciliationService) *ReconciliationHandler {
	return &ReconciliationHandler{service: service}
}

// RegisterRoutes 注册路由
func (h *ReconciliationHandler) RegisterRoutes(router *gin.RouterGroup) {
	group := router.Group("/reconciliation")
	{
		group.POST("/perform", h.PerformReconciliation)
		group.GET("/history", h.GetHistory)
	}
}

// PerformReconciliation 执行对账 (HTTP handler)
func (h *ReconciliationHandler) PerformReconciliation(c *gin.Context) {
	userID := c.GetUint("userID")

	var req struct {
		Year  string `json:"year"`
		Month string `json:"month"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.Year == "" || req.Month == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "年月参数不能为空"})
		return
	}

	results, err := h.service.PerformReconciliation(userID, req.Year, req.Month)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": results})
}

// GetHistory 获取历史对账记录 (HTTP handler)
func (h *ReconciliationHandler) GetHistory(c *gin.Context) {
	userID := c.GetUint("userID")
	year := c.Query("year")
	month := c.Query("month")

	if year == "" || month == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "年月参数不能为空"})
		return
	}

	snapshots, err := h.service.GetHistory(userID, year, month)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": snapshots})
}

// PerformReconciliation 执行对账 (直接调用服务)
func (h *ReconciliationHandler) PerformReconciliationDirect(userID uint, year, month string) ([]models.ReconciliationResult, error) {
	return h.service.PerformReconciliation(userID, year, month)
}

// GetHistory 获取历史对账记录 (直接调用服务)
func (h *ReconciliationHandler) GetHistoryDirect(userID uint, year, month string) ([]models.ReconciliationSnapshot, error) {
	return h.service.GetHistory(userID, year, month)
}
