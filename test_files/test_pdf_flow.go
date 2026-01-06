package main

import (
	"SmartReconcile/internal/handlers"
	"SmartReconcile/internal/storage"
	"fmt"
	"os"
)

func main() {
	// 1. 初始化数据库
	db, err := storage.NewDatabaseManager()
	if err != nil {
		fmt.Printf("数据库初始化失败: %v\n", err)
		return
	}

	// 2. 创建 StatementHandler
	handler, err := handlers.NewStatementHandler(db)
	if err != nil {
		fmt.Printf("处理器初始化失败: %v\n", err)
		return
	}

	// 3. 测试 GetFileContent 方法 (使用 userID=1)
	fileID := uint(5) // 从数据库查询结果看，文件ID是5
	userID := uint(1)

	fmt.Printf("测试 GetFileContent(fileID=%d, userID=%d)\n", fileID, userID)

	// 4. 调用 GetFileContent
	content, err := handler.GetFileContent(fileID, userID)
	if err != nil {
		fmt.Printf("❌ 获取文件内容失败: %v\n", err)
		return
	}

	fmt.Printf("✅ 成功获取文件内容，大小: %d 字节\n", len(content))

	// 5. 验证 PDF 格式
	if len(content) >= 4 && string(content[:4]) == "%PDF" {
		fmt.Printf("✅ 文件是有效的 PDF 格式\n")
	} else {
		fmt.Printf("❌ 文件不是有效的 PDF 格式\n")
	}

	// 6. 验证文件大小
	expectedSize := 94364 // 从数据库查询结果看
	if len(content) == expectedSize {
		fmt.Printf("✅ 文件大小匹配: %d 字节\n", expectedSize)
	} else {
		fmt.Printf("⚠️ 文件大小不匹配，期望: %d, 实际: %d\n", expectedSize, len(content))
	}

	// 7. 保存到临时文件进行验证
	tmpPath := "/tmp/test_output.pdf"
	err = os.WriteFile(tmpPath, content, 0644)
	if err != nil {
		fmt.Printf("❌ 保存临时文件失败: %v\n", err)
		return
	}
	fmt.Printf("✅ 临时文件已保存到: %s\n", tmpPath)

	// 8. 验证文件可以被读取
	readBack, err := os.ReadFile(tmpPath)
	if err != nil {
		fmt.Printf("❌ 读取临时文件失败: %v\n", err)
		return
	}
	fmt.Printf("✅ 临时文件读取成功，大小: %d 字节\n", len(readBack))

	// 9. 检查数据库中的存储路径
	var storagePath string
	result := db.DB.Table("statement_files").Where("id = ?", fileID).Select("storage_path").Scan(&storagePath)
	if result.Error != nil {
		fmt.Printf("❌ 查询存储路径失败: %v\n", result.Error)
		return
	}
	fmt.Printf("数据库存储路径: %s\n", storagePath)

	// 10. 直接读取存储路径的文件
	directContent, err := os.ReadFile(storagePath)
	if err != nil {
		fmt.Printf("❌ 直接读取存储文件失败: %v\n", err)
		return
	}
	fmt.Printf("✅ 直接读取存储文件成功，大小: %d 字节\n", len(directContent))

	// 11. 比较两种方式读取的内容是否相同
	if len(content) == len(directContent) {
		fmt.Printf("✅ 两种方式读取的内容大小相同\n")
	} else {
		fmt.Printf("❌ 两种方式读取的内容大小不同\n")
	}

	fmt.Println("\n=== 测试完成 ===")
}
