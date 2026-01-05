马尾巴vgfvffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff\
]认真 # 单据管理功能开发任务清单

## 📋 项目概览
**功能**: 银行对账单PDF上传、解析、存储、展示
**技术栈**: Go (后端) + React (前端) + SQLite (数据库)
**核心**: MD5去重 + 文本提取 + 余额验证

---

## 🎯 Phase 1: 数据库设计 (Day 1)

### 1.1 创建数据模型
- [ ] 定义 `StatementFile` 模型
- [ ] 定义 `BankTransaction` 模型
- [ ] 添加索引和外键
- [ ] 生成迁移文件

### 1.2 数据库初始化
- [ ] 创建数据库管理器
- [ ] 实现自动迁移
- [ ] 测试连接

---

## 📦 Phase 2: 后端服务层 (Day 1-2)

### 2.1 文件服务
- [ ] 实现 `UploadStatementFile` 方法
- [ ] 实现 MD5 计算和去重
- [ ] 实现年月目录创建
- [ ] 实现文件存储
- [ ] 实现文件查询

### 2.2 PDF解析服务
- [ ] 集成 `pdftotext` 命令行
- [ ] 实现文本提取
- [ ] 实现头部解析 (账号/账户名/日期等)
- [ ] 实现表格解析 (11列数据)
- [ ] 实现多行字段合并
- [ ] 实现尾部汇总解析

### 2.3 验证服务
- [ ] 字段完整性验证
- [ ] 余额连续性验证
- [ ] 汇总数据验证
- [ ] 错误处理和回滚

### 2.4 交易服务
- [ ] 批量插入交易记录
- [ ] 公司名称智能提取
- [ ] 关联公司ID

---

## 🎨 Phase 3: 后端处理器 (Day 2-3)

### 3.1 文件处理器
- [ ] `UploadAndParse` 主流程
- [ ] 状态管理 (pending/processing/completed/error)
- [ ] 错误处理和回滚

### 3.2 交易处理器
- [ ] 获取交易列表
- [ ] 搜索和筛选
- [ ] 分页支持

### 3.3 Wails绑定
- [ ] 添加到 `app.go`
- [ ] 生成TypeScript定义

---

## 🔌 Phase 4: 前端服务层 (Day 3)

### 4.1 服务接口定义
- [ ] `IStatementService` 接口
- [ ] `IFileService` 接口

### 4.2 真实服务实现
- [ ] `StatementServiceImpl`
- [ ] `FileServiceImpl`
- [ ] 文件上传方法
- [ ] 交易查询方法

### 4.3 服务工厂
- [ ] 更新 `factory.ts`
- [ ] 配置 USE_MOCK = false

---

## 🎨 Phase 5: 前端页面开发 (Day 4)

### 5.1 文件上传页面
- [ ] 拖拽上传组件
- [ ] 文件选择器
- [ ] 上传进度显示
- [ ] 结果反馈 (成功/失败)
- [ ] 错误提示

### 5.2 交易明细列表
- [ ] 表格展示
- [ ] 搜索功能
- [ ] 类型筛选
- [ ] 排序功能
- [ ] 分页组件

### 5.3 文件管理列表
- [ ] 已上传文件列表
- [ ] 文件状态显示
- [ ] 重新解析按钮
- [ ] 删除功能

### 5.4 详情页面
- [ ] 头部信息展示
- [ ] 交易明细表格
- [ ] 汇总数据
- [ ] 导出功能

---

## 🔗 Phase 6: 路由和导航 (Day 4)

### 6.1 页面集成
- [ ] 添加到 `App.tsx`
- [ ] 添加到侧边栏 `Layout.tsx`
- [ ] 更新 `AppRoute` 枚举

### 6.2 路由配置
- [ ] 文件管理路由
- [ ] 交易明细路由
- [ ] 上传页面路由

---

## 🧪 Phase 7: 测试和优化 (Day 5)

### 7.1 单元测试
- [ ] PDF解析测试
- [ ] 验证逻辑测试
- [ ] 文件上传测试

### 7.2 集成测试
- [ ] 完整流程测试
- [ ] 边界情况测试
- [ ] 错误处理测试

### 7.3 性能测试
- [ ] 大文件处理
- [ ] 批量数据插入
- [ ] 搜索性能

---

## 📚 Phase 8: 文档和部署 (Day 5)

### 8.1 技术文档
- [ ] 数据库文档
- [ ] API文档
- [ ] 部署指南

### 8.2 用户文档
- [ ] 使用手册
- [ ] 常见问题
- [ ] 故障排除

---

## 🔍 详细任务分解

### 数据库表结构

```sql
-- statement_files
id, user_id, original_name, storage_path, md5, file_size, file_type,
status, parse_error, account_no, account_name, bank_name, currency,
account_type, period_start, period_end, reconciliation_period,
opening_balance, closing_balance, debit_total, credit_total,
record_count, created_at, updated_at

-- bank_transactions
id, file_id, user_id, sequence_no, booking_date, value_date,
transaction_type, voucher_type, voucher_no, details, debit_amount,
credit_amount, balance, reference_no, notes, company_name,
company_id, created_at
```

### 核心算法流程

```
1. 上传文件
   ↓
2. 计算MD5
   ↓
3. 检查重复
   ↓
4. 创建目录 (202512/)
   ↓
5. 保存文件 (MD5.pdf)
   ↓
6. 创建记录 (status=pending)
   ↓
7. 调用 pdftotext
   ↓
8. 解析文本
   ↓
9. 验证数据
   ↓
10. 保存交易
   ↓
11. 更新状态 (status=completed)
```

### 关键代码位置

**后端**:
- `internal/models/statement_file.go`
- `internal/models/bank_transaction.go`
- `internal/services/statement_file.go`
- `internal/services/pdf_parser.go`
- `internal/services/validation.go`
- `internal/services/transaction.go`
- `internal/handlers/statement_handler.go`
- `app.go` (添加绑定)

**前端**:
- `types.ts` (添加类型)
- `services/interfaces/index.ts`
- `services/impl/statement.ts`
- `services/impl/file.ts`
- `services/factory.ts`
- `pages/StatementUpload.tsx`
- `pages/StatementTransactions.tsx`
- `pages/StatementFiles.tsx`
- `App.tsx`
- `components/Layout.tsx`

---

## ✅ 完成标准

### 功能完整性
- [ ] 文件上传并解析成功
- [ ] MD5去重生效
- [ ] 余额验证通过
- [ ] 交易明细完整
- [ ] 搜索筛选正常
- [ ] 错误处理完善

### 代码质量
- [ ] 类型安全
- [ ] 错误处理
- [ ] 代码注释
- [ ] 测试覆盖

### 用户体验
- [ ] 上传进度可见
- [ ] 错误提示清晰
- [ ] 操作反馈及时
- [ ] 界面响应流畅

---

## 🎯 里程碑

- **Day 1**: 数据库 + 文件服务
- **Day 2**: PDF解析 + 验证
- **Day 3**: 后端完整 + 前端服务
- **Day 4**: 前端页面 + 路由
- **Day 5**: 测试 + 文档

---

## 📝 注意事项

1. **依赖检查**: 确保系统安装 `pdftotext` (poppler-utils)
2. **存储路径**: 配置文件中指定存储根目录
3. **用户系统**: 当前使用硬编码 user_id=1
4. **错误回滚**: 文件保存失败时删除已创建的文件
5. **性能优化**: 大文件考虑异步处理

---

## 🚀 开始执行

**当前状态**: 🟡 待开始
**优先级**: 高
**预计工时**: 5天

**下一步**: 开始 Phase 1 - 数据库设计
