# 📑 文档快速索引

## 📚 所有文档列表

### 📋 维护规则 (3个)
| 文件 | 说明 | 状态 |
|------|------|------|
| **MAINTENANCE_RULES.md** | 文档维护规则和标准 | ✅ 永久 |
| **TEMP_FILES.md** | 临时文件标记说明 | ✅ 永久 |
| **README.md** | 本文件 - 文档索引 | ✅ 永久 |

---

### 📦 需求与设计 (4个)
| 编号 | 文件 | 说明 | 状态 |
|------|------|------|------|
| 01 | **01_requirements.md** | 项目需求文档 | ✅ 永久 |
| 02 | **02_architecture.md** | 整体架构设计 (19 个 Mermaid 图) | ✅ 永久 |
| 03 | **03_storage.md** | 存储层设计 (SQLite + GORM) | ✅ 永久 |
| 04 | **04_config.md** | 配置系统设计 (INI 文件) | ✅ 永久 |

---

### 🎯 功能实现 (4个)
| 编号 | 文件 | 说明 | 状态 |
|------|------|------|------|
| 05 | **05_model_ui_design.md** | AI 模型 UI 设计 (Dify 风格) | ✅ 永久 |
| 06 | **06_model_api.md** | API 接口参考手册 | ✅ 永久 |
| 07 | **07_model_usage.md** | 使用说明和操作指南 | ✅ 永久 |
| 08 | **08_model_fixes.md** | UI 修复与优化记录 | ✅ 永久 |

---

### 📊 总结与参考 (3个)
| 编号 | 文件 | 说明 | 状态 |
|------|------|------|------|
| 09 | **09_complete_summary.md** | 完整实现总结 | ✅ 永久 |
| - | **CLEANUP_SUMMARY.md** | 文档清理记录 (历史) | ✅ 永久 |
| - | **INDEX.md** | 本文件 - 快速索引 | ✅ 永久 |

---

## 🗑️ 临时文件目录

### temp/ - 临时探索
```
docs/temp/TEMP_*.md
```
**用途**: 临时想法、探索性文档
**保留期**: 30 天
**清理**: 定期删除

### WIP/ - 进行中的工作
```
docs/WIP/WIP_*.md
```
**用途**: 进行中的功能开发
**保留期**: 完成后转为正式文档
**清理**: 完成后删除或归档

---

## 🚀 快速查找

### 按功能
- **需求背景**: 01_requirements.md
- **架构设计**: 02_architecture.md
- **存储层**: 03_storage.md
- **配置系统**: 04_config.md
- **AI 模型配置**: 05_model_ui_design.md, 06_model_api.md, 07_model_usage.md
- **修复记录**: 08_model_fixes.md
- **完整总结**: 09_complete_summary.md

### 按用途
- **启动应用**: ../QUICK_START.md
- **维护文档**: MAINTENANCE_RULES.md, TEMP_FILES.md
- **清理记录**: CLEANUP_SUMMARY.md
- **文档索引**: README.md, INDEX.md

---

## 📝 文档创建流程

### 1. 创建正式文档
```bash
# 确定编号 (查看当前最大编号)
ls docs/0*.md | sort

# 创建新文档
touch docs/10_new_feature.md

# 添加到索引
vim docs/README.md
vim docs/INDEX.md
```

### 2. 创建临时文件
```bash
# 临时探索
touch docs/temp/TEMP_$(date +%Y%m%d)_exploration.md

# 进行中的工作
touch docs/WIP/WIP_$(date +%Y%m%d)_feature.md
```

### 3. 归档临时文件
```bash
# 完成后转为正式文档
mv docs/WIP/WIP_20260105_feature.md docs/10_feature.md

# 更新索引
vim docs/README.md
vim docs/INDEX.md
```

---

## 🎯 文档状态说明

### ✅ 永久保留
- 需求文档 (01_requirements.md)
- 设计文档 (02-04_*.md)
- 功能文档 (05-08_*.md)
- 总结文档 (09_*.md)
- 维护规则 (MAINTENANCE_RULES.md, TEMP_FILES.md)

### ⚠️ 需要标记
- 文件名以 `TEMP_` 或 `WIP_` 开头
- 放在 `temp/` 或 `WIP/` 目录

### ❌ 可以删除
- 超过 30 天的临时文件
- 已废弃且无历史价值的文档
- 重复内容的文档

---

## 📞 维护联系

**维护者**: fzxs
**创建时间**: 2026-01-05
**最后更新**: 2026-01-05
**文档版本**: v1.0.0

---

## 🔗 相关链接

- [项目主 README](../README.md)
- [快速启动指南](../QUICK_START.md)
- [维护规则](MAINTENANCE_RULES.md)
- [临时文件说明](TEMP_FILES.md)
