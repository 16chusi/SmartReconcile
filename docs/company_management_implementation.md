# 公司管理功能实现文档

## 功能概述
公司管理模块实现了完整的CRUD操作，用于维护合作企业基础信息和客户档案。

## 实现架构

### 1. 后端实现 (Go)

#### 数据模型 (`internal/models/company.go`)
```go
type Company struct {
    ID            uint      `gorm:"primaryKey" json:"id"`
    UserID        uint      `gorm:"index;not null" json:"userId"`
    Name          string    `gorm:"index;not null" json:"name"`      // 公司全称
    ShortName     string    `json:"shortName"`                       // 简称
    TaxID         string    `gorm:"index" json:"taxId"`              // 纳税人识别号
    ContactPerson string    `json:"contactPerson"`                   // 联系人
    Phone         string    `json:"phone"`                           // 电话
    Address       string    `json:"address"`                         // 地址
    AutoCreated   bool      `gorm:"default:false" json:"autoCreated"`
    CreatedAt     time.Time `json:"createdAt"`
    UpdatedAt     time.Time `json:"updatedAt"`
}
```

#### 服务层 (`internal/services/company.go`)
- `GetCompanies(userID, searchQuery)` - 获取公司列表，支持搜索
- `GetCompanyByID(userID, id)` - 获取单个公司详情
- `CreateCompany(userID, company)` - 创建新公司
- `UpdateCompany(userID, id, updates)` - 更新公司信息
- `DeleteCompany(userID, id)` - 删除公司
- `AutoCreateCompany(userID, name)` - 自动创建公司（用于解析时）

#### 处理器层 (`internal/handlers/company_handler.go`)
- 封装业务逻辑，注入用户ID
- 提供统一的Handler接口

#### Wails绑定 (`app.go`)
```go
// 公司服务 (委托给 CompanyHandler)
func (a *App) GetCompanies(searchQuery string) ([]models.Company, error)
func (a *App) GetCompany(id uint) (*models.Company, error)
func (a *App) CreateCompany(company *models.Company) (*models.Company, error)
func (a *App) UpdateCompany(id uint, updates map[string]interface{}) (*models.Company, error)
func (a *App) DeleteCompany(id uint) error
```

### 2. 前端实现 (React + TypeScript)

#### 类型定义 (`types.ts`)
```typescript
export interface Company {
  id: string;
  name: string;
  shortName?: string;
  taxId?: string;
  contactPerson?: string;
  phone?: string;
  address?: string;
  createdAt: string;
}
```

#### 服务接口 (`services/interfaces/index.ts`)
```typescript
export interface ICompanyService {
  getCompanies(searchQuery?: string): Promise<Company[]>;
  getCompanyById(id: string): Promise<Company | null>;
  createCompany(company: Omit<Company, 'id' | 'createdAt'>): Promise<Company>;
  updateCompany(id: string, company: Partial<Company>): Promise<Company>;
  deleteCompany(id: string): Promise<void>;
}
```

#### 真实服务实现 (`services/impl/ManagementServicesImpl.ts`)
```typescript
export class CompanyServiceImpl implements ICompanyService {
  async getCompanies(searchQuery: string = ''): Promise<Company[]> {
    const result = await GetCompanies(searchQuery || '');
    return result.map(c => ({
      id: c.id.toString(),
      name: c.name,
      shortName: c.shortName,
      taxId: c.taxId,
      contactPerson: c.contactPerson,
      phone: c.phone,
      address: c.address,
      createdAt: new Date(c.createdAt).toISOString().split('T')[0]
    }));
  }
  // ... 其他方法
}
```

#### 服务工厂 (`services/factory.ts`)
```typescript
class ServiceFactory {
  get company(): ICompanyService {
    return USE_MOCK
      ? new MockServices.MockCompanyService()
      : new ImplServices.CompanyServiceImpl();
  }
}
```

#### 页面组件 (`pages/CompanyManagement.tsx`)
- **状态管理**: 使用React hooks管理公司列表、加载状态、搜索查询、抽屉开关
- **搜索功能**: 300ms防抖搜索
- **表单处理**: 统一的表单状态管理
- **CRUD操作**:
  - 新增公司: 打开抽屉 → 填写表单 → 保存
  - 编辑公司: 点击编辑 → 加载数据 → 更新 → 保存
  - 删除公司: 确认对话框 → 删除 → 列表更新
- **UI特性**:
  - 卡片式网格布局
  - 悬浮操作按钮
  - 响应式设计
  - 加载状态指示
  - 错误处理和用户反馈

#### 页面路由 (`App.tsx`)
```typescript
case AppRoute.COMPANIES:
  return <CompanyManagement />;
```

#### 侧边栏导航 (`components/Layout.tsx`)
```typescript
<SidebarItem
  icon={Building2}
  label="公司管理"
  active={currentRoute === AppRoute.COMPANIES}
  onClick={() => handleNavigate(AppRoute.COMPANIES)}
  collapsed={collapsed}
/>
```

## 数据流

```
用户操作 (前端)
    ↓
CompanyManagement.tsx
    ↓
services.company (Factory Pattern)
    ↓
ManagementServicesImpl.ts
    ↓
Wails Bindings (wailsjs/go/main/App)
    ↓
Go App (app.go)
    ↓
CompanyHandler
    ↓
CompanyService
    ↓
GORM + SQLite
```

## 功能验证清单

### ✅ 已实现功能
- [x] 获取公司列表（支持搜索）
- [x] 获取单个公司详情
- [x] 创建新公司
- [x] 编辑现有公司
- [x] 删除公司（带确认）
- [x] 搜索功能（防抖300ms）
- [x] 加载状态指示
- [x] 错误处理和用户反馈
- [x] 响应式UI设计
- [x] 表单验证（必填字段）
- [x] 数据类型转换（Go ↔ TypeScript）

### ✅ 技术特点
- [x] 使用Wails框架实现前后端通信
- [x] 服务层抽象（接口+实现+工厂）
- [x] 类型安全（TypeScript + Go结构体）
- [x] 错误处理机制
- [x] 用户友好的UI/UX
- [x] 代码组织清晰，职责分离

## 使用方法

1. **访问路径**: 侧边栏 → 公司管理
2. **新增公司**: 点击右上角"新增公司"按钮
3. **编辑公司**: 悬停在公司卡片上，点击编辑图标
4. **删除公司**: 悬停在公司卡片上，点击删除图标（需确认）
5. **搜索公司**: 在搜索框中输入公司名称或简称

## 注意事项

1. **用户ID**: 当前实现使用硬编码的用户ID（1），后续需要集成真实用户系统
2. **数据验证**: 前端仅验证必填字段，后端应有更严格的验证
3. **性能优化**: 搜索使用防抖，避免频繁请求
4. **错误处理**: 所有操作都有try-catch和用户反馈
5. **数据同步**: 每次操作后会重新加载列表，确保数据一致性

## 后续优化建议

1. 分页支持（大数据量）
2. 批量操作（批量删除、导出）
3. 数据导出（Excel/CSV）
4. 公司分类/标签
5. 联系人多字段支持
6. 历史记录/审计日志
7. 数据导入功能

---

**实现状态**: ✅ 完成
**最后更新**: 2026-01-05
