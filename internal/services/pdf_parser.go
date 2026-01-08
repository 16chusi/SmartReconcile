package services

import (
	"bytes"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"runtime"
	"strconv"
	"strings"
)

// PDFParserService PDF解析服务
type PDFParserService struct{}

// NewPDFParserService 创建PDF解析服务
func NewPDFParserService() *PDFParserService {
	return &PDFParserService{}
}

// ParseResult 解析结果
type ParseResult struct {
	Header       StatementHeader
	Transactions []TransactionRecord
	Summary      StatementSummary
}

type StatementHeader struct {
	AccountNo            string
	AccountName          string
	BankName             string
	Currency             string
	AccountType          string
	PeriodStart          string
	PeriodEnd            string
	ReconciliationPeriod string
	OpeningBalance       float64
}

type TransactionRecord struct {
	SequenceNo      int
	BookingDate     string
	ValueDate       string
	TransactionType string
	VoucherType     string
	VoucherNo       string
	Details         string
	DebitAmount     float64
	CreditAmount    float64
	Balance         float64
	ReferenceNo     string
	Notes           string
}

type StatementSummary struct {
	DebitTotal     float64
	CreditTotal    float64
	PageBalance    float64
	ClosingBalance float64
	RecordCount    int
}

// getPdftotextPath 获取 pdftotext 可执行文件路径
// 优先级：1. 环境变量中的路径 2. 系统 PATH 3. bin 目录下的捆绑版本
func getPdftotextPath() (string, error) {
	// 1. 优先检查环境变量 PDFTOTEXT_PATH
	envPath := os.Getenv("PDFTOTEXT_PATH")
	if envPath != "" {
		if _, err := os.Stat(envPath); err == nil {
			return envPath, nil
		}
	}

	// 2. 检查系统 PATH 中的 pdftotext
	// 使用 LookPath 查找系统 PATH 中的可执行文件
	if path, err := exec.LookPath("pdftotext"); err == nil {
		return path, nil
	}

	// 3. 查找 bin 目录下的捆绑版本
	exePath, err := os.Executable()
	if err != nil {
		return "", err
	}
	exeDir := filepath.Dir(exePath)

	// 定义可能的路径列表
	var bundledPaths []string

	// Windows 路径
	if runtime.GOOS == "windows" {
		bundledPaths = []string{
			filepath.Join(exeDir, "bin", "poppler", "Library", "bin", "pdftotext.exe"),
			filepath.Join(exeDir, "bin", "poppler", "bin", "pdftotext.exe"),
			filepath.Join(exeDir, "bin", "pdftotext.exe"),
			filepath.Join("bin", "poppler", "Library", "bin", "pdftotext.exe"), // 相对路径
		}
	} else {
		// Linux/macOS 路径
		bundledPaths = []string{
			filepath.Join(exeDir, "bin", "poppler", "bin", "pdftotext"),
			filepath.Join(exeDir, "bin", "pdftotext"),
			filepath.Join("bin", "poppler", "bin", "pdftotext"), // 相对路径
		}
	}

	for _, bundledPath := range bundledPaths {
		if _, err := os.Stat(bundledPath); err == nil {
			return bundledPath, nil
		}
	}

	return "", fmt.Errorf("未找到 pdftotext 可执行文件，请安装 poppler 或设置 PDFTOTEXT_PATH 环境变量")
}

// ParseStatement 解析对账单PDF
func (p *PDFParserService) ParseStatement(filePath string) (*ParseResult, error) {
	// 获取 pdftotext 路径
	pdftotextPath, err := getPdftotextPath()
	if err != nil {
		return nil, fmt.Errorf("获取pdftotext路径失败: %v", err)
	}

	// 调用 pdftotext 提取文本
	cmd := exec.Command(pdftotextPath, "-layout", filePath, "-")
	var out bytes.Buffer
	cmd.Stdout = &out
	cmd.Stderr = os.Stderr

	if err := cmd.Run(); err != nil {
		return nil, fmt.Errorf("PDF提取失败: %v", err)
	}

	text := out.String()

	// 调试：输出原始文本
	fmt.Printf("=== 原始PDF文本 ===\n%s\n==================\n", text)

	return p.parseText(text)
}

// parseText 解析文本内容
func (p *PDFParserService) parseText(text string) (*ParseResult, error) {
	result := &ParseResult{}
	lines := strings.Split(text, "\n")

	// 解析头部
	if err := p.parseHeader(lines, &result.Header); err != nil {
		return nil, fmt.Errorf("解析头部失败: %v", err)
	}

	// 解析交易记录
	if err := p.parseTransactions(lines, &result.Transactions); err != nil {
		return nil, fmt.Errorf("解析交易失败: %v", err)
	}

	// 解析汇总
	if err := p.parseSummary(lines, &result.Summary); err != nil {
		return nil, fmt.Errorf("解析汇总失败: %v", err)
	}

	// 设置记录数
	result.Summary.RecordCount = len(result.Transactions)

	// 调试输出
	fmt.Printf("=== 解析结果 ===\n")
	fmt.Printf("头部 - 账号: %s, 账户名: %s, 开户行: %s\n", result.Header.AccountNo, result.Header.AccountName, result.Header.BankName)
	fmt.Printf("头部 - 币种: %s, 账户类型: %s\n", result.Header.Currency, result.Header.AccountType)
	fmt.Printf("头部 - 周期: %s ~ %s, 对账周期: %s\n", result.Header.PeriodStart, result.Header.PeriodEnd, result.Header.ReconciliationPeriod)
	fmt.Printf("头部 - 期初余额: %.2f\n", result.Header.OpeningBalance)
	fmt.Printf("汇总 - 借方: %.2f, 贷方: %.2f\n", result.Summary.DebitTotal, result.Summary.CreditTotal)
	fmt.Printf("汇总 - 本页余额: %.2f, 期末余额: %.2f\n", result.Summary.PageBalance, result.Summary.ClosingBalance)
	fmt.Printf("交易记录数: %d\n", len(result.Transactions))
	if len(result.Transactions) > 0 {
		fmt.Printf("首条交易: 序号%d, 日期%s, 借方%.2f, 贷方%.2f, 余额%.2f\n",
			result.Transactions[0].SequenceNo, result.Transactions[0].BookingDate,
			result.Transactions[0].DebitAmount, result.Transactions[0].CreditAmount, result.Transactions[0].Balance)
	}
	fmt.Printf("================\n")

	return result, nil
}

// parseHeader 解析头部信息
func (p *PDFParserService) parseHeader(lines []string, header *StatementHeader) error {
	// 遍历所有行查找头部信息
	for _, line := range lines {
		// 提取账号 - 支持多种格式
		if strings.Contains(line, "账号") {
			// 格式1: 账号: 1234567890
			re := regexp.MustCompile(`账号[:：\s]*(\d{10,20})`)
			matches := re.FindStringSubmatch(line)
			if len(matches) > 1 {
				header.AccountNo = matches[1]
			}
		}

		// 提取账户名称
		if strings.Contains(line, "账户名称") && header.AccountName == "" {
			// 支持: 账户名称: 张三 或 账户名称 张三 开户行
			re := regexp.MustCompile(`账户名称[:：\s]*([^\s].*?)(?:\s+开户行|开户行|$)`)
			matches := re.FindStringSubmatch(line)
			if len(matches) > 1 {
				header.AccountName = strings.TrimSpace(matches[1])
			}
		}

		// 提取开户行
		if strings.Contains(line, "开户行") && header.BankName == "" {
			re := regexp.MustCompile(`开户行[:：\s]*([^\s].*?)(?:\s+|$)`)
			matches := re.FindStringSubmatch(line)
			if len(matches) > 1 {
				header.BankName = strings.TrimSpace(matches[1])
			}
		}

		// 提取币种
		if strings.Contains(line, "币种") && header.Currency == "" {
			re := regexp.MustCompile(`币种[:：\s]*(\S+)`)
			matches := re.FindStringSubmatch(line)
			if len(matches) > 1 {
				header.Currency = matches[1]
			}
		}

		// 提取账户类型
		if strings.Contains(line, "账户类型") && header.AccountType == "" {
			re := regexp.MustCompile(`账户类型[:：\s]*([^\s].*?)(?:\s+|$)`)
			matches := re.FindStringSubmatch(line)
			if len(matches) > 1 {
				header.AccountType = strings.TrimSpace(matches[1])
			}
		}

		// 提取承前页余额
		if strings.Contains(line, "承前页余额") && header.OpeningBalance == 0 {
			re := regexp.MustCompile(`承前页余额[:：\s]*([\d,]+\.\d{2})`)
			matches := re.FindStringSubmatch(line)
			if len(matches) > 1 {
				balanceStr := strings.ReplaceAll(matches[1], ",", "")
				if val, err := strconv.ParseFloat(balanceStr, 64); err == nil {
					header.OpeningBalance = val
				}
			}
		}

		// 提取起始日期 - 支持多种格式
		if strings.Contains(line, "起始日期") && header.PeriodStart == "" {
			// 格式: 起始日期: 20250101 或 起始日期 20250101
			re := regexp.MustCompile(`起始日期[:：\s]*(\d{4}[-\s]?\d{1,2}[-\s]?\d{1,2}|\d{8})`)
			matches := re.FindStringSubmatch(line)
			if len(matches) > 1 {
				header.PeriodStart = strings.ReplaceAll(matches[1], "-", "")
				header.PeriodStart = strings.ReplaceAll(header.PeriodStart, " ", "")
			}
		}

		// 提取截止日期
		if strings.Contains(line, "截止日期") && header.PeriodEnd == "" {
			re := regexp.MustCompile(`截止日期[:：\s]*(\d{4}[-\s]?\d{1,2}[-\s]?\d{1,2}|\d{8})`)
			matches := re.FindStringSubmatch(line)
			if len(matches) > 1 {
				header.PeriodEnd = strings.ReplaceAll(matches[1], "-", "")
				header.PeriodEnd = strings.ReplaceAll(header.PeriodEnd, " ", "")
			}
		}

		// 提取对账周期
		if strings.Contains(line, "出账周期") && header.ReconciliationPeriod == "" {
			re := regexp.MustCompile(`出账周期[:：\s]*(\S+)`)
			matches := re.FindStringSubmatch(line)
			if len(matches) > 1 {
				header.ReconciliationPeriod = matches[1]
			}
		}
	}

	return nil
}

// parseTransactions 解析交易记录
func (p *PDFParserService) parseTransactions(lines []string, transactions *[]TransactionRecord) error {
	// 查找表格开始位置 (包含"序号"的行)
	startIdx := -1
	for i, line := range lines {
		if strings.Contains(line, "序号") && strings.Contains(line, "记账日") {
			startIdx = i + 1 // 跳过表头
			break
		}
	}

	if startIdx == -1 {
		return fmt.Errorf("未找到表格")
	}

	// 解析表格行 - 支持多行合并
	var currentTx *TransactionRecord
	for i := startIdx; i < len(lines); i++ {
		line := lines[i]

		// 跳过分隔线和空行
		if strings.HasPrefix(line, "─") || strings.TrimSpace(line) == "" || strings.HasPrefix(line, "\\f") {
			// 如果有未完成的交易，保存它
			if currentTx != nil && currentTx.SequenceNo > 0 {
				*transactions = append(*transactions, *currentTx)
				currentTx = nil
			}
			continue
		}

		// 跳过尾部汇总行（但继续解析后续页面）
		if strings.Contains(line, "借方合计") || strings.Contains(line, "Debit Total") ||
			strings.Contains(line, "贷方合计") || strings.Contains(line, "Credit Total") {
			// 保存当前交易
			if currentTx != nil && currentTx.SequenceNo > 0 {
				*transactions = append(*transactions, *currentTx)
				currentTx = nil
			}
			continue
		}

		// 跳过表头重复行（多页情况）
		if strings.Contains(line, "序号") && strings.Contains(line, "记账日") {
			continue
		}

		// 跳过页眉信息（多页情况）
		if strings.Contains(line, "账号") && strings.Contains(line, "账户名称") {
			continue
		}

		// 检查是否是新交易行（以 | 数字开头）
		if strings.HasPrefix(line, "|") && len(line) > 3 {
			trimmed := strings.Trim(line, "|")
			parts := strings.Split(trimmed, "|")

			// 检查第一列是否有数字（序号）
			firstCol := strings.TrimSpace(parts[0])
			if firstCol != "" && firstCol[0] >= '0' && firstCol[0] <= '9' {
				// 新交易开始，保存之前的
				if currentTx != nil && currentTx.SequenceNo > 0 {
					*transactions = append(*transactions, *currentTx)
				}
				// 开始新交易
				currentTx = p.parseTransactionLine(line)
			} else if currentTx != nil && currentTx.SequenceNo > 0 {
				// 这是续行，合并备注
				if len(parts) >= 11 {
					notes := strings.TrimSpace(parts[10])
					if notes != "" {
						if currentTx.Notes != "" {
							currentTx.Notes += " " + notes
						} else {
							currentTx.Notes = notes
						}
					}
				}
			}
		}
	}

	// 保存最后一个交易
	if currentTx != nil && currentTx.SequenceNo > 0 {
		*transactions = append(*transactions, *currentTx)
	}

	return nil
}

// parseTransactionLine 解析单行交易记录
func (p *PDFParserService) parseTransactionLine(line string) *TransactionRecord {
	// 尝试1: 使用 | 分割 (如果PDF保留了表格线)
	if strings.Contains(line, "|") {
		parts := strings.Split(strings.Trim(line, "|"), "|")
		if len(parts) >= 11 {
			tx := &TransactionRecord{}
			// 序号
			if seqStr := strings.TrimSpace(parts[0]); seqStr != "" {
				if seq, err := strconv.Atoi(seqStr); err == nil {
					tx.SequenceNo = seq
				}
			}
			// 记账日
			tx.BookingDate = strings.TrimSpace(parts[1])
			// 起息日
			tx.ValueDate = strings.TrimSpace(parts[2])
			// 交易类型
			tx.TransactionType = strings.TrimSpace(parts[3])
			// 凭证类型
			tx.VoucherType = strings.TrimSpace(parts[4])
			// 凭证号/详情 - 第6列包含凭证号和详情，用/分隔
			voucherDetails := strings.TrimSpace(parts[5])
			if voucherDetails != "" {
				slashIdx := strings.Index(voucherDetails, "/")
				if slashIdx > 0 {
					tx.VoucherNo = strings.TrimSpace(voucherDetails[:slashIdx])
					tx.Details = strings.TrimSpace(voucherDetails[slashIdx+1:])
				} else {
					tx.VoucherNo = voucherDetails
				}
			}
			// 借方金额
			if debitStr := strings.TrimSpace(parts[6]); debitStr != "" {
				if val, err := strconv.ParseFloat(strings.ReplaceAll(debitStr, ",", ""), 64); err == nil {
					tx.DebitAmount = val
				}
			}
			// 贷方金额
			if creditStr := strings.TrimSpace(parts[7]); creditStr != "" {
				if val, err := strconv.ParseFloat(strings.ReplaceAll(creditStr, ",", ""), 64); err == nil {
					tx.CreditAmount = val
				}
			}
			// 余额
			if balanceStr := strings.TrimSpace(parts[8]); balanceStr != "" {
				if val, err := strconv.ParseFloat(strings.ReplaceAll(balanceStr, ",", ""), 64); err == nil {
					tx.Balance = val
				}
			}
			// 参考号
			tx.ReferenceNo = strings.TrimSpace(parts[9])
			// 备注
			tx.Notes = strings.TrimSpace(parts[10])
			return tx
		}
	}

	// 尝试2: 使用正则表达式匹配空间对齐的列
	// 匹配: 序号(数字) 空格+ 记账日(8位数字) 空格+ 起息日(8位数字) 空格+ 交易类型 空格+ 凭证类型 空格+ 凭证号 空格+ 借方金额 空格+ 贷方金额 空格+ 余额 空格+ 参考号 空格+ 备注
	re := regexp.MustCompile(`^(\d+)\s+(\d{8})\s+(\d{8})\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})\s+([^\s]*)\s+(.*)$`)
	matches := re.FindStringSubmatch(line)
	if len(matches) >= 12 {
		tx := &TransactionRecord{}
		if seq, err := strconv.Atoi(matches[1]); err == nil {
			tx.SequenceNo = seq
		}
		tx.BookingDate = matches[2]
		tx.ValueDate = matches[3]
		tx.TransactionType = matches[4]
		tx.VoucherType = matches[5]
		// 处理第6列: 凭证号/详情
		voucherDetails := strings.TrimSpace(matches[6])
		slashIdx := strings.Index(voucherDetails, "/")
		if slashIdx > 0 {
			tx.VoucherNo = strings.TrimSpace(voucherDetails[:slashIdx])
			tx.Details = strings.TrimSpace(voucherDetails[slashIdx+1:])
		} else {
			tx.VoucherNo = voucherDetails
		}
		if val, err := strconv.ParseFloat(strings.ReplaceAll(matches[7], ",", ""), 64); err == nil {
			tx.DebitAmount = val
		}
		if val, err := strconv.ParseFloat(strings.ReplaceAll(matches[8], ",", ""), 64); err == nil {
			tx.CreditAmount = val
		}
		if val, err := strconv.ParseFloat(strings.ReplaceAll(matches[9], ",", ""), 64); err == nil {
			tx.Balance = val
		}
		tx.ReferenceNo = matches[10]
		tx.Notes = matches[11]
		return tx
	}

	// 尝试3: 更宽松的正则 - 容忍可选字段
	re2 := regexp.MustCompile(`^(\d+)\s+(\d{8})\s+(\d{8})\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})\s+(.*)$`)
	matches2 := re2.FindStringSubmatch(line)
	if len(matches2) >= 10 {
		tx := &TransactionRecord{}
		if seq, err := strconv.Atoi(matches2[1]); err == nil {
			tx.SequenceNo = seq
		}
		tx.BookingDate = matches2[2]
		tx.ValueDate = matches2[3]
		tx.TransactionType = matches2[4]
		tx.VoucherType = matches2[5]
		// 处理第6列: 凭证号/详情
		voucherDetails := strings.TrimSpace(matches2[6])
		slashIdx := strings.Index(voucherDetails, "/")
		if slashIdx > 0 {
			tx.VoucherNo = strings.TrimSpace(voucherDetails[:slashIdx])
			tx.Details = strings.TrimSpace(voucherDetails[slashIdx+1:])
		} else {
			tx.VoucherNo = voucherDetails
		}
		if val, err := strconv.ParseFloat(strings.ReplaceAll(matches2[7], ",", ""), 64); err == nil {
			tx.DebitAmount = val
		}
		if val, err := strconv.ParseFloat(strings.ReplaceAll(matches2[8], ",", ""), 64); err == nil {
			tx.CreditAmount = val
		}
		if val, err := strconv.ParseFloat(strings.ReplaceAll(matches2[9], ",", ""), 64); err == nil {
			tx.Balance = val
		}
		// 剩余部分可能是参考号和备注
		remaining := strings.TrimSpace(matches2[10])
		if remaining != "" {
			// 尝试分割参考号和备注
			parts := strings.Fields(remaining)
			if len(parts) >= 2 {
				tx.ReferenceNo = parts[0]
				tx.Notes = strings.Join(parts[1:], " ")
			} else {
				tx.ReferenceNo = remaining
			}
		}
		return tx
	}

	return nil
}

// parseSummary 解析汇总信息
func (p *PDFParserService) parseSummary(lines []string, summary *StatementSummary) error {
	// 查找包含"借方合计"的行
	for _, line := range lines {
		if strings.Contains(line, "借方合计") {
			// 使用正则表达式提取数字，更可靠
			// 格式如: 借方合计 10000.00 贷方合计 249762.40 本页余额 2201801.39 期末余额 2201801.39

			// 提取借方合计
			debitRe := regexp.MustCompile(`借方合计\s+([\d,]+\.\d{2})`)
			if matches := debitRe.FindStringSubmatch(line); len(matches) > 1 {
				valStr := strings.ReplaceAll(matches[1], ",", "")
				if val, err := strconv.ParseFloat(valStr, 64); err == nil {
					summary.DebitTotal = val
				}
			}

			// 提取贷方合计
			creditRe := regexp.MustCompile(`贷方合计\s+([\d,]+\.\d{2})`)
			if matches := creditRe.FindStringSubmatch(line); len(matches) > 1 {
				valStr := strings.ReplaceAll(matches[1], ",", "")
				if val, err := strconv.ParseFloat(valStr, 64); err == nil {
					summary.CreditTotal = val
				}
			}

			// 提取本页余额
			pageBalanceRe := regexp.MustCompile(`本页余额\s+([\d,]+\.\d{2})`)
			if matches := pageBalanceRe.FindStringSubmatch(line); len(matches) > 1 {
				valStr := strings.ReplaceAll(matches[1], ",", "")
				if val, err := strconv.ParseFloat(valStr, 64); err == nil {
					summary.PageBalance = val
				}
			}

			// 提取期末余额
			closingBalanceRe := regexp.MustCompile(`期末余额\s+([\d,]+\.\d{2})`)
			if matches := closingBalanceRe.FindStringSubmatch(line); len(matches) > 1 {
				valStr := strings.ReplaceAll(matches[1], ",", "")
				if val, err := strconv.ParseFloat(valStr, 64); err == nil {
					summary.ClosingBalance = val
				}
			}

			break
		}
	}

	// 记录数从交易列表获取
	summary.RecordCount = 0 // 在外部设置

	return nil
}
