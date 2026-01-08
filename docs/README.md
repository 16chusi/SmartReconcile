# 📚 SmartReconcile 文档索引

## 🚀 快速开始

| 类型 | 文档 | 说明 |
|------|------|------|
| 🚀 启动 | [../QUICK_START.md](../QUICK_START.md) | 3 步快速启动指南 |
| 📊 报表管理 | [15_report_management.md](15_report_management.md) | 报表管理完整文档 |
| 🎯 PDF方案 | [PDF_DISPLAY_SOLUTION.md](PDF_DISPLAY_SOLUTION.md) | PDF 显示完整方案 |

---

## 📖 文档目录

### 一、需求与架构 (1-4)

| 编号 | 文档 | 说明 |
|------|------|------|
| 01 | [01_requirements.md](01_requirements.md) | 项目需求文档 |
| 02 | [02_architecture.md](02_architecture.md) | 整体架构设计 (19 个 Mermaid 图) |
| 03 | [03_storage.md](03_storage.md) | 存储层设计 (SQLite + GORM) |
| 04 | [04_config.md](04_config.md) | 配置系统设计 (INI 文件) |

### 二、AI 模型配置功能 (5-8)

| 编号 | 文档 | 说明 |
|------|------|------|
| 05 | [05_model_ui_design.md](05_model_ui_design.md) | UI 设计 - Dify 风格 |
| 06 | [06_model_api.md](06_model_api.md) | API 接口参考 |
| 07 | [07_model_usage.md](07_model_usage.md) | 使用说明 |
| 08 | [08_model_fixes.md](08_model_fixes.md) | UI 修复与优化 |

### 三、停车费管理功能 (10-13)

| 编号 | 文档 | 说明 |
|------|------|------|
| 10 | [10_prepaid_parking.md](10_prepaid_parking.md) | 预收停车费管理 |
| 11 | [11_company_auto_creation.md](11_company_auto_creation.md) | 自动创建公司功能 |
| 12 | [12_parking_fee_management.md](12_parking_fee_management.md) | 实扣停车费管理 |
| 13 | [13_excel_import_fix.md](13_excel_import_fix.md) | Excel导入修复 |

### 四、核心解决方案

| 文档 | 说明 |
|------|------|
| [PDF_DISPLAY_SOLUTION.md](PDF_DISPLAY_SOLUTION.md) | PDF 显示完整方案 |

### 五、开发规范

| 文档 | 说明 |
|------|------|
| [DEV_GUIDELINES.md](DEV_GUIDELINES.md) | 开发规范与最佳实践 |

---

## 🔍 按功能查找

### AI 模型配置
```
需求 → 设计 → 实现 → 修复 → 总结
01    05     07     08     09
```

### 停车费管理
```
预收停车费 → 自动创建公司 → 实扣停车费 → Excel修复
10           11               12            13
```

### 存储与配置
```
架构 → 存储 → 配置
02     03     04
```

---

## 📊 文档清单

### 永久保留文档 (14个)

**需求与设计 (4个)**
- ✅ 01_requirements.md - 项目需求文档
- ✅ 02_architecture.md - 架构设计 (19 图)
- ✅ 03_storage.md - 存储层设计
- ✅ 04_config.md - 配置系统

**AI 模型配置 (4个)**
- ✅ 05_model_ui_design.md - UI 设计
- ✅ 06_model_api.md - API 参考
- ✅ 07_model_usage.md - 使用说明
- ✅ 08_model_fixes.md - 修复记录

**停车费管理 (4个)**
- ✅ 10_prepaid_parking.md - 预收停车费
- ✅ 11_company_auto_creation.md - 自动创建公司
- ✅ 12_parking_fee_management.md - 实扣停车费
- ✅ 13_excel_import_fix.md - Excel修复

**核心解决方案 (2个)**
- ✅ 15_report_management.md - 报表管理模块（已完成）
- ✅ PDF_DISPLAY_SOLUTION.md - PDF显示方案

**索引 (1个)**
- ✅ README.md - 本文件

**注意**: 09_complete_summary.md 已归档（AI模型配置总结），14_reconciliation_design.md 保留为对账模块设计参考

---

## 💡 快速导航

### 我想...
- **启动应用** → [../QUICK_START.md](../QUICK_START.md)
- **使用报表** → [15_report_management.md](15_report_management.md)
- **解决 PDF 问题** → [PDF_DISPLAY_SOLUTION.md](PDF_DISPLAY_SOLUTION.md)
- **配置 AI 模型** → [05_model_ui_design.md](05_model_ui_design.md)
- **管理停车费** → [12_parking_fee_management.md](12_parking_fee_management.md)
- **查看架构** → [02_architecture.md](02_architecture.md)
- **了解存储** → [03_storage.md](03_storage.md)

---

## 📁 目录结构

```
SmartReconcile/
├── README.md                    # 项目主 README
├── QUICK_START.md              # 快速启动指南
└── docs/
    ├── README.md               # ← 本文件 (文档索引)
    │
    ├── 📦 需求与设计
    │   ├── 01_requirements.md
    │   ├── 02_architecture.md
    │   ├── 03_storage.md
    │   └── 04_config.md
    │
    ├── 🎯 AI 模型配置
    │   ├── 05_model_ui_design.md
    │   ├── 06_model_api.md
    │   ├── 07_model_usage.md
    │   └── 08_model_fixes.md
    │
    ├── 🚗 停车费管理
    │   ├── 10_prepaid_parking.md
    │   ├── 11_company_auto_creation.md
    │   ├── 12_parking_fee_management.md
    │   └── 13_excel_import_fix.md
    │
    ├── 📊 核心解决方案
    │   ├── 15_report_management.md      # 报表管理（已完成）
    │   └── PDF_DISPLAY_SOLUTION.md      # PDF显示方案
    │
    └── 🗑️ 临时文件 (定期清理)
        ├── temp/               # 临时探索 (TEMP_*.md)
        └── WIP/                # 进行中 (WIP_*.md)

**归档文档**: 09_complete_summary.md (AI模型配置总结)
```

---

## ✅ 文档特点

- ✅ **结构清晰** - 分类明确，易于查找
- ✅ **代码可复制** - 所有代码块可直接使用
- ✅ **包含图表** - 架构设计包含 19 个 Mermaid 图
- ✅ **中英双语** - 关键注释双语对照
- ✅ **快速导航** - 每个文档都有 TOC 目录
- ✅ **状态标识** - 清晰标注已完成/进行中/归档

---

## 📝 文档维护

### 创建新文档
```bash
# 1. 查看下一个编号
ls docs/0*.md docs/1*.md 2>/dev/null | sort | tail -1

# 2. 创建文档
touch docs/14_new_feature.md

# 3. 更新索引
vim docs/README.md
```

### 创建临时文件
```bash
# 临时探索
touch docs/temp/TEMP_$(date +%Y%m%d)_exploration.md

# 进行中的工作
touch docs/WIP/WIP_$(date +%Y%m%d)_feature.md
```

### 定期清理
```bash
# 查看临时文件
find docs/ -name "TEMP_*" -o -name "WIP_*"

# 删除超过 30 天的临时文件
find docs/temp/ -name "TEMP_*" -mtime +30 -delete
find docs/WIP/ -name "WIP_*" -mtime +30 -delete
```

---

**最后更新**: 2026-01-08
**文档版本**: v2.2.0
**核心文档**: 14 个
**临时目录**: 2 个 (temp/, WIP/)
**归档文档**: 1 个 (09_complete_summary.md)
