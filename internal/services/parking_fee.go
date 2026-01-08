package services

import (
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/storage"
	"bytes"
	"encoding/csv"
	"errors"
	"fmt"
	"github.com/xuri/excelize/v2"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
	"strconv"
	"strings"
)

// ParkingFeeService 实扣停车费服务
type ParkingFeeService struct {
	db             *storage.DatabaseManager
	companyService *CompanyService
}

// CreateFeeRequest 手动创建请求
type CreateFeeRequest struct {
	CompanyName      string  `json:"company_name"`
	ConsumptionMonth string  `json:"consumption_month"`
	ConsumptionTimes int     `json:"consumption_times"`
	Amount           float64 `json:"amount"`
}

// ExcelRecord Excel/CSV 解析后的记录
type ExcelRecord struct {
	CompanyName      string
	ConsumptionMonth string
	ConsumptionTimes int
	Amount           float64
}

func NewParkingFeeService(db *storage.DatabaseManager, companyService *CompanyService) *ParkingFeeService {
	// 创建唯一索引确保不会重复
	// SQLite 创建复合唯一索引
	db.DB.Exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_parking_fee_user_company_month ON parking_fee_records(user_id, company_name, consumption_month)")

	return &ParkingFeeService{
		db:             db,
		companyService: companyService,
	}
}

// ImportExcel 导入Excel/CSV文件
// 性能优化: 使用事务批量处理,避免逐条提交
func (s *ParkingFeeService) ImportExcel(userID uint, month string, fileData []byte) error {
	// 1. 检查文件类型并解析
	var records []ExcelRecord
	fileType := s.detectFileType(fileData)

	fmt.Printf("[ImportExcel] 文件类型: %s\n", fileType)

	if fileType == "xlsx" || fileType == "xls" {
		records = s.parseExcel(fileData)
	} else if fileType == "csv" {
		records = s.parseCSV(fileData)
	} else {
		return errors.New("不支持的文件格式,请上传 .xlsx, .xls 或 .csv 文件")
	}

	fmt.Printf("[ImportExcel] 解析到 %d 条记录\n", len(records))

	if len(records) == 0 {
		return errors.New("文件中没有有效数据")
	}

	// 打印前几条记录用于调试
	for i, record := range records {
		if i < 5 {
			fmt.Printf("[ImportExcel] 记录[%d]: CompanyName=%s, Month=%s, Times=%d, Amount=%.2f\n",
				i, record.CompanyName, record.ConsumptionMonth, record.ConsumptionTimes, record.Amount)
		}
	}

	// 如果记录中没有月份，使用传入的月份参数
	for i := range records {
		if records[i].ConsumptionMonth == "" {
			records[i].ConsumptionMonth = month
			fmt.Printf("[ImportExcel] 第%d条记录填充月份: %s\n", i, month)
		}
	}

	// 2. 数据校验
	for i, record := range records {
		if err := s.validateRecord(record); err != nil {
			// 返回详细的错误信息，包括行号和具体数据
			return fmt.Errorf("第%d行数据校验失败: %v (公司=%s, 月份=%s, 次数=%d, 金额=%.2f)",
				i+1, err, record.CompanyName, record.ConsumptionMonth, record.ConsumptionTimes, record.Amount)
		}
	}

	// 3. 开启事务
	tx := s.db.DB.Begin()
	defer func() {
		if r := recover(); r != nil {
			tx.Rollback()
		}
	}()

	// 4. 清理旧数据 (性能优化: 一次性删除)
	if err := tx.Where("user_id = ? AND consumption_month = ?", userID, month).
		Delete(&models.ParkingFeeRecord{}).Error; err != nil {
		tx.Rollback()
		return fmt.Errorf("清理旧数据失败: %v", err)
	}

	// 5. 批量导入 (性能优化: 预先收集所有公司名称,批量处理)
	companyMap := make(map[string]*models.Company) // 缓存已创建的公司

	for _, record := range records {
		// 查找或创建公司 (使用缓存避免重复查询)
		company, err := s.findOrCreateCompanyWithCache(userID, record.CompanyName, companyMap, tx)
		if err != nil {
			tx.Rollback()
			return fmt.Errorf("创建公司失败: %v", err)
		}

		feeRecord := models.ParkingFeeRecord{
			UserID:           userID,
			CompanyID:        &company.ID,
			CompanyName:      record.CompanyName,
			ConsumptionMonth: month,
			ConsumptionTimes: record.ConsumptionTimes,
			Amount:           record.Amount,
		}

		if err := tx.Create(&feeRecord).Error; err != nil {
			tx.Rollback()
			return err
		}
	}

	return tx.Commit().Error
}

// CreateManual 手动创建单条记录（有则更新，无则创建）
func (s *ParkingFeeService) CreateManual(userID uint, req CreateFeeRequest) error {
	// 查找或创建公司
	company, err := s.companyService.AutoCreateCompany(userID, req.CompanyName)
	if err != nil {
		return fmt.Errorf("创建公司失败: %v", err)
	}

	// 去除空格
	companyName := strings.TrimSpace(req.CompanyName)
	month := strings.TrimSpace(req.ConsumptionMonth)

	// 使用 GORM 的 OnConflict 进行真正的 Upsert
	record := models.ParkingFeeRecord{
		UserID:           userID,
		CompanyID:        &company.ID,
		CompanyName:      companyName,
		ConsumptionMonth: month,
		ConsumptionTimes: req.ConsumptionTimes,
		Amount:           req.Amount,
	}

	result := s.db.DB.Clauses(clause.OnConflict{
		Columns: []clause.Column{
			{Name: "user_id"},
			{Name: "company_name"},
			{Name: "consumption_month"},
		},
		DoUpdates: clause.Assignments(map[string]interface{}{
			"company_id":        company.ID,
			"consumption_times": req.ConsumptionTimes,
			"amount":            req.Amount,
		}),
	}).Create(&record)

	if result.Error != nil {
		return result.Error
	}

	if result.RowsAffected == 1 {
		fmt.Printf("[CreateManual] 创建新记录: Company=%s, Month=%s, Times=%d, Amount=%.2f\n",
			companyName, month, req.ConsumptionTimes, req.Amount)
	} else {
		fmt.Printf("[CreateManual] 更新记录: Company=%s, Month=%s, Times=%d, Amount=%.2f\n",
			companyName, month, req.ConsumptionTimes, req.Amount)
	}

	return nil
}

// BatchCreate 批量创建记录（有则更新，无则创建）
// 性能优化: 使用事务,批量处理
func (s *ParkingFeeService) BatchCreate(userID uint, reqs []CreateFeeRequest) error {
	if len(reqs) == 0 {
		return nil
	}

	return s.db.DB.Transaction(func(tx *gorm.DB) error {
		companyMap := make(map[string]*models.Company)

		for _, req := range reqs {
			// 去除空格
			companyName := strings.TrimSpace(req.CompanyName)
			month := strings.TrimSpace(req.ConsumptionMonth)

			company, err := s.findOrCreateCompanyWithCache(userID, companyName, companyMap, tx)
			if err != nil {
				return err
			}

			// 使用 GORM 的 OnConflict 进行真正的 Upsert
			// 如果存在 user_id + company_name + consumption_month 相同的记录，则更新
			record := models.ParkingFeeRecord{
				UserID:           userID,
				CompanyID:        &company.ID,
				CompanyName:      companyName,
				ConsumptionMonth: month,
				ConsumptionTimes: req.ConsumptionTimes,
				Amount:           req.Amount,
			}

			result := tx.Clauses(clause.OnConflict{
				Columns: []clause.Column{
					{Name: "user_id"},
					{Name: "company_name"},
					{Name: "consumption_month"},
				},
				DoUpdates: clause.Assignments(map[string]interface{}{
					"company_id":        company.ID,
					"consumption_times": req.ConsumptionTimes,
					"amount":            req.Amount,
				}),
			}).Create(&record)

			if result.Error != nil {
				return result.Error
			}

			if result.RowsAffected > 0 {
				if result.RowsAffected == 1 {
					fmt.Printf("[BatchCreate] 创建新记录: Company=%s, Month=%s, Times=%d, Amount=%.2f\n",
						companyName, month, req.ConsumptionTimes, req.Amount)
				} else {
					fmt.Printf("[BatchCreate] 更新记录: Company=%s, Month=%s, Times=%d, Amount=%.2f\n",
						companyName, month, req.ConsumptionTimes, req.Amount)
				}
			}
		}
		return nil
	})
}

// BatchUpdate 批量更新记录
// 性能优化: 使用单条 SQL 更新或创建,避免多次查询
func (s *ParkingFeeService) BatchUpdate(userID uint, reqs []CreateFeeRequest) error {
	if len(reqs) == 0 {
		return nil
	}

	return s.db.DB.Transaction(func(tx *gorm.DB) error {
		companyMap := make(map[string]*models.Company)

		for _, req := range reqs {
			// 去除空格
			companyName := strings.TrimSpace(req.CompanyName)
			month := strings.TrimSpace(req.ConsumptionMonth)

			// 查找或创建公司
			company, err := s.findOrCreateCompanyWithCache(userID, companyName, companyMap, tx)
			if err != nil {
				return err
			}

			// 使用 GORM 的 OnConflict 进行真正的 Upsert
			record := models.ParkingFeeRecord{
				UserID:           userID,
				CompanyID:        &company.ID,
				CompanyName:      companyName,
				ConsumptionMonth: month,
				ConsumptionTimes: req.ConsumptionTimes,
				Amount:           req.Amount,
			}

			result := tx.Clauses(clause.OnConflict{
				Columns: []clause.Column{
					{Name: "user_id"},
					{Name: "company_name"},
					{Name: "consumption_month"},
				},
				DoUpdates: clause.Assignments(map[string]interface{}{
					"company_id":        company.ID,
					"consumption_times": req.ConsumptionTimes,
					"amount":            req.Amount,
				}),
			}).Create(&record)

			if result.Error != nil {
				return result.Error
			}

			if result.RowsAffected == 1 {
				fmt.Printf("[BatchUpdate] 创建新记录: Company=%s, Month=%s, Times=%d, Amount=%.2f\n",
					companyName, month, req.ConsumptionTimes, req.Amount)
			} else {
				fmt.Printf("[BatchUpdate] 更新记录: Company=%s, Month=%s, Times=%d, Amount=%.2f\n",
					companyName, month, req.ConsumptionTimes, req.Amount)
			}
		}
		return nil
	})
}

// DeleteRecord 删除单条记录
func (s *ParkingFeeService) DeleteRecord(userID uint, id uint) error {
	return s.db.DB.Where("user_id = ? AND id = ?", userID, id).Delete(&models.ParkingFeeRecord{}).Error
}

// DeleteByCompany 删除某公司的所有记录
func (s *ParkingFeeService) DeleteByCompany(userID uint, companyName string) error {
	return s.db.DB.Where("user_id = ? AND company_name = ?", userID, companyName).
		Delete(&models.ParkingFeeRecord{}).Error
}

// GetRecords 获取记录列表
func (s *ParkingFeeService) GetRecords(userID uint, month string, companyName string) ([]models.ParkingFeeRecord, error) {
	var records []models.ParkingFeeRecord
	query := s.db.DB.Where("user_id = ?", userID)

	if month != "" {
		query = query.Where("consumption_month = ?", month)
	}
	if companyName != "" {
		query = query.Where("company_name LIKE ?", "%"+companyName+"%")
	}

	err := query.Order("consumption_month DESC, created_at DESC").Find(&records).Error
	return records, err
}

// GetCompanyMonthlySummary 获取公司维度的月度汇总(用于表格展示)
// 性能优化: 单次查询,内存聚合
func (s *ParkingFeeService) GetCompanyMonthlySummary(userID uint, year string) ([]map[string]interface{}, error) {
	// 查询该年份的所有记录
	var records []models.ParkingFeeRecord
	query := s.db.DB.Where("user_id = ?", userID)
	if year != "" {
		query = query.Where("consumption_month LIKE ?", year+"-%")
	}

	err := query.Order("company_name, consumption_month").Find(&records).Error
	if err != nil {
		return nil, err
	}

	fmt.Printf("[GetCompanyMonthlySummary] 查询到 %d 条记录, year=%s\n", len(records), year)
	for _, r := range records {
		fmt.Printf("  - Company=%s, Month=%s, Amount=%.2f, Times=%d\n", r.CompanyName, r.ConsumptionMonth, r.Amount, r.ConsumptionTimes)
	}

	// 按公司分组,聚合月份数据 (内存计算,避免多次数据库查询)
	companyData := make(map[string]map[string]float64)

	for _, record := range records {
		if companyData[record.CompanyName] == nil {
			companyData[record.CompanyName] = make(map[string]float64)
		}
		// 按月份存储金额 - 使用直接赋值而不是累加
		// 如果有重复记录，取最后一条（或者可以改为取最大值/报错）
		month := record.ConsumptionMonth[5:] // 提取 "11" 从 "2025-11"
		companyData[record.CompanyName][month] = record.Amount
	}

	// 转换为列表格式
	var result []map[string]interface{}
	for companyName, monthData := range companyData {
		// 重新计算总计 - 只累加存在的月份数据
		var total float64
		for i := 1; i <= 12; i++ {
			monthKey := fmt.Sprintf("%02d", i)
			total += monthData[monthKey]
		}

		row := map[string]interface{}{
			"company_name": companyName,
			"total":        total,
		}
		// 添加1-12月数据
		for i := 1; i <= 12; i++ {
			monthKey := fmt.Sprintf("%02d", i)
			row[monthKey] = monthData[monthKey]
		}
		result = append(result, row)
	}

	fmt.Printf("[GetCompanyMonthlySummary] 返回 %d 条汇总记录\n", len(result))
	return result, nil
}

// GetSummary 获取汇总数据
func (s *ParkingFeeService) GetSummary(userID uint, month string) (map[string]interface{}, error) {
	var totalAmount float64
	var totalCount int64

	query := s.db.DB.Model(&models.ParkingFeeRecord{}).Where("user_id = ?", userID)
	if month != "" {
		query = query.Where("consumption_month = ?", month)
	}

	// GORM 不支持直接 Scan 多个聚合字段，需要分别查询或使用 Raw
	// 方法1: 分别查询
	s.db.DB.Model(&models.ParkingFeeRecord{}).
		Where("user_id = ?", userID).
		Select("COALESCE(SUM(amount), 0)").
		Scan(&totalAmount)

	if month != "" {
		s.db.DB.Model(&models.ParkingFeeRecord{}).
			Where("user_id = ? AND consumption_month = ?", userID, month).
			Count(&totalCount)
	} else {
		s.db.DB.Model(&models.ParkingFeeRecord{}).
			Where("user_id = ?", userID).
			Count(&totalCount)
	}

	return map[string]interface{}{
		"total_amount": totalAmount,
		"total_count":  totalCount,
	}, nil
}

// GetCompanyMonthlyData 获取指定公司和年份的月度数据（用于编辑）
// 返回格式: map[月份]{amount, times}
func (s *ParkingFeeService) GetCompanyMonthlyData(userID uint, companyName string, year string) (map[string]map[string]interface{}, error) {
	var records []models.ParkingFeeRecord
	err := s.db.DB.Where("user_id = ? AND company_name = ? AND consumption_month LIKE ?",
		userID, companyName, year+"-%").
		Order("consumption_month").
		Find(&records).Error

	if err != nil {
		return nil, err
	}

	result := make(map[string]map[string]interface{})
	for _, record := range records {
		month := record.ConsumptionMonth[5:] // 提取 "01" 从 "2025-01"
		result[month] = map[string]interface{}{
			"amount": record.Amount,
			"times":  record.ConsumptionTimes,
		}
	}

	return result, nil
}

// ==================== 私有方法 ====================

// detectFileType 检测文件类型
func (s *ParkingFeeService) detectFileType(fileData []byte) string {
	if bytes.HasSuffix(fileData, []byte(".xlsx")) || bytes.HasPrefix(fileData, []byte{0x50, 0x4B}) {
		return "xlsx"
	}
	if bytes.HasSuffix(fileData, []byte(".xls")) {
		return "xls"
	}
	if bytes.HasSuffix(fileData, []byte(".csv")) || bytes.Contains(fileData, []byte(",")) {
		return "csv"
	}
	// 默认尝试解析为Excel
	return "xlsx"
}

// parseExcel 解析Excel文件
// 支持两种格式：
// 1. [公司名称, 月份, 次数, 金额]
// 2. [序号, 公司名称, 次数, 金额] - 需要从外部传入月份
// 3. [序号, 所属单位, 总次数, 总金额] - 带标题行的格式
func (s *ParkingFeeService) parseExcel(fileData []byte) []ExcelRecord {
	f, err := excelize.OpenReader(bytes.NewReader(fileData))
	if err != nil {
		fmt.Printf("[parseExcel] 打开文件失败: %v\n", err)
		return nil
	}
	defer f.Close()

	rows, err := f.GetRows(f.GetSheetList()[0])
	if err != nil {
		fmt.Printf("[parseExcel] 读取行失败: %v\n", err)
		return nil
	}

	fmt.Printf("[parseExcel] 总行数: %d\n", len(rows))
	if len(rows) > 0 {
		fmt.Printf("[parseExcel] 第1行: %v\n", rows[0])
	}
	if len(rows) > 1 {
		fmt.Printf("[parseExcel] 第2行: %v\n", rows[1])
	}

	var records []ExcelRecord

	// 自动检测起始行
	startRow := 0
	found := false

	for i := 0; i < len(rows) && !found; i++ {
		if len(rows[i]) < 4 {
			continue
		}

		firstCell := rows[i][0]

		// 检测表头行：第一列是"序号"或"所属单位"
		if firstCell == "序号" || firstCell == "所属单位" {
			startRow = i + 1
			found = true
			fmt.Printf("[parseExcel] 检测到表头在第%d行，从第%d行开始解析\n", i+1, startRow+1)
			break
		}

		// 检测数据行：第一列是数字
		if len(firstCell) > 0 && firstCell[0] >= '0' && firstCell[0] <= '9' {
			startRow = i
			found = true
			fmt.Printf("[parseExcel] 检测到数据从第%d行开始\n", startRow+1)
			break
		}
	}

	// 如果没有找到合适的起始行，从第1行开始
	if !found {
		startRow = 0
		fmt.Printf("[parseExcel] 未检测到表头，从第1行开始解析\n")
	}

	// 解析数据
	for i := startRow; i < len(rows); i++ {
		row := rows[i]
		if len(row) < 4 {
			fmt.Printf("[parseExcel] 第%d行数据不足4列，跳过: %v\n", i+1, row)
			continue
		}

		// 跳过表头行
		if row[0] == "序号" || row[0] == "所属单位" {
			fmt.Printf("[parseExcel] 跳过表头行: %v\n", row)
			continue
		}

		// 跳过标题行（包含"统计表"等字样）
		if len(row[0]) > 10 || (len(row) == 1 && len(row[0]) > 20) {
			fmt.Printf("[parseExcel] 跳过标题行: %v\n", row)
			continue
		}

		fmt.Printf("[parseExcel] 解析数据行[%d]: %v\n", i+1, row)

		// 检测格式：如果第1列是纯数字（序号），则使用格式2
		isFormat2 := len(row[0]) > 0
		for _, ch := range row[0] {
			if ch < '0' || ch > '9' {
				isFormat2 = false
				break
			}
		}

		var companyName, month string
		var times int
		var amount float64

		if isFormat2 {
			// 格式2: [序号, 公司名称, 次数, 金额] 或 [序号, 所属单位, 总次数, 总金额]
			companyName = strings.TrimSpace(row[1])
			times, _ = strconv.Atoi(row[2])
			amount, _ = strconv.ParseFloat(row[3], 64)
			month = "" // 从外部传入，这里暂时留空
			fmt.Printf("[parseExcel] 格式2: 序号=%s, 公司=%s, 次数=%d, 金额=%.2f\n",
				row[0], companyName, times, amount)
		} else {
			// 格式1: [公司名称, 月份, 次数, 金额]
			companyName = strings.TrimSpace(row[0])
			month = strings.TrimSpace(row[1])
			times, _ = strconv.Atoi(row[2])
			amount, _ = strconv.ParseFloat(row[3], 64)
			fmt.Printf("[parseExcel] 格式1: 公司=%s, 月份=%s, 次数=%d, 金额=%.2f\n",
				companyName, month, times, amount)
		}

		// 过滤无效数据 - 增强版
		// 1. 公司名称为空
		if companyName == "" {
			fmt.Printf("[parseExcel] 跳过: 公司名称为空\n")
			continue
		}

		// 2. 公司名称是"合计"、"总计"、"汇总"等统计行
		if companyName == "合计" || companyName == "总计" || companyName == "汇总" ||
			companyName == "合计:" || companyName == "总计:" {
			fmt.Printf("[parseExcel] 跳过: 统计行 (%s)\n", companyName)
			continue
		}

		// 3. 次数或金额为0
		if times <= 0 || amount <= 0 {
			fmt.Printf("[parseExcel] 跳过: 次数或金额为零 (公司=%s, 次数=%d, 金额=%.2f)\n", companyName, times, amount)
			continue
		}

		records = append(records, ExcelRecord{
			CompanyName:      companyName,
			ConsumptionMonth: month,
			ConsumptionTimes: times,
			Amount:           amount,
		})
	}

	fmt.Printf("[parseExcel] 最终解析到 %d 条有效记录\n", len(records))
	return records
}

// parseCSV 解析CSV文件
func (s *ParkingFeeService) parseCSV(fileData []byte) []ExcelRecord {
	r := csv.NewReader(bytes.NewReader(fileData))
	rows, err := r.ReadAll()
	if err != nil {
		return nil
	}

	var records []ExcelRecord
	// 跳过标题行
	for i := 1; i < len(rows); i++ {
		if len(rows[i]) < 4 {
			continue
		}

		times, _ := strconv.Atoi(rows[i][2])
		amount, _ := strconv.ParseFloat(rows[i][3], 64)

		records = append(records, ExcelRecord{
			CompanyName:      strings.TrimSpace(rows[i][0]),
			ConsumptionMonth: strings.TrimSpace(rows[i][1]),
			ConsumptionTimes: times,
			Amount:           amount,
		})
	}

	return records
}

// validateRecord 校验单条记录
func (s *ParkingFeeService) validateRecord(record ExcelRecord) error {
	fmt.Printf("[validateRecord] 校验: CompanyName=%s, Month=%s, Times=%d, Amount=%.2f\n",
		record.CompanyName, record.ConsumptionMonth, record.ConsumptionTimes, record.Amount)

	if record.CompanyName == "" {
		return errors.New("消费公司不能为空")
	}
	if len(record.CompanyName) > 100 {
		return errors.New("消费公司名称过长")
	}
	if record.ConsumptionMonth == "" {
		return errors.New("消费月份不能为空")
	}
	if record.ConsumptionTimes <= 0 {
		fmt.Printf("[validateRecord] 校验失败: 消费次数=%d (必须>0)\n", record.ConsumptionTimes)
		return errors.New("消费次数必须大于0")
	}
	if record.Amount <= 0 {
		fmt.Printf("[validateRecord] 校验失败: 金额=%.2f (必须>0)\n", record.Amount)
		return errors.New("消费金额必须大于0")
	}
	return nil
}

// findOrCreateCompanyWithCache 查找或创建公司(带缓存)
// 性能优化: 使用缓存避免重复查询数据库
func (s *ParkingFeeService) findOrCreateCompanyWithCache(userID uint, companyName string, cache map[string]*models.Company, tx *gorm.DB) (*models.Company, error) {
	// 去除空格
	companyName = strings.TrimSpace(companyName)

	// 先从缓存查找
	if company, ok := cache[companyName]; ok {
		return company, nil
	}

	// 数据库查找
	var existing models.Company
	err := tx.Where("user_id = ? AND name = ?", userID, companyName).First(&existing).Error

	if err == nil {
		cache[companyName] = &existing
		return &existing, nil
	}

	// 创建新公司
	company := models.Company{
		UserID:      userID,
		Name:        companyName,
		AutoCreated: true,
	}

	if err := tx.Create(&company).Error; err != nil {
		return nil, err
	}

	cache[companyName] = &company
	return &company, nil
}

// ParseExcelFile 纯解析Excel/CSV文件，不导入数据库
// 用于导入抽屉中预览解析结果
func (s *ParkingFeeService) ParseExcelFile(fileData []byte) ([]CreateFeeRequest, error) {
	fileType := s.detectFileType(fileData)

	var excelRecords []ExcelRecord

	if fileType == "xlsx" || fileType == "xls" {
		excelRecords = s.parseExcel(fileData)
	} else if fileType == "csv" {
		excelRecords = s.parseCSV(fileData)
	} else {
		return nil, errors.New("不支持的文件格式")
	}

	if len(excelRecords) == 0 {
		return nil, errors.New("文件中没有有效数据")
	}

	// 转换为 CreateFeeRequest
	var requests []CreateFeeRequest
	for _, record := range excelRecords {
		requests = append(requests, CreateFeeRequest{
			CompanyName:      record.CompanyName,
			ConsumptionMonth: record.ConsumptionMonth,
			ConsumptionTimes: record.ConsumptionTimes,
			Amount:           record.Amount,
		})
	}

	return requests, nil
}

// GetMonthlyTotal 获取指定月份的实扣总额
func (s *ParkingFeeService) GetMonthlyTotal(userID uint, year, month string) (float64, error) {
	var total float64
	monthStr := fmt.Sprintf("%s-%s", year, month)
	err := s.db.DB.Model(&models.ParkingFeeRecord{}).
		Where("user_id = ? AND consumption_month = ?", userID, monthStr).
		Select("COALESCE(SUM(amount), 0)").
		Scan(&total).Error
	return total, err
}

// GetYearlyTotal 获取指定年份的实扣总额
func (s *ParkingFeeService) GetYearlyTotal(userID uint, year string) (float64, error) {
	var total float64
	err := s.db.DB.Model(&models.ParkingFeeRecord{}).
		Where("user_id = ? AND consumption_month LIKE ?", userID, year+"-%").
		Select("COALESCE(SUM(amount), 0)").
		Scan(&total).Error
	return total, err
}

// RemoveDuplicates 清理数据库中的重复记录
// 保留每条记录的最新一条（根据 id 最大）
func (s *ParkingFeeService) RemoveDuplicates(userID uint) error {
	fmt.Printf("[RemoveDuplicates] 开始清理用户 %d 的重复记录\n", userID)

	// 查询所有记录，按公司名和月份分组
	var records []models.ParkingFeeRecord
	err := s.db.DB.Where("user_id = ?", userID).
		Order("company_name, consumption_month, id ASC").
		Find(&records).Error
	if err != nil {
		return err
	}

	// 找出需要删除的重复记录ID
	type Key struct {
		Company          string
		ConsumptionMonth string
	}
	latestMap := make(map[Key]models.ParkingFeeRecord)
	var deleteIDs []uint

	for _, record := range records {
		key := Key{Company: record.CompanyName, ConsumptionMonth: record.ConsumptionMonth}
		if existing, exists := latestMap[key]; exists {
			// 发现重复，保留ID大的（最新的），删除旧的
			if record.ID > existing.ID {
				deleteIDs = append(deleteIDs, existing.ID)
				latestMap[key] = record
			} else {
				deleteIDs = append(deleteIDs, record.ID)
			}
		} else {
			latestMap[key] = record
		}
	}

	if len(deleteIDs) > 0 {
		fmt.Printf("[RemoveDuplicates] 发现 %d 条重复记录，准备删除: %v\n", len(deleteIDs), deleteIDs)
		result := s.db.DB.Where("id IN ?", deleteIDs).Delete(&models.ParkingFeeRecord{})
		if result.Error != nil {
			return result.Error
		}
		fmt.Printf("[RemoveDuplicates] 成功删除 %d 条重复记录\n", result.RowsAffected)
	} else {
		fmt.Printf("[RemoveDuplicates] 未发现重复记录\n")
	}

	return nil
}
