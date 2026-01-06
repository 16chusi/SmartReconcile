package main

import (
	"SmartReconcile/internal/handlers"
	"SmartReconcile/internal/storage"
	"fmt"
)

// 模拟 Wails 调用流程
func main() {
	fmt.Println("=== 模拟 Wails GetStatementFileContent(5) 调用 ===\n")

	// 1. 初始化数据库
	db, err := storage.NewDatabaseManager()
	if err != nil {
		fmt.Printf("❌ 数据库初始化失败: %v\n", err)
		return
	}
	fmt.Println("✅ 数据库初始化成功")

	// 2. 创建 handler
	handler, err := handlers.NewStatementHandler(db)
	if err != nil {
		fmt.Printf("❌ Handler 初始化失败: %v\n", err)
		return
	}
	fmt.Println("✅ Handler 初始化成功")

	// 3. 模拟 app.go 中的调用
	fmt.Println("\n--- 步骤 1: app.go GetStatementFileContent(5) ---")
	fileID := uint(5)
	userID := uint(1) // app.go 中硬编码的值

	// 4. 模拟 handler.GetFileContent 调用
	fmt.Println("\n--- 步骤 2: handler.GetFileContent(5, 1) ---")
	content, err := handler.GetFileContent(fileID, userID)

	// 5. 检查结果
	fmt.Println("\n--- 结果 ---")
	if err != nil {
		fmt.Printf("❌ 错误: %v\n", err)
		fmt.Println("\n可能的原因:")
		fmt.Println("  1. 文件ID不存在")
		fmt.Println("  2. 用户ID不匹配")
		fmt.Println("  3. 文件路径错误")
		fmt.Println("  4. 文件读取失败")
		return
	}

	if len(content) == 0 {
		fmt.Println("❌ 返回的数据为空!")
		return
	}

	fmt.Printf("✅ 成功返回数据，大小: %d 字节\n", len(content))
	fmt.Printf("✅ 文件格式验证: %s\n", string(content[:4]))

	// 6. 模拟前端转换
	fmt.Println("\n--- 步骤 3: 前端数据转换 ---")
	fmt.Println("Go []byte → Wails → Array<number> → Uint8Array → Blob → URL")

	// 模拟转换
	numbers := make([]int, len(content))
	for i, b := range content {
		numbers[i] = int(b)
	}

	uint8Array := make([]byte, len(numbers))
	for i, n := range numbers {
		uint8Array[i] = byte(n)
	}

	fmt.Printf("Array<number> 长度: %d\n", len(numbers))
	fmt.Printf("Uint8Array 长度: %d\n", len(uint8Array))

	// 验证转换正确性
	if len(uint8Array) == len(content) {
		fmt.Println("✅ 数据转换正确")
	} else {
		fmt.Println("❌ 数据转换错误")
	}

	fmt.Println("\n=== 诊断完成 ===")
	fmt.Println("如果前端仍然显示空数据，请检查:")
	fmt.Println("  1. Wails 服务是否正在运行 (wails dev)")
	fmt.Println("  2. 浏览器控制台是否有网络错误")
	fmt.Println("  3. 前端是否正确导入了 Wails 绑定")
	fmt.Println("  4. 浏览器缓存是否已清除")
}
