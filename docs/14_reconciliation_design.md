# 14_对账管理模块设计

## 📋 需求概述

### 核心功能
对账管理模块用于核对预缴费公司的余额与消费公司的月度消费，实现以下目标：
- 展示所有有消费的公司及其缴费情况
- 识别欠费公司（缴费金额 < 消费金额）
- 支持按年月进行对账计算
- 对账结果快照记录，避免跨月对账异常
- 负值余额自动告警并持久化
- 支持代缴场景处理

### 关键概念
- **缴费公司**: 实际支付停车费的公司
- **消费公司**: 实际产生停车消费的公司
- **代缴**: 缴费公司 ≠ 消费公司的情况
- **对账快照**: 某年某月某时刻的对账结果记录
- **余额**: 预缴费余额 - 消费金额

---

## 🏗️ 架构设计

### 数据流图
```mermaid
graph TD
    A[用户点击对账按钮] --> B[选择对账年月]
    B --> C[后端计算服务]
    C --> D[查询预缴费余额]
    C --> E[查询实扣消费]
    D --> F[处理代缴映射]
    E --> F
    F --> G[计算余额和差异]
    G --> H[生成对账结果]
    H --> I[检查是否需要告警]
    I --> J[保存快照记录]
    J --> K[创建告警(如有负值)]
    K --> L[前端展示结果]
    L --> M[高亮显示异常]
```

### 核心业务逻辑
```
对账计算流程:
1. 获取指定年月的所有消费记录
2. 按消费公司分组，计算总消费金额
3. 查询每个消费公司的预缴费余额
   - 正常情况: 缴费公司 = 消费公司
   - 代缴情况: 缴费公司 ≠ 消费公司，需要映射
4. 计算: 余额 = 预缴费余额 - 消费金额
5. 判断:
   - 余额 < 0: 触发告警，红色高亮
   - 余额 >= 0: 正常显示
6. 保存快照记录
7. 生成告警(如果存在负值且未告警过)
```

---

## 🗄️ 数据库设计

### 新增表: reconciliation_snapshots

```go
// 对账快照记录
type ReconciliationSnapshot struct {
    ID              uint      `gorm:"primaryKey" json:"id"`
    UserID          uint      `gorm:"index:idx_recon_user_month" json:"user_id"`
    Year            string    `gorm:"size:4;index:idx_recon_user_month" json:"year"`
    Month           string    `gorm:"size:2;index:idx_recon_user_month" json:"month"`
    CompanyName     string    `gorm:"size:100;index:idx_recon_company" json:"company_name"`

    // 预缴费相关
    PrepaidBalance  float64   `json:"prepaid_balance"`  // 预缴费余额
    PrepaidTimes    int       `json:"prepaid_times"`    // 预缴次数

    // 消费相关
    ConsumptionAmount float64 `json:"consumption_amount"` // 消费金额
    ConsumptionTimes  int     `json:"consumption_times"`  // 消费次数

    // 对账结果
    FinalBalance    float64   `json:"final_balance"`     // 最终余额
    IsNegative      bool      `json:"is_negative"`       // 是否负值
    IsAgency        bool      `json:"is_agency"`         // 是否代缴

    // 快照信息
    SnapshotTime    time.Time `json:"snapshot_time"`     // 快照时间
    AlertCreated    bool      `gorm:"default:false" json:"alert_created"` // 是否已创建告警

    CreatedAt       time.Time `json:"created_at"`
    UpdatedAt       time.Time `json:"updated_at"`
}
```

### 唯一索引
```sql
-- 防止重复对账
CREATE UNIQUE INDEX IF NOT EXISTS idx_recon_user_company_month
ON reconciliation_snapshots(user_id, year, month, company_name);
```

### 与现有表的关系
```
reconciliation_snapshots
    ↓ (company_name)
companies (预缴费公司)
    ↓ (name)
parking_fee_records (消费记录)
```

---

## 🔧 后端实现

### 1. 数据模型 (internal/models/reconciliation.go)

```go
package models

import "time"

// ReconciliationSnapshot 对账快照
type ReconciliationSnapshot struct {
    ID                uint      `gorm:"primaryKey" json:"id"`
    UserID            uint      `gorm:"index:idx_recon_user_month" json:"user_id"`
    Year              string    `gorm:"size:4;index:idx_recon_user_month" json:"year"`
    Month             string    `gorm:"size:2;index:idx_recon_user_month" json:"month"`
    CompanyName       string    `gorm:"size:100;index:idx_recon_company" json:"company_name"`

    PrepaidBalance    float64   `json:"prepaid_balance"`
    PrepaidTimes      int       `json:"prepaid_times"`
    ConsumptionAmount float64   `json:"consumption_amount"`
    ConsumptionTimes  int       `json:"consumption_times"`

    FinalBalance      float64   `json:"final_balance"`
    IsNegative        bool      `json:"is_negative"`
    IsAgency          bool      `json:"is_agency"`

    SnapshotTime      time.Time `json:"snapshot_time"`
    AlertCreated      bool      `gorm:"default:false" json:"alert_created"`

    CreatedAt         time.Time `json:"created_at"`
    UpdatedAt         time.Time `json:"updated_at"`
}

// ReconciliationResult 对账结果(前端展示用)
type ReconciliationResult struct {
    CompanyName       string  `json:"company_name"`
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
    PaymentCompany   string `json:"payment_company"`   // 缴费公司
    ConsumptionCompany string `json:"consumption_company"` // 消费公司
}
```

### 2. 服务层 (internal/services/reconciliation.go)

```go
package services

import (
    "SmartReconcile/internal/models"
    "SmartReconcile/internal/storage"
    "errors"
    "fmt"
    "gorm.io/gorm"
    "gorm.io/gorm/clause"
    "strings"
    "time"
)

// ReconciliationService 对账服务
type ReconciliationService struct {
    db              *storage.DatabaseManager
    prepaidService  *PrepaidParkingService
    parkingService  *ParkingFeeService
    companyService  *CompanyService
    alertService    *AlertService
}

func NewReconciliationService(
    db *storage.DatabaseManager,
    prepaidService *PrepaidParkingService,
    parkingService *ParkingFeeService,
    companyService *CompanyService,
    alertService *AlertService,
) *ReconciliationService {
    // 创建表
    db.DB.AutoMigrate(&models.ReconciliationSnapshot{})

    return &ReconciliationService{
        db:              db,
        prepaidService:  prepaidService,
        parkingService:  parkingService,
        companyService:  companyService,
        alertService:    alertService,
    }
}

// PerformReconciliation 执行对账
func (s *ReconciliationService) PerformReconciliation(userID uint, year, month string) ([]models.ReconciliationResult, error) {
    fmt.Printf("[Reconciliation] 开始对账 - 用户:%d, 年月:%s-%s\n", userID, year, month)

    // 1. 获取该月所有消费记录
    consumptionMap, err := s.getConsumptionData(userID, year, month)
    if err != nil {
        return nil, fmt.Errorf("获取消费数据失败: %v", err)
    }

    if len(consumptionMap) == 0 {
        return nil, errors.New("该月没有消费记录")
    }

    // 2. 获取预缴费余额
    prepaidMap, err := s.getPrepaidBalanceMap(userID, year, month)
    if err != nil {
        return nil, fmt.Errorf("获取预缴费数据失败: %v", err)
    }

    // 3. 处理代缴映射
    agencyMap := s.getAgencyMapping(userID, year, month)

    // 4. 计算对账结果
    var results []models.ReconciliationResult
    var alerts []models.AlertRequest

    for companyName, consumption := range consumptionMap {
        // 查找实际缴费公司（处理代缴）
        paymentCompany := companyName
        isAgency := false

        if mapping, ok := agencyMap[companyName]; ok {
            paymentCompany = mapping.PaymentCompany
            isAgency = true
        }

        // 获取预缴费余额
        prepaid, exists := prepaidMap[paymentCompany]
        if !exists {
            // 没有预缴费记录
            results = append(results, models.ReconciliationResult{
                CompanyName:       companyName,
                PrepaidBalance:    0,
                ConsumptionAmount: consumption.Amount,
                FinalBalance:      -consumption.Amount,
                IsNegative:        true,
                IsAgency:          isAgency,
                PrepaidTimes:      0,
                ConsumptionTimes:  consumption.Times,
            })

            // 创建告警
            alerts = append(alerts, models.AlertRequest{
                Title:   "欠费告警",
                Message: fmt.Sprintf("公司[%s]无预缴费记录，消费金额:%.2f", companyName, consumption.Amount),
                Type:    models.AlertTypeError,
            })

            continue
        }

        // 计算余额
        finalBalance := prepaid.Balance - consumption.Amount
        isNegative := finalBalance < 0

        result := models.ReconciliationResult{
            CompanyName:       companyName,
            PrepaidBalance:    prepaid.Balance,
            ConsumptionAmount: consumption.Amount,
            FinalBalance:      finalBalance,
            IsNegative:        isNegative,
            IsAgency:          isAgency,
            PrepaidTimes:      prepaid.Times,
            ConsumptionTimes:  consumption.Times,
        }

        results = append(results, result)

        // 检查是否需要告警
        if isNegative {
            // 检查是否已创建告警（通过快照记录）
            hasAlert, err := s.hasAlertCreated(userID, year, month, companyName)
            if err == nil && !hasAlert {
                alerts = append(alerts, models.AlertRequest{
                    Title:   "欠费告警",
                    Message: fmt.Sprintf("公司[%s]余额不足: 余额%.2f, 消费%.2f",
                        companyName, prepaid.Balance, consumption.Amount),
                    Type:    models.AlertTypeError,
                })
            }
        }
    }

    // 5. 保存快照
    snapshotTime := time.Now()
    err = s.saveSnapshots(userID, year, month, results, snapshotTime)
    if err != nil {
        fmt.Printf("[Reconciliation] 保存快照失败: %v\n", err)
    }

    // 6. 创建告警
    for _, alertReq := range alerts {
        s.alertService.CreateAlert(userID, alertReq)
    }

    fmt.Printf("[Reconciliation] 对账完成，共%d家公司\n", len(results))
    return results, nil
}

// 获取消费数据
func (s *ReconciliationService) getConsumptionData(userID uint, year, month string) (map[string]ConsumptionData, error) {
    monthStr := fmt.Sprintf("%s-%s", year, month)
    records, err := s.parkingService.GetRecords(userID, monthStr, "")
    if err != nil {
        return nil, err
    }

    consumptionMap := make(map[string]ConsumptionData)
    for _, record := range records {
        data := consumptionMap[record.CompanyName]
        data.Amount += record.Amount
        data.Times += record.ConsumptionTimes
        consumptionMap[record.CompanyName] = data
    }

    return consumptionMap, nil
}

// 获取预缴费余额映射
func (s *ReconciliationService) getPrepaidBalanceMap(userID uint, year, month string) (map[string]PrepaidData, error) {
    // 获取该用户所有预缴费记录
    allRecords, err := s.prepaidService.GetRecords(userID, "", "")
    if err != nil {
        return nil, err
    }

    prepaidMap := make(map[string]PrepaidData)

    // 计算每个公司的余额
    for _, record := range allRecords {
        // 累加预缴费金额
        prepaidMap[record.CompanyName].Balance += record.Amount
        prepaidMap[record.CompanyName].Times += record.Times
    }

    // 减去已消费金额（截至对账月份）
    monthStr := fmt.Sprintf("%s-%s", year, month)
    consumptionRecords, err := s.parkingService.GetRecords(userID, monthStr, "")
    if err != nil {
        return nil, err
    }

    for _, record := range consumptionRecords {
        if data, ok := prepaidMap[record.CompanyName]; ok {
            data.Balance -= record.Amount
            data.Times -= record.ConsumptionTimes
            prepaidMap[record.CompanyName] = data
        }
    }

    return prepaidMap, nil
}

// 获取代缴映射
func (s *ReconciliationService) getAgencyMapping(userID uint, year, month string) map[string]models.AgencyMapping {
    // 从预缴费记录中查找缴费公司 ≠ 消费公司的情况
    monthStr := fmt.Sprintf("%s-%s", year, month)
    records, _ := s.prepaidService.GetRecords(userID, monthStr, "")

    agencyMap := make(map[string]models.AgencyMapping)

    for _, record := range records {
        if record.PaymentCompany != "" && record.PaymentCompany != record.CompanyName {
            agencyMap[record.CompanyName] = models.AgencyMapping{
                PaymentCompany:   record.PaymentCompany,
                ConsumptionCompany: record.CompanyName,
            }
        }
    }

    return agencyMap
}

// 保存快照
func (s *ReconciliationService) saveSnapshots(userID uint, year, month string, results []models.ReconciliationResult, snapshotTime time.Time) error {
    return s.db.DB.Transaction(func(tx *gorm.DB) error {
        for _, result := range results {
            snapshot := models.ReconciliationSnapshot{
                UserID:            userID,
                Year:              year,
                Month:             month,
                CompanyName:       result.CompanyName,
                PrepaidBalance:    result.PrepaidBalance,
                PrepaidTimes:      result.PrepaidTimes,
                ConsumptionAmount: result.ConsumptionAmount,
                ConsumptionTimes:  result.ConsumptionTimes,
                FinalBalance:      result.FinalBalance,
                IsNegative:        result.IsNegative,
                IsAgency:          result.IsAgency,
                SnapshotTime:      snapshotTime,
                AlertCreated:      result.IsNegative, // 负值时标记已创建告警
            }

            // 使用 ON CONFLICT 更新
            err := tx.Clauses(clause.OnConflict{
                Columns: []clause.Column{
                    {Name: "user_id"},
                    {Name: "year"},
                    {Name: "month"},
                    {Name: "company_name"},
                },
                DoUpdates: clause.Assignments(map[string]interface{}{
                    "prepaid_balance":     snapshot.PrepaidBalance,
                    "prepaid_times":       snapshot.PrepaidTimes,
                    "consumption_amount":  snapshot.ConsumptionAmount,
                    "consumption_times":   snapshot.ConsumptionTimes,
                    "final_balance":       snapshot.FinalBalance,
                    "is_negative":         snapshot.IsNegative,
                    "is_agency":           snapshot.IsAgency,
                    "snapshot_time":       snapshot.SnapshotTime,
                    "alert_created":       snapshot.AlertCreated,
                }),
            }).Create(&snapshot)

            if err.Error != nil {
                return err.Error
            }
        }
        return nil
    })
}

// 检查是否已创建告警
func (s *ReconciliationService) hasAlertCreated(userID uint, year, month, companyName string) (bool, error) {
    var count int64
    err := s.db.DB.Model(&models.ReconciliationSnapshot{}).
        Where("user_id = ? AND year = ? AND month = ? AND company_name = ? AND alert_created = true",
            userID, year, month, companyName).
        Count(&count).Error

    return count > 0, err
}

// 获取历史对账记录
func (s *ReconciliationService) GetHistory(userID uint, year, month string) ([]models.ReconciliationSnapshot, error) {
    var snapshots []models.ReconciliationSnapshot
    err := s.db.DB.Where("user_id = ? AND year = ? AND month = ?", userID, year, month).
        Order("company_name").Find(&snapshots).Error
    return snapshots, err
}

// ConsumptionData 消费数据
type ConsumptionData struct {
    Amount float64
    Times  int
}

// PrepaidData 预缴费数据
type PrepaidData struct {
    Balance float64
    Times   int
}
```

### 3. 告警服务扩展 (internal/services/alert.go)

```go
package services

import (
    "SmartReconcile/internal/models"
    "SmartReconcile/internal/storage"
    "time"
)

// AlertService 告警服务
type AlertService struct {
    db *storage.DatabaseManager
}

// AlertRequest 告警创建请求
type AlertRequest struct {
    Title   string
    Message string
    Type    models.AlertType
}

func NewAlertService(db *storage.DatabaseManager) *AlertService {
    return &AlertService{db: db}
}

// CreateAlert 创建告警
func (s *AlertService) CreateAlert(userID uint, req AlertRequest) error {
    alert := models.SystemAlert{
        UserID:    userID,
        Title:     req.Title,
        Message:   req.Message,
        Type:      req.Type,
        Time:      time.Now(),
        Status:    models.AlertStatusPending,
        Source:    "reconciliation",
    }

    return s.db.DB.Create(&alert).Error
}

// GetPendingAlerts 获取待处理告警
func (s *AlertService) GetPendingAlerts(userID uint) ([]models.SystemAlert, error) {
    var alerts []models.SystemAlert
    err := s.db.DB.Where("user_id = ? AND status = ?", userID, models.AlertStatusPending).
        Order("time DESC").Find(&alerts).Error
    return alerts, err
}

// MarkAsResolved 标记为已解决
func (s *AlertService) MarkAsResolved(id uint, userID uint) error {
    return s.db.DB.Model(&models.SystemAlert{}).
        Where("id = ? AND user_id = ?", id, userID).
        Update("status", models.AlertStatusResolved).Error
}

// GetUnreadCount 获取未读数量
func (s *AlertService) GetUnreadCount(userID uint) (int64, error) {
    var count int64
    err := s.db.DB.Model(&models.SystemAlert{}).
        Where("user_id = ? AND status = ?", userID, models.AlertStatusPending).
        Count(&count).Error
    return count, err
}
```

### 4. Handler层 (internal/handlers/reconciliation_handler.go)

```go
package handlers

import (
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

// PerformReconciliation 执行对账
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

    results, err := h.service.PerformReconciliation(userID, req.Year, req.Month)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, gin.H{"data": results})
}

// GetHistory 获取历史对账记录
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
```

---

## 🎨 前端实现

### 1. 类型定义 (frontend/types.ts)

```typescript
// 对账结果
export interface ReconciliationResult {
  company_name: string;
  prepaid_balance: number;
  consumption_amount: number;
  final_balance: number;
  is_negative: boolean;
  is_agency: boolean;
  prepaid_times: number;
  consumption_times: number;
}

// 对账请求
export interface ReconciliationRequest {
  year: string;
  month: string;
}

// 对账快照
export interface ReconciliationSnapshot {
  id: number;
  user_id: number;
  year: string;
  month: string;
  company_name: string;
  prepaid_balance: number;
  prepaid_times: number;
  consumption_amount: number;
  consumption_times: number;
  final_balance: number;
  is_negative: boolean;
  is_agency: boolean;
  snapshot_time: string;
  alert_created: boolean;
  created_at: string;
  updated_at: string;
}
```

### 2. 服务接口 (frontend/services/interfaces/reconciliation.ts)

```typescript
import { ReconciliationResult, ReconciliationSnapshot } from '../../types';

export interface IReconciliationService {
  /**
   * 执行对账
   * @param year 年份
   * @param month 月份
   */
  performReconciliation(year: string, month: string): Promise<ReconciliationResult[]>;

  /**
   * 获取历史对账记录
   * @param year 年份
   * @param month 月份
   */
  getHistory(year: string, month: string): Promise<ReconciliationSnapshot[]>;
}
```

### 3. 服务实现 (frontend/services/impl/reconciliation.ts)

```typescript
import { IReconciliationService } from '../interfaces/reconciliation';
import { ReconciliationResult, ReconciliationSnapshot } from '../../types';
import {
  PerformReconciliation,
  GetReconciliationHistory
} from '../../wailsjs/go/main/App';

export class ReconciliationServiceImpl implements IReconciliationService {

  async performReconciliation(year: string, month: string): Promise<ReconciliationResult[]> {
    try {
      console.log('[ReconciliationService] Performing reconciliation:', year, month);
      const result = await PerformReconciliation(year, month);
      return result;
    } catch (error) {
      console.error('对账失败:', error);
      throw new Error(`对账失败: ${error}`);
    }
  }

  async getHistory(year: string, month: string): Promise<ReconciliationSnapshot[]> {
    try {
      const result = await GetReconciliationHistory(year, month);
      return result;
    } catch (error) {
      console.error('获取历史记录失败:', error);
      return [];
    }
  }
}
```

### 4. 对账管理页面 (frontend/pages/Reconciliation.tsx)

```tsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Chip,
  Alert,
  Stack,
  IconButton,
  Tooltip,
} from '@mui/material';
import { Refresh as RefreshIcon, History as HistoryIcon } from '@mui/icons-material';
import { useService } from '../hooks/useService';
import { ReconciliationResult } from '../types';

export const ReconciliationPage: React.FC = () => {
  const reconciliationService = useService('reconciliation');

  const [year, setYear] = useState<string>(new Date().getFullYear().toString());
  const [month, setMonth] = useState<string>((new Date().getMonth() + 1).toString().padStart(2, '0'));
  const [results, setResults] = useState<ReconciliationResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 执行对账
  const handleReconcile = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await reconciliationService.performReconciliation(year, month);
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '对账失败');
    } finally {
      setLoading(false);
    }
  };

  // 格式化金额
  const formatAmount = (amount: number) => {
    return amount.toFixed(2);
  };

  // 获取状态颜色
  const getStatusColor = (isNegative: boolean, balance: number) => {
    if (isNegative) return 'error';
    if (balance === 0) return 'warning';
    return 'success';
  };

  // 获取状态标签
  const getStatusLabel = (isNegative: boolean, isAgency: boolean) => {
    if (isNegative) return '欠费';
    if (isAgency) return '代缴';
    return '正常';
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* 标题 */}
      <Typography variant="h4" gutterBottom>
        对账管理
      </Typography>

      {/* 控制栏 */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            label="年份"
            type="number"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            size="small"
            sx={{ width: 120 }}
            inputProps={{ min: 2020, max: 2099 }}
          />

          <TextField
            label="月份"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            size="small"
            sx={{ width: 100 }}
            select
            SelectProps={{ native: true }}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={(i + 1).toString().padStart(2, '0')}>
                {(i + 1).toString().padStart(2, '0')}
              </option>
            ))}
          </TextField>

          <Button
            variant="contained"
            onClick={handleReconcile}
            disabled={loading}
            startIcon={<RefreshIcon />}
          >
            {loading ? '对账中...' : '执行对账'}
          </Button>

          <Button
            variant="outlined"
            startIcon={<HistoryIcon />}
            onClick={() => {/* TODO: 查看历史 */}}
          >
            历史记录
          </Button>
        </Stack>
      </Paper>

      {/* 错误提示 */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* 结果表格 */}
      {results.length > 0 && (
        <Paper sx={{ mt: 2 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>消费公司</TableCell>
                  <TableCell align="right">预缴费余额</TableCell>
                  <TableCell align="right">消费金额</TableCell>
                  <TableCell align="right">最终余额</TableCell>
                  <TableCell align="center">状态</TableCell>
                  <TableCell align="center">预缴次数</TableCell>
                  <TableCell align="center">消费次数</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {results.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        {row.company_name}
                        {row.is_agency && (
                          <Chip label="代缴" size="small" color="info" variant="outlined" />
                        )}
                      </Stack>
                    </TableCell>
                    <TableCell align="right">{formatAmount(row.prepaid_balance)}</TableCell>
                    <TableCell align="right">{formatAmount(row.consumption_amount)}</TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        fontWeight: 'bold',
                        color: row.is_negative ? 'error.main' : 'success.main'
                      }}
                    >
                      {formatAmount(row.final_balance)}
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={getStatusLabel(row.is_negative, row.is_agency)}
                        color={getStatusColor(row.is_negative, row.final_balance)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">{row.prepaid_times}</TableCell>
                    <TableCell align="center">{row.consumption_times}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* 空状态 */}
      {results.length === 0 && !loading && !error && (
        <Paper sx={{ p: 4, mt: 2, textAlign: 'center' }}>
          <Typography color="text.secondary">
            请选择年月并点击"执行对账"开始对账
          </Typography>
        </Paper>
      )}
    </Box>
  );
};
```

---

## 🔗 API接口定义

### 后端API (Go)

```go
// App.go 中添加

// PerformReconciliation 执行对账
func (a *App) PerformReconciliation(year, month string) ([]models.ReconciliationResult, error) {
    return a.reconciliationService.PerformReconciliation(a.userID, year, month)
}

// GetReconciliationHistory 获取对账历史
func (a *App) GetReconciliationHistory(year, month string) ([]models.ReconciliationSnapshot, error) {
    return a.reconciliationService.GetHistory(a.userID, year, month)
}
```

### 前端API (TypeScript)

```typescript
// wailsjs/go/main/App.d.ts
export function PerformReconciliation(arg1:string,arg2:string):Promise<models.ReconciliationResult[]>;
export function GetReconciliationHistory(arg1:string,arg2:string):Promise<models.ReconciliationSnapshot[]>;

// wailsjs/go/main/App.js
export function PerformReconciliation(arg1, arg2) {
  return window.go.main.App.PerformReconciliation(arg1, arg2);
}

export function GetReconciliationHistory(arg1, arg2) {
  return window.go.main.App.GetReconciliationHistory(arg1, arg2);
}
```

---

## 📱 UI交互流程

### 1. 主页面流程
```
用户进入对账管理页面
    ↓
显示年月选择器（默认当前年月）
    ↓
用户点击"执行对账"按钮
    ↓
显示加载状态
    ↓
后端执行对账计算
    ↓
前端展示对账结果表格
    ↓
负值余额红色高亮显示
    ↓
如有新告警，右上角小喇叭显示未读数
```

### 2. 告警处理流程
```
对账发现负值余额
    ↓
检查该月是否已创建告警
    ↓
如未创建，生成告警记录
    ↓
告警状态为"待处理"
    ↓
用户点击右上角小喇叭
    ↓
显示告警列表
    ↓
用户可标记为"已解决"
    ↓
告警状态更新，不再显示在未读中
```

### 3. 代缴处理流程
```
预缴费记录: 缴费公司=A, 消费公司=B
    ↓
对账时识别为代缴
    ↓
显示时显示消费公司B
    ↓
标记为"代缴"标签
    ↓
余额计算使用A的预缴费
```

---

## 🎯 性能优化

### 1. 数据库查询优化
- 使用复合索引加速查询
- 批量查询代替循环查询
- 使用缓存避免重复计算

### 2. 前端优化
- 虚拟滚动（如果数据量大）
- 懒加载历史记录
- 防抖处理按钮点击

### 3. 事务处理
- 对账计算使用事务
- 快照保存使用事务
- 失败自动回滚

---

## 📊 数据示例

### 输入数据
```
预缴费记录:
- 公司A: 余额 1000元, 10次
- 公司B: 余额 500元, 5次
- 公司C: 余额 0元, 0次

消费记录(2026-01):
- 公司A: 消费 300元, 3次
- 公司B: 消费 600元, 6次
- 公司C: 消费 200元, 2次

代缴记录:
- 缴费公司: 公司D, 消费公司: 公司E, 金额: 150元
```

### 对账结果
```
1. 公司A: 余额 700元 (正常)
2. 公司B: 余额 -100元 (欠费) → 触发告警
3. 公司C: 余额 -200元 (欠费) → 触发告警
4. 公司E: 余额 -150元 (欠费, 代缴) → 触发告警
```

### 快照记录
```
快照时间: 2026-01-07 21:30:00
记录:
- 2026-01-07 21:30:00, 公司A, 700, false, false
- 2026-01-07 21:30:00, 公司B, -100, true, false
- 2026-01-07 21:30:00, 公司C, -200, true, false
- 2026-01-07 21:30:00, 公司E, -150, true, true
```

---

## ⚠️ 注意事项

### 1. 代缴处理
- 预缴费记录必须包含 `payment_company` 字段
- 如果没有该字段，默认 `payment_company = company_name`
- 对账时需要手动维护代缴映射关系

### 2. 快照机制
- 每次对账都会保存快照
- 相同年月公司会覆盖旧快照
- 用于追溯历史和避免跨月对账异常

### 3. 告警去重
- 通过 `alert_created` 字段标记
- 同一月份同一公司只告警一次
- 用户可手动标记为已解决

### 4. 余额计算
- 预缴费余额 = 总预缴 - 总消费（截至对账月）
- 最终余额 = 预缴费余额 - 当月消费
- 负值表示欠费

---

## 🔄 集成步骤

### 1. 数据库迁移
```sql
-- 创建对账快照表
CREATE TABLE reconciliation_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    year TEXT(4) NOT NULL,
    month TEXT(2) NOT NULL,
    company_name TEXT(100) NOT NULL,
    prepaid_balance REAL NOT NULL DEFAULT 0,
    prepaid_times INTEGER NOT NULL DEFAULT 0,
    consumption_amount REAL NOT NULL DEFAULT 0,
    consumption_times INTEGER NOT NULL DEFAULT 0,
    final_balance REAL NOT NULL DEFAULT 0,
    is_negative INTEGER NOT NULL DEFAULT 0,
    is_agency INTEGER NOT NULL DEFAULT 0,
    snapshot_time DATETIME NOT NULL,
    alert_created INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    UNIQUE(user_id, year, month, company_name)
);

CREATE INDEX idx_recon_user_month ON reconciliation_snapshots(user_id, year, month);
CREATE INDEX idx_recon_company ON reconciliation_snapshots(company_name);
```

### 2. 服务初始化 (app.go)
```go
// 初始化服务
a.reconciliationService = services.NewReconciliationService(
    a.db,
    a.prepaidParkingService,
    a.parkingFeeService,
    a.companyService,
    a.alertService,
)
```

### 3. 路由注册 (main.go)
```go
// 注册对账处理器
reconciliationHandler := handlers.NewReconciliationHandler(a.reconciliationHandler)
reconciliationHandler.RegisterRoutes(apiGroup)
```

### 4. 前端路由 (App.tsx)
```typescript
{
  path: '/reconciliation',
  element: <ReconciliationPage />,
  name: '对账管理',
  icon: <CalculateIcon />
}
```

### 5. 侧边栏修复 (Layout.tsx)
```typescript
// 修改菜单项
{
  name: '对账管理',
  path: '/reconciliation',  // 从 '/statements' 改为 '/reconciliation'
  icon: <CalculateIcon />
}
```

---

## 📝 测试用例

### 测试场景1: 正常对账
- 预缴费: 1000元
- 消费: 300元
- 预期: 余额 700元, 状态正常

### 测试场景2: 欠费对账
- 预缴费: 500元
- 消费: 600元
- 预期: 余额 -100元, 触发告警, 红色高亮

### 测试场景3: 代缴对账
- 缴费公司A: 800元
- 消费公司B: 300元
- 预期: 显示公司B, 标记代缴, 余额 500元

### 测试场景4: 无预缴费
- 预缴费: 0元
- 消费: 200元
- 预期: 余额 -200元, 触发告警

### 测试场景5: 重复对账
- 同一月份重复点击对账
- 预期: 快照更新, 告警不重复创建

---

## 📚 相关文档

- [10_prepaid_parking.md](10_prepaid_parking.md) - 预收停车费管理
- [12_parking_fee_management.md](12_parking_fee_management.md) - 实扣停车费管理
- [11_company_auto_creation.md](11_company_auto_creation.md) - 公司自动创建

---

**设计版本**: v1.0
**创建时间**: 2026-01-07
**状态**: 待开发
