# 📋 PDF 显示 - 快速参考卡

## 🚀 3 步启动

```bash
# 1. 编译并启动
cd /home/fzxs/workspaces/demo/SmartReconcile
wails dev -tags webkit2_41

# 2. 在应用中测试
# - 打开应用 → 文件详情 → PDF预览标签 → 点击"尝试预览"

# 3. 或者使用测试工具
# - 浏览器打开: frontend/simple_pdf_viewer.html
```

---

## 🔧 核心修改

### main.go (后端)
```go
// 添加 PDF 中间件
type PDFMiddleware struct { app *App }

func (m *PDFMiddleware) Middleware(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        if strings.HasPrefix(r.URL.Path, "/api/pdf/") {
            // 读取文件并返回
            content, _ := os.ReadFile("/path/to/file.pdf")
            w.Header().Set("Content-Type", "application/pdf")
            w.Write(content)
            return
        }
        next.ServeHTTP(w, r)
    })
}

// 注册到 Wails
AssetServer: &assetserver.Options{
    Assets:     assets,
    Middleware: pdfMiddleware.Middleware,
}
```

### FileDetail.tsx (前端)
```tsx
// loadPdf 函数
const loadPdf = async () => {
  const pdfUrl = `/api/pdf/${fileId}`;
  setPdfUrl(pdfUrl);  // 直接使用
};

// PDF 预览区域
<embed
  src={pdfUrl}
  type="application/pdf"
  width="100%"
  height="100%"
/>
```

---

## 🎯 解决的问题

| 问题 | 原因 | 解决方案 |
|------|------|---------|
| file:// 被阻止 | 浏览器安全 | 使用 HTTP 接口 |
| 数据库为空 | 无文件记录 | 直接读取文件 |
| 绑定复杂 | 多层转换 | 简单 HTTP + embed |

---

## 📊 验证方法

### 后端日志
```
[PDFMiddleware] 收到PDF请求: 5
[PDFMiddleware] ✅ 成功返回PDF数据: 94364 字节
```

### 前端控制台
```
=== loadPdf 开始执行 ===
使用的fileId: 5
使用 HTTP 接口: /api/pdf/5
✅ PDF 接口可访问
PDF预览加载成功
```

### 浏览器网络
- URL: `/api/pdf/5`
- 状态: `200 OK`
- 类型: `application/pdf`

---

## 💡 常用命令

```bash
# 启动应用
wails dev -tags webkit2_41

# 测试接口
curl http://localhost:34115/api/pdf/5 > test.pdf

# 查看日志
# 后端: 终端输出
# 前端: 浏览器 F12 控制台
```

---

## 📝 文件清单

- ✅ `main.go` - 添加 PDFMiddleware
- ✅ `frontend/pages/FileDetail.tsx` - 使用 /api/pdf/{id}
- ✅ `frontend/simple_pdf_viewer.html` - 测试工具
- ✅ `docs/PDF_DISPLAY_SOLUTION.md` - 完整文档
- ✅ `docs/README.md` - 文档索引

---

## 🔗 相关文档

- **完整方案**: [PDF_DISPLAY_SOLUTION.md](./PDF_DISPLAY_SOLUTION.md)
- **文档索引**: [README.md](./README.md)
- **快速开始**: [../QUICK_START.md](../QUICK_START.md)

---

**创建时间**: 2026-01-06
**版本**: v1.0
**状态**: ✅ 已完成
