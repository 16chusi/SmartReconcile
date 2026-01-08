package main

import (
	"SmartReconcile/internal/handlers"
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/services"
	"SmartReconcile/internal/storage"
	"context"
	"fmt"
	"log"
	"os"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

// App struct
type App struct {
	ctx           context.Context
	db            *storage.DatabaseManager
	configManager *storage.ConfigManager

	// Handler 层（对外暴露的方法）
	authHandler           *handlers.AuthHandler
	fileHandler           *handlers.FileHandler
	companyHandler        *handlers.CompanyHandler
	configHandler         *handlers.ConfigHandler
	modelConfigHandler    *handlers.ModelConfigHandler
	statementHandler      *handlers.StatementHandler
	prepaidParkingHandler *handlers.PrepaidParkingHandler
	parkingFeeHandler     *handlers.ParkingFeeHandler
	reconciliationHandler *handlers.ReconciliationHandler
	reportHandler         *handlers.ReportHandler
	reportService         *services.ReportService
	dashboardService      *services.DashboardService
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{}
}

// startup is called when the app starts. The context is saved
// so we can call the runtime methods
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx

	// 初始化配置管理器
	configManager, err := storage.NewConfigManager()
	if err != nil {
		panic(fmt.Sprintf("配置管理器初始化失败: %v", err))
	}
	a.configManager = configManager

	// 加载配置
	if err := configManager.Load(); err != nil {
		panic(fmt.Sprintf("配置加载失败: %v", err))
	}

	// 初始化数据库
	db, err := storage.NewDatabaseManager()
	if err != nil {
		panic(fmt.Sprintf("数据库初始化失败: %v", err))
	}
	a.db = db

	// 初始化服务
	authService := services.NewAuthService(db)
	fileService := services.NewFileService(db)
	companyService := services.NewCompanyService(db)
	modelConfigService := services.NewModelConfigService(db)
	alertService := services.NewAlertService(db)

	// 初始化停车费相关服务
	prepaidParkingService := services.NewPrepaidParkingService(db, companyService)
	parkingFeeService := services.NewParkingFeeService(db, companyService)

	// 初始化对账服务
	reconciliationService := services.NewReconciliationService(
		db,
		prepaidParkingService,
		parkingFeeService,
		companyService,
		alertService,
	)

	// 初始化报表服务
	a.reportService = services.NewReportService(db, prepaidParkingService, parkingFeeService)

	// 初始化首页工作台服务
	a.dashboardService = services.NewDashboardService(db, prepaidParkingService, parkingFeeService, fileService, reconciliationService, alertService)

	// 初始化 Handler（注入服务）
	a.authHandler = handlers.NewAuthHandler(authService)
	a.fileHandler = handlers.NewFileHandler(fileService)
	a.companyHandler = handlers.NewCompanyHandler(companyService)
	a.configHandler = handlers.NewConfigHandler(configManager)
	a.modelConfigHandler = handlers.NewModelConfigHandler(modelConfigService)

	// 初始化对账单处理器
	statementHandler, err := handlers.NewStatementHandler(db)
	if err != nil {
		panic(fmt.Sprintf("对账单处理器初始化失败: %v", err))
	}
	a.statementHandler = statementHandler

	// 初始化预收停车费处理器
	prepaidParkingHandler, err := handlers.NewPrepaidParkingHandler(db, companyService)
	if err != nil {
		panic(fmt.Sprintf("预收停车费处理器初始化失败: %v", err))
	}
	a.prepaidParkingHandler = prepaidParkingHandler

	// 初始化实扣停车费处理器
	a.parkingFeeHandler = handlers.NewParkingFeeHandler(db)

	// 初始化对账处理器
	a.reconciliationHandler = handlers.NewReconciliationHandler(reconciliationService)

	// 初始化报表处理器
	a.reportHandler = handlers.NewReportHandler(a.reportService)

	// 初始化默认数据
	if err := db.InitializeDefaultData(); err != nil {
		fmt.Printf("初始化默认数据失败: %v\n", err)
	}
}

// shutdown 关闭应用
func (a *App) shutdown() {
	if a.db != nil {
		a.db.Close()
	}
}

// ==================== 认证服务 (委托给 AuthHandler) ====================

// Login 用户登录
func (a *App) Login(username, password string) (*models.User, error) {
	return a.authHandler.Login(username, password)
}

// GetCurrentUser 获取当前用户
func (a *App) GetCurrentUser() (*models.User, error) {
	return a.authHandler.GetCurrentUser()
}

// Logout 登出
func (a *App) Logout() error {
	return a.authHandler.Logout()
}

// ChangePassword 修改密码
func (a *App) ChangePassword(username, oldPass, newPass string) error {
	return a.authHandler.ChangePassword(username, oldPass, newPass)
}

// ==================== 公司服务 (委托给 CompanyHandler) ====================

// GetCompanies 获取公司列表
func (a *App) GetCompanies(searchQuery string) ([]models.Company, error) {
	return a.companyHandler.GetCompanies(searchQuery)
}

// GetCompany 获取单个公司
func (a *App) GetCompany(id uint) (*models.Company, error) {
	return a.companyHandler.GetCompany(id)
}

// CreateCompany 创建公司
func (a *App) CreateCompany(company *models.Company) (*models.Company, error) {
	return a.companyHandler.CreateCompany(company)
}

// UpdateCompany 更新公司
func (a *App) UpdateCompany(id uint, updates map[string]interface{}) (*models.Company, error) {
	return a.companyHandler.UpdateCompany(id, updates)
}

// DeleteCompany 删除公司
func (a *App) DeleteCompany(id uint) error {
	return a.companyHandler.DeleteCompany(id)
}

// ==================== 配置服务 (委托给 ConfigHandler) ====================

// GetConfig 获取完整配置
func (a *App) GetConfig() (*models.Config, error) {
	return a.configHandler.GetConfig()
}

// UpdateConfig 更新配置
func (a *App) UpdateConfig(updates map[string]interface{}) error {
	return a.configHandler.UpdateConfig(updates)
}

// SaveConfig 保存配置
func (a *App) SaveConfig() error {
	return a.configHandler.SaveConfig()
}

// ResetConfig 重置为默认配置
func (a *App) ResetConfig() error {
	return a.configHandler.ResetConfig()
}

// ==================== AI 模型配置服务 (委托给 ModelConfigHandler) ====================

// GetModels 获取用户的所有模型配置
func (a *App) GetModels(userID uint) ([]models.ModelConfig, error) {
	return a.modelConfigHandler.GetModels(userID)
}

// GetModel 获取单个模型配置
func (a *App) GetModel(userID uint, id uint) (*models.ModelConfig, error) {
	return a.modelConfigHandler.GetModel(userID, id)
}

// GetDefaultModel 获取默认模型
func (a *App) GetDefaultModel(userID uint, modelType string) (*models.ModelConfig, error) {
	return a.modelConfigHandler.GetDefaultModel(userID, modelType)
}

// CreateModel 创建模型配置
func (a *App) CreateModel(userID uint, config *models.ModelConfig) (*models.ModelConfig, error) {
	return a.modelConfigHandler.CreateModel(userID, config)
}

// UpdateModel 更新模型配置
func (a *App) UpdateModel(userID uint, id uint, updates map[string]interface{}) (*models.ModelConfig, error) {
	return a.modelConfigHandler.UpdateModel(userID, id, updates)
}

// DeleteModel 删除模型配置
func (a *App) DeleteModel(userID uint, id uint) error {
	return a.modelConfigHandler.DeleteModel(userID, id)
}

// TestModel 测试模型连接
func (a *App) TestModel(userID uint, id uint) (bool, error) {
	return a.modelConfigHandler.TestModel(userID, id)
}

// GetModelsByType 获取指定类型的模型
func (a *App) GetModelsByType(userID uint, modelType string) ([]models.ModelConfig, error) {
	return a.modelConfigHandler.GetModelsByType(userID, modelType)
}

// SetDefaultModel 设置默认模型
func (a *App) SetDefaultModel(userID uint, id uint) error {
	return a.modelConfigHandler.SetDefaultModel(userID, id)
}

// ==================== 对账单服务 (委托给 StatementHandler) ====================

// UploadStatementFile 上传对账单文件
func (a *App) UploadStatementFile(file []byte, originalName string) (*models.StatementFile, error) {
	return a.statementHandler.UploadAndParse(file, originalName, 1)
}

// GetStatementFiles 获取对账单文件列表
func (a *App) GetStatementFiles(searchQuery string, startDate string, endDate string) ([]models.StatementFile, error) {
	return a.statementHandler.GetFiles(1, searchQuery, startDate, endDate)
}

// GetStatementFile 获取单个对账单文件
func (a *App) GetStatementFile(id uint) (*models.StatementFile, error) {
	return a.statementHandler.GetFile(id, 1)
}

// DeleteStatementFile 删除对账单文件
func (a *App) DeleteStatementFile(id uint) error {
	return a.statementHandler.DeleteFile(id, 1)
}

// ReparseStatementFile 重新解析对账单文件
func (a *App) ReparseStatementFile(id uint) (*models.StatementFile, error) {
	return a.statementHandler.ReParseFile(id, 1)
}

// GetStatementTransactions 获取对账单交易记录
func (a *App) GetStatementTransactions(fileID uint, filters services.TransactionFilters) (*models.TransactionListResponse, error) {
	return a.statementHandler.GetTransactions(fileID, 1, filters)
}

// GetStatementSummary 获取对账单汇总信息
func (a *App) GetStatementSummary(fileID uint) (map[string]interface{}, error) {
	return a.statementHandler.GetFileSummary(fileID, 1)
}

// ValidateStatementFile 验证对账单数据
func (a *App) ValidateStatementFile(id uint) (*services.ValidationResult, error) {
	return a.statementHandler.ValidateFile(id, 1)
}

// GetStatementFileContent 获取对账单文件内容（用于PDF预览）
func (a *App) GetStatementFileContent(id uint) ([]byte, error) {
	return a.statementHandler.GetFileContent(id, 1)
}

// ==================== PDF 导出服务 ====================

// ExportStatementFile 导出对账单 PDF 文件
// 使用 Wails 的 SaveFileDialog 让用户选择保存位置
func (a *App) ExportStatementFile(fileID uint) (string, error) {
	// 1. 获取文件信息
	file, err := a.statementHandler.GetFile(fileID, 1)
	if err != nil {
		return "", fmt.Errorf("获取文件信息失败: %v", err)
	}

	// 2. 获取文件内容
	content, err := a.statementHandler.GetFileContent(fileID, 1)
	if err != nil {
		return "", fmt.Errorf("获取文件内容失败: %v", err)
	}

	// 3. 弹出保存文件对话框
	savePath, err := runtime.SaveFileDialog(a.ctx, runtime.SaveDialogOptions{
		Title:            "保存对账单文件",
		DefaultDirectory: "",                // 使用系统默认下载目录
		DefaultFilename:  file.OriginalName, // 默认文件名
		Filters: []runtime.FileFilter{
			{
				DisplayName: "PDF 文件 (*.pdf)",
				Pattern:     "*.pdf",
			},
			{
				DisplayName: "所有文件 (*.*)",
				Pattern:     "*.*",
			},
		},
	})
	if err != nil {
		return "", fmt.Errorf("保存对话框错误: %v", err)
	}

	if savePath == "" {
		return "", nil // 用户取消
	}

	// 4. 保存文件到指定路径
	err = os.WriteFile(savePath, content, 0644)
	if err != nil {
		return "", fmt.Errorf("写入文件失败: %v", err)
	}

	return savePath, nil
}

// ==================== 对话框服务 ====================

// ShowMessageDialog 显示消息对话框
// 返回用户选择的按钮文本
func (a *App) ShowMessageDialog(title string, message string, dialogType string) (string, error) {
	// dialogType: "info", "warning", "error", "question"
	// 使用 Wails 原生对话框

	var wailsType runtime.DialogType

	switch dialogType {
	case "warning":
		wailsType = runtime.WarningDialog
	case "question":
		wailsType = runtime.QuestionDialog
	case "error":
		wailsType = runtime.ErrorDialog
	default: // "info"
		wailsType = runtime.InfoDialog
	}

	return runtime.MessageDialog(a.ctx, runtime.MessageDialogOptions{
		Title:   title,
		Message: message,
		Type:    wailsType,
	})
}

// ==================== 预收停车费服务 (委托给 PrepaidParkingHandler) ====================

// GetPrepaidParkingList 获取预收停车费列表
func (a *App) GetPrepaidParkingList(filter models.PrepaidParkingFilter) (*models.PrepaidParkingListResponse, error) {
	log.Printf("[App GetPrepaidParkingList] Called with filter: %+v", filter)
	return a.prepaidParkingHandler.GetList(1, filter)
}

// GetPrepaidParkingDetail 获取预收停车费详情
func (a *App) GetPrepaidParkingDetail(id uint) (*models.PrepaidParkingDetailResponse, error) {
	return a.prepaidParkingHandler.GetDetail(1, id)
}

// UpdatePrepaidParkingConsumption 更新消费公司
func (a *App) UpdatePrepaidParkingConsumption(id uint, consumptionCompanyID uint, notes string) (*models.PrepaidParkingRecord, error) {
	return a.prepaidParkingHandler.UpdateConsumptionCompany(1, id, consumptionCompanyID, notes)
}

// GetAvailableTransactions 获取可用于创建预收停车费的原始交易记录（所有文件）
func (a *App) GetAvailableTransactions() ([]models.BankTransaction, error) {
	log.Printf("[App GetAvailableTransactions] Called")
	return a.prepaidParkingHandler.GetAvailableTransactions(1)
}

// GetPrepaidParkingDetailsByCompany 获取指定消费公司的所有明细记录
func (a *App) GetPrepaidParkingDetailsByCompany(consumptionCompanyName string, filter models.PrepaidParkingFilter) ([]models.BankTransaction, error) {
	log.Printf("[App GetPrepaidParkingDetailsByCompany] Called: %s", consumptionCompanyName)
	return a.prepaidParkingHandler.GetDetailsByConsumptionCompany(1, consumptionCompanyName, filter)
}

// ==================== 实扣停车费服务 (委托给 ParkingFeeHandler) ====================

// ParkingFeeImportExcel 导入Excel/CSV文件
func (a *App) ParkingFeeImportExcel(month string, fileData []byte) error {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return err
	}
	return a.parkingFeeHandler.ImportExcel(currentUser.ID, month, fileData)
}

// ParkingFeeCreateManual 手动创建单条记录
func (a *App) ParkingFeeCreateManual(req services.CreateFeeRequest) error {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return err
	}
	return a.parkingFeeHandler.CreateManual(currentUser.ID, req)
}

// ParkingFeeBatchCreate 批量创建记录
func (a *App) ParkingFeeBatchCreate(reqs []services.CreateFeeRequest) error {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return err
	}
	return a.parkingFeeHandler.BatchCreate(currentUser.ID, reqs)
}

// ParkingFeeBatchUpdate 批量更新记录
func (a *App) ParkingFeeBatchUpdate(reqs []services.CreateFeeRequest) error {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return err
	}
	return a.parkingFeeHandler.BatchUpdate(currentUser.ID, reqs)
}

// ParkingFeeGetRecords 获取记录列表
func (a *App) ParkingFeeGetRecords(month string, companyName string) ([]models.ParkingFeeRecord, error) {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return nil, err
	}
	return a.parkingFeeHandler.GetRecords(currentUser.ID, month, companyName)
}

// ParkingFeeGetCompanyMonthlySummary 获取公司维度的月度汇总
func (a *App) ParkingFeeGetCompanyMonthlySummary(year string) ([]map[string]interface{}, error) {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return nil, err
	}
	return a.parkingFeeHandler.GetCompanyMonthlySummary(currentUser.ID, year)
}

// ParkingFeeGetSummary 获取汇总数据
func (a *App) ParkingFeeGetSummary(month string) (map[string]interface{}, error) {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return nil, err
	}
	return a.parkingFeeHandler.GetSummary(currentUser.ID, month)
}

// ParkingFeeDeleteRecord 删除单条记录
func (a *App) ParkingFeeDeleteRecord(id uint) error {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return err
	}
	return a.parkingFeeHandler.DeleteRecord(currentUser.ID, id)
}

// ParkingFeeDeleteByCompany 删除某公司的所有记录
func (a *App) ParkingFeeDeleteByCompany(companyName string) error {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return err
	}
	return a.parkingFeeHandler.DeleteByCompany(currentUser.ID, companyName)
}

// ParkingFeeParseExcel 纯解析Excel/CSV文件，返回解析结果
func (a *App) ParkingFeeParseExcel(fileData []byte) ([]services.CreateFeeRequest, error) {
	return a.parkingFeeHandler.ParseExcelFile(fileData)
}

// ParkingFeeGetCompanyMonthlyData 获取指定公司和年份的月度数据（用于编辑）
func (a *App) ParkingFeeGetCompanyMonthlyData(companyName string, year string) (map[string]map[string]interface{}, error) {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return nil, err
	}
	return a.parkingFeeHandler.GetCompanyMonthlyData(currentUser.ID, companyName, year)
}

// ParkingFeeRemoveDuplicates 清理重复记录
func (a *App) ParkingFeeRemoveDuplicates() error {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return err
	}
	return a.parkingFeeHandler.RemoveDuplicates(currentUser.ID)
}

// ==================== 对账服务 (委托给 ReconciliationHandler) ====================

// PerformReconciliation 执行对账
func (a *App) PerformReconciliation(year, month string) ([]models.ReconciliationResult, error) {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return nil, err
	}
	return a.reconciliationHandler.PerformReconciliationDirect(currentUser.ID, year, month)
}

// GetReconciliationHistory 获取对账历史
func (a *App) GetReconciliationHistory(year, month string) ([]models.ReconciliationSnapshot, error) {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return nil, err
	}
	return a.reconciliationHandler.GetHistoryDirect(currentUser.ID, year, month)
}

// ==================== 告警服务 (委托给 AlertService) ====================

// GetPendingAlerts 获取待处理告警
func (a *App) GetPendingAlerts() ([]models.SystemAlert, error) {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return nil, err
	}
	// 临时创建alertService
	alertService := services.NewAlertService(a.db)
	return alertService.GetPendingAlerts(currentUser.ID)
}

// MarkAlertAsResolved 标记告警为已解决
func (a *App) MarkAlertAsResolved(id uint) error {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return err
	}
	alertService := services.NewAlertService(a.db)
	return alertService.MarkAsResolved(id, currentUser.ID)
}

// GetUnreadAlertCount 获取未读告警数量
func (a *App) GetUnreadAlertCount() (int64, error) {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return 0, err
	}
	alertService := services.NewAlertService(a.db)
	return alertService.GetUnreadCount(currentUser.ID)
}

// ==================== 报表服务 (委托给 ReportService) ====================

// GetFinancialSummary 获取财务汇总报表
func (a *App) GetFinancialSummary(req models.ReportRequest) (*models.FinancialSummary, error) {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return nil, err
	}
	return a.reportService.GetFinancialSummary(currentUser.ID, req)
}

// GetCompanyComparison 公司缴费消费对比
func (a *App) GetCompanyComparison(year, month string) ([]models.CompanyComparison, error) {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return nil, err
	}
	return a.reportService.GetCompanyComparison(currentUser.ID, year, month)
}

// GetOverdueDetails 欠费明细
func (a *App) GetOverdueDetails(year, month string) ([]models.OverdueDetail, error) {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return nil, err
	}
	return a.reportService.GetOverdueDetails(currentUser.ID, year, month)
}

// GetYearlyTrendData 年度趋势数据
func (a *App) GetYearlyTrendData(year string) ([]models.TrendData, error) {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return nil, err
	}
	return a.reportService.GetYearlyTrendData(currentUser.ID, year)
}

// GetCompanyConsumptionTrend 公司消费次数趋势
func (a *App) GetCompanyConsumptionTrend(year string) ([]models.CompanyConsumptionTrend, error) {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return nil, err
	}
	return a.reportService.GetCompanyConsumptionTrend(currentUser.ID, year)
}

// ==================== 首页工作台服务 ====================

// GetDashboardSummary 获取首页工作台汇总数据
func (a *App) GetDashboardSummary() (*models.DashboardSummary, error) {
	currentUser, err := a.authHandler.GetCurrentUser()
	if err != nil {
		return nil, err
	}
	return a.dashboardService.GetDashboardSummary(currentUser.ID)
}

// ==================== 示例方法（保留） ====================

// Greet returns a greeting for the given name
func (a *App) Greet(name string) string {
	return fmt.Sprintf("Hello %s, It's show time!", name)
}
