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
import { IConfigService } from '../interfaces';

export class ConfigServiceImpl implements IConfigService {
  // ==================== 完整配置操作 ====================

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
      notifications: true // 兼容旧接口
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
    // TODO: 实现数据备份逻辑
    throw new Error('Method not implemented');
  }

  async clearData(): Promise<void> {
    // TODO: 实现清空数据逻辑
    throw new Error('Method not implemented');
  }
}
