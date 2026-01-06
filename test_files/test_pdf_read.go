package main

import (
	"fmt"
	"os"
)

func main() {
	// 测试文件路径
	testPaths := []string{
		"/home/fzxs/workspaces/demo/SmartReconcile/docs/temp/BOCVC154085703583-2025-00012.pdf",
		"~/.smartreconcile/storage/statement/202601/cb792f9282ac8987478c1c3bcdb1b239.pdf",
		"/home/fzxs/.smartreconcile/storage/statement/202601/cb792f9282ac8987478c1c3bcdb1b239.pdf",
	}

	for _, path := range testPaths {
		fmt.Printf("测试路径: %s\n", path)

		// 检查文件是否存在
		if _, err := os.Stat(path); os.IsNotExist(err) {
			fmt.Printf("  ❌ 文件不存在\n")
			continue
		}

		// 读取文件
		data, err := os.ReadFile(path)
		if err != nil {
			fmt.Printf("  ❌ 读取失败: %v\n", err)
			continue
		}

		fmt.Printf("  ✅ 文件存在，大小: %d 字节\n", len(data))

		// 检查文件头 (PDF 文件以 %PDF 开头)
		if len(data) >= 4 && string(data[:4]) == "%PDF" {
			fmt.Printf("  ✅ 是有效的 PDF 文件\n")
		} else {
			fmt.Printf("  ❌ 不是 PDF 文件格式\n")
		}
	}
}
