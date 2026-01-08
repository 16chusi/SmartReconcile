# 第三方软件依赖设计开发规范

## 1. 概述

本文档定义了 SmartReconcile 系统中第三方软件依赖的设计和管理规范，旨在确保：
- 用户无需手动安装第三方软件
- 应用程序可以独立运行
- 部署和维护简单高效
- 兼容开发和生产环境

## 2. 设计原则

### 2.1 零依赖原则
- **目标**：用户安装应用后即可使用，无需额外安装第三方软件
- **实现**：将必要的第三方工具捆绑在应用目录中

### 2.2 优先级策略
```
1. 环境变量（最高优先级）
   ↓
2. 系统 PATH（次优先级）
   ↓
3. 捆绑版本（兜底方案）
```

### 2.3 路径无关性
- 代码不应依赖绝对路径
- 支持开发和生产环境的路径差异
- 自动检测可执行文件位置

## 3. 目录结构规范

### 3.1 标准目录结构
```
SmartReconcile/
├── SmartReconcile.exe          # 主程序
├── bin/
│   └── poppler/               # PDF 处理工具
│       ├── Library/
│       │   └── bin/
│       │       ├── pdftotext.exe
│       │       ├── pdfinfo.exe
│       │       └── ...
│       └── README.md          # 说明文档
├── config/
├── data/
└── logs/
```

### 3.2 目录命名规范
- 使用小写字母和下划线：`bin/poppler`
- 避免空格和特殊字符
- 版本号可选：`poppler-0.87.0`

## 4. 代码实现规范

### 4.1 路径查找函数模板

```go
// getToolPath 获取第三方工具路径
// 优先级：环境变量 → 系统 PATH → 捆绑版本
func getToolPath(toolName string, envVar string, bundledPaths []string) (string, error) {
    // 1. 检查环境变量
    envPath := os.Getenv(envVar)
    if envPath != "" {
        if _, err := os.Stat(envPath); err == nil {
            return envPath, nil
        }
    }

    // 2. 检查系统 PATH
    if path, err := exec.LookPath(toolName); err == nil {
        return path, nil
    }

    // 3. 查找捆绑版本
    exePath, err := os.Executable()
    if err != nil {
        return "", err
    }
    exeDir := filepath.Dir(exePath)

    for _, bundledPath := range bundledPaths {
        fullPath := filepath.Join(exeDir, bundledPath)
        if _, err := os.Stat(fullPath); err == nil {
            return fullPath, nil
        }
    }

    return "", fmt.Errorf("未找到 %s，请安装或设置 %s 环境变量", toolName, envVar)
}
```

### 4.2 使用示例

```go
// PDF 解析服务
func getPDFTotextPath() (string, error) {
    return getToolPath(
        "pdftotext",
        "PDFTOTEXT_PATH",
        []string{
            "bin/poppler/Library/bin/pdftotext.exe",
            "bin/pdftotext.exe",
        },
    )
}

// 数据库工具
func getSQLitePath() (string, error) {
    return getToolPath(
        "sqlite3",
        "SQLITE3_PATH",
        []string{
            "bin/sqlite/sqlite3.exe",
            "bin/sqlite3.exe",
        },
    )
}
```

## 5. 环境变量命名规范

### 5.1 命名规则
- 格式：`工具名称_路径`（大写，下划线分隔）
- 示例：
  - `PDFTOTEXT_PATH`
  - `SQLITE3_PATH`
  - `FFMPEG_PATH`

### 5.2 环境变量作用
- **开发调试**：快速切换不同版本的工具
- **高级用户**：使用自定义安装的工具
- **企业部署**：统一管理第三方软件位置

## 6. 错误处理规范

### 6.1 错误信息要求
```go
// ✅ 推荐
return "", fmt.Errorf("未找到 pdftotext，请安装 poppler 或设置 PDFTOTEXT_PATH 环境变量")

// ❌ 避免
return "", fmt.Errorf("执行失败")
```

### 6.2 错误处理策略
```go
func (p *PDFParserService) ParseStatement(filePath string) (*ParseResult, error) {
    // 1. 获取工具路径
    toolPath, err := getPDFTotextPath()
    if err != nil {
        return nil, fmt.Errorf("PDF解析工具未找到: %v", err)
    }

    // 2. 执行命令
    cmd := exec.Command(toolPath, "-layout", filePath, "-")

    // 3. 处理执行错误
    if err := cmd.Run(); err != nil {
        return nil, fmt.Errorf("PDF提取失败: %v", err)
    }

    // 4. 继续处理...
    return result, nil
}
```

## 7. 跨平台兼容性

### 7.1 Windows
```go
// 可执行文件扩展名
bundledPaths := []string{
    "bin/poppler/Library/bin/pdftotext.exe",
    "bin/poppler/Library/bin/pdftotext",
}
```

### 7.2 Linux/macOS
```go
// 无扩展名，需要执行权限
bundledPaths := []string{
    "bin/poppler/bin/pdftotext",
    "bin/pdftotext",
}

// 检查执行权限
if err := os.Chmod(path, 0755); err != nil {
    // 处理权限错误
}
```

### 7.3 路径分隔符
```go
// ✅ 使用 filepath.Join（自动处理平台差异）
path := filepath.Join("bin", "poppler", "pdftotext.exe")

// ❌ 避免硬编码
path := "bin\\poppler\\pdftotext.exe"  // 仅 Windows
path := "bin/poppler/pdftotext.exe"    // 仅 Unix
```

## 8. 部署规范

### 8.1 开发环境
```bash
# 项目结构
SmartReconcile/
├── frontend/
├── internal/
├── bin/
│   └── poppler/          # 开发用的第三方工具
└── main.go
```

### 8.2 生产环境（Wails 构建）
```json
// wails.json
{
  "build": {
    "bin": "bin",
    "output": "build",
    "extra_files": [
      "bin/poppler"
    ]
  }
}
```

### 8.3 构建配置
```go
// build.go 或构建脚本
func prepareBuild() {
    // 1. 验证第三方工具存在
    if _, err := os.Stat("bin/poppler"); err != nil {
        log.Fatal("缺少 bin/poppler 目录")
    }

    // 2. 检查可执行权限（Unix/Linux）
    if runtime.GOOS != "windows" {
        os.Chmod("bin/poppler/Library/bin/pdftotext", 0755)
    }

    // 3. 复制到构建目录
    // ...
}
```

## 9. 测试规范

### 9.1 单元测试
```go
func TestGetPDFTotextPath(t *testing.T) {
    tests := []struct {
        name        string
        envVar      string
        setupEnv    bool
        expectError bool
    }{
        {
            name:        "环境变量优先",
            envVar:      "PDFTOTEXT_PATH=/custom/path",
            setupEnv:    true,
            expectError: false,
        },
        {
            name:        "使用捆绑版本",
            envVar:      "",
            setupEnv:    false,
            expectError: false,
        },
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            if tt.setupEnv {
                t.Setenv("PDFTOTEXT_PATH", "/custom/path")
            }
            path, err := getPDFTotextPath()
            if tt.expectError {
                assert.Error(t, err)
            } else {
                assert.NotEmpty(t, path)
            }
        })
    }
}
```

### 9.2 集成测试
```go
func TestPDFParsing(t *testing.T) {
    service := NewPDFParserService()
    result, err := service.ParseStatement("test.pdf")

    assert.NoError(t, err)
    assert.NotNil(t, result)
    assert.NotEmpty(t, result.Header.AccountNo)
}
```

### 9.3 手动测试清单
- [ ] 环境变量设置时使用环境变量
- [ ] 无环境变量时使用系统 PATH
- [ ] 无系统 PATH 时使用捆绑版本
- [ ] 捆绑版本不存在时报错
- [ ] 错误信息清晰易懂
- [ ] Windows/Linux/macOS 均可工作

## 10. 文档要求

### 10.1 代码注释
```go
// getPDFTotextPath 获取 pdftotext 可执行文件路径
// 优先级：1. PDFTOTEXT_PATH 环境变量 2. 系统 PATH 3. bin/poppler
// 返回：可执行文件完整路径或错误信息
func getPDFTotextPath() (string, error) {
    // ...
}
```

### 10.2 README 文档
每个第三方工具目录应包含 README.md：
```markdown
# Poppler PDF Tools

## 说明
包含用于 PDF 文本提取的 pdftotext 工具

## 版本
poppler-0.87.0

## 许可证
GPL-2.0

## 使用方式
程序会自动检测并使用此目录下的工具

## 自定义路径
如需使用系统安装的版本，设置环境变量：
export PDFTOTEXT_PATH=/usr/bin/pdftotext
```

## 11. 常见问题

### Q1: 如何添加新的第三方工具？
A:
1. 在 `bin/` 下创建对应目录
2. 实现 `getXxxPath()` 函数
3. 在代码中使用
4. 更新 wails.json 构建配置

### Q2: 如何调试路径问题？
A: 在代码中添加调试输出：
```go
path, err := getPDFTotextPath()
fmt.Printf("使用路径: %s\n", path)
```

### Q3: 用户如何使用自定义工具？
A: 设置环境变量：
```bash
# Windows
set PDFTOTEXT_PATH=C:\custom\pdftotext.exe

# Linux/macOS
export PDFTOTEXT_PATH=/usr/local/bin/pdftotext
```

### Q4: 如何更新捆绑的工具？
A:
1. 下载新版本
2. 替换 `bin/` 下的文件
3. 重新构建应用
4. 更新 README 中的版本说明

## 12. 维护清单

### 日常维护
- [ ] 检查第三方工具版本更新
- [ ] 验证许可证兼容性
- [ ] 更新安全补丁

### 版本发布
- [ ] 更新第三方工具版本号
- [ ] 测试所有支持的平台
- [ ] 更新文档
- [ ] 检查构建配置

### 问题响应
- [ ] 用户反馈路径问题
- [ ] 新平台兼容性测试
- [ ] 性能优化

## 13. 示例实现

### 完整的 PDF 解析服务
```go
package services

import (
    "bytes"
    "fmt"
    "os"
    "os/exec"
    "path/filepath"
)

type PDFParserService struct{}

func NewPDFParserService() *PDFParserService {
    return &PDFParserService{}
}

// getPDFTotextPath 获取 pdftotext 路径
func getPDFTotextPath() (string, error) {
    // 1. 环境变量
    if envPath := os.Getenv("PDFTOTEXT_PATH"); envPath != "" {
        if _, err := os.Stat(envPath); err == nil {
            return envPath, nil
        }
    }

    // 2. 系统 PATH
    if path, err := exec.LookPath("pdftotext"); err == nil {
        return path, nil
    }

    // 3. 捆绑版本
    exePath, _ := os.Executable()
    exeDir := filepath.Dir(exePath)

    paths := []string{
        filepath.Join(exeDir, "bin", "poppler", "Library", "bin", "pdftotext.exe"),
        filepath.Join("bin", "poppler", "Library", "bin", "pdftotext.exe"),
    }

    for _, p := range paths {
        if _, err := os.Stat(p); err == nil {
            return p, nil
        }
    }

    return "", fmt.Errorf("未找到 pdftotext，请安装 poppler 或设置 PDFTOTEXT_PATH")
}

func (p *PDFParserService) ParsePDF(filePath string) (string, error) {
    toolPath, err := getPDFTotextPath()
    if err != nil {
        return "", fmt.Errorf("工具未找到: %v", err)
    }

    cmd := exec.Command(toolPath, "-layout", filePath, "-")
    var out bytes.Buffer
    cmd.Stdout = &out

    if err := cmd.Run(); err != nil {
        return "", fmt.Errorf("执行失败: %v", err)
    }

    return out.String(), nil
}
```

## 14. 版本历史

| 版本 | 日期 | 说明 | 作者 |
|------|------|------|------|
| 1.0 | 2026-01-08 | 初始版本 | Claude |

---

**维护责任人**: 开发团队
**审核周期**: 每季度
**最后更新**: 2026-01-08
