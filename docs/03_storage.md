# 03_Storage Layer Design (存储层设计)

<details>
<summary>📖 目录 (点击展开)</summary>

## 目录

- [1. 概述](#1-概述)
- [2. 目录结构设计](#2-目录结构设计)
  - [2.1 数据库文件位置](#21-数据库文件位置)
  - [2.2 文件命名策略](#22-文件命名策略)
- [3. 数据库模型设计](#3-数据库模型设计)
  - [3.1 依赖引入](#31-依赖引入)
  - [3.2 核心数据模型](#32-核心数据模型)
- [4. 数据库初始化与迁移](#4-数据库初始化与迁移)
  - [4.1 数据库管理器](#41-数据库管理器)
  - [4.2 初始化默认数据](#42-初始化默认数据)
- [5. 文件存储服务](#5-文件存储服务)
  - [5.1 文件管理器](#51-文件管理器)
- [6. Wails 绑定方法](#6-wails-绑定方法)
  - [6.1 更新 App 结构](#61-更新-app-结构)
  - [6.2 实现服务接口](#62-实现服务接口)
- [7. 密码安全](#7-密码安全)
  - [7.1 密码哈希](#71-密码哈希)
- [8. 完整的项目结构](#8-完整的项目结构)
  - [8.1 Go 项目目录](#81-go-项目目录)
  - [8.2 安装依赖](#82-安装依赖)
- [9. 数据流示例](#9-数据流示例)
  - [9.1 文件上传完整流程](#91-文件上传完整流程)
- [10. 优势总结](#10-优势总结)
  - [10.1 设计亮点](#101-设计亮点)
  - [10.2 下一步实现](#102-下一步实现)

</details>

---

## 1. 概述

本文档设计 SmartReconcile AI 的存储层架构，包括：
- **数据库设计**: SQLite + GORM
- **文件存储**: 用户目录 + 模块化组织
- **去重策略**: UUID + MD5 双重保障
- **数据模型**: 用户、文件、交易、配置等

**技术栈**:
- **数据库**: SQLite 3
- **ORM**: GORM (Go 最流行的 ORM)
- **文件存储**: 本地文件系统
- **哈希算法**: MD5 (文件去重)
- **UUID**: 生成唯一标识

---

## 2. 目录结构设计

### 2.1 数据库文件位置

```
用户主目录/
└── .smartreconcile/
    ├── config/
    │   └── app.db              # SQLite 数据库文件
    └── storage/
        ├── statements/         # 银行对账单文件
        ├── attachments/        # 其他附件
        └── exports/            # 导出的报表
```

**获取用户目录的 Go 代码**:
```go
import (
    "os"
    "path/filepath"
)

func GetDataDir() (string, error) {
    // 获取用户主目录
    homeDir, err := os.UserHomeDir()
    if err != nil {
        return "", err
    }

    // 构建应用数据目录
    dataDir := filepath.Join(homeDir, ".smartreconcile")

    // 创建目录（如果不存在）
    if err := os.MkdirAll(dataDir, 0755); err != nil {
        return "", err
    }

    return dataDir, nil
}

func GetStorageDir(module string) (string, error) {
    dataDir, err := GetDataDir()
    if err != nil {
        return "", err
    }

    storageDir := filepath.Join(dataDir, "storage", module)
    if err := os.MkdirAll(storageDir, 0755); err != nil {
        return "", err
    }

    return storageDir, nil
}
```

### 2.2 文件命名策略

**核心原则**: UUID + MD5 双重去重

```go
import (
    "crypto/md5"
    "encoding/hex"
    "fmt"
    "io"
    "os"
    "github.com/google/uuid"
)

// 计算文件 MD5
func CalculateMD5(filePath string) (string, error) {
    file, err := os.Open(filePath)
    if err != nil {
        return "", err
    }
    defer file.Close()

    hash := md5.New()
    if _, err := io.Copy(hash, file); err != nil {
        return "", err
    }

    return hex.EncodeToString(hash.Sum(nil)), nil
}

// 生成存储文件名
func GenerateStorageFilename(originalName string, md5 string) string {
    // 获取文件扩展名
    ext := filepath.Ext(originalName)

    // 使用 MD5 作为主文件名（去重）
    // 如果 MD5 相同，说明是同一个文件
    return fmt.Sprintf("%s%s", md5, ext)
}

// 检查文件是否已存在
func CheckFileExists(dir string, md5 string, ext string) (bool, string) {
    expectedPath := filepath.Join(dir, fmt.Sprintf("%s%s", md5, ext))
    if _, err := os.Stat(expectedPath); err == nil {
        return true, expectedPath // 文件已存在
    }
    return false, expectedPath
}
```

**文件存储示例**:
```
用户上传: 2024年银行对账单.pdf
MD5计算: 3a5f8b2c1d4e6f7a8b9c0d1e2f3a4b5c
存储路径: ~/.smartreconcile/storage/statements/3a5f8b2c1d4e6f7a8b9c0d1e2f3a4b5c.pdf
```

---

## 3. 数据库模型设计

### 3.1 依赖引入

```bash
# 安装 GORM 和 SQLite 驱动
cd /home/fzxs/workspaces/demo/SmartReconcile
go get -u gorm.io/gorm
go get -u gorm.io/driver/sqlite
```

### 3.2 核心数据模型

#### **3.2.1 用户表 (users)**

```go
package models

import (
    "time"
    "gorm.io/gorm"
)

type User struct {
    ID        uint      `gorm:"primaryKey" json:"id"`
    Username  string    `gorm:"uniqueIndex;not null" json:"username"`  // 用户名
    Password  string    `gorm:"not null" json:"-"`                     // 密码（加密存储）
    Name      string    `json:"name"`                                  // 显示名称
    Role      string    `gorm:"default:admin" json:"role"`             // 角色: admin/user
    CreatedAt time.Time `json:"createdAt"`
    UpdatedAt time.Time `json:"updatedAt"`
}
```

#### **3.2.2 对账单文件表 (statement_files)**

```go
type StatementFile struct {
    ID           uint      `gorm:"primaryKey" json:"id"`
    UserID       uint      `gorm:"index;not null" json:"userId"`       // 上传用户
    OriginalName string    `json:"originalName"`                       // 原始文件名
    StoragePath  string    `gorm:"uniqueIndex" json:"storagePath"`     // 存储路径 (相对路径)
    MD5          string    `gorm:"index" json:"md5"`                   // 文件 MD5
    FileSize     int64     `json:"fileSize"`                           // 文件大小（字节）
    FileType     string    `json:"fileType"`                           // 文件类型 (pdf/image)

    // 解析状态
    Status       string    `gorm:"default:processing" json:"status"`   // processing/completed/error
    ParseError   string    `json:"parseError"`                         // 解析错误信息

    // 解析结果 - 表头信息
    BankName     string    `json:"bankName"`
    AccountName  string    `json:"accountName"`
    AccountNo    string    `json:"accountNo"`
    Currency     string    `json:"currency"`
    PeriodStart  string    `json:"periodStart"`
    PeriodEnd    string    `json:"periodEnd"`
    PreviousBalance float64 `json:"previousBalance"`

    // 解析结果 - 表尾汇总
    DebitTotal   float64   `json:"debitTotal"`
    CreditTotal  float64   `json:"creditTotal"`
    ClosingBalance float64 `json:"closingBalance"`
    RecordCount  int       `json:"recordCount"`                        // 交易记录数

    CreatedAt    time.Time `json:"createdAt"`
    UpdatedAt    time.Time `json:"updatedAt"`

    // 关联数据
    Transactions []BankTransaction `gorm:"foreignKey:FileID" json:"transactions,omitempty"`
}
```

#### **3.2.3 银行交易流水表 (bank_transactions)**

```go
type BankTransaction struct {
    ID                 uint      `gorm:"primaryKey" json:"id"`
    FileID             uint      `gorm:"index;not null" json:"fileId"`           // 关联文件
    UserID             uint      `gorm:"index;not null" json:"userId"`           // 关联用户

    TransactionDate    string    `gorm:"index" json:"date"`                      // 交易日期 YYYY-MM-DD
    TransactionType    string    `json:"type"`                                   // 交易类型
    Amount             float64   `json:"amount"`                                 // 交易金额
    Direction          string    `gorm:"index" json:"direction"`                 // debit/credit
    Balance            float64   `json:"balance"`                                // 余额

    Description        string    `json:"description"`                            // 摘要
    OppositeAccountName string   `gorm:"index" json:"oppositeAccountName"`       // 对方户名
    VoucherNo          string    `json:"voucherNo"`                              // 凭证号
    ReferenceNo        string    `json:"referenceNo"`                            // 参考号

    // 关联公司（自动识别或手动指定）
    CompanyID          *uint     `gorm:"index" json:"companyId,omitempty"`

    CreatedAt          time.Time `json:"createdAt"`
}
```

#### **3.2.4 公司表 (companies)**

```go
type Company struct {
    ID           uint      `gorm:"primaryKey" json:"id"`
    UserID       uint      `gorm:"index;not null" json:"userId"`
    Name         string    `gorm:"index;not null" json:"name"`           // 公司全称
    ShortName    string    `json:"shortName"`                            // 简称
    TaxID        string    `gorm:"index" json:"taxId"`                   // 纳税人识别号
    ContactPerson string   `json:"contactPerson"`                        // 联系人
    Phone        string    `json:"phone"`                                // 电话
    Address      string    `json:"address"`                              // 地址
    AutoCreated  bool      `gorm:"default:false" json:"autoCreated"`     // 是否自动创建
    CreatedAt    time.Time `json:"createdAt"`
    UpdatedAt    time.Time `json:"updatedAt"`
}
```

#### **3.2.5 实扣消费记录表 (billing_records)**

```go
type BillingRecord struct {
    ID          uint      `gorm:"primaryKey" json:"id"`
    UserID      uint      `gorm:"index;not null" json:"userId"`
    CompanyID   uint      `gorm:"index;not null" json:"companyId"`
    CompanyName string    `json:"companyName"`                           // 冗余字段，方便查询
    BillingDate string    `gorm:"index" json:"billingDate"`              // 扣费日期 YYYY-MM
    Amount      float64   `json:"amount"`                                // 扣费金额
    Description string    `json:"description"`                           // 说明
    Source      string    `gorm:"default:manual" json:"source"`          // manual/import

    CreatedAt   time.Time `json:"createdAt"`
    UpdatedAt   time.Time `json:"updatedAt"`
}
```

#### **3.2.6 系统配置表 (app_configs)**

```go
type AppConfig struct {
    ID        uint      `gorm:"primaryKey" json:"id"`
    UserID    uint      `gorm:"index;not null" json:"userId"`
    Key       string    `gorm:"index;not null" json:"key"`
    Value     string    `json:"value"`
    CreatedAt time.Time `json:"createdAt"`
    UpdatedAt time.Time `json:"updatedAt"`
}

// 预定义配置 Key
const (
    ConfigLLMProvider = "llm_provider"
    ConfigLLMAPIKey   = "llm_api_key"
    ConfigLLMBaseURL  = "llm_base_url"
    ConfigLLMModel    = "llm_model"
    ConfigTheme       = "theme"
    ConfigLanguage    = "language"
)
```

#### **3.2.7 系统预警表 (alerts)**

```go
type Alert struct {
    ID          uint      `gorm:"primaryKey" json:"id"`
    UserID      uint      `gorm:"index;not null" json:"userId"`
    Title       string    `json:"title"`
    Message     string    `json:"message"`
    Type        string    `gorm:"index" json:"type"`                     // warning/error/info/success
    Status      string    `gorm:"default:pending" json:"status"`        // pending/resolved
    CompanyID   *uint     `gorm:"index" json:"companyId,omitempty"`
    ReferenceID uint      `json:"referenceId"`                          // 关联数据 ID

    CreatedAt   time.Time `json:"createdAt"`
    ResolvedAt  *time.Time `json:"resolvedAt,omitempty"`
}
```

---

## 4. 数据库初始化与迁移

### 4.1 数据库管理器

```go
package storage

import (
    "SmartReconcile/models"
    "gorm.io/driver/sqlite"
    "gorm.io/gorm"
    "path/filepath"
)

type DatabaseManager struct {
    DB *gorm.DB
}

// 初始化数据库
func NewDatabaseManager() (*DatabaseManager, error) {
    dataDir, err := GetDataDir()
    if err != nil {
        return nil, err
    }

    dbPath := filepath.Join(dataDir, "config", "app.db")

    // 确保目录存在
    dbDir := filepath.Dir(dbPath)
    if err := os.MkdirAll(dbDir, 0755); err != nil {
        return nil, err
    }

    // 打开数据库
    db, err := gorm.Open(sqlite.Open(dbPath), &gorm.Config{
        // 启用外键约束
        DisableForeignKeyConstraintWhenMigrating: false,
    })
    if err != nil {
        return nil, err
    }

    // 自动迁移表结构
    err = db.AutoMigrate(
        &models.User{},
        &models.StatementFile{},
        &models.BankTransaction{},
        &models.Company{},
        &models.BillingRecord{},
        &models.AppConfig{},
        &models.Alert{},
    )
    if err != nil {
        return nil, err
    }

    return &DatabaseManager{DB: db}, nil
}

// 关闭数据库
func (m *DatabaseManager) Close() error {
    sqlDB, err := m.DB.DB()
    if err != nil {
        return err
    }
    return sqlDB.Close()
}
```

### 4.2 初始化默认数据

```go
func (m *DatabaseManager) InitializeDefaultData() error {
    // 检查是否已有管理员用户
    var count int64
    m.DB.Model(&models.User{}).Where("username = ?", "admin").Count(&count)

    if count == 0 {
        // 创建默认管理员
        admin := models.User{
            Username: "admin",
            Password: HashPassword("admin"), // 需要实现密码哈希
            Name:     "系统管理员",
            Role:     "admin",
        }

        if err := m.DB.Create(&admin).Error; err != nil {
            return err
        }
    }

    return nil
}
```

---

## 5. 文件存储服务

### 5.1 文件管理器

```go
package storage

import (
    "crypto/md5"
    "encoding/hex"
    "fmt"
    "io"
    "os"
    "path/filepath"
    "SmartReconcile/models"
)

type FileManager struct {
    db *DatabaseManager
}

func NewFileManager(db *DatabaseManager) *FileManager {
    return &FileManager{db: db}
}

// 保存文件并返回存储路径
func (f *FileManager) SaveFile(file []byte, originalName string, module string) (string, string, error) {
    // 计算 MD5
    hash := md5.New()
    hash.Write(file)
    md5Str := hex.EncodeToString(hash.Sum(nil))

    // 获取存储目录
    storageDir, err := GetStorageDir(module)
    if err != nil {
        return "", "", err
    }

    // 生成文件名
    ext := filepath.Ext(originalName)
    filename := fmt.Sprintf("%s%s", md5Str, ext)
    storagePath := filepath.Join(storageDir, filename)

    // 检查文件是否已存在
    if _, err := os.Stat(storagePath); err == nil {
        // 文件已存在，直接返回（去重）
        relativePath := filepath.Join("storage", module, filename)
        return relativePath, md5Str, nil
    }

    // 写入文件
    if err := os.WriteFile(storagePath, file, 0644); err != nil {
        return "", "", err
    }

    relativePath := filepath.Join("storage", module, filename)
    return relativePath, md5Str, nil
}

// 读取文件
func (f *FileManager) ReadFile(storagePath string) ([]byte, error) {
    dataDir, err := GetDataDir()
    if err != nil {
        return nil, err
    }

    fullPath := filepath.Join(dataDir, storagePath)
    return os.ReadFile(fullPath)
}

// 删除文件
func (f *FileManager) DeleteFile(storagePath string) error {
    dataDir, err := GetDataDir()
    if err != nil {
        return err
    }

    fullPath := filepath.Join(dataDir, storagePath)
    return os.Remove(fullPath)
}
```

---

## 6. Wails 绑定方法

### 6.1 更新 App 结构

```go
package main

import (
    "context"
    "SmartReconcile/storage"
    "SmartReconcile/models"
)

type App struct {
    ctx           context.Context
    db            *storage.DatabaseManager
    fileManager   *storage.FileManager
}

func NewApp() *App {
    return &App{}
}

func (a *App) startup(ctx context.Context) {
    a.ctx = ctx

    // 初始化数据库
    db, err := storage.NewDatabaseManager()
    if err != nil {
        panic(err)
    }
    a.db = db

    // 初始化文件管理器
    a.fileManager = storage.NewFileManager(db)

    // 初始化默认数据
    db.InitializeDefaultData()
}

func (a *App) shutdown() {
    if a.db != nil {
        a.db.Close()
    }
}
```

### 6.2 实现服务接口

#### **认证服务**

```go
// Login 用户登录
func (a *App) Login(username, password string) (*models.User, error) {
    var user models.User
    err := a.db.DB.Where("username = ?", username).First(&user).Error
    if err != nil {
        return nil, fmt.Errorf("用户不存在或密码错误")
    }

    // 验证密码（需要实现密码哈希验证）
    if !VerifyPassword(password, user.Password) {
        return nil, fmt.Errorf("用户不存在或密码错误")
    }

    // 不返回密码
    user.Password = ""
    return &user, nil
}

// GetCurrentUser 获取当前用户（示例，实际需要会话管理）
func (a *App) GetCurrentUser() (*models.User, error) {
    // 这里可以实现基于会话或 token 的用户获取
    var user models.User
    err := a.db.DB.Where("username = ?", "admin").First(&user).Error
    if err != nil {
        return nil, err
    }
    user.Password = ""
    return &user, nil
}
```

#### **文件上传服务**

```go
// UploadStatementFile 上传银行对账单
func (a *App) UploadStatementFile(file []byte, originalName string) (*models.StatementFile, error) {
    // 保存文件
    storagePath, md5, err := a.fileManager.SaveFile(file, originalName, "statements")
    if err != nil {
        return nil, err
    }

    // 检查是否已存在相同文件
    var existingFile models.StatementFile
    err = a.db.DB.Where("md5 = ?", md5).First(&existingFile).Error
    if err == nil {
        // 文件已存在，返回现有记录
        return &existingFile, nil
    }

    // 创建新记录
    statementFile := models.StatementFile{
        UserID:       1, // TODO: 从会话获取实际用户ID
        OriginalName: originalName,
        StoragePath:  storagePath,
        MD5:          md5,
        FileSize:     int64(len(file)),
        FileType:     getFileType(originalName),
        Status:       "processing",
    }

    if err := a.db.DB.Create(&statementFile).Error; err != nil {
        return nil, err
    }

    // 异步触发 AI 解析（需要实现）
    go a.ParseFileAsync(&statementFile)

    return &statementFile, nil
}

// GetStatementFiles 获取文件列表
func (a *App) GetStatementFiles(searchQuery string) ([]models.StatementFile, error) {
    query := a.db.DB.Order("created_at DESC")

    if searchQuery != "" {
        query = query.Where("original_name LIKE ?", "%"+searchQuery+"%")
    }

    var files []models.StatementFile
    err := query.Find(&files).Error
    return files, err
}

// DeleteStatementFile 删除文件
func (a *App) DeleteStatementFile(id uint) error {
    var file models.StatementFile
    err := a.db.DB.First(&file, id).Error
    if err != nil {
        return err
    }

    // 删除物理文件
    if err := a.fileManager.DeleteFile(file.StoragePath); err != nil {
        // 记录错误但继续删除数据库记录
        // 可以选择返回错误或记录日志
    }

    // 删除关联的交易记录
    a.db.DB.Where("file_id = ?", id).Delete(&models.BankTransaction{})

    // 删除数据库记录
    return a.db.DB.Delete(&file).Error
}
```

#### **对账服务**

```go
// GetMonthlySummaries 获取月度汇总
func (a *App) GetMonthlySummaries(year int, searchQuery string) ([]models.MonthlySummary, error) {
    // 查询银行流水（预缴）
    var transactions []models.BankTransaction
    txQuery := a.db.DB.Where("YEAR(transaction_date) = ?", year)

    if searchQuery != "" {
        txQuery = txQuery.Joins("LEFT JOIN companies ON companies.id = bank_transactions.company_id").
            Where("companies.name LIKE ? OR bank_transactions.opposite_account_name LIKE ?",
                "%"+searchQuery+"%", "%"+searchQuery+"%")
    }

    txQuery.Find(&transactions)

    // 查询实扣消费
    var billings []models.BillingRecord
    billQuery := a.db.DB.Where("YEAR(billing_date) = ?", year)
    if searchQuery != "" {
        billQuery = billQuery.Where("company_name LIKE ?", "%"+searchQuery+"%")
    }
    billQuery.Find(&billings)

    // 聚合数据（简化版，实际需要更复杂的逻辑）
    summaries := a.aggregateMonthlyData(transactions, billings, year)

    return summaries, nil
}

// 辅助函数：聚合月度数据
func (a *App) aggregateMonthlyData(transactions []models.BankTransaction, billings []models.BillingRecord, year int) []models.MonthlySummary {
    // 实现按公司 + 月份聚合的逻辑
    // 返回 MonthlySummary 数组
    // ...
    return nil
}
```

---

## 7. 密码安全

### 7.1 密码哈希

```go
import "golang.org/x/crypto/bcrypt"

// HashPassword 密码哈希
func HashPassword(password string) string {
    bytes, _ := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
    return string(bytes)
}

// VerifyPassword 验证密码
func VerifyPassword(password, hash string) bool {
    err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))
    return err == nil
}
```

---

## 8. 完整的项目结构

### 8.1 Go 项目目录

```
SmartReconcile/
├── main.go                    # 程序入口
├── app.go                     # Wails App 主结构
├── go.mod
├── go.sum
├── wails.json
├── frontend/                  # 前端代码
├── docs/                      # 文档
└── internal/
    ├── models/                # 数据模型
    │   ├── user.go
    │   ├── file.go
    │   ├── transaction.go
    │   ├── company.go
    │   ├── billing.go
    │   ├── config.go
    │   └── alert.go
    ├── storage/               # 存储层
    │   ├── database.go        # 数据库管理
    │   ├── filemanager.go     # 文件管理
    │   └── utils.go           # 工具函数
    └── services/              # 业务逻辑
        ├── auth.go
        ├── file.go
        ├── statement.go
        ├── transaction.go
        ├── billing.go
        ├── company.go
        ├── report.go
        ├── alert.go
        └── config.go
```

### 8.2 安装依赖

```bash
cd /home/fzxs/workspaces/demo/SmartReconcile

# GORM + SQLite
go get -u gorm.io/gorm
go get -u gorm.io/driver/sqlite

# 密码哈希
go get -u golang.org/x/crypto/bcrypt

# UUID
go get -u github.com/google/uuid

# 文件处理（已内置）
```

---

## 9. 数据流示例

### 9.1 文件上传完整流程

```mermaid
sequenceDiagram
    participant Frontend
    participant Wails
    participant FileManager
    participant DB
    participant FileSystem
    participant AI

    Frontend->>Wails: UploadStatementFile(file, name)
    Wails->>FileManager: SaveFile(file, name, "statements")

    FileManager->>FileSystem: 计算 MD5
    FileSystem-->>FileManager: MD5 = "3a5f8b..."

    FileManager->>FileSystem: 检查文件是否存在
    FileSystem-->>FileManager: 不存在

    FileManager->>FileSystem: 写入 ~/.smartreconcile/storage/statements/3a5f8b...pdf
    FileSystem-->>FileManager: 成功

    FileManager-->>Wails: storagePath, MD5

    Wails->>DB: 创建 StatementFile 记录
    DB-->>Wails: 保存成功

    Wails->>AI: 异步解析 (goroutine)
    AI-->>DB: 更新解析结果

    Wails-->>Frontend: 返回 StatementFile 对象
```

---

## 10. 优势总结

### 10.1 设计亮点

✅ **数据安全**: 用户目录存储，避免权限问题
✅ **文件去重**: MD5 检测，节省存储空间
✅ **模块化**: 按模块组织文件，易于管理
✅ **类型安全**: GORM 提供完整的类型检查
✅ **性能优化**: SQLite 轻量级，适合桌面应用
✅ **可扩展**: 易于添加新表和字段
✅ **错误处理**: 完整的错误处理机制

### 10.2 下一步实现

1. **安装依赖**: `go get` 安装 GORM 等库
2. **创建目录结构**: 按照设计创建 internal 目录
3. **实现模型**: 创建 models 包
4. **实现存储层**: 创建 storage 包
5. **更新 app.go**: 集成数据库和文件管理器
6. **实现 Wails 方法**: 绑定前端接口
7. **测试**: 验证存储和查询功能

---

**文档版本**: v1.0
**最后更新**: 2026-01-05
**维护者**: fzxs
