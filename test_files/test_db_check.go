package main

import (
	"SmartReconcile/internal/storage"
	"fmt"
)

func main() {
	// 初始化数据库
	db, err := storage.NewDatabaseManager()
	if err != nil {
		fmt.Printf("数据库初始化失败: %v\n", err)
		return
	}

	// 查询 statement_files 表
	var files []map[string]interface{}
	result := db.DB.Table("statement_files").Find(&files)

	if result.Error != nil {
		fmt.Printf("查询失败: %v\n", result.Error)
		return
	}

	fmt.Printf("找到 %d 个文件记录:\n", len(files))
	for i, file := range files {
		fmt.Printf("\n文件 %d:\n", i+1)
		fmt.Printf("  ID: %v\n", file["id"])
		fmt.Printf("  用户ID: %v\n", file["user_id"])
		fmt.Printf("  原始名称: %v\n", file["original_name"])
		fmt.Printf("  存储路径: %v\n", file["storage_path"])
		fmt.Printf("  状态: %v\n", file["status"])
		fmt.Printf("  文件大小: %v\n", file["file_size"])
		fmt.Printf("  账号: %v\n", file["account_no"])
		fmt.Printf("  账户名: %v\n", file["account_name"])
	}
}
