import { IConfigService } from '../interfaces';
import {
  Config,
  WindowConfig,
  LogConfig,
  LLMConfig,
  AppSettings,
  UISettings,
  SecurityConfig,
  ExportConfig
} from '../../types';

export class MockConfigService implements IConfigService {
  private readonly STORAGE_KEY = 'sra_config';

  // 默认配置
  private getDefaultConfig(): Config {
    return {
      window: {
        width: 1200,
        height: 800,
        x: 100,
        y: 100,
        maximized: false,
        alwaysOnTop: false
      },
      log: {
        level: 'info',
        path: 'logs/app.log',
        maxSize: 10,
        maxBackups: 5,
        maxAge: 30
      },
      llm: {
        provider: 'openai',
        apiKey: '',
        baseUrl: 'https://api.openai.com/v1',
        model: 'gpt-4-turbo',
        temperature: 0.7,
        maxTokens: 4000
      },
      app: {
        language: 'zh-CN',
        theme: 'dark',
        checkUpdate: true,
        autoSave: true,
        saveInterval: 60
      },
      ui: {
        sidebarCollapsed: false,
        tablePageSize: 50,
        showWelcome: true,
        enableAnimation: true
      },
      security: {
        passwordHash: '',
        sessionTimeout: 3600,
        encryptData: false
      },
      export: {
        defaultFormat: 'excel',
        exportPath: 'exports',
        includeHeaders: true
      }
    };
  }

  // 从 localStorage 加载配置
  private loadConfig(): Config {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // 合并默认配置和存储的配置
        return { ...this.getDefaultConfig(), ...parsed };
      } catch (e) {
        return this.getDefaultConfig();
      }
    }
    return this.getDefaultConfig();
  }

  // 保存配置到 localStorage (私有辅助方法)
  private saveToStorage(config: Config): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(config));
  }

  // ==================== 完整配置操作 ====================

  async getConfig(): Promise<Config> {
    await new Promise(resolve => setTimeout(resolve, 200)); // 模拟延迟
    return this.loadConfig();
  }

  async updateConfig(updates: Partial<Config>): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 200));
    const current = this.loadConfig();

    // 深度合并更新
    const updated = { ...current };
    for (const [section, values] of Object.entries(updates)) {
      if (typeof values === 'object' && values !== null) {
        updated[section as keyof Config] = {
          ...current[section as keyof Config],
          ...values
        } as any;
      }
    }

    this.saveToStorage(updated);
  }

  async saveConfig(): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 100));
    // 已在 updateConfig 中保存，这里仅模拟
  }

  async resetConfig(): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 200));
    localStorage.removeItem(this.STORAGE_KEY);
  }

  // ==================== 快捷方法 ====================

  async getLLMConfig(): Promise<LLMConfig> {
    const config = await this.getConfig();
    return config.llm;
  }

  async updateLLMConfig(config: Partial<LLMConfig>): Promise<void> {
    const current = await this.getLLMConfig();
    await this.updateConfig({ llm: { ...current, ...config } });
  }

  async getWindowConfig(): Promise<WindowConfig> {
    const config = await this.getConfig();
    return config.window;
  }

  async updateWindowConfig(config: Partial<WindowConfig>): Promise<void> {
    const current = await this.getWindowConfig();
    await this.updateConfig({ window: { ...current, ...config } });
  }

  async getLogConfig(): Promise<LogConfig> {
    const config = await this.getConfig();
    return config.log;
  }

  async updateLogConfig(config: Partial<LogConfig>): Promise<void> {
    const current = await this.getLogConfig();
    await this.updateConfig({ log: { ...current, ...config } });
  }

  async getAppSettings(): Promise<AppSettings> {
    const config = await this.getConfig();
    return config.app;
  }

  async updateAppSettings(settings: Partial<AppSettings>): Promise<void> {
    const current = await this.getAppSettings();
    await this.updateConfig({ app: { ...current, ...settings } });
  }

  async getUISettings(): Promise<UISettings> {
    const config = await this.getConfig();
    return config.ui;
  }

  async updateUISettings(settings: Partial<UISettings>): Promise<void> {
    const current = await this.getUISettings();
    await this.updateConfig({ ui: { ...current, ...settings } });
  }

  async getSecurityConfig(): Promise<SecurityConfig> {
    const config = await this.getConfig();
    return config.security;
  }

  async updateSecurityConfig(config: Partial<SecurityConfig>): Promise<void> {
    const current = await this.getSecurityConfig();
    await this.updateConfig({ security: { ...current, ...config } });
  }

  async getExportConfig(): Promise<ExportConfig> {
    const config = await this.getConfig();
    return config.export;
  }

  async updateExportConfig(config: Partial<ExportConfig>): Promise<void> {
    const current = await this.getExportConfig();
    await this.updateConfig({ export: { ...current, ...config } });
  }

  // ==================== 旧方法（兼容） ====================

  async getLLMConfigOld(): Promise<LLMConfig> {
    return await this.getLLMConfig();
  }

  async saveLLMConfig(config: LLMConfig): Promise<void> {
    await this.updateLLMConfig(config);
    await this.saveConfig();
  }

  async getAppConfig(): Promise<any> {
    const config = await this.getConfig();
    return {
      language: config.app.language,
      theme: config.app.theme,
      notifications: true
    };
  }

  async saveAppConfig(appConfig: any): Promise<void> {
    await this.updateAppSettings({
      language: appConfig.language,
      theme: appConfig.theme
    });
    await this.saveConfig();
  }

  async backupData(): Promise<Blob> {
    const config = await this.getConfig();
    const data = JSON.stringify(config, null, 2);
    return new Blob([data], { type: 'application/json' });
  }

  async clearData(): Promise<void> {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}
