package main

import (
	"SmartReconcile/internal/handlers"
	"SmartReconcile/internal/models"
	"SmartReconcile/internal/services"
	"SmartReconcile/internal/storage"
	"context"
	"fmt"
	"os"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

// App struct
type App struct {
	ctx           context.Context
	db            *storage.DatabaseManager
	configManager *storage.ConfigManager

	// Handler 层（对外暴露的方法）
	authHandler        *handlers.AuthHandler
	fileHandler        *handlers.FileHandler
	companyHandler     *handlers.CompanyHandler
	configHandler      *handlers.ConfigHandler
	modelConfigHandler *handlers.ModelConfigHandler
	statementHandler   *handlers.StatementHandler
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
func (a *App) GetStatementFiles(searchQuery string) ([]models.StatementFile, error) {
	return a.statementHandler.GetFiles(1, searchQuery)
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
	fmt.Printf("[App.GetStatementFileContent] 被调用，id=%d\n", id)
	result, err := a.statementHandler.GetFileContent(id, 1)
	if err != nil {
		fmt.Printf("[App.GetStatementFileContent] ❌ 返回错误: %v\n", err)
	} else {
		fmt.Printf("[App.GetStatementFileContent] ✅ 返回数据，大小: %d 字节\n", len(result))
	}
	return result, err
}

// ==================== PDF 导出服务 ====================

// ExportStatementFile 导出对账单 PDF 文件
// 使用 Wails 的 SaveFileDialog 让用户选择保存位置
func (a *App) ExportStatementFile(fileID uint) (string, error) {
	fmt.Printf("[ExportStatementFile] 开始导出文件，ID: %d\n", fileID)

	// 1. 获取文件信息
	file, err := a.statementHandler.GetFile(fileID, 1)
	if err != nil {
		fmt.Printf("[ExportStatementFile] ❌ 获取文件信息失败: %v\n", err)
		return "", fmt.Errorf("获取文件信息失败: %v", err)
	}

	// 2. 获取文件内容
	content, err := a.statementHandler.GetFileContent(fileID, 1)
	if err != nil {
		fmt.Printf("[ExportStatementFile] ❌ 获取文件内容失败: %v\n", err)
		return "", fmt.Errorf("获取文件内容失败: %v", err)
	}

	fmt.Printf("[ExportStatementFile] ✅ 成功读取文件内容，大小: %d 字节\n", len(content))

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
		fmt.Printf("[ExportStatementFile] ❌ 保存对话框错误: %v\n", err)
		return "", fmt.Errorf("保存对话框错误: %v", err)
	}

	if savePath == "" {
		fmt.Printf("[ExportStatementFile] ⚠️ 用户取消了保存\n")
		return "", nil // 用户取消
	}

	fmt.Printf("[ExportStatementFile] 📁 用户选择保存路径: %s\n", savePath)

	// 4. 保存文件到指定路径
	err = os.WriteFile(savePath, content, 0644)
	if err != nil {
		fmt.Printf("[ExportStatementFile] ❌ 写入文件失败: %v\n", err)
		return "", fmt.Errorf("写入文件失败: %v", err)
	}

	fmt.Printf("[ExportStatementFile] ✅ 文件保存成功: %s\n", savePath)
	return savePath, nil
}

// ==================== 示例方法（保留） ====================

// Greet returns a greeting for the given name
func (a *App) Greet(name string) string {
	return fmt.Sprintf("Hello %s, It's show time!", name)
}
