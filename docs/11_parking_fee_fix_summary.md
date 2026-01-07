# 实扣停车费功能 - Excel导入问题修复总结

## 问题描述

用户在导入Excel文件时遇到错误提示："消费次数必须大于0"

## 根本原因分析

### Excel文件格式
用户提供的Excel模板 `docs/temp/2024年10消费记录.xlsx` 格式如下：
```
第1行: [内蒙古甘润贸易有限公司2024年10月份收费统计表]
第2行: [序号 所属单位 总次数 总金额]
第3行: [1 乌拉特中旗翔泰物流有限责任公司 3 102.00]
第4行: [2 内蒙古品创贸易有限公司 15 876.00]
...
```

### 原代码问题
1. **表头检测逻辑不完善**：原代码只检测 `rows[0][0] == "序号"`，但实际表头在第2行
2. **起始行判断错误**：导致从第1行开始解析，把标题行当作数据行
3. **格式检测不准确**：未正确识别 `[序号, 所属单位, 总次数, 总金额]` 格式

## 修复方案

### 1. 改进 parseExcel 函数

```go
// 自动检测起始行
startRow := 0
found := false

for i := 0; i < len(rows) && !found; i++ {
    if len(rows[i]) < 4 {
        continue
    }

    firstCell := rows[i][0]

    // 检测表头行：第一列是"序号"或"所属单位"
    if firstCell == "序号" || firstCell == "所属单位" {
        startRow = i + 1
        found = true
        break
    }

    // 检测数据行：第一列是数字
    if len(firstCell) > 0 && firstCell[0] >= '0' && firstCell[0] <= '9' {
        startRow = i
        found = true
        break
    }
}
```

### 2. 增强数据过滤

```go
// 跳过表头行
if row[0] == "序号" || row[0] == "所属单位" {
    continue
}

// 跳过标题行（包含"统计表"等字样）
if len(row[0]) > 10 || (len(row) == 1 && len(row[0]) > 20) {
    continue
}

// 过滤无效数据
if companyName == "" || times <= 0 || amount <= 0 {
    fmt.Printf("[parseExcel] 跳过无效数据: 公司=%s, 次数=%d, 金额=%.2f\n",
        companyName, times, amount)
    continue
}
```

### 3. 增强调试日志

在关键节点添加详细日志输出：
- 文件总行数
- 第1、2行内容（用于识别格式）
- 检测到的起始行
- 每行解析结果
- 最终解析记录数

## 支持的Excel格式

### 格式1：标准4列
```
[公司名称, 月份, 次数, 金额]
```

### 格式2：带序号
```
[序号, 公司名称, 次数, 金额]
```

### 格式3：带表头（用户实际使用）
```
[标题行（可选）]
[序号, 所属单位, 总次数, 总金额]
[1, 公司A, 3, 102.00]
[2, 公司B, 15, 876.00]
```

## 月份处理流程

1. 用户在前端选择日期（如：2024-10-15）
2. 提取月份：`2024-10`
3. Excel解析时，如果记录没有月份字段，自动填充用户选择的月份
4. 验证时确保月份不为空

## 完整数据流

```
前端选择日期 + 上传Excel
    ↓
提取月份参数 (YYYY-MM)
    ↓
后端 ImportExcel(month, fileData)
    ↓
detectFileType() → 判断为 xlsx
    ↓
parseExcel() → 自动检测格式并解析
    ↓
自动填充月份 (如果为空)
    ↓
validateRecord() → 验证数据完整性
    ↓
事务处理：
  - 清理旧数据 (同月份)
  - 查找或创建公司 (带缓存)
  - 批量插入记录
    ↓
返回成功/失败
```

## 测试建议

### 1. 测试Excel文件准备
确保 `docs/temp/2024年10消费记录.xlsx` 格式正确：
- 第1行：标题（可选）
- 第2行：表头（序号 所属单位 总次数 总金额）
- 第3行起：数据

### 2. 前端操作流程
1. 进入"实扣停车费管理"页面
2. 点击"导入Excel"按钮
3. 选择日期（如：2024-10-15）
4. 选择Excel文件
5. 点击"确认导入"

### 3. 查看后台日志
导入时会输出详细日志：
```
[ImportExcel] 文件类型: xlsx
[parseExcel] 总行数: 51
[parseExcel] 第1行: [内蒙古甘润贸易有限公司2024年10月份收费统计表]
[parseExcel] 第2行: [序号 所属单位 总次数 总金额]
[parseExcel] 检测到表头在第2行，从第3行开始解析
[parseExcel] 解析数据行[3]: [1 乌拉特中旗翔泰物流有限责任公司 3 102.00]
[parseExcel] 格式2: 序号=1, 公司=乌拉特中旗翔泰物流有限责任公司, 次数=3, 金额=102.00
...
[ImportExcel] 解析到 50 条记录
[ImportExcel] 记录[0]: CompanyName=乌拉特中旗翔泰物流有限责任公司, Month=, Times=3, Amount=102.00
[ImportExcel] 第0条记录填充月份: 2024-10
...
[validateRecord] 校验: CompanyName=乌拉特中旗翔泰物流有限责任公司, Month=2024-10, Times=3, Amount=102.00
```

## 相关文件

### 后端
- `internal/services/parking_fee.go` - 核心解析逻辑
- `internal/models/parking_fee.go` - 数据库模型
- `internal/handlers/parking_fee_handler.go` - API处理器
- `app.go` - 路由注册

### 前端
- `frontend/pages/ParkingFee.tsx` - 页面组件
- `frontend/services/impl/parking_fee.ts` - 服务实现
- `frontend/types.ts` - TypeScript类型定义
- `frontend/wailsjs/go/main/App.d.ts` - Go绑定声明

## 2026-01-07 追加修复

### 问题2：统计行和空行过滤

**问题描述**：
Excel 文件末尾包含：
- 统计行：`[9, 合计, 22749, 841951.60]`
- 空行：`[, , , ]`

导致错误：
```
[validateRecord] 校验: CompanyName=合计, Month=2024-10, Times=22749, Amount=841951.60
[validateRecord] 校验: CompanyName=, Month=2024-10, Times=0, Amount=0.00
前端提示: "第44行数据校验失败: 消费公司不能为空"
```

**修复方案**：
在 `parseExcel` 函数中增强过滤逻辑：

```go
// 过滤无效数据 - 增强版
// 1. 公司名称为空
if companyName == "" {
    fmt.Printf("[parseExcel] 跳过: 公司名称为空\n")
    continue
}

// 2. 公司名称是"合计"、"总计"、"汇总"等统计行
if companyName == "合计" || companyName == "总计" || companyName == "汇总" ||
   companyName == "合计:" || companyName == "总计:" {
    fmt.Printf("[parseExcel] 跳过: 统计行 (%s)\n", companyName)
    continue
}

// 3. 次数或金额为0
if times <= 0 || amount <= 0 {
    fmt.Printf("[parseExcel] 跳过: 次数或金额为零 (公司=%s, 次数=%d, 金额=%.2f)\n",
        companyName, times, amount)
    continue
}
```

**测试结果**：
```
原始行数: 13
检测到表头在第2行，从第3行开始解析

第3行: ✓ 导入 - 公司=乌拉特中旗翔泰物流有限责任公司, 次数=3, 金额=102.00
...
第10行: ✓ 导入 - 公司=包头市亿车源物流有限公司, 次数=745, 金额=31091.20
第11行: 跳过（统计行: 合计）
第12行: 跳过（公司名称为空）
第13行: 跳过（公司名称为空）

有效记录: 8 条
跳过记录: 3 条
```

### 问题3：错误信息不够详细

**修复方案**：
在 `ImportExcel` 函数中增强错误返回：

```go
for i, record := range records {
    if err := s.validateRecord(record); err != nil {
        return fmt.Errorf("第%d行数据校验失败: %v (公司=%s, 月份=%s, 次数=%d, 金额=%.2f)",
            i+1, err, record.CompanyName, record.ConsumptionMonth,
            record.ConsumptionTimes, record.Amount)
    }
}
```

**错误示例**：
```
第44行数据校验失败: 消费公司不能为空 (公司=, 月份=2024-10, 次数=0, 金额=0.00)
```

这样用户可以在后台日志中看到：
1. 具体是哪一行出错
2. 该行的完整数据
3. 具体的错误原因

## 性能优化

1. **事务处理**：批量操作使用事务，确保数据一致性
2. **公司缓存**：`findOrCreateCompanyWithCache` 避免重复查询
3. **批量删除**：一次性删除旧数据
4. **单次查询**：汇总数据时减少数据库查询次数

## 注意事项

1. **日期选择**：使用 `<input type="date">` 而非 `<input type="month">`，因为后者在某些浏览器兼容性问题
2. **月份提取**：从日期字符串提取前7位（YYYY-MM）
3. **重复导入**：同月份数据会自动清理后重新导入
4. **公司自动创建**：导入时会自动创建不存在的公司
