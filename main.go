package main

import (
	"embed"
	"fmt"
	"net/http"
	"strings"

	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
)

//go:embed all:frontend/dist
var assets embed.FS

// PDFMiddleware PDF 中间件
type PDFMiddleware struct {
	app *App
}

func (m *PDFMiddleware) Middleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// 处理 PDF 文件请求
		// 路径格式: /api/pdf/{id}
		if strings.HasPrefix(r.URL.Path, "/api/pdf/") {
			parts := strings.Split(r.URL.Path, "/")
			if len(parts) >= 4 {
				id := parts[3]
				fmt.Printf("[PDFMiddleware] 收到PDF请求: ID=%s, 方法=%s\n", id, r.Method)

				// 从数据库获取文件信息
				file, err := m.app.statementHandler.GetFileByStringID(id, 1)
				if err != nil {
					fmt.Printf("[PDFMiddleware] ❌ 获取文件信息失败: %v\n", err)
					http.Error(w, fmt.Sprintf("文件不存在或无法访问: %v", err), http.StatusNotFound)
					return
				}

				// 获取文件内容
				content, err := m.app.statementHandler.GetFileContent(file.ID, 1)
				if err != nil {
					fmt.Printf("[PDFMiddleware] ❌ 读取文件内容失败: %v\n", err)
					http.Error(w, fmt.Sprintf("读取文件失败: %v", err), http.StatusInternalServerError)
					return
				}

				fmt.Printf("[PDFMiddleware] ✅ 成功读取文件: %s, 大小: %d 字节\n", file.OriginalName, len(content))

				// 设置响应头
				w.Header().Set("Content-Type", "application/pdf")
				w.Header().Set("Content-Length", fmt.Sprintf("%d", len(content)))
				w.Header().Set("Access-Control-Allow-Origin", "*")

				// 根据请求类型设置 Content-Disposition
				// HEAD 请求和预览请求不需要 attachment
				if r.Method == "HEAD" || r.URL.Query().Get("download") != "true" {
					// 预览模式 - inline
					w.Header().Set("Content-Disposition", fmt.Sprintf("inline; filename=\"%s\"", file.OriginalName))
				} else {
					// 下载模式 - attachment
					w.Header().Set("Content-Disposition", fmt.Sprintf("attachment; filename=\"%s\"", file.OriginalName))
				}

				fmt.Printf("[PDFMiddleware] 响应头 - Content-Type: %s, Content-Disposition: %s\n",
					w.Header().Get("Content-Type"), w.Header().Get("Content-Disposition"))

				// 对于 HEAD 请求，只返回头不返回内容
				if r.Method == "HEAD" {
					fmt.Printf("[PDFMiddleware] ✅ HEAD请求完成\n")
					return
				}

				// 对于 GET 请求，返回内容
				w.Write(content)
				fmt.Printf("[PDFMiddleware] ✅ 成功返回PDF数据: %d 字节\n", len(content))
				return
			}
		}

		// 其他请求继续交给下一个处理器
		next.ServeHTTP(w, r)
	})
}

func main() {
	// Create an instance of the app structure
	app := NewApp()

	// 创建 PDF 中间件
	pdfMiddleware := &PDFMiddleware{app: app}

	// Create application with options
	err := wails.Run(&options.App{
		Title:  "SmartReconcile",
		Width:  1366,
		Height: 900,
		AssetServer: &assetserver.Options{
			Assets:     assets,
			Middleware: pdfMiddleware.Middleware,
		},
		BackgroundColour: &options.RGBA{R: 27, G: 38, B: 54, A: 1},
		OnStartup:        app.startup,
		Bind: []interface{}{
			app,
		},
	})

	if err != nil {
		println("Error:", err.Error())
	}
}
