# 📚 SmartReconcile 文档索引

## 🎯 快速导航

### 🚀 开始使用
- **[QUICK_START.md](../QUICK_START.md)** - 3 步快速启动指南
- **[PDF_DISPLAY_SOLUTION.md](PDF_DISPLAY_SOLUTION.md)** - PDF 显示完整方案 ⭐ 新增
- **[09_complete_summary.md](09_complete_summary.md)** - 完整项目总结

---

## 📖 文档目录

### 一、需求与架构 (1-4)

| 编号 | 文档 | 说明 |
|------|------|------|
| 01 | [01_requirements.md](01_requirements.md) | 项目需求文档 |
| 02 | [02_architecture.md](02_architecture.md) | 整体架构设计 (含 19 个 Mermaid 图) |
| 03 | [03_storage.md](03_storage.md) | 存储层设计 (SQLite + GORM) |
| 04 | [04_config.md](04_config.md) | 配置系统设计 (INI 文件) |

### 二、AI 模型配置功能 (5-8)

| 编号 | 文档 | 说明 |
|------|------|------|
| 05 | [05_model_ui_design.md](05_model_ui_design.md) | UI 设计 - Dify 风格 |
| 06 | [06_model_api.md](06_model_api.md) | API 接口参考 |
| 07 | [07_model_usage.md](07_model_usage.md) | 使用说明 |
| 08 | [08_model_fixes.md](08_model_fixes.md) | UI 修复与优化 |

### 三、总结与参考 (9-12)

| 编号 | 文档 | 说明 |
|------|------|------|
| 09 | [09_complete_summary.md](09_complete_summary.md) | 完整实现总结 |
| 10 | [10_prepaid_parking.md](10_prepaid_parking.md) | 预收停车费管理 |
| 11 | [11_company_auto_creation.md](11_company_auto_creation.md) | 自动创建公司功能 ⭐ 新增 |
| 12 | [12_parking_fee_management.md](12_parking_fee_management.md) | 实扣停车费管理 ⭐ 新增 |
| 13 | [13_excel_import_fix.md](13_excel_import_fix.md) | Excel导入修复 ⭐ 新增 |
| - | [README.md](README.md) | 本文件 - 文档索引 |

---

## 🔍 按功能查找

### AI 模型配置功能
```
需求 → 设计 → 实现 → 修复 → 总结
01    05     07     08     09
```

### 存储与配置系统
```
架构 → 存储 → 配置
02     03     04
```

---

## 📊 项目状态

| 模块 | 状态 | 文档 |
|------|------|------|
| 需求分析 | ✅ | 01 |
| 架构设计 | ✅ | 02 |
| 存储层 | ✅ | 03 |
| 配置系统 | ✅ | 04 |
| AI 模型 UI | ✅ | 05 |
| API 接口 | ✅ | 06 |
| 使用说明 | ✅ | 07 |
| UI 修复 | ✅ | 08 |
| 项目总结 | ✅ | 09 |
| 预收停车费 | ✅ | 10 |
| 自动创建公司 | ✅ | 11 |
| 实扣停车费 | ✅ | 12 |
| Excel修复 | ✅ | 13 |

---

## 🚀 快速开始

### 最小化阅读路径
1. **[QUICK_START.md](../QUICK_START.md)** - 立即启动应用
2. **[09_complete_summary.md](09_complete_summary.md)** - 了解完整实现

### 深度理解路径
1. **[01_requirements.md](01_requirements.md)** - 需求背景
2. **[02_architecture.md](02_architecture.md)** - 架构设计
3. **[05_model_ui_design.md](05_model_ui_design.md)** - UI 设计
4. **[07_model_usage.md](07_model_usage.md)** - 使用方法
5. **[09_complete_summary.md](09_complete_summary.md)** - 完整总结

---

## 📁 文档结构

```
SmartReconcile/
├── README.md                    # 项目主 README
├── QUICK_START.md              # 快速启动指南
└── docs/
    ├── 📋 维护规则
    │   ├── MAINTENANCE_RULES.md  # 文档维护规则
    │   ├── TEMP_FILES.md         # 临时文件说明
    │   └── README.md             # ← 本文件 (文档索引)
    │
    ├── 📦 需求与设计 (永久保留)
    │   ├── 01_requirements.md    # 需求文档
    │   ├── 02_architecture.md    # 架构设计 (19 图)
    │   ├── 03_storage.md         # 存储层设计
    │   └── 04_config.md          # 配置系统设计
    │
    ├── 🎯 功能实现 (永久保留)
    │   ├── 05_model_ui_design.md # AI 模型 UI 设计
    │   ├── 06_model_api.md       # API 接口参考
    │   ├── 07_model_usage.md     # 使用说明
    │   └── 08_model_fixes.md     # UI 修复记录
    │
    ├── 📊 总结与参考 (永久保留)
    │   ├── 09_complete_summary.md # 完整实现总结
    │   ├── 10_prepaid_parking.md  # 预收停车费管理
    │   ├── 11_company_auto_creation.md # 自动创建公司 ⭐
    │   ├── 12_parking_fee_management.md # 实扣停车费管理 ⭐
    │   └── CLEANUP_SUMMARY.md    # 清理记录
    │
    ├── 🎯 核心解决方案
    │   └── PDF_DISPLAY_SOLUTION.md # PDF 显示完整方案 ⭐
    │
    └── 🗑️ 临时文件 (定期清理)
        ├── temp/                 # 临时探索
        │   └── TEMP_*.md         # 临时文件
        └── WIP/                  # 进行中
            └── WIP_*.md          # 进行中的工作
```

---

## 💡 文档使用指南

### 查找特定信息
- **PDF 无法显示**: 查看 **[PDF_DISPLAY_SOLUTION.md](PDF_DISPLAY_SOLUTION.md)** ⭐ **新增**
- **自动创建公司**: 查看 **[11_company_auto_creation.md](11_company_auto_creation.md)** ⭐ **新增**
- **实扣停车费**: 查看 **[12_parking_fee_management.md](12_parking_fee_management.md)** ⭐ **新增**
- **预收停车费**: 查看 **[10_prepaid_parking.md](10_prepaid_parking.md)**
- **Wails 启动问题**: 查看 `09_complete_summary.md` 的故障排除部分
- **数据库结构**: 查看 `03_storage.md`
- **UI 交互**: 查看 `05_model_ui_design.md`
- **API 调用**: 查看 `06_model_api.md`
- **维护规则**: 查看 `MAINTENANCE_RULES.md`
- **临时文件**: 查看 `TEMP_FILES.md`

### 文档特点
- ✅ 所有文档都有 TOC 目录
- ✅ 代码块可复制
- ✅ 包含 Mermaid 图表
- ✅ 中英双语注释

---

## 📞 需要帮助?

1. **PDF 显示问题**: 查看 **[PDF_DISPLAY_SOLUTION.md](PDF_DISPLAY_SOLUTION.md)** ⭐
2. **自动创建公司**: 查看 **[11_company_auto_creation.md](11_company_auto_creation.md)** ⭐
3. **实扣停车费**: 查看 **[12_parking_fee_management.md](12_parking_fee_management.md)** ⭐
4. **Excel导入修复**: 查看 **[13_excel_import_fix.md](13_excel_import_fix.md)** ⭐
5. **快速启动**: 查看 `../QUICK_START.md`
6. **完整实现**: 查看 `09_complete_summary.md`
7. **维护规则**: 查看 `MAINTENANCE_RULES.md`
8. **文档索引**: 查看本文件

---

**最后更新**: 2026-01-07
**文档版本**: v1.4.0
**核心文档**: 14 个
**维护文档**: 2 个
**临时目录**: 2 个 (temp/, WIP/)

**新增**:
- PDF_DISPLAY_SOLUTION.md - PDF 显示完整解决方案
- 11_company_auto_creation.md - 自动创建公司功能
- 12_parking_fee_management.md - 实扣停车费管理
- 13_excel_import_fix.md - Excel导入问题修复
