# 快速启动指南

## 📦 一键启动

```bash
cd /home/fzxs/workspaces/demo/SmartReconcile
wails dev
```

访问: http://localhost:34115

登录: admin / admin

---

## 🎯 核心功能演示

### 1. 上传对账单
1. 点击左侧菜单 **"单据管理"**
2. 点击右上角 **"上传文件"** 按钮
3. 选择 PDF 对账单文件
4. 等待 2-5 秒自动解析

### 2. 查看解析结果
- 文件状态显示 **"已完成"**
- 查看账户信息、期间、汇总数据
- 点击 **"查看交易明细"** 查看所有交易

### 3. 筛选和查询
1. 进入 **"交易明细"** 页面
2. 点击 **"筛选"** 按钮
3. 设置日期、金额、类型等条件
4. 实时查看筛选结果

### 4. 数据验证
1. 在文件列表点击 **"验证"** 按钮
2. 查看余额连续性验证结果
3. 处理任何警告或错误

---

## 📋 前置检查清单

运行前请确认：

- [ ] pdftotext 已安装 ✅
  ```bash
  pdftotext -v  # 应显示版本信息
  ```

- [ ] Wails 环境正常 ✅
  ```bash
  wails version
  ```

- [ ] 端口 34115 空闲 ✅
  ```bash
  lsof -i :34115
  ```

---

## 🔧 常用命令

### 开发模式
```bash
wails dev
```

### 生产构建
```bash
# 构建前端
cd frontend && npm run build && cd ..

# 构建应用
wails build

# 查看构建结果
ls -lh build/bin/
```

### 清理
```bash
# 清理构建缓存
rm -rf build/bin/*
rm -rf frontend/dist/*
```

---

## 📂 数据文件位置

### 配置文件
```
Linux:   ~/.config/SmartReconcile/
macOS:   ~/Library/Application Support/SmartReconcile/
Windows: %APPDATA%\SmartReconcile\
```

### 数据库
```
<配置目录>/data.db
```

### 文件存储
```
<配置目录>/statements/YYYYMM/MD5.pdf
```

---

## 🚨 故障排除

### 问题 1: pdftotext 未找到
```bash
# Ubuntu/Debian
sudo apt-get install poppler-utils

# CentOS/RHEL
sudo yum install poppler-utils

# macOS
brew install poppler
```

### 问题 2: 端口被占用
```bash
# 查找占用端口的进程
lsof -i :34115

# 杀死进程
kill -9 <PID>

# 或使用不同端口
wails dev -port 34116
```

### 问题 3: 上传失败
```bash
# 检查配置目录权限
ls -ld ~/.config/SmartReconcile/

# 如果不存在，创建目录
mkdir -p ~/.config/SmartReconcile/statements
```

### 问题 4: 解析结果为空
- 确认 PDF 是**文本型**（非扫描图片）
- 检查 PDF 是否包含标准表格
- 查看控制台错误信息

---

## ✅ 验证安装

运行以下命令验证环境：

```bash
# 1. 检查 Go
go version
# 预期: go1.18+

# 2. 检查 Node
node --version
# 预期: v16+

# 3. 检查 pdftotext
pdftotext -v
# 预期: poppler version

# 4. 检查 Wails
wails version
# 预期: v2.x

# 5. 检查项目依赖
cd frontend && npm list --depth=0
# 预期: 无错误
```

---

## 🎓 使用技巧

### 1. 文件格式要求
- ✅ 支持: PDF（文本型）
- ❌ 不支持: 扫描件图片
- ✅ 最佳: 银行标准对账单格式

### 2. 性能优化
- 大文件（>50页）解析可能需要 10-20 秒
- 建议按月上传，避免单个文件过大
- 首次启动时，Wails 可能需要编译，请耐心等待

### 3. 数据安全
- 所有数据存储在本地
- 文件使用 MD5 命名，避免特殊字符
- 支持文件去重，防止重复上传

---

## 📞 获取帮助

如果遇到问题：

1. **查看日志**: 控制台输出的错误信息
2. **检查文档**:
   - [实现总结](docs/implementation_summary.md)
   - [测试指南](docs/test_guide.md)
   - [部署清单](docs/deployment_checklist.md)
3. **验证环境**: 运行上方的验证命令

---

## 🎉 下一步

成功启动后，您可以：

1. 📁 上传银行对账单
2. 🔍 查看自动解析结果
3. 📊 管理交易明细
4. ✅ 验证数据准确性
5. 📤 导出报表（待实现）

---

**准备好了吗？让我们开始吧！** 🚀

```bash
cd /home/fzxs/workspaces/demo/SmartReconcile
wails dev
```
