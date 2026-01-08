# SmartReconcile - 智能对账单管理系统

**基于 Wails (Go + React) 的银行对账单智能解析与管理系统**

---

## ✨ 核心功能

### 📁 文件管理
- ✅ PDF 文件上传与存储
- ✅ MD5 指纹去重
- ✅ 年月目录结构
- ✅ 文件状态追踪（待处理/处理中/已完成/错误）

### 🔍 智能解析
- ✅ PDF 表格文本提取（pdftotext）
- ✅ 银行账户信息识别
- ✅ 交易明细批量提取
- ✅ 期初/期末余额计算

### ✅ 数据验证
- ✅ 表头完整性检查
- ✅ 余额连续性验证
- ✅ 汇总数据一致性验证
- ✅ 详细错误报告

### 📊 交易管理
- ✅ 交易明细列表
- ✅ 多条件筛选（日期、类型、金额）
- ✅ 智能公司名称提取
- ✅ 分页与排序

---

## 🚀 快速开始

### 前置要求

```bash
# 1. 安装 pdftotext (核心依赖)
# Ubuntu/Debian
sudo apt-get install poppler-utils

# macOS
brew install poppler

# 2. 安装 Wails CLI
go install github.com/wailsapp/wails/v2/cmd/wails@latest
```

### 启动应用

```bash
cd /home/fzxs/workspaces/demo/SmartReconcile
wails dev
```

应用将在 `http://localhost:34115` 启动。

**默认登录**: admin / admin

---

## 🏗️ 系统架构

```
前端 (React + TypeScript) → Wails 绑定 → 后端 (Go)
    ↓
数据库 (SQLite + GORM)
    ↓
文件存储 (年月目录 + MD5命名)
```

**核心流程**：
```
上传 PDF → MD5去重 → 文件存储 → pdftotext解析 →
数据验证 → 保存数据库 → 前端展示
```

---

## 📁 项目结构

```
SmartReconcile/
├── docs/                    # 文档
│   ├── implementation_summary.md  # 实现总结
│   ├── test_guide.md       # 测试指南
│   └── deployment_checklist.md    # 部署清单
├── frontend/                # 前端代码
│   ├── pages/
│   │   ├── FileManagement.tsx      # 文件管理页面
│   │   └── TransactionList.tsx     # 交易明细页面
│   ├── services/
│   │   └── impl/statement_file.ts  # 文件服务实现
│   └── App.tsx              # 主应用
├── internal/                # 后端代码
│   ├── models/
│   │   ├── file.go          # 文件模型
│   │   └── transaction.go   # 交易模型
│   ├── services/
│   │   ├── statement_file.go    # 文件服务
│   │   ├── pdf_parser.go    # PDF解析
│   │   ├── validation.go    # 验证服务
│   │   └── transaction.go   # 交易服务
│   ├── handlers/
│   │   └── statement_handler.go  # 处理器
│   └── app.go               # Wails 绑定
└── go.mod                   # Go 依赖
```

---

## 🎯 使用流程

### 1. 上传对账单
- 点击"单据管理" → "上传文件"
- 选择 PDF 文件
- 等待自动解析（约 2-5 秒）

### 2. 查看解析结果
- 文件状态变为"已完成"
- 显示账户信息、期间、汇总数据

### 3. 管理交易记录
- 点击"查看交易明细"
- 使用筛选功能查找数据
- 支持导出（待实现）

### 4. 数据验证
- 点击"验证"按钮
- 检查余额连续性
- 查看验证报告

---

## 🔧 技术要点

### 文件存储策略
```
存储路径: /config_path/YYYYMM/MD5.pdf
优势: 按月归档、自动去重、避免特殊字符
```

### 数据验证机制
```go
// 余额连续性验证
closingBalance = openingBalance + creditTotal - debitTotal
if abs(closingBalance - calculated) > 0.01 {
    return error("余额不连续")
}
```

### PDF 解析
- 使用 `pdftotext -layout` 保持表格结构
- 支持多行字段合并
- 空行和格式异常处理

---

## 📊 性能指标

| 操作 | 预期耗时 | 说明 |
|------|---------|------|
| 文件上传 | < 2s | 取决于文件大小 |
| PDF 解析 | < 5s | 100页以内 |
| 数据验证 | < 1s | 1000条记录 |
| 列表加载 | < 500ms | 50条记录 |

---

## 🔍 常见问题

**Q: pdftotext 未找到**
```bash
sudo apt-get install poppler-utils
```

**Q: 上传失败**
- 检查存储目录权限
- 查看日志文件

**Q: 解析结果为空**
- 确认 PDF 是文本型（非扫描件）
- 检查表格格式是否标准

---

## 📖 详细文档

- **[实现总结](docs/implementation_summary.md)** - 完整功能说明
- **[测试指南](docs/test_guide.md)** - 测试步骤和方法
- **[部署清单](docs/deployment_checklist.md)** - 生产部署检查

---

## 📦 自动发布 (GitHub Actions)

本项目配置了基于 GitHub Actions 的自动构建与发布流程。

### 触发发布
只需推送一个以 `v` 开头的标签即可触发 Windows 版本的自动构建并发布到 GitHub Release：

```bash
# 1. 提交代码
git add .
git commit -m "feat: your features"
git push origin main

# 2. 打标签并推送 (触发自动发布)
git tag v1.0.0
git push origin v1.0.0
```

### 发布产物
GitHub Action 会自动构建：
- `SmartReconcile.exe` (便携版)
- `SmartReconcile-installer.exe` (安装包)

---

## 🔄 代码同步 (Dual Push)

项目已配置为同时推送到 GitHub 和 Gitee，确保代码实时备份。

### 配置说明
当前的 `origin` 包含多个推送地址：
- **GitHub**: `git@github.com:16chusi/SmartReconcile.git` (用于 CI/CD 和 Release)
- **Gitee**: `git@gitee.com:duola-tools/SmartReconcile.git` (用于国内备份)

### 推送命令
使用标准的推送命令即可同步到两个平台：
```bash
git push origin main
```

---

## 🚀 生产构建

### 自动化构建 (推荐)
通过推送标签触发 GitHub Actions 自动构建 Windows 平台版本。

### 本地构建
```bash
# 构建前端
cd frontend && npm run build && cd ..

# 构建应用 (Windows)
wails build -platform windows/amd64 -nsis

# 构建应用 (Linux)
wails build -tags webkit2_41
```

输出文件位于: `./build/bin/`


---

## 📞 技术支持

如有问题，请查看：
1. 系统日志文件
2. [测试指南](docs/test_guide.md)
3. [部署清单](docs/deployment_checklist.md)

---

**SmartReconcile** © 2025 - 智能对账单管理系统

**最后更新**: 2026-01-05
**版本**: v1.0.0
**状态**: ✅ 完成，可测试
