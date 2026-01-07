# 🗑️ 临时文件标记说明

## 当前文档分类 (2026-01-05)

### ✅ 永久保留文档 (15个)

#### 需求与设计 (4个)
```
01_requirements.md      ✅ 需求文档
02_architecture.md      ✅ 架构设计
03_storage.md           ✅ 存储层设计
04_config.md            ✅ 配置系统设计
```

#### 功能实现 (4个)
```
05_model_ui_design.md   ✅ AI 模型 UI 设计
06_model_api.md         ✅ API 接口参考
07_model_usage.md       ✅ 使用说明
08_model_fixes.md       ✅ 修复记录
```

#### 总结与参考 (7个)
```
09_complete_summary.md  ✅ 完整总结
10_prepaid_parking.md   ✅ 预收停车费管理
11_company_auto_creation.md ✅ 自动创建公司
12_parking_fee_management.md ✅ 实扣停车费管理
11_parking_fee_fix_summary.md ✅ Excel导入修复 ⭐
PDF_DISPLAY_SOLUTION.md ✅ PDF显示方案
README.md               ✅ 文档索引
```

#### 维护文档 (2个)
```
MAINTENANCE_RULES.md    ✅ 维护规则
TEMP_FILES.md           ✅ 临时文件说明 (本文件)
```

---

## ⚠️ 需要标记的临时文件

### 临时文件特征
1. ❌ 文件名以 `TEMP_` 或 `WIP_` 开头
2. ❌ 内容是探索性、草稿性质
3. ❌ 已过时但需要保留历史
4. ❌ 未完成的文档

### 当前检查
目前 docs/ 目录下 **没有** 需要标记的临时文件。

所有文件都是:
- ✅ 正式文档 (01-09)
- ✅ 索引文档 (README.md)
- ✅ 维护文档 (MAINTENANCE_RULES.md)
- ✅ 历史记录 (CLEANUP_SUMMARY.md)

---

## 📁 未来临时文件存放规则

### 方案 1: 使用 TEMP_ 前缀
```
docs/TEMP_exploration.md          # 临时探索
docs/TEMP_design_draft.md         # 设计草稿
docs/WIP_new_feature.md           # 进行中的功能
```

### 方案 2: 使用子目录
```
docs/temp/                        # 临时文件目录
docs/temp/TEMP_exploration.md
docs/temp/TEMP_notes.md

docs/WIP/                         # 进行中的工作
docs/WIP/WIP_feature_xxx.md
```

**推荐**: 使用子目录方案,更清晰

---

## 🎯 临时文件管理流程

### 1. 创建临时文件
```bash
# 创建临时目录 (如果不存在)
mkdir -p docs/temp
mkdir -p docs/WIP

# 创建临时探索文档
touch docs/temp/TEMP_20260105_ai_model_exploration.md

# 创建进行中的工作
touch docs/WIP/WIP_20260105_new_ui_design.md
```

### 2. 转为正式文档
```bash
# 完成后移动并重命名
mv docs/WIP/WIP_20260105_new_ui_design.md \
   docs/10_new_ui_design.md

# 更新索引
vim docs/README.md
```

### 3. 定期清理
```bash
# 每月检查临时文件
ls -la docs/temp/
ls -la docs/WIP/

# 删除超过 30 天的临时文件
find docs/temp/ -name "TEMP_*" -mtime +30 -delete
find docs/WIP/ -name "WIP_*" -mtime +30 -delete
```

---

## 📊 文档生命周期

```
探索阶段 → 设计阶段 → 实现阶段 → 总结阶段
   ↓          ↓          ↓          ↓
TEMP_      WIP_       正式编号   09_总结
   ↓          ↓          ↓          ↓
临时文件   进行中     永久保留   永久保留
```

### 示例流程
```
1. docs/temp/TEMP_idea.md          # 想法探索
2. docs/WIP/WIP_design.md          # 设计中
3. docs/10_feature.md              # 正式文档
4. docs/09_complete_summary.md     # 项目总结
```

---

## 🔍 如何识别临时文件

### 检查清单
- [ ] 文件名是否包含 `TEMP` 或 `WIP`？
- [ ] 内容是否只是草稿或想法？
- [ ] 是否已过时但需要保留历史？
- [ ] 是否未完成？

### 如果以上任一答案为"是"
→ 该文件应标记为临时文件

### 如果全部为"否"
→ 该文件是正式文档

---

## 📝 当前文档说明

### CLEANUP_SUMMARY.md
**类型**: 历史记录
**建议**: 保留
**原因**: 记录了文档清理过程,便于追溯

### MAINTENANCE_RULES.md
**类型**: 维护文档
**建议**: 永久保留
**原因**: 指导未来文档维护

---

## 🚀 快速参考

### 创建新文档
```bash
# 1. 查看下一个编号
cat docs/README.md | grep "^| [0-9]"

# 2. 创建文档
touch docs/10_new_feature.md

# 3. 添加到索引
vim docs/README.md
```

### 创建临时文件
```bash
# 探索性文档
touch docs/temp/TEMP_$(date +%Y%m%d)_exploration.md

# 进行中的工作
touch docs/WIP/WIP_$(date +%Y%m%d)_feature.md
```

### 清理临时文件
```bash
# 查看所有临时文件
find docs/ -name "TEMP_*" -o -name "WIP_*"

# 删除临时文件
rm docs/temp/TEMP_old_*.md
```

---

**维护者**: fzxs
**创建时间**: 2026-01-05
**最后更新**: 2026-01-05
