/// <reference types="vite/client" />

// Wails Go bridge type declarations
declare global {
  interface Window {
    go: {
      main: {
        App: {
          // 认证服务
          Login(username: string, password: string): Promise<any>;
          GetCurrentUser(): Promise<any>;
          Logout(): Promise<void>;
          ChangePassword(username: string, oldPass: string, newPass: string): Promise<void>;

          // 文件服务
          UploadStatementFile(file: Uint8Array, originalName: string): Promise<any>;
          GetStatementFiles(searchQuery: string): Promise<any[]>;
          GetStatementFile(id: number): Promise<any>;
          DeleteStatementFile(id: number): Promise<void>;
          ReparseFile(id: number): Promise<any>;

          // 公司服务
          GetCompanies(searchQuery: string): Promise<any[]>;
          GetCompany(id: number): Promise<any>;
          CreateCompany(company: any): Promise<any>;
          UpdateCompany(id: number, updates: Record<string, any>): Promise<any>;
          DeleteCompany(id: number): Promise<void>;

          // 配置服务
          GetConfig(): Promise<any>;
          UpdateConfig(updates: Record<string, any>): Promise<void>;
          SaveConfig(): Promise<void>;
          ResetConfig(): Promise<void>;

          // AI 模型配置服务
          GetModels(userID: number): Promise<any[]>;
          GetModel(userID: number, id: number): Promise<any>;
          GetDefaultModel(userID: number, modelType: string): Promise<any>;
          CreateModel(userID: number, config: any): Promise<any>;
          UpdateModel(userID: number, id: number, updates: Record<string, any>): Promise<any>;
          DeleteModel(userID: number, id: number): Promise<void>;
          TestModel(userID: number, id: number): Promise<boolean>;
          GetModelsByType(userID: number, modelType: string): Promise<any[]>;
          SetDefaultModel(userID: number, id: number): Promise<void>;

          // 示例方法
          Greet(name: string): string;
        };
      };
    };
  }
}

export {};
