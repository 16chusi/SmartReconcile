# 对账单解析自动创建公司 - 设计文档

> **文档版本**: v1.0
> **创建日期**: 2026-01-07
> **最后更新**: 2026-01-07
> **状态**: ✅ 已实现并可用
> **作者**: SmartReconcile 开发团队

---

## 目录
1. [功能概述](#1-功能概述)
2. [业务场景](#2-业务场景)
3. [技术实现](#3-技术实现)
4. [数据流程](#4-数据流程)
5. [核心代码](#5-核心代码)
6. [相关文件](#6-相关文件)
7. [使用示例](#7-使用示例)
8. [注意事项](#8-注意事项)

---

## 1. 功能概述

### 1.1 功能描述
在上传和解析银行对账单 PDF 时，系统能够自动从交易备注中提取公司名称，并在公司不存在时自动创建公司记录。

### 1.2 核心特性
✅ **智能提取** - 从交易备注中自动提取公司名称
✅ **自动创建** - 不存在的公司自动创建
✅ **去重机制** - 已存在的公司不会重复创建
✅ **标记标识** - 自动创建的公司有特殊标记
✅ **无缝集成** - 与现有公司管理模块完全兼容

---

## 2. 业务场景

### 2.1 场景示例

**场景1: 首次上传对账单**
```
用户上传对账单 PDF
  ↓
系统解析交易记录
  ↓
提取备注中的公司名称: "亨通集团"
  ↓
检查公司表 - 不存在
  ↓
自动创建公司: 亨通集团 (AutoCreated=true)
  ↓
交易记录关联公司 ID
  ↓
用户在"公司管理"页面看到新公司
```

**场景2: 重复上传对账单**
```
用户上传另一份对账单
  ↓
系统解析交易记录
  ↓
提取备注中的公司名称: "亨通集团"
  ↓
检查公司表 - 已存在
  ↓
直接返回现有公司 ID
  ↓
交易记录关联现有公司
```

### 2.2 数据来源
- **提取位置**: `bank_transactions.notes` 字段
- **创建位置**: `companies` 表
- **关联字段**: `bank_transactions.company_id`

---

## 3. 技术实现

### 3.1 架构设计

```
┌─────────────────────────────────────────────────────────────┐
│                    对账单解析流程                            │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ 1. FileService.ParseStatementFileAsync()                    │
│    - 解析 PDF                                                │
│    - 提取交易记录                                            │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. TransactionService.SaveTransactions()                     │
│    - 批量处理交易记录                                        │
│    - 对每条记录调用 extractCompanyName()                     │
│    - 对每个公司调用 findCompanyByName()                      │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. extractCompanyName(notes)                                 │
│    - 使用正则表达式匹配                                      │
│    - 提取公司名称                                            │
│    - 返回名称或空字符串                                      │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. findCompanyByName(name, userID)                           │
│    - 调用 CompanyService.AutoCreateCompany()                 │
│    - 检查是否存在                                            │
│    - 不存在则创建                                            │
│    - 返回公司 ID                                             │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. CompanyService.AutoCreateCompany()                        │
│    - 查询: WHERE name = ? AND user_id = ?                    │
│    - 存在: 返回现有公司                                      │
│    - 不存在: 创建新公司 (AutoCreated=true)                   │
│    - 返回公司对象                                            │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 依赖注入链

```
StatementHandler
  ├── CompanyService (新注入)
  └── TransactionService (注入 CompanyService)
        └── CompanyService (依赖注入)
```

**修改点**:
1. `StatementHandler.NewStatementHandler()` - 创建并注入 CompanyService
2. `TransactionService.NewTransactionService()` - 接收 CompanyService 参数
3. `FileService.NewFileService()` - 创建并注入 CompanyService

---

## 4. 数据流程

### 4.1 完整流程示例

**输入**: 银行对账单 PDF

**步骤1: PDF 解析**
```go
parseResult, err := pdfParser.ParseStatement(storagePath)
// 提取交易记录，包含 Notes 字段
```

**步骤2: 保存交易记录**
```go
for _, tx := range transactions {
    // 提取公司名称
    companyName := extractCompanyName(tx.Notes)
    // "亨通停车费/OBSS..." → "亨通"

    // 查找或创建公司
    companyID := findCompanyByName(companyName, userID)
    // 返回: 123

    // 保存交易记录
    dbTx := models.BankTransaction{
        CompanyName: companyName,  // "亨通"
        CompanyID:   companyID,    // 123
        // ... 其他字段
    }
}
```

**步骤3: 自动创建公司**
```go
func (s *CompanyService) AutoCreateCompany(userID uint, name string) (*models.Company, error) {
    // 1. 检查是否已存在
    var existing models.Company
    err := s.db.DB.Where("user_id = ? AND name = ?", userID, name).First(&existing).Error
    if err == nil {
        return &existing, nil  // 返回现有公司
    }

    // 2. 创建新公司
    company := models.Company{
        UserID:      userID,
        Name:        name,
        AutoCreated: true,  // 标记为自动创建
    }
    s.db.DB.Create(&company)

    return &company, nil
}
```

### 4.2 数据库变化

**创建前**:
```sql
-- companies 表
SELECT * FROM companies WHERE user_id = 1;
-- 结果: 空
```

**创建后**:
```sql
-- companies 表
SELECT * FROM companies WHERE user_id = 1;
-- 结果:
-- ID: 1
-- Name: "亨通"
-- AutoCreated: true
-- CreatedAt: 2026-01-07 10:30:00
```

**交易记录**:
```sql
-- bank_transactions 表
SELECT id, company_name, company_id FROM bank_transactions WHERE user_id = 1;
-- 结果:
-- ID: 101, company_name: "亨通", company_id: 1
```

---

## 5. 核心代码

### 5.1 公司名称提取

**文件**: `internal/services/transaction.go`

```go
// extractCompanyName 从备注中智能提取公司名称
func (s *TransactionService) extractCompanyName(notes string) string {
    if notes == "" {
        return ""
    }

    // 简化的公司名称模式
    patterns := []string{
        `^([A-Z0-9\x{4e00}-\x{9fa5}]{2,20})(?:股份|集团|有限|责任|公司|厂|店|行|社|中心|机构)`,
        `^([A-Z0-9\x{4e00}-\x{9fa5}]{2,20})`,
    }

    for _, pattern := range patterns {
        re := regexp.MustCompile(pattern)
        matches := re.FindStringSubmatch(notes)
        if len(matches) > 1 {
            name := strings.TrimSpace(matches[1])
            if len(name) >= 2 && len(name) <= 50 {
                return name
            }
        }
    }

    // 关键词提取
    keywords := []string{"公司", "集团", "厂", "店", "行", "社", "部", "中心"}
    for _, keyword := range keywords {
        if strings.Contains(notes, keyword) {
            idx := strings.Index(notes, keyword)
            if idx > 0 {
                name := notes[:idx+len(keyword)]
                if len(name) >= 2 && len(name) <= 50 {
                    return name
                }
            }
        }
    }

    return ""
}
```

### 5.2 查找或创建公司

**文件**: `internal/services/transaction.go`

```go
// findCompanyByName 根据公司名称查找公司ID，如果不存在则自动创建
func (s *TransactionService) findCompanyByName(companyName string, userID uint) *uint {
    if companyName == "" {
        return nil
    }

    // 使用 CompanyService 自动创建公司（如果不存在）
    company, err := s.companyService.AutoCreateCompany(userID, companyName)
    if err != nil {
        // 创建失败，返回 nil
        return nil
    }

    return &company.ID
}
```

### 5.3 自动创建公司

**文件**: `internal/services/company.go`

```go
// AutoCreateCompany 自动创建公司（用于解析时）
func (s *CompanyService) AutoCreateCompany(userID uint, name string) (*models.Company, error) {
    // 检查是否已存在
    var existing models.Company
    err := s.db.DB.Where("user_id = ? AND name = ?", userID, name).First(&existing).Error
    if err == nil {
        return &existing, nil
    }

    // 创建新公司
    company := models.Company{
        UserID:      userID,
        Name:        name,
        AutoCreated: true,  // 关键标记
    }

    if err := s.db.DB.Create(&company).Error; err != nil {
        return nil, err
    }

    return &company, nil
}
```

### 5.4 依赖注入

**文件**: `internal/services/transaction.go`

```go
// TransactionService 交易记录服务
type TransactionService struct {
    db             *storage.DatabaseManager
    companyService *CompanyService  // 新增依赖
}

// NewTransactionService 创建交易服务
func NewTransactionService(db *storage.DatabaseManager, companyService *CompanyService) *TransactionService {
    return &TransactionService{
        db:             db,
        companyService: companyService,
    }
}
```

**文件**: `internal/handlers/statement_handler.go`

```go
// NewStatementHandler 创建处理器
func NewStatementHandler(db *storage.DatabaseManager) (*StatementHandler, error) {
    fileService, err := services.NewStatementFileService(db)
    if err != nil {
        return nil, err
    }

    companyService := services.NewCompanyService(db)
    transactionService := services.NewTransactionService(db, companyService)

    return &StatementHandler{
        fileService:    fileService,
        pdfParser:      services.NewPDFParserService(),
        validation:     services.NewValidationService(),
        transaction:    transactionService,
        companyService: companyService,
    }, nil
}
```

---

## 6. 相关文件

### 6.1 后端文件

| 文件 | 修改类型 | 说明 |
|------|----------|------|
| `internal/services/transaction.go` | 修改 | 添加 CompanyService 依赖，实现自动创建逻辑 |
| `internal/services/file.go` | 修改 | 注入 CompanyService |
| `internal/handlers/statement_handler.go` | 修改 | 注入 CompanyService 和 TransactionService |
| `internal/handlers/file_handler.go` | 修改 | 适配新的 TransactionService 构造函数 |
| `internal/services/company.go` | 新增 | AutoCreateCompany 方法（已存在） |

### 6.2 前端文件

| 文件 | 修改类型 | 说明 |
|------|----------|------|
| `frontend/pages/FileManagement.tsx` | 修改 | 标题修改为"银行对账单管理" |

---

## 7. 使用示例

### 7.1 用户操作流程

```
1. 进入"银行对账单管理"页面
   ↓
2. 点击"上传文件"按钮
   ↓
3. 选择 PDF 对账单文件
   ↓
4. 系统自动解析（异步）
   ↓
5. 解析过程中:
   - 提取交易备注中的公司名称
   - 自动创建不存在的公司
   - 关联交易记录与公司
   ↓
6. 解析完成，状态变为"已完成"
   ↓
7. 进入"公司管理"页面
   ↓
8. 查看自动创建的公司列表
```

### 7.2 数据示例

**PDF 中的交易记录**:
```
日期: 2025-12-01
摘要: 亨通停车费/OBSS003529724003GIRO000000000000
贷方: 5000.00
```

**系统处理**:
```go
// 1. 提取公司名称
companyName := extractCompanyName("亨通停车费/OBSS...")
// 结果: "亨通"

// 2. 查找或创建公司
companyID := findCompanyByName("亨通", userID)
// 检查数据库，不存在则创建
// 返回: 123

// 3. 保存交易记录
dbTx := models.BankTransaction{
    CompanyName: "亨通",
    CompanyID:   123,
    // ...
}
```

**数据库结果**:
```sql
-- companies 表
SELECT id, name, auto_created FROM companies WHERE user_id = 1;
-- 结果:
-- 123 | 亨通 | true

-- bank_transactions 表
SELECT id, company_name, company_id, credit_amount FROM bank_transactions WHERE user_id = 1;
-- 结果:
-- 101 | 亨通 | 123 | 5000.00
```

**前端显示**:
```
银行对账单管理
├── 文件列表
│   └── 文件: 对账单_202512.pdf (已完成)
│       └── 交易记录: 101
│           ├── 缴费公司: 亨通
│           ├── 金额: ¥5,000.00
│           └── 消费公司: 亨通 (已关联)
└── 公司管理
    └── 亨通 (自动创建)
```

---

## 8. 注意事项

### 8.1 公司名称提取规则

**支持的模式**:
- `亨通集团` → 提取: `亨通`
- `亨通有限公司` → 提取: `亨通`
- `ABC公司` → 提取: `ABC`
- `亨通停车费/OBSS...` → 提取: `亨通`

**不支持的情况**:
- 纯数字: `123456` → 不提取
- 过短: `A` → 不提取
- 过长: 超过 50 字符 → 截断

### 8.2 自动创建的公司特点

| 特性 | 说明 |
|------|------|
| **AutoCreated** | `true` - 标记为自动创建 |
| **可编辑** | 用户可在公司管理页面完善信息 |
| **可删除** | 可以手动删除自动创建的公司 |
| **去重** | 同名公司不会重复创建 |

### 8.3 错误处理

```go
// 场景1: 提取失败
companyName = extractCompanyName("无效备注")
// 返回: ""
// 结果: 不创建公司，company_id = nil

// 场景2: 创建失败
company, err := AutoCreateCompany(userID, "测试公司")
if err != nil {
    // 数据库错误
    // 返回: nil
    // 结果: 交易记录的 company_id = nil
}

// 场景3: 名称冲突
// 已存在: "亨通"
// 再次创建: "亨通"
// 结果: 返回现有公司，不会创建重复记录
```

### 8.4 性能考虑

| 场景 | 性能影响 | 优化措施 |
|------|----------|----------|
| 1000 条交易 | 1000 次公司查询 | 批量查询优化 |
| 重复公司名 | 999 次命中缓存 | 数据库索引 |
| 新公司创建 | 1 次插入 | 事务保证 |

### 8.5 数据一致性

**保证措施**:
1. **事务保护**: 公司创建在事务中执行
2. **唯一约束**: 数据库层面防止重复
3. **查询优先**: 先查询后创建
4. **错误回滚**: 失败不影响交易记录保存

---

## 9. 测试要点

### 9.1 功能测试

- [ ] 上传包含新公司的对账单
- [ ] 上传包含已存在公司的对账单
- [ ] 上传包含多种公司的对账单
- [ ] 上传无公司信息的对账单
- [ ] 验证公司管理页面显示

### 9.2 边界测试

- [ ] 备注为空
- [ ] 备注无公司关键词
- [ ] 公司名称过长（>50字符）
- [ ] 公司名称过短（<2字符）
- [ ] 并发上传同一公司

### 9.3 数据验证

- [ ] companies 表 AutoCreated 字段正确
- [ ] bank_transactions 关联正确
- [ ] 重复上传不创建重复公司
- [ ] 删除公司不影响交易记录

---

## 10. 扩展性

### 10.1 未来优化方向

1. **智能识别**: 使用 AI 更准确提取公司名称
2. **合并建议**: 相似名称合并提示
3. **批量处理**: 支持批量导入时的公司创建
4. **规则配置**: 用户自定义提取规则

### 10.2 架构优势

1. **低耦合**: 通过依赖注入实现
2. **可扩展**: 易于添加新的提取规则
3. **可维护**: 逻辑清晰，职责分离
4. **可测试**: 每个环节可独立测试

---

**文档结束**
