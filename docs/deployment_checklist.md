# 部署检查清单

## 📦 环境准备

### 系统依赖
- [ ] Go 1.18+
- [ ] Node.js 16+
- [ ] pdftotext (poppler-utils)
- [ ] Wails CLI

### 验证命令
```bash
# 检查 Go
go version

# 检查 Node
node --version
npm --version

# 检查 pdftotext
pdftotext -v

# 检查 Wails
wails version
```

## 🔧 项目配置

### 1. 数据库配置
```go
// internal/config/config.go
检查:
- 数据库路径
- 日志级别
- 存储根目录
```

### 2. 前端配置
```typescript
// frontend/services/factory.ts
检查:
- USE_MOCK = false (生产环境)
```

### 3. 构建配置
```json
// wails.json
{
  "name": "SmartReconcile",
  "frontend:build": "npm run build",
  "frontend:install": "npm install",
  "frontend:start": "npm run dev"
}
```

## 🏗️ 构建步骤

### 开发环境
```bash
cd /home/fzxs/workspaces/demo/SmartReconcile
wails dev
```

### 生产构建
```bash
# 构建前端
cd frontend
npm run build

# 返回根目录构建应用
cd ..
wails build

# 或使用特定平台
wails build -platform windows/amd64
wails build -platform linux/amd64
wails build -platform darwin/amd64
```

## ✅ 部署前检查

### 代码检查
- [ ] 所有 TypeScript 类型正确
- [ ] 所有 Go 结构体标签正确
- [ ] 错误处理完整
- [ ] 日志记录完善

### 功能检查
- [ ] 文件上传正常
- [ ] PDF 解析准确
- [ ] 数据验证有效
- [ ] 交易列表显示正确
- [ ] 筛选功能正常
- [ ] 删除功能正常
- [ ] 重新解析正常

### 性能检查
- [ ] 大文件处理（>10MB）
- [ ] 多文件并发上传
- [ ] 列表加载速度
- [ ] 内存使用情况

### 安全检查
- [ ] 文件类型验证
- [ ] 文件大小限制
- [ ] SQL 注入防护（GORM 已处理）
- [ ] XSS 防护（React 已处理）

## 📊 生产环境配置

### 1. 日志配置
```go
// internal/config/config.go
LogConfig {
    Level: "info",  // 生产环境使用 info 或 warn
    Path: "/var/log/smartreconcile/",
    MaxSize: 100,   // MB
    MaxBackups: 10,
    MaxAge: 30,     // 天
}
```

### 2. 存储路径
```go
// 确保目录存在且有写权限
storageRoot := filepath.Join(configDir, "statements")
// 创建目录
os.MkdirAll(storageRoot, 0755)
```

### 3. 数据库优化
```sql
-- 添加索引
CREATE INDEX idx_statement_files_md5 ON statement_files(md5);
CREATE INDEX idx_statement_files_user_id ON statement_files(user_id);
CREATE INDEX idx_transactions_file_id ON transactions(file_id);
CREATE INDEX idx_transactions_booking_date ON transactions(booking_date);
```

## 🚀 部署步骤

### Windows
```bash
# 1. 安装依赖
# 下载 pdftotext 并添加到 PATH

# 2. 运行安装程序
SmartReconcile.exe

# 3. 首次运行
# 自动创建配置文件和数据库
```

### Linux
```bash
# 1. 安装依赖
sudo apt-get install poppler-utils

# 2. 解压应用
tar -xzf SmartReconcile-linux-amd64.tar.gz

# 3. 运行
./SmartReconcile

# 4. 创建桌面快捷方式（可选）
```

### macOS
```bash
# 1. 安装依赖
brew install poppler

# 2. 打开 DMG 文件
# 拖拽到 Applications

# 3. 首次运行需要允许安全权限
```

## 📋 验证部署

### 功能验证
1. 启动应用
2. 登录（admin/admin）
3. 上传测试 PDF
4. 验证解析结果
5. 查看交易明细
6. 测试筛选功能

### 文件验证
检查以下目录是否创建：
- 配置文件目录
- 数据库文件
- 存储目录（statements/202501/）

### 日志验证
检查日志文件：
- 是否有错误信息
- 解析是否成功
- 数据是否正确保存

## 🆘 故障排查

### 问题：无法启动
```
检查:
1. pdftotext 是否安装
2. 数据库文件权限
3. 存储目录权限
```

### 问题：上传失败
```
检查:
1. 文件大小限制
2. 文件类型
3. 存储空间
4. 日志输出
```

### 问题：解析失败
```
检查:
1. PDF 是否为文本型
2. 表格格式是否标准
3. pdftotext 版本
4. 日志详情
```

### 问题：数据不准确
```
检查:
1. 期初/期末余额
2. 借/贷方金额
3. 记录数
4. 多行合并逻辑
```

## 📞 技术支持

### 日志位置
- Windows: `%APPDATA%\SmartReconcile\logs\`
- Linux: `~/.config/SmartReconcile/logs/`
- macOS: `~/Library/Logs/SmartReconcile/`

### 收集信息
提交问题时请提供：
1. 操作系统版本
2. 应用版本
3. 错误日志
4. 测试 PDF 文件（脱敏）
5. 复现步骤

## 🔄 升级指南

### 从旧版本升级
1. 备份数据库
2. 备份配置文件
3. 安装新版本
4. 验证数据完整性

### 数据迁移
```bash
# 如果数据库结构变更
# 1. 备份
cp ~/.smartreconcile/data.db ~/.smartreconcile/data.db.backup

# 2. 运行迁移（如果需要）
# 新版本会自动处理
```

## 📝 部署记录

```
部署日期: __________
部署人员: __________
版本号: __________
部署环境: 开发/测试/生产
验证结果: 通过/失败
问题记录: __________
签字: __________
```

---

**注意**: 请在实际部署前完成所有检查项，并在测试环境充分验证。
