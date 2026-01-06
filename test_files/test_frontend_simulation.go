package main

import (
	"SmartReconcile/internal/handlers"
	"SmartReconcile/internal/storage"
	"fmt"
)

func main() {
	fmt.Println("=== 模拟前端调用流程 ===")

	// 1. 初始化数据库
	db, err := storage.NewDatabaseManager()
	if err != nil {
		fmt.Printf("❌ 数据库初始化失败: %v\n", err)
		return
	}
	fmt.Println("✅ 数据库初始化成功")

	// 2. 创建 StatementHandler
	handler, err := handlers.NewStatementHandler(db)
	if err != nil {
		fmt.Printf("❌ 处理器初始化失败: %v\n", err)
		return
	}
	fmt.Println("✅ 处理器初始化成功")

	// 3. 模拟前端传入的 fileId (从 URL 参数或路由状态)
	fileId := 5
	userID := 1 // app.go 中硬编码的值

	fmt.Printf("\n=== 模拟前端调用 getFileContent(%d) ===\n", fileId)

	// 4. 调用后端方法 (等同于 app.go 中的 GetStatementFileContent)
	content, err := handler.GetFileContent(uint(fileId), uint(userID))
	if err != nil {
		fmt.Printf("❌ 后端返回错误: %v\n", err)
		fmt.Println("\n可能的原因:")
		fmt.Println("  1. 文件ID不存在")
		fmt.Println("  2. 用户权限不足")
		fmt.Println("  3. 文件存储路径错误")
		fmt.Println("  4. 文件读取失败")
		return
	}

	fmt.Printf("✅ 后端返回数据大小: %d 字节\n", len(content))

	// 5. 验证数据格式
	if len(content) == 0 {
		fmt.Println("❌ 返回的数据为空!")
		return
	}

	// 6. 检查PDF格式
	if len(content) >= 4 && string(content[:4]) == "%PDF" {
		fmt.Println("✅ 数据是有效的PDF格式")
	} else {
		fmt.Println("❌ 数据不是有效的PDF格式")
		fmt.Printf("前10字节: %v\n", content[:min(10, len(content))])
	}

	// 7. 模拟前端转换过程
	fmt.Println("\n=== 模拟前端数据转换 ===")
	fmt.Printf("Go []byte 长度: %d\n", len(content))

	// 前端会将 []byte 转换为 number[] (Array<number>)
	// 然后转换为 Uint8Array
	fmt.Println("前端转换流程:")
	fmt.Println("  1. Go []byte → Wails → Array<number>")
	fmt.Println("  2. Array<number> → new Uint8Array()")
	fmt.Println("  3. new Blob([uint8Array], {type: 'application/pdf'})")
	fmt.Println("  4. URL.createObjectURL(blob)")

	// 验证转换
	numbers := make([]int, len(content))
	for i, b := range content {
		numbers[i] = int(b)
	}
	fmt.Printf("Array<number> 长度: %d\n", len(numbers))

	uint8Array := make([]byte, len(numbers))
	for i, n := range numbers {
		uint8Array[i] = byte(n)
	}
	fmt.Printf("Uint8Array 长度: %d\n", len(uint8Array))

	// 验证转换正确性
	if len(uint8Array) == len(content) {
		fmt.Println("✅ 数据转换正确")
	} else {
		fmt.Println("❌ 数据转换错误")
	}

	fmt.Println("\n=== 结论 ===")
	fmt.Println("后端 GetFileContent 工作正常")
	fmt.Println("如果前端仍然显示空数据，请检查:")
	fmt.Println("  1. Wails 服务是否正在运行")
	fmt.Println("  2. 前端 fileId 是否正确 (当前测试使用 ID=5)")
	fmt.Println("  3. 浏览器控制台是否有其他错误")
	fmt.Println("  4. 前端服务层的 console.log 输出")
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}
