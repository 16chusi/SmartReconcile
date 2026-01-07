# 实扣停车费管理功能设计文档

> **文档版本**: v1.0
> **创建日期**: 2026-01-07
> **最后更新**: 2026-01-07
> **状态**: 🚧 设计中
> **作者**: SmartReconcile 开发团队

---

## 目录
1. [功能概述](#1-功能概述)
2. [业务场景](#2-业务场景)
3. [数据表设计](#3-数据表设计)
4. [技术实现](#4-技术实现)
5. [UI设计](#5-ui设计)
6. [核心代码](#6-核心代码)
7. [相关文件](#7-相关文件)
8. [使用流程](#8-使用流程)
9. [数据校验](#9-数据校验)

---

## 1. 功能概述

### 1.1 功能描述
实扣停车费管理功能用于导入和管理实际扣除的停车费用数据。支持Excel/CSV导入和手动创建两种方式,数据与公司管理模块关联。

### 1.2 核心特性
✅ **Excel导入** - 支持上传Excel/CSV文件
✅ **月份绑定** - 上传时选择年月,与文件数据绑定
✅ **重复处理** - 同月份数据自动清理后重新导入
✅ **公司关联** - 自动关联公司管理模块
✅ **手动创建** - 抽屉式表单,支持批量添加
✅ **数据校验** - 严格的格式和数据验证
✅ **实时同步** - 直接操作数据库,无需HTTP接口

---

## 2. 业务场景

### 2.1 场景示例

**场景1: Excel批量导入**
```
1. 用户进入"实扣停车费管理"页面
2. 点击"导入Excel"按钮
3. 选择消费月份: 2025-11
4. 选择Excel文件(含消费公司、月份、次数、金额)
5. 系统校验数据格式
6. 检查该月份是否已存在数据
   - 存在: 清理旧数据
   - 不存在: 直接导入
7. 自动关联公司ID(根据公司名称)
8. 保存到 parking_fee_records 表
9. 显示导入结果
```

**场景2: 手动创建单条记录**
```
1. 用户点击"手动创建"按钮
2. 弹出抽屉表单
3. 选择/输入消费公司(支持搜索)
4. 选择消费月份
5. 填写消费次数和金额
6. 点击"添加"保存
7. 可继续添加多条记录
8. 点击"完成"关闭抽屉
```

**场景3: 手动创建多条记录**
```
1. 打开手动创建抽屉
2. 填写第一条记录
3. 点击"继续添加"按钮
4. 表单清空,填写第二条
5. 重复操作
6. 点击"完成"批量保存
```

### 2.2 数据来源
- **Excel/CSV**: 用户上传的文件
- **手动输入**: 用户通过表单输入
- **公司关联**: 从 `companies` 表查询

---

## 3. 数据表设计

### 3.1 parking_fee_records 表

```go
type ParkingFeeRecord struct {
    ID              uint      `gorm:"primaryKey" json:"id"`
    UserID          uint      `gorm:"index;not null" json:"user_id"`           // 用户ID
    CompanyID       *uint     `gorm:"index" json:"company_id"`                // 关联公司ID(可为空)
    CompanyName     string    `gorm:"size:100" json:"company_name"`           // 消费公司名称
    ConsumptionMonth string   `gorm:"size:7;index" json:"consumption_month"`  // 消费月份(2025-11)
    ConsumptionTimes int      `gorm:"default:0" json:"consumption_times"`     // 消费次数
    Amount          float64   `gorm:"type:decimal(10,2)" json:"amount"`       // 消费金额
    CreatedAt       time.Time `json:"created_at"`
    UpdatedAt       time.Time `json:"updated_at"`
}
```

### 3.2 字段说明

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| user_id | uint | ✅ | 用户ID,数据隔离 |
| company_id | *uint | ❌ | 关联公司ID,可为空 |
| company_name | string | ✅ | 消费公司名称 |
| consumption_month | string | ✅ | 消费月份,格式: YYYY-MM |
| consumption_times | int | ✅ | 消费次数 |
| amount | float64 | ✅ | 消费金额 |
| created_at | time.Time | - | 创建时间 |
| updated_at | time.Time | - | 更新时间 |

### 3.3 索引设计
```sql
-- 主键索引
PRIMARY KEY (id)

-- 用户隔离索引
INDEX idx_user_id (user_id)

-- 月份查询索引
INDEX idx_consumption_month (consumption_month)

-- 公司关联索引
INDEX idx_company_id (company_id)

-- 联合索引(用户+月份)
INDEX idx_user_month (user_id, consumption_month)
```

### 3.4 关系图
```
users
  └─┬─ parking_fee_records
    │
companies ───┘
```

---

## 4. 技术实现

### 4.1 架构设计

```
┌─────────────────────────────────────────────────────────────┐
│                    导入/创建流程                             │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ 1. ParkingFeeHandler                                         │
│    - 处理Excel导入请求                                       │
│    - 处理手动创建请求                                        │
│    - 调用Service层                                           │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. ParkingFeeService                                         │
│    - Excel解析(ParkingFeeParser)                            │
│    - 数据校验(Validation)                                    │
│    - 公司关联查找/创建                                       │
│    - 重复数据清理                                            │
│    - 批量保存                                                │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. Repository                                                │
│    - 数据库操作                                              │
│    - 事务管理                                                │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 导入流程

```go
// 伪代码
func ImportParkingFee(userID uint, month string, fileData []byte) error {
    // 1. 解析Excel
    records := parser.ParseExcel(fileData)

    // 2. 数据校验
    for _, record := range records {
        if err := validate(record); err != nil {
            return err
        }
    }

    // 3. 开启事务
    tx := db.Begin()

    // 4. 清理旧数据(如果存在)
    tx.Where("user_id = ? AND consumption_month = ?", userID, month).
       Delete(&models.ParkingFeeRecord{})

    // 5. 批量导入
    for _, record := range records {
        // 查找或创建公司
        company := companyService.FindOrCreate(userID, record.CompanyName)

        feeRecord := models.ParkingFeeRecord{
            UserID:            userID,
            CompanyID:         &company.ID,
            CompanyName:       record.CompanyName,
            ConsumptionMonth:  month,
            ConsumptionTimes:  record.Times,
            Amount:            record.Amount,
        }
        tx.Create(&feeRecord)
    }

    // 6. 提交事务
    return tx.Commit()
}
```

### 4.3 手动创建流程

```go
// 伪代码
func CreateManualRecord(userID uint, req CreateRequest) error {
    // 1. 查找或创建公司
    company := companyService.FindOrCreate(userID, req.CompanyName)

    // 2. 创建记录
    record := models.ParkingFeeRecord{
        UserID:            userID,
        CompanyID:         &company.ID,
        CompanyName:       req.CompanyName,
        ConsumptionMonth:  req.Month,
        ConsumptionTimes:  req.Times,
        Amount:            req.Amount,
    }

    return db.Create(&record).Error
}

// 批量创建
func BatchCreateRecords(userID uint, reqs []CreateRequest) error {
    return db.Transaction(func(tx *gorm.DB) error {
        for _, req := range reqs {
            if err := CreateManualRecord(userID, req); err != nil {
                return err
            }
        }
        return nil
    })
}
```

---

## 5. UI设计

### 5.1 主页面布局

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 实扣停车费管理                                                               │
├─────────────────────────────────────────────────────────────────────────────┤
│ [导入Excel] [手动创建] [导出] [删除]                                        │
│                                                                             │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ 筛选: 月份: [2025-11 ▼]  公司: [输入搜索关键词...]                      │ │
│ │ 说明: 公司支持模糊检索,输入关键词实时过滤                                │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ 统计: 总公司数: 8  总金额: ¥25,000.00                                   │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ ┌─────────────┬──────┬──────┬──────┬──────┬──────┬──────┬──────┬─────┐ │ │
│ │ │ 公司名      │ 1月  │ 2月  │ 3月  │ ...  │ 11月 │ 12月 │ 合计 │操作 │ │ │
│ │ ├─────────────┼──────┼──────┼──────┼──────┼──────┼──────┼──────┼─────┤ │ │
│ │ │ 亨通集团    │ 0    │ 0    │ 0    │ ...  │ 5000 │ 0    │ 5000 │[编辑]│ │ │
│ │ │ 万达广场    │ 0    │ 0    │ 0    │ ...  │ 2500 │ 0    │ 2500 │[编辑]│ │ │
│ │ │ 海底捞      │ 0    │ 0    │ 0    │ ...  │ 1500 │ 0    │ 1500 │[编辑]│ │ │
│ │ └─────────────┴──────┴──────┴──────┴──────┴──────┴──────┴──────┴─────┘ │ │
│ │ 说明: 公司名和合计列固定,月份列可横向滚动查看                            │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 5.2 Excel导入流程

```
步骤1: 选择月份
┌─────────────────────────────────┐
│ 选择消费月份                     │
│ [2025-11 ▼]                     │
│                                 │
│ [下一步] [取消]                  │
└─────────────────────────────────┘

步骤2: 上传文件
┌─────────────────────────────────┐
│ 上传Excel/CSV文件               │
│                                 │
│  ┌───────────────────────────┐  │
│  │ 拖拽文件到此处或点击选择   │  │
│  │ 支持 .xlsx, .xls, .csv    │  │
│  └───────────────────────────┘  │
│                                 │
│ [开始导入] [取消]               │
└─────────────────────────────────┘

步骤3: 预览和确认
┌─────────────────────────────────┐
│ 数据预览 (发现 3 条记录)        │
│                                 │
│ 消费公司 | 次数 | 金额           │
│ 亨通集团 | 10   | 5000.00       │
│ 万达广场 | 5    | 2500.00       │
│ 海底捞   | 3    | 1500.00       │
│                                 │
│ 该月份已存在数据,将被清理       │
│                                 │
│ [确认导入] [返回]               │
└─────────────────────────────────┘
```

### 5.3 手动创建抽屉

```
┌──────────────────────────────────────────────┐
│ 手动创建实扣记录                    [×关闭]   │
├──────────────────────────────────────────────┤
│                                              │
│ 消费公司: [亨通集团 ▼ 搜索/输入]            │
│ 消费月份: [2025-11 ▼]                       │
│ 消费次数: [10      ]                        │
│ 消费金额: [5000.00 ]                        │
│                                              │
│ [添加] [继续添加] [完成]                    │
│                                              │
│ ┌────────────────────────────────────────┐ │
│ │ 已添加记录 (3条)                       │ │
│ │ 1. 亨通集团 2025-11 10次 ¥5,000.00     │ │
│ │ 2. 万达广场 2025-11 5次  ¥2,500.00     │ │
│ │ 3. 海底捞   2025-11 3次  ¥1,500.00     │ │
│ └────────────────────────────────────────┘ │
└──────────────────────────────────────────────┘
```

---

## 6. 核心代码

### 6.1 模型定义

**文件**: `internal/models/parking_fee.go`

```go
package models

import "time"

// ParkingFeeRecord 实扣停车费记录
type ParkingFeeRecord struct {
    ID                uint      `gorm:"primaryKey" json:"id"`
    UserID            uint      `gorm:"index;not null" json:"user_id"`
    CompanyID         *uint     `gorm:"index" json:"company_id"`
    CompanyName       string    `gorm:"size:100" json:"company_name"`
    ConsumptionMonth  string    `gorm:"size:7;index" json:"consumption_month"`
    ConsumptionTimes  int       `gorm:"default:0" json:"consumption_times"`
    Amount            float64   `gorm:"type:decimal(10,2)" json:"amount"`
    CreatedAt         time.Time `json:"created_at"`
    UpdatedAt         time.Time `json:"updated_at"`
}

func (ParkingFeeRecord) TableName() string {
    return "parking_fee_records"
}
```

### 6.2 Handler层

**文件**: `internal/handlers/parking_fee_handler.go`

```go
package handlers

import (
    "SmartReconcile/internal/models"
    "SmartReconcile/internal/services"
    "SmartReconcile/internal/storage"
    "fmt"
)

type ParkingFeeHandler struct {
    service *services.ParkingFeeService
}

func NewParkingFeeHandler(db *storage.DatabaseManager) *ParkingFeeHandler {
    companyService := services.NewCompanyService(db)
    return &ParkingFeeHandler{
        service: services.NewParkingFeeService(db, companyService),
    }
}

// ImportExcel 导入Excel文件
func (h *ParkingFeeHandler) ImportExcel(userID uint, month string, fileData []byte) error {
    return h.service.ImportExcel(userID, month, fileData)
}

// CreateManual 手动创建单条记录
func (h *ParkingFeeHandler) CreateManual(userID uint, req services.CreateFeeRequest) error {
    return h.service.CreateManual(userID, req)
}

// BatchCreate 批量创建记录
func (h *ParkingFeeHandler) BatchCreate(userID uint, reqs []services.CreateFeeRequest) error {
    return h.service.BatchCreate(userID, reqs)
}

// GetRecords 获取记录列表
func (h *ParkingFeeHandler) GetRecords(userID uint, month string, companyName string) ([]models.ParkingFeeRecord, error) {
    return h.service.GetRecords(userID, month, companyName)
}

// DeleteRecord 删除记录
func (h *ParkingFeeHandler) DeleteRecord(userID uint, id uint) error {
    return h.service.DeleteRecord(userID, id)
}

// GetSummary 获取汇总数据
func (h *ParkingFeeHandler) GetSummary(userID uint, month string) (map[string]interface{}, error) {
    return h.service.GetSummary(userID, month)
}

// GetCompanyMonthlySummary 获取公司维度的月度汇总
func (h *ParkingFeeHandler) GetCompanyMonthlySummary(userID uint, year string) ([]map[string]interface{}, error) {
    return h.service.GetCompanyMonthlySummary(userID, year)
}

// BatchUpdate 批量更新记录
func (h *ParkingFeeHandler) BatchUpdate(userID uint, reqs []services.CreateFeeRequest) error {
    return h.service.BatchUpdate(userID, reqs)
}

// DeleteByCompany 删除某公司的所有记录
func (h *ParkingFeeHandler) DeleteByCompany(userID uint, companyName string) error {
    return h.service.DeleteByCompany(userID, companyName)
}
```

### 6.3 Service层

**文件**: `internal/services/parking_fee_service.go`

```go
package services

import (
    "SmartReconcile/internal/models"
    "SmartReconcile/internal/storage"
    "bytes"
    "encoding/csv"
    "errors"
    "fmt"
    "github.com/xuri/excelize/v2"
    "strconv"
    "strings"
)

type ParkingFeeService struct {
    db             *storage.DatabaseManager
    companyService *CompanyService
}

type CreateFeeRequest struct {
    CompanyName      string  `json:"company_name"`
    ConsumptionMonth string  `json:"consumption_month"`
    ConsumptionTimes int     `json:"consumption_times"`
    Amount           float64 `json:"amount"`
}

type ExcelRecord struct {
    CompanyName      string
    ConsumptionMonth string
    ConsumptionTimes int
    Amount           float64
}

func NewParkingFeeService(db *storage.DatabaseManager, companyService *CompanyService) *ParkingFeeService {
    return &ParkingFeeService{
        db:             db,
        companyService: companyService,
    }
}

// ImportExcel 导入Excel/CSV
func (s *ParkingFeeService) ImportExcel(userID uint, month string, fileData []byte) error {
    // 检查文件类型
    var records []ExcelRecord

    if bytes.HasSuffix(fileData, []byte(".xlsx")) || bytes.HasSuffix(fileData, []byte(".xls")) {
        records = s.parseExcel(fileData)
    } else if bytes.HasSuffix(fileData, []byte(".csv")) {
        records = s.parseCSV(fileData)
    } else {
        return errors.New("不支持的文件格式")
    }

    if len(records) == 0 {
        return errors.New("文件中没有有效数据")
    }

    // 校验数据
    for _, record := range records {
        if err := s.validateRecord(record); err != nil {
            return fmt.Errorf("数据校验失败: %v", err)
        }
    }

    // 开启事务
    tx := s.db.DB.Begin()

    // 清理旧数据
    tx.Where("user_id = ? AND consumption_month = ?", userID, month).
       Delete(&models.ParkingFeeRecord{})

    // 批量导入
    for _, record := range records {
        // 查找或创建公司
        company, err := s.companyService.FindOrCreate(userID, record.CompanyName)
        if err != nil {
            tx.Rollback()
            return fmt.Errorf("创建公司失败: %v", err)
        }

        feeRecord := models.ParkingFeeRecord{
            UserID:            userID,
            CompanyID:         &company.ID,
            CompanyName:       record.CompanyName,
            ConsumptionMonth:  month,
            ConsumptionTimes:  record.Times,
            Amount:            record.Amount,
        }

        if err := tx.Create(&feeRecord).Error; err != nil {
            tx.Rollback()
            return err
        }
    }

    return tx.Commit().Error
}

// CreateManual 手动创建
func (s *ParkingFeeService) CreateManual(userID uint, req CreateFeeRequest) error {
    // 查找或创建公司
    company, err := s.companyService.FindOrCreate(userID, req.CompanyName)
    if err != nil {
        return fmt.Errorf("创建公司失败: %v", err)
    }

    record := models.ParkingFeeRecord{
        UserID:            userID,
        CompanyID:         &company.ID,
        CompanyName:       req.CompanyName,
        ConsumptionMonth:  req.ConsumptionMonth,
        ConsumptionTimes:  req.ConsumptionTimes,
        Amount:            req.Amount,
    }

    return s.db.DB.Create(&record).Error
}

// BatchCreate 批量创建
func (s *ParkingFeeService) BatchCreate(userID uint, reqs []CreateFeeRequest) error {
    return s.db.DB.Transaction(func(tx *gorm.DB) error {
        for _, req := range reqs {
            company, err := s.companyService.FindOrCreate(userID, req.CompanyName)
            if err != nil {
                return err
            }

            record := models.ParkingFeeRecord{
                UserID:            userID,
                CompanyID:         &company.ID,
                CompanyName:       req.CompanyName,
                ConsumptionMonth:  req.ConsumptionMonth,
                ConsumptionTimes:  req.ConsumptionTimes,
                Amount:            req.Amount,
            }

            if err := tx.Create(&record).Error; err != nil {
                return err
            }
        }
        return nil
    })
}

// BatchUpdate 批量更新记录
func (s *ParkingFeeService) BatchUpdate(userID uint, reqs []CreateFeeRequest) error {
    return s.db.DB.Transaction(func(tx *gorm.DB) error {
        for _, req := range reqs {
            // 查找或创建公司
            company, err := s.companyService.FindOrCreate(userID, req.CompanyName)
            if err != nil {
                return err
            }

            // 查找现有记录
            var existing models.ParkingFeeRecord
            err = tx.Where("user_id = ? AND company_name = ? AND consumption_month = ?",
                userID, req.CompanyName, req.ConsumptionMonth).First(&existing).Error

            if err == nil {
                // 更新现有记录
                existing.CompanyID = &company.ID
                existing.ConsumptionTimes = req.ConsumptionTimes
                existing.Amount = req.Amount
                if err := tx.Save(&existing).Error; err != nil {
                    return err
                }
            } else {
                // 如果记录不存在,创建新记录
                record := models.ParkingFeeRecord{
                    UserID:            userID,
                    CompanyID:         &company.ID,
                    CompanyName:       req.CompanyName,
                    ConsumptionMonth:  req.ConsumptionMonth,
                    ConsumptionTimes:  req.ConsumptionTimes,
                    Amount:            req.Amount,
                }
                if err := tx.Create(&record).Error; err != nil {
                    return err
                }
            }
        }
        return nil
    })
}

// DeleteByCompany 删除某公司的所有记录
func (s *ParkingFeeService) DeleteByCompany(userID uint, companyName string) error {
    return s.db.DB.Where("user_id = ? AND company_name = ?", userID, companyName).
        Delete(&models.ParkingFeeRecord{}).Error
}

// parseExcel 解析Excel文件
func (s *ParkingFeeService) parseExcel(fileData []byte) []ExcelRecord {
    f, err := excelize.OpenReader(bytes.NewReader(fileData))
    if err != nil {
        return nil
    }
    defer f.Close()

    rows, err := f.GetRows(f.GetSheetList()[0])
    if err != nil {
        return nil
    }

    var records []ExcelRecord
    // 跳过标题行
    for i := 1; i < len(rows); i++ {
        if len(rows[i]) < 4 {
            continue
        }

        times, _ := strconv.Atoi(rows[i][2])
        amount, _ := strconv.ParseFloat(rows[i][3], 64)

        records = append(records, ExcelRecord{
            CompanyName:      rows[i][0],
            ConsumptionMonth: rows[i][1],
            Times:            times,
            Amount:           amount,
        })
    }

    return records
}

// parseCSV 解析CSV文件
func (s *ParkingFeeService) parseCSV(fileData []byte) []ExcelRecord {
    r := csv.NewReader(bytes.NewReader(fileData))
    rows, err := r.ReadAll()
    if err != nil {
        return nil
    }

    var records []ExcelRecord
    // 跳过标题行
    for i := 1; i < len(rows); i++ {
        if len(rows[i]) < 4 {
            continue
        }

        times, _ := strconv.Atoi(rows[i][2])
        amount, _ := strconv.ParseFloat(rows[i][3], 64)

        records = append(records, ExcelRecord{
            CompanyName:      rows[i][0],
            ConsumptionMonth: rows[i][1],
            Times:            times,
            Amount:           amount,
        })
    }

    return records
}

// validateRecord 校验单条记录
func (s *ParkingFeeService) validateRecord(record ExcelRecord) error {
    if record.CompanyName == "" {
        return errors.New("消费公司不能为空")
    }
    if len(record.CompanyName) > 100 {
        return errors.New("消费公司名称过长")
    }
    if record.ConsumptionMonth == "" {
        return errors.New("消费月份不能为空")
    }
    if record.Times <= 0 {
        return errors.New("消费次数必须大于0")
    }
    if record.Amount <= 0 {
        return errors.New("消费金额必须大于0")
    }
    return nil
}

// GetRecords 获取记录列表
func (s *ParkingFeeService) GetRecords(userID uint, month string, companyName string) ([]models.ParkingFeeRecord, error) {
    var records []models.ParkingFeeRecord
    query := s.db.DB.Where("user_id = ?", userID)

    if month != "" {
        query = query.Where("consumption_month = ?", month)
    }
    if companyName != "" {
        query = query.Where("company_name LIKE ?", "%"+companyName+"%")
    }

    err := query.Order("consumption_month DESC, created_at DESC").Find(&records).Error
    return records, err
}

// GetCompanyMonthlySummary 获取公司维度的月度汇总(用于表格展示)
func (s *ParkingFeeService) GetCompanyMonthlySummary(userID uint, year string) ([]map[string]interface{}, error) {
    // 查询该年份的所有记录
    var records []models.ParkingFeeRecord
    query := s.db.DB.Where("user_id = ?", userID)
    if year != "" {
        query = query.Where("consumption_month LIKE ?", year+"-%")
    }

    err := query.Order("company_name, consumption_month").Find(&records).Error
    if err != nil {
        return nil, err
    }

    // 按公司分组,聚合月份数据
    companyData := make(map[string]map[string]float64)
    companyTotals := make(map[string]float64)

    for _, record := range records {
        if companyData[record.CompanyName] == nil {
            companyData[record.CompanyName] = make(map[string]float64)
        }
        // 按月份存储金额
        month := record.ConsumptionMonth[5:] // 提取 "11" 从 "2025-11"
        companyData[record.CompanyName][month] += record.Amount
        companyTotals[record.CompanyName] += record.Amount
    }

    // 转换为列表格式
    var result []map[string]interface{}
    for companyName, monthData := range companyData {
        row := map[string]interface{}{
            "company_name": companyName,
            "total":        companyTotals[companyName],
        }
        // 添加1-12月数据
        for i := 1; i <= 12; i++ {
            monthKey := fmt.Sprintf("%02d", i)
            row[monthKey] = monthData[monthKey]
        }
        result = append(result, row)
    }

    return result, nil
}

// DeleteRecord 删除记录
func (s *ParkingFeeService) DeleteRecord(userID uint, id uint) error {
    return s.db.DB.Where("user_id = ? AND id = ?", userID, id).Delete(&models.ParkingFeeRecord{}).Error
}

// GetSummary 获取汇总
func (s *ParkingFeeService) GetSummary(userID uint, month string) (map[string]interface{}, error) {
    var totalAmount float64
    var totalCount int64

    query := s.db.DB.Model(&models.ParkingFeeRecord{}).Where("user_id = ?", userID)
    if month != "" {
        query = query.Where("consumption_month = ?", month)
    }

    query.Select("COALESCE(SUM(amount), 0), COUNT(*)").Scan(&totalAmount, &totalCount)

    return map[string]interface{}{
        "total_amount": totalAmount,
        "total_count":  totalCount,
    }, nil
}
```

### 6.4 前端服务

**文件**: `frontend/services/impl/parking_fee.ts`

```typescript
import { ParkingFeeService, CreateFeeRequest } from '../interfaces/parking_fee';
import { ParkingFeeRecord } from '../../wailsjs/go/models';
import * as backend from '../../wailsjs/go/main/App';

export class ParkingFeeServiceImpl implements ParkingFeeService {

  // 导入Excel
  async importExcel(month: string, fileData: Uint8Array): Promise<void> {
    return backend.ParkingFeeImportExcel(month, fileData);
  }

  // 手动创建单条
  async createManual(req: CreateFeeRequest): Promise<void> {
    return backend.ParkingFeeCreateManual(req);
  }

  // 批量创建
  async batchCreate(reqs: CreateFeeRequest[]): Promise<void> {
    return backend.ParkingFeeBatchCreate(reqs);
  }

  // 获取记录列表
  async getRecords(month?: string, companyName?: string): Promise<ParkingFeeRecord[]> {
    return backend.ParkingFeeGetRecords(month || '', companyName || '');
  }

  // 获取公司维度月度汇总(用于表格展示)
  async getCompanyMonthlySummary(year: string): Promise<any[]> {
    return backend.ParkingFeeGetCompanyMonthlySummary(year);
  }

  // 删除记录
  async deleteRecord(id: number): Promise<void> {
    return backend.ParkingFeeDeleteRecord(id);
  }

  // 批量更新
  async batchUpdate(reqs: CreateFeeRequest[]): Promise<void> {
    return backend.ParkingFeeBatchUpdate(reqs);
  }

  // 删除某公司的所有记录
  async deleteByCompany(companyName: string): Promise<void> {
    return backend.ParkingFeeDeleteByCompany(companyName);
  }

  // 获取汇总
  async getSummary(month?: string): Promise<{ total_amount: number; total_count: number }> {
    return backend.ParkingFeeGetSummary(month || '');
  }
}
```

**文件**: `frontend/services/interfaces/parking_fee.ts`

```typescript
export interface CreateFeeRequest {
  company_name: string;
  consumption_month: string;
  consumption_times: number;
  amount: number;
}

export interface ParkingFeeService {
  importExcel(month: string, fileData: Uint8Array): Promise<void>;
  createManual(req: CreateFeeRequest): Promise<void>;
  batchCreate(reqs: CreateFeeRequest[]): Promise<void>;
  getRecords(month?: string, companyName?: string): Promise<any[]>;
  getCompanyMonthlySummary(year: string): Promise<any[]>;
  deleteRecord(id: number): Promise<void>;
  batchUpdate(reqs: CreateFeeRequest[]): Promise<void>;
  deleteByCompany(companyName: string): Promise<void>;
  getSummary(month?: string): Promise<{ total_amount: number; total_count: number }>;
}
```

### 6.5 前端页面组件

**文件**: `frontend/pages/ParkingFee.tsx`

```typescript
import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Typography,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Drawer,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Stack,
  Chip
} from '@mui/material';
import { ParkingFeeServiceImpl } from '../services/impl/parking_fee';
import { CreateFeeRequest } from '../services/interfaces/parking_fee';

const parkingFeeService = new ParkingFeeServiceImpl();

export default function ParkingFeeManagement() {
  const [year, setYear] = useState('2025');
  const [companyFilter, setCompanyFilter] = useState('');
  const [tableData, setTableData] = useState<any[]>([]);
  const [summary, setSummary] = useState({ total_amount: 0, total_count: 0 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingEntries, setPendingEntries] = useState<CreateFeeRequest[]>([]);

  // 当前表单数据
  const [formData, setFormData] = useState({
    company_name: '',
    consumption_month: '2025-11',
    consumption_times: 0,
    amount: 0
  });

  // 加载数据
  const loadData = async () => {
    try {
      const data = await parkingFeeService.getCompanyMonthlySummary(year);
      // 模糊筛选公司
      const filtered = data.filter(row =>
        row.company_name.toLowerCase().includes(companyFilter.toLowerCase())
      );
      setTableData(filtered);

      // 获取汇总
      const sum = await parkingFeeService.getSummary(year);
      setSummary(sum);
    } catch (error) {
      console.error('加载失败:', error);
    }
  };

  useEffect(() => {
    loadData();
  }, [year, companyFilter]);

  // 导入Excel
  const handleImportExcel = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.xlsx,.xls,.csv';

    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      try {
        await parkingFeeService.importExcel(year, uint8Array);
        alert('导入成功');
        loadData();
      } catch (error: any) {
        alert(`导入失败: ${error.message}`);
      }
    };

    input.click();
  };

  // 添加到待创建列表
  const handleAddEntry = () => {
    if (!formData.company_name || formData.consumption_times <= 0 || formData.amount <= 0) {
      alert('请填写完整且有效的数据');
      return;
    }

    setPendingEntries([...pendingEntries, { ...formData }]);
    setFormData({
      company_name: '',
      consumption_month: year + '-11',
      consumption_times: 0,
      amount: 0
    });
  };

  // 批量创建
  const handleBatchCreate = async () => {
    if (pendingEntries.length === 0) {
      alert('没有待创建的记录');
      return;
    }

    try {
      await parkingFeeService.batchCreate(pendingEntries);
      alert(`成功创建 ${pendingEntries.length} 条记录`);
      setPendingEntries([]);
      setDrawerOpen(false);
      loadData();
    } catch (error: any) {
      alert(`创建失败: ${error.message}`);
    }
  };

  // 删除记录
  const handleDelete = async (companyName: string) => {
    if (!confirm(`删除 ${companyName} 的所有记录?`)) return;

    try {
      await parkingFeeService.deleteByCompany(companyName);
      alert('删除成功');
      loadData();
    } catch (error: any) {
      alert(`删除失败: ${error.message}`);
    }
  };

  // 编辑抽屉状态
  const [editDrawerOpen, setEditDrawerOpen] = useState(false);
  const [editCompanyData, setEditCompanyData] = useState<any>(null);

  // 打开编辑抽屉
  const handleEdit = async (companyName: string) => {
    try {
      // 获取该公司的所有月份记录
      const allRecords = await parkingFeeService.getRecords(undefined, companyName);
      // 按月份分组
      const monthData: any = {};
      allRecords.forEach((record: any) => {
        const month = record.consumption_month;
        monthData[month] = {
          id: record.id,
          times: record.consumption_times,
          amount: record.amount
        };
      });

      setEditCompanyData({
        company_name: companyName,
        year: year,
        months: monthData
      });
      setEditDrawerOpen(true);
    } catch (error) {
      alert('加载数据失败');
    }
  };

  // 更新编辑数据
  const handleEditChange = (month: string, field: 'times' | 'amount', value: number) => {
    setEditCompanyData((prev: any) => ({
      ...prev,
      months: {
        ...prev.months,
        [month]: {
          ...prev.months[month],
          [field]: value
        }
      }
    }));
  };

  // 保存编辑
  const handleSaveEdit = async () => {
    if (!editCompanyData) return;

    try {
      const reqs: any[] = [];

      // 遍历12个月
      for (let i = 1; i <= 12; i++) {
        const month = `${editCompanyData.year}-${String(i).padStart(2, '0')}`;
        const data = editCompanyData.months[month];

        // 有数据(次数或金额>0)就加入更新列表
        if (data && (data.times > 0 || data.amount > 0)) {
          reqs.push({
            company_name: editCompanyData.company_name,
            consumption_month: month,
            consumption_times: data.times,
            amount: data.amount
          });
        }
      }

      // 批量更新(会自动处理更新或创建)
      if (reqs.length > 0) {
        await parkingFeeService.batchUpdate(reqs);
      }

      alert('保存成功');
      setEditDrawerOpen(false);
      loadData();
    } catch (error: any) {
      alert(`保存失败: ${error.message}`);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* 标题 */}
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        实扣停车费管理
      </Typography>

      {/* 操作按钮 */}
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <Button variant="contained" onClick={handleImportExcel}>
          导入Excel
        </Button>
        <Button variant="outlined" onClick={() => setDrawerOpen(true)}>
          手动创建
        </Button>
        <Button variant="outlined" color="error">
          删除
        </Button>
      </Stack>

      {/* 筛选区域 */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <FormControl sx={{ minWidth: 120 }}>
            <InputLabel>年份</InputLabel>
            <Select
              value={year}
              label="年份"
              onChange={(e) => setYear(e.target.value)}
            >
              <MenuItem value="2025">2025</MenuItem>
              <MenuItem value="2026">2026</MenuItem>
            </Select>
          </FormControl>

          <TextField
            label="公司名称(模糊搜索)"
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            placeholder="输入关键词筛选..."
            size="small"
            sx={{ flex: 1 }}
          />
        </Stack>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          💡 公司支持模糊检索，输入关键词实时过滤
        </Typography>
      </Paper>

      {/* 统计信息 */}
      <Paper sx={{ p: 2, mb: 2, bgcolor: '#f5f5f5' }}>
        <Stack direction="row" spacing={3}>
          <Typography>总公司数: <strong>{tableData.length}</strong></Typography>
          <Typography>总金额: <strong>¥{summary.total_amount?.toFixed(2) || '0.00'}</strong></Typography>
          <Typography>总记录: <strong>{summary.total_count || 0}</strong></Typography>
        </Stack>
      </Paper>

      {/* 数据表格 - 公司维度，月份横向 */}
      <Paper sx={{ overflow: 'hidden' }}>
        <TableContainer sx={{ maxHeight: 600 }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell
                  sx={{
                    minWidth: 150,
                    position: 'sticky',
                    left: 0,
                    zIndex: 2,
                    bgcolor: 'background.paper',
                    fontWeight: 'bold'
                  }}
                >
                  公司名
                </TableCell>
                {Array.from({ length: 12 }, (_, i) => (
                  <TableCell key={i} align="center" sx={{ minWidth: 80, fontWeight: 'bold' }}>
                    {i + 1}月
                  </TableCell>
                ))}
                <TableCell
                  sx={{
                    minWidth: 100,
                    position: 'sticky',
                    right: 0,
                    zIndex: 2,
                    bgcolor: 'background.paper',
                    fontWeight: 'bold'
                  }}
                >
                  合计
                </TableCell>
                <TableCell
                  sx={{
                    minWidth: 80,
                    position: 'sticky',
                    right: 0,
                    transform: 'translateX(100px)',
                    zIndex: 2,
                    bgcolor: 'background.paper',
                    fontWeight: 'bold'
                  }}
                >
                  操作
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tableData.map((row, index) => (
                <TableRow key={index} hover>
                  <TableCell
                    sx={{
                      position: 'sticky',
                      left: 0,
                      zIndex: 1,
                      bgcolor: 'background.paper'
                    }}
                  >
                    {row.company_name}
                  </TableCell>
                  {Array.from({ length: 12 }, (_, i) => {
                    const monthKey = String(i + 1).padStart(2, '0');
                    const value = row[monthKey] || 0;
                    return (
                      <TableCell key={i} align="center">
                        {value > 0 ? `¥${value.toFixed(0)}` : '-'}
                      </TableCell>
                    );
                  })}
                  <TableCell
                    sx={{
                      position: 'sticky',
                      right: 0,
                      zIndex: 1,
                      bgcolor: 'background.paper',
                      fontWeight: 'bold'
                    }}
                  >
                    ¥{row.total?.toFixed(0) || '0'}
                  </TableCell>
                  <TableCell
                    sx={{
                      position: 'sticky',
                      right: 0,
                      transform: 'translateX(100px)',
                      zIndex: 1,
                      bgcolor: 'background.paper'
                    }}
                  >
                    <Stack direction="row" spacing={0.5}>
                      <Button size="small" onClick={() => handleEdit(row.company_name)}>
                        编辑
                      </Button>
                      <Button size="small" color="error" onClick={() => handleDelete(row.company_name)}>
                        删除
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
              {tableData.length === 0 && (
                <TableRow>
                  <TableCell colSpan={15} align="center" sx={{ py: 5 }}>
                    暂无数据
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* 手动创建抽屉 */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <Box sx={{ width: 450, p: 3 }}>
          <Typography variant="h6" gutterBottom>
            手动创建实扣记录
          </Typography>

          <Stack spacing={2} sx={{ mt: 2 }}>
            <TextField
              label="消费公司"
              value={formData.company_name}
              onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
              placeholder="输入公司名称"
              helperText="支持输入新公司或选择已有公司"
            />

            <FormControl fullWidth>
              <InputLabel>消费月份</InputLabel>
              <Select
                value={formData.consumption_month}
                label="消费月份"
                onChange={(e) => setFormData({ ...formData, consumption_month: e.target.value })}
              >
                {Array.from({ length: 12 }, (_, i) => {
                  const month = String(i + 1).padStart(2, '0');
                  return (
                    <MenuItem key={month} value={`${year}-${month}`}>
                      {year}年{month}月
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>

            <TextField
              label="消费次数"
              type="number"
              value={formData.consumption_times}
              onChange={(e) => setFormData({ ...formData, consumption_times: Number(e.target.value) })}
              inputProps={{ min: 1 }}
            />

            <TextField
              label="消费金额"
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
              inputProps={{ min: 0.01, step: 0.01 }}
              InputProps={{
                startAdornment: <Typography>¥</Typography>
              }}
            />

            <Stack direction="row" spacing={1}>
              <Button variant="contained" onClick={handleAddEntry} sx={{ flex: 1 }}>
                添加
              </Button>
              <Button variant="outlined" onClick={() => setDrawerOpen(false)}>
                完成
              </Button>
            </Stack>

            {pendingEntries.length > 0 && (
              <Paper variant="outlined" sx={{ p: 2, bgcolor: '#f9f9f9' }}>
                <Typography variant="subtitle2" gutterBottom>
                  已添加记录 ({pendingEntries.length}条)
                </Typography>
                {pendingEntries.map((entry, idx) => (
                  <Box key={idx} sx={{ mb: 1, p: 1, bgcolor: 'white', borderRadius: 1 }}>
                    <Typography variant="body2">
                      {idx + 1}. {entry.company_name} {entry.consumption_month} {entry.consumption_times}次 ¥{entry.amount.toFixed(2)}
                    </Typography>
                  </Box>
                ))}
                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleBatchCreate}
                  sx={{ mt: 1 }}
                >
                  批量保存 ({pendingEntries.length}条)
                </Button>
              </Paper>
            )}
          </Stack>
        </Box>
      </Drawer>

      {/* 编辑抽屉 - 显示12个月数据 */}
      <Drawer
        anchor="right"
        open={editDrawerOpen}
        onClose={() => setEditDrawerOpen(false)}
      >
        <Box sx={{ width: 550, p: 3 }}>
          <Typography variant="h6" gutterBottom fontWeight="bold">
            编辑公司费用: {editCompanyData?.company_name}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
            修改各月份的消费次数和金额,留空或填0表示删除该月记录
          </Typography>

          {editCompanyData && (
            <Box sx={{ mt: 2 }}>
              {/* 表头 */}
              <Box sx={{
                display: 'grid',
                gridTemplateColumns: '80px 1fr 1fr 80px',
                gap: 1,
                mb: 1,
                fontWeight: 'bold',
                color: 'text.secondary'
              }}>
                <Typography variant="caption">月份</Typography>
                <Typography variant="caption">消费次数</Typography>
                <Typography variant="caption">消费金额</Typography>
                <Typography variant="caption">状态</Typography>
              </Box>

              {/* 12个月输入框 */}
              <Box sx={{ maxHeight: 500, overflowY: 'auto' }}>
                {Array.from({ length: 12 }, (_, i) => {
                  const month = `${editCompanyData.year}-${String(i + 1).padStart(2, '0')}`;
                  const data = editCompanyData.months[month] || { times: 0, amount: 0 };
                  const hasData = data.id || (data.times > 0 || data.amount > 0);

                  return (
                    <Box key={month} sx={{
                      display: 'grid',
                      gridTemplateColumns: '80px 1fr 1fr 80px',
                      gap: 1,
                      mb: 1.5,
                      p: 1,
                      bgcolor: hasData ? '#f5f5f5' : 'transparent',
                      borderRadius: 1,
                      border: hasData ? '1px solid #e0e0e0' : '1px solid transparent'
                    }}>
                      <Typography variant="body2" sx={{ pt: 1 }}>
                        {i + 1}月
                      </Typography>

                      <TextField
                        size="small"
                        type="number"
                        value={data.times || ''}
                        onChange={(e) => handleEditChange(month, 'times', Number(e.target.value))}
                        placeholder="次数"
                        inputProps={{ min: 0 }}
                      />

                      <TextField
                        size="small"
                        type="number"
                        value={data.amount || ''}
                        onChange={(e) => handleEditChange(month, 'amount', Number(e.target.value))}
                        placeholder="金额"
                        inputProps={{ min: 0, step: 0.01 }}
                        InputProps={{
                          startAdornment: <Typography variant="caption">¥</Typography>
                        }}
                      />

                      <Typography variant="caption" sx={{ pt: 1, textAlign: 'center' }}>
                        {data.id ? '已存在' : (hasData ? '新增' : '-')}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>

              {/* 操作按钮 */}
              <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                <Button
                  variant="contained"
                  onClick={handleSaveEdit}
                  sx={{ flex: 1 }}
                >
                  保存修改
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => setEditDrawerOpen(false)}
                >
                  取消
                </Button>
              </Stack>
            </Box>
          )}
        </Box>
      </Drawer>
    </Box>
  );
}
```

## 7. 相关文件

### 7.1 后端文件

| 文件 | 类型 | 说明 |
|------|------|------|
| `internal/models/parking_fee.go` | 新增 | 实扣停车费模型 |
| `internal/handlers/parking_fee_handler.go` | 新增 | Handler层 |
| `internal/services/parking_fee_service.go` | 新增 | Service层 |
| `internal/services/company.go` | 修改 | 新增 FindOrCreate 方法 |
| `app.go` | 修改 | 注册Handler方法 |

**新增Handler方法**:
- `ImportExcel()` - 导入Excel/CSV
- `CreateManual()` - 手动创建单条
- `BatchCreate()` - 批量创建
- `GetRecords()` - 获取记录列表
- `GetCompanyMonthlySummary()` - 获取公司维度月度汇总
- `BatchUpdate()` - 批量更新
- `DeleteByCompany()` - 删除某公司所有记录
- `DeleteRecord()` - 删除单条记录
- `GetSummary()` - 获取汇总

### 7.2 前端文件

| 文件 | 类型 | 说明 |
|------|------|------|
| `frontend/pages/ParkingFee.tsx` | 新增 | 主页面 |
| `frontend/services/interfaces/parking_fee.ts` | 新增 | 接口定义 |
| `frontend/services/impl/parking_fee.ts` | 新增 | 实现类 |
| `frontend/wailsjs/go/main/App.d.ts` | 修改 | TypeScript定义 |
| `frontend/wailsjs/go/main/App.js` | 修改 | JavaScript绑定 |

### 7.3 数据库迁移

```sql
-- 创建实扣停车费记录表
CREATE TABLE parking_fee_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    company_id INTEGER,
    company_name TEXT NOT NULL,
    consumption_month TEXT NOT NULL,
    consumption_times INTEGER DEFAULT 0,
    amount DECIMAL(10,2) NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL
);

-- 创建索引
CREATE INDEX idx_parking_fee_user_id ON parking_fee_records(user_id);
CREATE INDEX idx_parking_fee_month ON parking_fee_records(consumption_month);
CREATE INDEX idx_parking_fee_company ON parking_fee_records(company_id);
CREATE INDEX idx_parking_fee_user_month ON parking_fee_records(user_id, consumption_month);
```

---

## 8. 使用流程

### 8.1 Excel导入完整流程

```typescript
// 前端调用示例
const handleImport = async () => {
  // 1. 用户选择月份
  const month = "2025-11";

  // 2. 用户选择文件
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = '.xlsx,.xls,.csv';

  fileInput.onchange = async (e) => {
    const file = (e.target as HTMLInputElement).files[0];
    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    try {
      // 3. 调用导入
      await parkingFeeService.importExcel(month, uint8Array);
      alert('导入成功');
      // 4. 刷新列表
      loadRecords();
    } catch (error) {
      alert(`导入失败: ${error.message}`);
    }
  };

  fileInput.click();
};
```

### 8.2 手动创建完整流程

```typescript
// 前端调用示例
const handleManualCreate = async () => {
  const records = [
    {
      company_name: "亨通集团",
      consumption_month: "2025-11",
      consumption_times: 10,
      amount: 5000.00
    },
    {
      company_name: "万达广场",
      consumption_month: "2025-11",
      consumption_times: 5,
      amount: 2500.00
    }
  ];

  try {
    if (records.length === 1) {
      await parkingFeeService.createManual(records[0]);
    } else {
      await parkingFeeService.batchCreate(records);
    }
    alert('创建成功');
    loadRecords();
  } catch (error) {
    alert(`创建失败: ${error.message}`);
  }
};
```

---

## 9. 数据校验

### 9.1 Excel格式校验

**必填字段**:
- 消费公司 (第1列)
- 消费月份 (第2列,格式: YYYY-MM)
- 消费次数 (第3列,整数)
- 消费金额 (第4列,数字)

**校验规则**:
```go
// 消费公司
- 不能为空
- 长度 ≤ 100字符

// 消费月份
- 不能为空
- 格式: YYYY-MM (如: 2025-11)
- 月份范围: 01-12

// 消费次数
- 必须 > 0
- 必须是整数

// 消费金额
- 必须 > 0
- 最多2位小数
- 范围: 0.01 - 99999999.99
```

### 9.2 重复数据处理

```go
// 伪代码
func handleDuplicate(userID uint, month string) {
    // 检查是否存在
    var count int64
    db.Model(&ParkingFeeRecord{}).
        Where("user_id = ? AND consumption_month = ?", userID, month).
        Count(&count)

    if count > 0 {
        // 确认清理
        if confirm := prompt("该月份已存在数据,是否清理?"); confirm {
            db.Where("user_id = ? AND consumption_month = ?", userID, month).
                Delete(&ParkingFeeRecord{})
        } else {
            return errors.New("操作已取消")
        }
    }
}
```

### 9.3 公司关联校验

```go
// 查找或创建公司
func (s *CompanyService) FindOrCreate(userID uint, name string) (*models.Company, error) {
    // 1. 查找已存在
    var company models.Company
    err := s.db.DB.Where("user_id = ? AND name = ?", userID, name).First(&company).Error
    if err == nil {
        return &company, nil
    }

    // 2. 创建新公司
    company = models.Company{
        UserID:      userID,
        Name:        name,
        AutoCreated: true,
    }
    if err := s.db.DB.Create(&company).Error; err != nil {
        return nil, err
    }

    return &company, nil
}
```

---

## 10. 注意事项

### 10.1 性能优化
- 批量导入使用事务保证数据一致性
- 大文件导入建议分批处理(每批100条)
- 使用索引优化查询性能

### 10.2 错误处理
- Excel解析失败时返回具体错误行号
- 公司创建失败时回滚事务
- 提供详细的错误信息给用户

### 10.3 数据安全
- 所有操作必须携带userID
- 删除操作需要二次确认
- 导入前显示预览,避免误操作

### 10.4 用户体验
- 导入过程显示进度条
- 支持拖拽上传
- 实时验证和提示
- 操作成功/失败明确反馈

---

## 11. 扩展性

### 11.1 未来优化方向
1. **批量编辑**: 支持表格内直接编辑
2. **数据导出**: 支持导出Excel/PDF
3. **统计图表**: 月份趋势图、公司对比图
4. **模板下载**: 提供Excel导入模板
5. **数据合并**: 支持多月份数据合并

### 11.2 架构优势
- **低耦合**: Handler-Service-Model分层清晰
- **可扩展**: 易于添加新的导入格式
- **可维护**: 业务逻辑集中,易于修改
- **可测试**: 每个环节可独立测试

---

**文档结束**

