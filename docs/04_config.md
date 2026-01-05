# 06_Configuration Design (配置系统设计)

<details>
<summary>📖 目录 (点击展开)</summary>

## 目录

- [1. 概述](#1-概述)
- [2. 配置文件位置](#2-配置文件位置)
- [3. 配置文件格式 (INI)](#3-配置文件格式-ini)
  - [3.1 完整配置示例](#31-完整配置示例)
  - [3.2 配置项说明](#32-配置项说明)
- [4. 配置数据模型](#4-配置数据模型)
- [5. 配置管理器实现](#5-配置管理器实现)
  - [5.1 读取配置](#51-读取配置)
  - [5.2 写入配置](#52-写入配置)
  - [5.3 默认配置生成](#53-默认配置生成)
- [6. Wails 绑定接口](#6-wails-绑定接口)
- [7. 前端集成](#7-前端集成)
- [8. 使用示例](#8-使用示例)
- [9. 完整项目结构](#9-完整项目结构)
- [10. 配置验证与错误处理](#10-配置验证与错误处理)

</details>

---

## 1. 概述

本文档设计 SmartReconcile AI 的配置系统，采用 INI 格式存储应用配置，包括：
- **窗口设置**: 窗口大小、位置、主题
- **日志配置**: 日志级别、输出路径
- **AI 模型配置**: LLM 提供商、API Key、模型参数
- **应用设置**: 语言、通知开关、默认值

**技术选型**:
- **配置格式**: INI (简洁、易读、支持分组)
- **Go 库**: `gopkg.in/ini.v1` (成熟的 INI 解析库)
- **存储位置**: `~/.smartreconcile/config/app.ini`

---

## 2. 配置文件位置

```
用户主目录/
└── .smartreconcile/
    ├── config/
    │   ├── app.db              # SQLite 数据库
    │   └── app.ini             # 配置文件 (新增)
    └── storage/
        └── statements/         # 文件存储
```

**获取配置路径的 Go 代码**:
```go
func GetConfigPath() (string, error) {
    dataDir, err := GetDataDir()
    if err != nil {
        return "", err
    }

    configDir := filepath.Join(dataDir, "config")
    if err := os.MkdirAll(configDir, 0755); err != nil {
        return "", err
    }

    return filepath.Join(configDir, "app.ini"), nil
}
```

---

## 3. 配置文件格式 (INI)

### 3.1 完整配置示例

```ini
# SmartReconcile AI 配置文件
# 最后更新: 2026-01-05

[window]
# 窗口设置
width = 1200
height = 800
x = 100
y = 100
maximized = false
always_on_top = false

[log]
# 日志配置
level = info          # debug / info / warn / error
path = logs/app.log   # 相对于数据目录
max_size = 10         # MB
max_backups = 5
max_age = 30          # 天

[llm]
# AI 模型配置
provider = openai     # openai / gemini / custom
api_key = sk-xxxxxxxxxxxxxxxxxxxx
base_url = https://api.openai.com/v1
model = gpt-4-turbo
temperature = 0.7
max_tokens = 4000

[app]
# 应用设置
language = zh-CN      # zh-CN / en-US
theme = dark          # light / dark
check_update = true
auto_save = true
save_interval = 60    # 秒

[ui]
# 界面设置
sidebar_collapsed = false
table_page_size = 50
show_welcome = true
enable_animation = true

[security]
# 安全设置
password_hash = $2a$10$xxxxxxxxxxxxxxxxxxxxxxx
session_timeout = 3600  # 秒
encrypt_data = false

[export]
# 导出设置
default_format = excel  # excel / csv
export_path = exports
include_headers = true
```

### 3.2 配置项说明

#### **[window] - 窗口设置**
| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| width | int | 1200 | 窗口宽度 |
| height | int | 800 | 窗口高度 |
| x | int | 100 | 窗口 X 坐标 |
| y | int | 100 | 窗口 Y 坐标 |
| maximized | bool | false | 是否最大化 |
| always_on_top | bool | false | 是否置顶 |

#### **[log] - 日志配置**
| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| level | string | info | 日志级别 (debug/info/warn/error) |
| path | string | logs/app.log | 日志文件路径 |
| max_size | int | 10 | 单个日志文件最大大小 (MB) |
| max_backups | int | 5 | 保留的日志文件备份数 |
| max_age | int | 30 | 日志文件保留天数 |

#### **[llm] - AI 模型配置**
| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| provider | string | openai | LLM 提供商 |
| api_key | string | (空) | API 密钥 |
| base_url | string | (空) | API 基础 URL |
| model | string | gpt-4-turbo | 模型名称 |
| temperature | float | 0.7 | 温度参数 (0-2) |
| max_tokens | int | 4000 | 最大令牌数 |

#### **[app] - 应用设置**
| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| language | string | zh-CN | 语言 |
| theme | string | dark | 主题 (light/dark) |
| check_update | bool | true | 检查更新 |
| auto_save | bool | true | 自动保存 |
| save_interval | int | 60 | 自动保存间隔 (秒) |

---

## 4. 配置数据模型

```go
package models

// WindowConfig 窗口配置
type WindowConfig struct {
    Width       int  `ini:"width" json:"width"`
    Height      int  `ini:"height" json:"height"`
    X           int  `ini:"x" json:"x"`
    Y           int  `ini:"y" json:"y"`
    Maximized   bool `ini:"maximized" json:"maximized"`
    AlwaysOnTop bool `ini:"always_on_top" json:"alwaysOnTop"`
}

// LogConfig 日志配置
type LogConfig struct {
    Level      string `ini:"level" json:"level"`
    Path       string `ini:"path" json:"path"`
    MaxSize    int    `ini:"max_size" json:"maxSize"`
    MaxBackups int    `ini:"max_backups" json:"maxBackups"`
    MaxAge     int    `ini:"max_age" json:"maxAge"`
}

// LLMConfig AI 模型配置
type LLMConfig struct {
    Provider    string  `ini:"provider" json:"provider"`
    APIKey      string  `ini:"api_key" json:"apiKey"`
    BaseURL     string  `ini:"base_url" json:"baseUrl"`
    Model       string  `ini:"model" json:"model"`
    Temperature float64 `ini:"temperature" json:"temperature"`
    MaxTokens   int     `ini:"max_tokens" json:"maxTokens"`
}

// AppSettings 应用设置
type AppSettings struct {
    Language      string `ini:"language" json:"language"`
    Theme         string `ini:"theme" json:"theme"`
    CheckUpdate   bool   `ini:"check_update" json:"checkUpdate"`
    AutoSave      bool   `ini:"auto_save" json:"autoSave"`
    SaveInterval  int    `ini:"save_interval" json:"saveInterval"`
}

// UISettings UI 设置
type UISettings struct {
    SidebarCollapsed bool `ini:"sidebar_collapsed" json:"sidebarCollapsed"`
    TablePageSize    int  `ini:"table_page_size" json:"tablePageSize"`
    ShowWelcome      bool `ini:"show_welcome" json:"showWelcome"`
    EnableAnimation  bool `ini:"enable_animation" json:"enableAnimation"`
}

// SecurityConfig 安全配置
type SecurityConfig struct {
    PasswordHash   string `ini:"password_hash" json:"passwordHash"`
    SessionTimeout int    `ini:"session_timeout" json:"sessionTimeout"`
    EncryptData    bool   `ini:"encrypt_data" json:"encryptData"`
}

// ExportConfig 导出配置
type ExportConfig struct {
    DefaultFormat  string `ini:"default_format" json:"defaultFormat"`
    ExportPath     string `ini:"export_path" json:"exportPath"`
    IncludeHeaders bool   `ini:"include_headers" json:"includeHeaders"`
}

// Config 完整配置结构
type Config struct {
    Window   WindowConfig   `ini:"window"`
    Log      LogConfig      `ini:"log"`
    LLM      LLMConfig      `ini:"llm"`
    App      AppSettings    `ini:"app"`
    UI       UISettings     `ini:"ui"`
    Security SecurityConfig `ini:"security"`
    Export   ExportConfig   `ini:"export"`
}
```

---

## 5. 配置管理器实现

### 5.1 配置管理器结构

```go
package storage

import (
    "os"
    "path/filepath"
    "gopkg.in/ini.v1"
    "SmartReconcile/models"
)

type ConfigManager struct {
    file    string
    iniFile *ini.File
    config  *models.Config
}

func NewConfigManager() (*ConfigManager, error) {
    configPath, err := GetConfigPath()
    if err != nil {
        return nil, err
    }

    return &ConfigManager{
        file: configPath,
        config: GetDefaultConfig(),
    }, nil
}
```

### 5.2 读取配置

```go
func (cm *ConfigManager) Load() error {
    // 检查配置文件是否存在
    if _, err := os.Stat(cm.file); os.IsNotExist(err) {
        // 不存在则创建默认配置
        return cm.Save()
    }

    // 加载配置文件
    iniFile, err := ini.Load(cm.file)
    if err != nil {
        return err
    }

    cm.iniFile = iniFile

    // 解析到结构体
    err = iniFile.MapTo(cm.config)
    if err != nil {
        return err
    }

    return nil
}

func (cm *ConfigManager) GetConfig() *models.Config {
    return cm.config
}
```

### 5.3 写入配置

```go
func (cm *ConfigManager) Save() error {
    // 创建新的 INI 文件
    iniFile := ini.Empty()

    // 将结构体映射到 INI
    err := iniFile.MapTo(cm.config)
    if err != nil {
        return err
    }

    // 保存到文件
    return iniFile.SaveTo(cm.file)
}

// 更新单个配置项
func (cm *ConfigManager) Update(section string, key string, value interface{}) error {
    // 重新加载配置文件
    iniFile, err := ini.Load(cm.file)
    if err != nil {
        return err
    }

    // 更新值
    sec, err := iniFile.GetSection(section)
    if err != nil {
        return err
    }

    sec.Key(key).SetValue(fmt.Sprintf("%v", value))

    // 保存
    return iniFile.SaveTo(cm.file)
}
```

### 5.4 默认配置生成

```go
func GetDefaultConfig() *models.Config {
    return &models.Config{
        Window: models.WindowConfig{
            Width:       1200,
            Height:      800,
            X:           100,
            Y:           100,
            Maximized:   false,
            AlwaysOnTop: false,
        },
        Log: models.LogConfig{
            Level:      "info",
            Path:       "logs/app.log",
            MaxSize:    10,
            MaxBackups: 5,
            MaxAge:     30,
        },
        LLM: models.LLMConfig{
            Provider:    "openai",
            APIKey:      "",
            BaseURL:     "https://api.openai.com/v1",
            Model:       "gpt-4-turbo",
            Temperature: 0.7,
            MaxTokens:   4000,
        },
        App: models.AppSettings{
            Language:     "zh-CN",
            Theme:        "dark",
            CheckUpdate:  true,
            AutoSave:     true,
            SaveInterval: 60,
        },
        UI: models.UISettings{
            SidebarCollapsed: false,
            TablePageSize:    50,
            ShowWelcome:      true,
            EnableAnimation:  true,
        },
        Security: models.SecurityConfig{
            PasswordHash:   "",
            SessionTimeout: 3600,
            EncryptData:    false,
        },
        Export: models.ExportConfig{
            DefaultFormat:  "excel",
            ExportPath:     "exports",
            IncludeHeaders: true,
        },
    }
}
```

---

## 6. Wails 绑定接口

```go
// app.go

type App struct {
    ctx           context.Context
    db            *storage.DatabaseManager
    fileManager   *storage.FileManager
    configManager *storage.ConfigManager  // 新增
}

func (a *App) startup(ctx context.Context) {
    a.ctx = ctx

    // 初始化配置管理器
    configManager, err := storage.NewConfigManager()
    if err != nil {
        panic(err)
    }
    a.configManager = configManager

    // 加载配置
    if err := configManager.Load(); err != nil {
        panic(err)
    }

    // 初始化数据库
    db, err := storage.NewDatabaseManager()
    if err != nil {
        panic(err)
    }
    a.db = db

    // 初始化其他组件...
}

// GetConfig 获取完整配置
func (a *App) GetConfig() (*models.Config, error) {
    return a.configManager.GetConfig(), nil
}

// UpdateConfig 更新配置
func (a *App) UpdateConfig(updates map[string]interface{}) error {
    // 遍历 updates，更新配置
    for path, value := range updates {
        // path 格式: "window.width" 或 "llm.api_key"
        parts := strings.Split(path, ".")
        if len(parts) == 2 {
            if err := a.configManager.Update(parts[0], parts[1], value); err != nil {
                return err
            }
        }
    }

    // 重新加载配置
    return a.configManager.Load()
}

// SaveConfig 保存配置
func (a *App) SaveConfig() error {
    return a.configManager.Save()
}

// ResetConfig 重置为默认配置
func (a *App) ResetConfig() error {
    a.configManager.config = storage.GetDefaultConfig()
    return a.configManager.Save()
}
```

---

## 7. 前端集成

### 7.1 TypeScript 类型定义

```typescript
// frontend/types/config.ts

export interface WindowConfig {
  width: number;
  height: number;
  x: number;
  y: number;
  maximized: boolean;
  alwaysOnTop: boolean;
}

export interface LogConfig {
  level: string;
  path: string;
  maxSize: number;
  maxBackups: number;
  maxAge: number;
}

export interface LLMConfig {
  provider: 'openai' | 'gemini' | 'custom';
  apiKey: string;
  baseUrl: string;
  model: string;
  temperature: number;
  maxTokens: number;
}

export interface AppSettings {
  language: string;
  theme: 'light' | 'dark';
  checkUpdate: boolean;
  autoSave: boolean;
  saveInterval: number;
}

export interface UISettings {
  sidebarCollapsed: boolean;
  tablePageSize: number;
  showWelcome: boolean;
  enableAnimation: boolean;
}

export interface SecurityConfig {
  passwordHash: string;
  sessionTimeout: number;
  encryptData: boolean;
}

export interface ExportConfig {
  defaultFormat: 'excel' | 'csv';
  exportPath: string;
  includeHeaders: boolean;
}

export interface Config {
  window: WindowConfig;
  log: LogConfig;
  llm: LLMConfig;
  app: AppSettings;
  ui: UISettings;
  security: SecurityConfig;
  export: ExportConfig;
}
```

### 7.2 配置服务接口

```typescript
// frontend/services/interfaces/config.ts

export interface IConfigService {
  getConfig(): Promise<Config>;
  updateConfig(updates: Partial<Config>): Promise<void>;
  saveConfig(): Promise<void>;
  resetConfig(): Promise<void>;

  // 快捷方法
  getLLMConfig(): Promise<LLMConfig>;
  updateLLMConfig(config: Partial<LLMConfig>): Promise<void>;

  getWindowConfig(): Promise<WindowConfig>;
  updateWindowConfig(config: Partial<WindowConfig>): Promise<void>;
}
```

### 7.3 配置服务实现

```typescript
// frontend/services/impl/config.ts

export class ConfigServiceImpl implements IConfigService {
  async getConfig(): Promise<Config> {
    return await window.go.main.App.GetConfig();
  }

  async updateConfig(updates: Partial<Config>): Promise<void> {
    // 将嵌套对象转换为扁平的键值对
    const flatUpdates: Record<string, any> = {};

    for (const [section, values] of Object.entries(updates)) {
      if (typeof values === 'object') {
        for (const [key, value] of Object.entries(values)) {
          flatUpdates[`${section}.${key}`] = value;
        }
      }
    }

    await window.go.main.App.UpdateConfig(flatUpdates);
  }

  async saveConfig(): Promise<void> {
    await window.go.main.App.SaveConfig();
  }

  async resetConfig(): Promise<void> {
    await window.go.main.App.ResetConfig();
  }

  async getLLMConfig(): Promise<LLMConfig> {
    const config = await this.getConfig();
    return config.llm;
  }

  async updateLLMConfig(config: Partial<LLMConfig>): Promise<void> {
    await this.updateConfig({ llm: config });
  }

  async getWindowConfig(): Promise<WindowConfig> {
    const config = await this.getConfig();
    return config.window;
  }

  async updateWindowConfig(config: Partial<WindowConfig>): Promise<void> {
    await this.updateConfig({ window: config });
  }
}
```

---

## 8. 使用示例

### 8.1 Go 后端使用

```go
// 初始化配置
configManager, _ := storage.NewConfigManager()
configManager.Load()

// 获取配置
config := configManager.GetConfig()
fmt.Printf("窗口大小: %dx%d\n", config.Window.Width, config.Window.Height)
fmt.Printf("AI 提供商: %s\n", config.LLM.Provider)

// 更新配置
config.LLM.APIKey = "sk-new-key"
configManager.Save()

// 更新单个配置项
configManager.Update("llm", "model", "gpt-4o")
```

### 8.2 前端使用

```typescript
// 1. 获取完整配置
const config = await services.config.getConfig();
console.log(config.window.width);  // 1200
console.log(config.llm.provider);  // "openai"

// 2. 更新配置
await services.config.updateConfig({
  window: {
    width: 1400,
    height: 900
  },
  app: {
    theme: 'light'
  }
});

// 3. 快捷更新 LLM 配置
await services.config.updateLLMConfig({
  provider: 'gemini',
  apiKey: 'AIzaSy...',
  model: 'gemini-1.5-pro'
});

// 4. 保存配置
await services.config.saveConfig();
```

### 8.3 在应用启动时使用配置

```typescript
// main.ts 或 App.tsx

async function initializeApp() {
  // 1. 加载配置
  const config = await services.config.getConfig();

  // 2. 应用窗口配置
  if (window.wails) {
    window.wails.window.SetSize(config.window.width, config.window.height);
    if (config.window.maximized) {
      window.wails.window.Maximise();
    }
  }

  // 3. 应用主题
  document.documentElement.setAttribute('data-theme', config.app.theme);

  // 4. 初始化日志
  if (config.log.level === 'debug') {
    console.log('Debug mode enabled');
  }

  return config;
}
```

---

## 9. 完整项目结构

```
SmartReconcile/
├── app.go                          # Wails App (新增配置绑定)
├── main.go
├── go.mod                          # 新增: gopkg.in/ini.v1
├── go.sum
│
├── internal/
│   ├── models/
│   │   ├── user.go
│   │   ├── file.go
│   │   ├── transaction.go
│   │   ├── company.go
│   │   ├── billing.go
│   │   ├── config.go               # 新增: 配置模型
│   │   └── alert.go
│   ├── storage/
│   │   ├── database.go
│   │   ├── filemanager.go
│   │   ├── utils.go
│   │   ├── auth.go
│   │   └── config.go               # 新增: 配置管理器
│   └── services/
│       ├── auth.go
│       ├── file.go
│       └── company.go
│
├── frontend/
│   ├── services/
│   │   ├── interfaces/
│   │   │   ├── auth.ts
│   │   │   ├── file.ts
│   │   │   └── config.ts           # 新增
│   │   ├── impl/
│   │   │   ├── auth.ts
│   │   │   ├── file.ts
│   │   │   └── config.ts           # 新增
│   │   └── factory.ts
│   └── types/
│       ├── index.ts
│       └── config.ts               # 新增
│
└── docs/
    ├── 00_requirements.md
    ├── 01_service_interface_design.md
    ├── 02_architecture_overview.md
    ├── 03_storage_layer_design.md
    ├── 04_storage_implementation_guide.md
    ├── 05_implementation_summary.md
    └── 06_configuration_design.md   # ← 本文档
```

---

## 10. 配置验证与错误处理

### 10.1 配置验证

```go
func (cm *ConfigManager) Validate() error {
    config := cm.config

    // 验证窗口配置
    if config.Window.Width < 800 || config.Window.Height < 600 {
        return fmt.Errorf("窗口尺寸过小")
    }

    // 验证日志配置
    validLevels := map[string]bool{"debug": true, "info": true, "warn": true, "error": true}
    if !validLevels[config.Log.Level] {
        return fmt.Errorf("无效的日志级别: %s", config.Log.Level)
    }

    // 验证 LLM 配置
    if config.LLM.Provider == "" {
        return fmt.Errorf("LLM 提供商不能为空")
    }

    // 验证温度参数
    if config.LLM.Temperature < 0 || config.LLM.Temperature > 2 {
        return fmt.Errorf("温度参数必须在 0-2 之间")
    }

    return nil
}
```

### 10.2 错误处理

```go
func (cm *ConfigManager) Load() error {
    // 检查文件是否存在
    if _, err := os.Stat(cm.file); os.IsNotExist(err) {
        // 创建默认配置
        if err := cm.Save(); err != nil {
            return fmt.Errorf("创建默认配置失败: %v", err)
        }
        return nil
    }

    // 加载配置
    iniFile, err := ini.Load(cm.file)
    if err != nil {
        return fmt.Errorf("加载配置文件失败: %v", err)
    }

    // 解析配置
    if err := iniFile.MapTo(cm.config); err != nil {
        return fmt.Errorf("解析配置失败: %v", err)
    }

    // 验证配置
    if err := cm.Validate(); err != nil {
        return fmt.Errorf("配置验证失败: %v", err)
    }

    return nil
}
```

### 10.3 备份与恢复

```go
// 备份当前配置
func (cm *ConfigManager) Backup() error {
    backupPath := cm.file + ".backup"
    data, err := os.ReadFile(cm.file)
    if err != nil {
        return err
    }
    return os.WriteFile(backupPath, data, 0644)
}

// 从备份恢复
func (cm *ConfigManager) Restore() error {
    backupPath := cm.file + ".backup"
    if _, err := os.Stat(backupPath); os.IsNotExist(err) {
        return fmt.Errorf("备份文件不存在")
    }

    data, err := os.ReadFile(backupPath)
    if err != nil {
        return err
    }

    return os.WriteFile(cm.file, data, 0644)
}
```

---

## 11. 安装依赖

```bash
cd /home/fzxs/workspaces/demo/SmartReconcile

# 安装 INI 解析库
go get -u gopkg.in/ini.v1

# 验证安装
go mod tidy
```

---

## 12. 总结

### ✅ 配置系统特性

| 特性 | 说明 |
|------|------|
| **INI 格式** | 简洁易读，支持分组 |
| **完整覆盖** | 窗口、日志、AI、应用、UI、安全、导出 |
| **默认值** | 自动创建默认配置 |
| **验证机制** | 配置值有效性检查 |
| **备份恢复** | 支持配置备份和恢复 |
| **Wails 绑定** | 前端可完整访问和修改配置 |
| **类型安全** | Go + TypeScript 完整类型定义 |

### 📊 配置项统计

- **7 个配置组**
- **40+ 个配置项**
- **完整的 CRUD 操作**
- **自动验证和错误处理**

### 🎯 下一步开发

1. **实现配置管理器** (`internal/storage/config.go`)
2. **更新 App 结构** (`app.go` 添加配置管理器)
3. **实现 Wails 绑定** (GetConfig, UpdateConfig, SaveConfig, ResetConfig)
4. **前端类型定义** (`frontend/types/config.ts`)
5. **前端服务实现** (`frontend/services/impl/config.ts`)
6. **配置页面 UI** (设置页面组件)
7. **集成到应用启动流程**

---

**文档版本**: v1.0
**最后更新**: 2026-01-05
**维护者**: fzxs
