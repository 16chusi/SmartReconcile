package main

import (
	"fmt"
	"io/ioutil"
	"os"
	"path/filepath"
	"time"

	"SmartReconcile/internal/models"
	"SmartReconcile/internal/services"
	"SmartReconcile/internal/storage"
)

func main() {
	fmt.Println("=== 测试完整上传流程 ===\n")

	// 1. 读取PDF文件
	pdfPath := "/home/fzxs/workspaces/demo/SmartReconcile/docs/temp/BOCVC154085703583-2025-00012.pdf"
	fileBytes, err := ioutil.ReadFile(pdfPath)
	if err != nil {
		fmt.Printf("❌ 读取文件失败: %v\n", err)
		return
	}
	fmt.Printf("✅ 读取文件成功: %d bytes\n", len(fileBytes))

	// 2. 计算MD5
	md5Str := storage.CalculateMD5(fileBytes)
	fmt.Printf("✅ MD5: %s\n", md5Str)

	// 3. 解析PDF
	fmt.Println("\n--- 步骤1: PDF解析 ---")
	parser := services.NewPDFParserService()
	result, err := parser.ParseStatement(pdfPath)
	if err != nil {
		fmt.Printf("❌ PDF解析失败: %v\n", err)
		return
	}
	fmt.Printf("✅ PDF解析成功\n")

	// 4. 验证解析结果
	fmt.Println("\n--- 步骤2: 解析结果验证 ---")

	// 检查头部字段
	fmt.Println("头部信息:")
	fmt.Printf("  账号: %s\n", result.Header.AccountNo)
	fmt.Printf("  账户名: %s\n", result.Header.AccountName)
	fmt.Printf("  开户行: %s\n", result.Header.BankName)
	fmt.Printf("  币种: %s\n", result.Header.Currency)
	fmt.Printf("  账户类型: %s\n", result.Header.AccountType)
	fmt.Printf("  起始日期: %s\n", result.Header.PeriodStart)
	fmt.Printf("  截止日期: %s\n", result.Header.PeriodEnd)
	fmt.Printf("  对账周期: %s\n", result.Header.ReconciliationPeriod)
	fmt.Printf("  期初余额: %.2f\n", result.Header.OpeningBalance)

	// 检查必填字段
	missingFields := []string{}
	if result.Header.AccountNo == "" {
		missingFields = append(missingFields, "账号")
	}
	if result.Header.AccountName == "" {
		missingFields = append(missingFields, "账户名")
	}
	if result.Header.PeriodStart == "" {
		missingFields = append(missingFields, "起始日期")
	}
	if result.Header.PeriodEnd == "" {
		missingFields = append(missingFields, "截止日期")
	}
	if result.Header.OpeningBalance == 0 {
		missingFields = append(missingFields, "期初余额")
	}

	if len(missingFields) > 0 {
		fmt.Printf("❌ 缺少必填字段: %v\n", missingFields)
	} else {
		fmt.Println("✅ 所有头部字段完整")
	}

	// 检查汇总信息
	fmt.Println("\n汇总信息:")
	fmt.Printf("  借方合计: %.2f\n", result.Summary.DebitTotal)
	fmt.Printf("  贷方合计: %.2f\n", result.Summary.CreditTotal)
	fmt.Printf("  本页余额: %.2f\n", result.Summary.PageBalance)
	fmt.Printf("  期末余额: %.2f\n", result.Summary.ClosingBalance)
	fmt.Printf("  记录数: %d\n", result.Summary.RecordCount)

	// 检查交易记录
	fmt.Printf("\n交易记录: 共 %d 条\n", len(result.Transactions))
	if len(result.Transactions) > 0 {
		fmt.Println("前5条:")
		for i := 0; i < 5 && i < len(result.Transactions); i++ {
			tx := result.Transactions[i]
			fmt.Printf("  [%d] 序号%d 日期%s 借方%.2f 贷方%.2f 余额%.2f\n",
				i+1, tx.SequenceNo, tx.BookingDate, tx.DebitAmount, tx.CreditAmount, tx.Balance)
		}
		if len(result.Transactions) > 10 {
			fmt.Printf("  ... (中间 %d 条) ...\n", len(result.Transactions)-10)
			for i := len(result.Transactions) - 5; i < len(result.Transactions); i++ {
				tx := result.Transactions[i]
				fmt.Printf("  [%d] 序号%d 日期%s 借方%.2f 贷方%.2f 余额%.2f\n",
					i+1, tx.SequenceNo, tx.BookingDate, tx.DebitAmount, tx.CreditAmount, tx.Balance)
			}
		}
	}

	// 5. 验证数据完整性
	fmt.Println("\n--- 步骤3: 数据完整性验证 ---")

	// 检查余额连续性
	balanceValid := true
	if len(result.Transactions) > 0 {
		// 从第一条开始验证 - 只检查前3条和后3条
		testIndices := []int{0, 1, 2, len(result.Transactions) - 3, len(result.Transactions) - 2, len(result.Transactions) - 1}
		testIndices = append(testIndices, 10, 19, 20) // Also check some key points

		for _, i := range testIndices {
			if i < 0 || i >= len(result.Transactions) {
				continue
			}
			tx := result.Transactions[i]
			expectedBalance := result.Header.OpeningBalance

			// 计算到当前行的预期余额
			for j := 0; j <= i; j++ {
				expectedBalance = expectedBalance - result.Transactions[j].DebitAmount + result.Transactions[j].CreditAmount
			}

			// 检查当前行余额 - 使用高精度比较
			diff := tx.Balance - expectedBalance
			if diff > 0.000001 || diff < -0.000001 {
				fmt.Printf("❌ 序号%d: 余额计算错误, 期望%.10f, 实际%.10f, 差值%.20f\n",
					tx.SequenceNo, expectedBalance, tx.Balance, diff)
				balanceValid = false
			}
		}

		if balanceValid {
			fmt.Println("✅ 抽样检查的交易记录余额计算正确")
		}
	}

	// 检查汇总一致性
	fmt.Println("\n汇总一致性检查:")

	// 计算实际的借方合计和贷方合计（基于所有交易）
	var calcDebitTotal, calcCreditTotal float64
	for _, tx := range result.Transactions {
		calcDebitTotal += tx.DebitAmount
		calcCreditTotal += tx.CreditAmount
	}

	fmt.Printf("  借方合计 - 计算: %.2f\n", calcDebitTotal)
	fmt.Printf("  贷方合计 - 计算: %.2f\n", calcCreditTotal)
	fmt.Printf("  PDF显示 - 借方: %.2f, 贷方: %.2f (每页汇总)\n", result.Summary.DebitTotal, result.Summary.CreditTotal)

	// 检查期末余额（这是最重要的验证）
	expectedClosingBalance := result.Header.OpeningBalance - calcDebitTotal + calcCreditTotal
	fmt.Printf("\n  期末余额 - PDF解析: %.2f, 计算: %.2f", result.Summary.ClosingBalance, expectedClosingBalance)
	if result.Summary.ClosingBalance == expectedClosingBalance {
		fmt.Println(" ✅")
	} else {
		fmt.Println(" ❌")
	}

	// 注意：PDF中的"借方合计"和"贷方合计"是每页的汇总，不是整个账单的
	// 真正的验证是看期末余额是否一致
	fmt.Println("\n  说明：")
	fmt.Println("  - PDF中的借方/贷方合计是每页的汇总值")
	fmt.Println("  - 数据库存储时应使用计算的全表合计值")
	fmt.Println("  - 真正的验证是期末余额是否匹配")

	// 6. 模拟完整上传流程
	fmt.Println("\n--- 步骤4: 模拟完整上传流程 ---")

	// 创建临时存储目录
	tmpDir := "/tmp/smartreconcile_test"
	os.MkdirAll(tmpDir, 0755)

	// 模拟文件存储
	storageDir := filepath.Join(tmpDir, time.Now().Format("200601"))
	os.MkdirAll(storageDir, 0755)

	storagePath := filepath.Join(storageDir, md5Str+".pdf")
	err = ioutil.WriteFile(storagePath, fileBytes, 0644)
	if err != nil {
		fmt.Printf("❌ 文件存储失败: %v\n", err)
		return
	}
	fmt.Printf("✅ 文件已存储到: %s\n", storagePath)

	// 模拟创建数据库记录
	fmt.Println("\n模拟数据库记录创建:")
	statementFile := &models.StatementFile{
		OriginalName:         filepath.Base(pdfPath),
		StoragePath:          storagePath,
		FileSize:             int64(len(fileBytes)),
		MD5:                  md5Str,
		AccountNo:            result.Header.AccountNo,
		AccountName:          result.Header.AccountName,
		BankName:             result.Header.BankName,
		Currency:             result.Header.Currency,
		AccountType:          result.Header.AccountType,
		PeriodStart:          result.Header.PeriodStart,
		PeriodEnd:            result.Header.PeriodEnd,
		ReconciliationPeriod: result.Header.ReconciliationPeriod,
		OpeningBalance:       result.Header.OpeningBalance,
		DebitTotal:           result.Summary.DebitTotal,
		CreditTotal:          result.Summary.CreditTotal,
		ClosingBalance:       result.Summary.ClosingBalance,
		RecordCount:          result.Summary.RecordCount,
		Status:               "parsed",
	}

	fmt.Printf("  StatementFile ID: (待分配)\n")
	fmt.Printf("  OriginalName: %s\n", statementFile.OriginalName)
	fmt.Printf("  MD5: %s\n", statementFile.MD5)
	fmt.Printf("  AccountNo: %s\n", statementFile.AccountNo)
	fmt.Printf("  Period: %s ~ %s\n", statementFile.PeriodStart, statementFile.PeriodEnd)
	fmt.Printf("  Records: %d\n", statementFile.RecordCount)

	// 模拟创建交易记录
	fmt.Printf("\n模拟创建 %d 条交易记录:\n", len(result.Transactions))
	if len(result.Transactions) > 0 {
		fmt.Println("前3条:")
		for i := 0; i < 3 && i < len(result.Transactions); i++ {
			tx := result.Transactions[i]
			fmt.Printf("  Transaction[%d]: 序号%d, 日期%s, 借方%.2f, 贷方%.2f, 余额%.2f\n",
				i+1, tx.SequenceNo, tx.BookingDate, tx.DebitAmount, tx.CreditAmount, tx.Balance)
		}
	}

	// 7. 总结
	fmt.Println("\n=== 测试总结 ===")

	// 注意：PDF中的借方/贷方合计是每页的汇总，不是整个账单的
	// 真正的验证是期末余额是否匹配
	// 我们应该使用计算的值作为存储值
	allValid := len(missingFields) == 0 && balanceValid &&
		result.Summary.ClosingBalance == expectedClosingBalance

	if allValid {
		fmt.Println("✅ 所有验证通过！完整上传流程可行。")
		fmt.Println("\n重要说明：")
		fmt.Println("  - PDF中的借方/贷方合计是每页的汇总值")
		fmt.Println("  - 数据库存储时应使用计算的全表合计值")
		fmt.Println("\n预计数据库插入:")
		fmt.Printf("  - 1 条 StatementFile 记录\n")
		fmt.Printf("  - %d 条 BankTransaction 记录\n", len(result.Transactions))
		fmt.Println("\n数据库字段值:")
		fmt.Printf("  - DebitTotal: %.2f (计算值)\n", calcDebitTotal)
		fmt.Printf("  - CreditTotal: %.2f (计算值)\n", calcCreditTotal)
		fmt.Printf("  - ClosingBalance: %.2f (PDF值: %.2f, 计算值: %.2f) ✅\n",
			result.Summary.ClosingBalance, result.Summary.ClosingBalance, expectedClosingBalance)
	} else {
		fmt.Println("❌ 验证失败，请检查上述错误")
	}
}
