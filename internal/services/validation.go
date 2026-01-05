package services

import (
	"SmartReconcile/internal/models"
	"fmt"
	"math"
)

// ValidationService 验证服务
type ValidationService struct{}

// NewValidationService 创建验证服务
func NewValidationService() *ValidationService {
	return &ValidationService{}
}

// ValidationResult 验证结果
type ValidationResult struct {
	IsValid  bool
	Errors   []string
	Warnings []string
}

// ValidateParseResult 验证解析结果的完整性和准确性
func (v *ValidationService) ValidateParseResult(result *ParseResult) *ValidationResult {
	validation := &ValidationResult{
		IsValid:  true,
		Errors:   []string{},
		Warnings: []string{},
	}

	// 1. 验证头部字段完整性
	v.validateHeader(result.Header, validation)

	// 2. 验证交易记录
	v.validateTransactions(result.Transactions, validation)

	// 3. 验证汇总数据
	v.validateSummary(result.Summary, result.Transactions, validation)

	// 4. 验证余额连续性
	v.validateBalanceContinuity(result, validation)

	// 5. 验证汇总计算
	v.validateSummaryCalculation(result, validation)

	validation.IsValid = len(validation.Errors) == 0
	return validation
}

// validateHeader 验证头部信息完整性
func (v *ValidationService) validateHeader(header StatementHeader, result *ValidationResult) {
	if header.AccountNo == "" {
		result.Errors = append(result.Errors, "账号不能为空")
	}
	if header.AccountName == "" {
		result.Errors = append(result.Errors, "账户名称不能为空")
	}
	if header.BankName == "" {
		result.Warnings = append(result.Warnings, "开户行信息缺失")
	}
	if header.Currency == "" {
		result.Warnings = append(result.Warnings, "币种信息缺失")
	}
	if header.PeriodStart == "" || header.PeriodEnd == "" {
		result.Errors = append(result.Errors, "对账周期日期不完整")
	}
}

// validateTransactions 验证交易记录
func (v *ValidationService) validateTransactions(transactions []TransactionRecord, result *ValidationResult) {
	if len(transactions) == 0 {
		result.Errors = append(result.Errors, "未解析到任何交易记录")
		return
	}

	// 检查序号连续性
	lastSeq := 0
	for i, tx := range transactions {
		if tx.SequenceNo <= 0 {
			result.Errors = append(result.Errors, fmt.Sprintf("第%d条记录序号无效", i+1))
		}
		if lastSeq > 0 && tx.SequenceNo != lastSeq+1 {
			result.Warnings = append(result.Warnings, fmt.Sprintf("序号不连续: %d -> %d", lastSeq, tx.SequenceNo))
		}
		lastSeq = tx.SequenceNo

		// 检查必填字段
		if tx.BookingDate == "" {
			result.Errors = append(result.Errors, fmt.Sprintf("序号%d: 记账日缺失", tx.SequenceNo))
		}
		if tx.ValueDate == "" {
			result.Warnings = append(result.Warnings, fmt.Sprintf("序号%d: 起息日缺失", tx.SequenceNo))
		}
		if tx.DebitAmount == 0 && tx.CreditAmount == 0 {
			result.Errors = append(result.Errors, fmt.Sprintf("序号%d: 借贷金额不能同时为0", tx.SequenceNo))
		}
		if tx.DebitAmount < 0 || tx.CreditAmount < 0 {
			result.Errors = append(result.Errors, fmt.Sprintf("序号%d: 金额不能为负数", tx.SequenceNo))
		}
	}
}

// validateSummary 验证汇总信息
func (v *ValidationService) validateSummary(summary StatementSummary, transactions []TransactionRecord, result *ValidationResult) {
	if summary.DebitTotal < 0 || summary.CreditTotal < 0 {
		result.Errors = append(result.Errors, "汇总金额不能为负数")
	}
	if summary.ClosingBalance < 0 {
		result.Warnings = append(result.Warnings, "期末余额为负数")
	}
	if summary.RecordCount != len(transactions) {
		result.Warnings = append(result.Warnings, fmt.Sprintf("记录数不匹配: 汇总=%d, 实际=%d", summary.RecordCount, len(transactions)))
	}
}

// validateBalanceContinuity 验证余额连续性
func (v *ValidationService) validateBalanceContinuity(result *ParseResult, validation *ValidationResult) {
	if len(result.Transactions) == 0 {
		return
	}

	// 从期初余额开始验证
	expectedBalance := result.Header.OpeningBalance
	epsilon := 0.01 // 浮点数精度容忍度

	for i, tx := range result.Transactions {
		// 计算预期余额变化
		actualChange := tx.CreditAmount - tx.DebitAmount
		expectedBalance += actualChange

		// 验证余额
		if math.Abs(tx.Balance-expectedBalance) > epsilon {
			validation.Errors = append(validation.Errors,
				fmt.Sprintf("序号%d: 余额计算错误, 期望%.2f, 实际%.2f",
					tx.SequenceNo, expectedBalance, tx.Balance))
		}

		// 验证余额变化方向
		if tx.DebitAmount > 0 && tx.CreditAmount > 0 {
			validation.Warnings = append(validation.Warnings,
				fmt.Sprintf("序号%d: 同时存在借贷金额", tx.SequenceNo))
		}

		// 检查异常大额交易
		if tx.DebitAmount > 10000000 || tx.CreditAmount > 10000000 {
			validation.Warnings = append(validation.Warnings,
				fmt.Sprintf("序号%d: 存在大额交易(>10M)", tx.SequenceNo))
		}

		// 检查日期顺序
		if i > 0 {
			prevDate := result.Transactions[i-1].BookingDate
			currDate := tx.BookingDate
			if prevDate > currDate {
				validation.Warnings = append(validation.Warnings,
					fmt.Sprintf("序号%d: 记账日早于前一笔", tx.SequenceNo))
			}
		}
	}
}

// validateSummaryCalculation 验证汇总计算
func (v *ValidationService) validateSummaryCalculation(result *ParseResult, validation *ValidationResult) {
	// 计算实际的借方合计和贷方合计
	var actualDebitTotal, actualCreditTotal float64
	for _, tx := range result.Transactions {
		actualDebitTotal += tx.DebitAmount
		actualCreditTotal += tx.CreditAmount
	}

	epsilon := 0.01

	// 注意：PDF中的借方/贷方合计是每页的汇总值，不是全表总计
	// 我们不验证PDF的汇总值，而是使用计算的全表值
	// 这里只验证期末余额的正确性

	// 验证期末余额 = 期初余额 + (贷方 - 借方)
	expectedClosing := result.Header.OpeningBalance + (actualCreditTotal - actualDebitTotal)
	if math.Abs(expectedClosing-result.Summary.ClosingBalance) > epsilon {
		validation.Errors = append(validation.Errors,
			fmt.Sprintf("期末余额计算错误: 期望%.2f, 实际%.2f",
				expectedClosing, result.Summary.ClosingBalance))
	}

	// 验证本页余额
	if math.Abs(result.Summary.PageBalance-result.Summary.ClosingBalance) > epsilon {
		validation.Warnings = append(validation.Warnings,
			"本页余额与期末余额不一致")
	}

	// 添加信息性提示
	if actualDebitTotal > 0 || actualCreditTotal > 0 {
		validation.Warnings = append(validation.Warnings,
			fmt.Sprintf("PDF汇总值为每页合计，实际全表: 借方%.2f, 贷方%.2f",
				actualDebitTotal, actualCreditTotal))
	}
}

// ValidateDatabaseRecord 验证数据库记录的完整性
func (v *ValidationService) ValidateDatabaseRecord(file *models.StatementFile, transactions []models.BankTransaction) *ValidationResult {
	validation := &ValidationResult{
		IsValid:  true,
		Errors:   []string{},
		Warnings: []string{},
	}

	// 验证文件记录
	if file == nil {
		validation.Errors = append(validation.Errors, "文件记录为空")
		return validation
	}

	if file.Status == "error" && file.ParseError != "" {
		validation.Errors = append(validation.Errors, "文件解析失败: "+file.ParseError)
	}

	// 验证交易记录
	if len(transactions) == 0 {
		validation.Warnings = append(validation.Warnings, "未找到交易记录")
		return validation
	}

	// 验证余额连续性
	expectedBalance := file.OpeningBalance
	epsilon := 0.01

	for _, tx := range transactions {
		actualChange := tx.CreditAmount - tx.DebitAmount
		expectedBalance += actualChange

		if math.Abs(tx.Balance-expectedBalance) > epsilon {
			validation.Errors = append(validation.Errors,
				fmt.Sprintf("交易ID%d: 余额验证失败", tx.ID))
		}
	}

	// 验证汇总
	var debitTotal, creditTotal float64
	for _, tx := range transactions {
		debitTotal += tx.DebitAmount
		creditTotal += tx.CreditAmount
	}

	if math.Abs(debitTotal-file.DebitTotal) > epsilon {
		validation.Warnings = append(validation.Warnings, "借方合计与交易明细不匹配")
	}
	if math.Abs(creditTotal-file.CreditTotal) > epsilon {
		validation.Warnings = append(validation.Warnings, "贷方合计与交易明细不匹配")
	}
	if len(transactions) != file.RecordCount {
		validation.Warnings = append(validation.Warnings, "记录数不匹配")
	}

	validation.IsValid = len(validation.Errors) == 0
	return validation
}
