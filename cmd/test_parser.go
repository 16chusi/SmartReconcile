package main

import (
	"SmartReconcile/internal/services"
	"fmt"
)

func main() {
	parser := services.NewPDFParserService()

	// Test with the sample PDF
	filePath := "/home/fzxs/workspaces/demo/SmartReconcile/docs/temp/BOCVC154085703583-2025-00012.pdf"

	result, err := parser.ParseStatement(filePath)
	if err != nil {
		fmt.Printf("解析失败: %v\n", err)
		return
	}

	fmt.Printf("\n=== 最终解析结果 ===\n")
	fmt.Printf("头部信息:\n")
	fmt.Printf("  账号: %s\n", result.Header.AccountNo)
	fmt.Printf("  账户名: %s\n", result.Header.AccountName)
	fmt.Printf("  开户行: %s\n", result.Header.BankName)
	fmt.Printf("  币种: %s\n", result.Header.Currency)
	fmt.Printf("  账户类型: %s\n", result.Header.AccountType)
	fmt.Printf("  起始日期: %s\n", result.Header.PeriodStart)
	fmt.Printf("  截止日期: %s\n", result.Header.PeriodEnd)
	fmt.Printf("  对账周期: %s\n", result.Header.ReconciliationPeriod)
	fmt.Printf("  期初余额: %.2f\n", result.Header.OpeningBalance)
	fmt.Printf("\n汇总信息:\n")
	fmt.Printf("  借方合计: %.2f\n", result.Summary.DebitTotal)
	fmt.Printf("  贷方合计: %.2f\n", result.Summary.CreditTotal)
	fmt.Printf("  本页余额: %.2f\n", result.Summary.PageBalance)
	fmt.Printf("  期末余额: %.2f\n", result.Summary.ClosingBalance)
	fmt.Printf("  记录数: %d\n", result.Summary.RecordCount)
	fmt.Printf("\n交易记录 (前5条和后5条):\n")
	for i := 0; i < len(result.Transactions) && i < 5; i++ {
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
	fmt.Printf("  共 %d 条记录\n", len(result.Transactions))
}
