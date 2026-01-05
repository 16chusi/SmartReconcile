import React, { useState, useEffect } from 'react';
import { Save, TestTube, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { ModelConfig, CreateModelConfig, UpdateModelConfig, ModelType, ModelProvider } from '@/types';
import { Drawer } from '@/components/ui/Drawer';

interface ModelDrawerProps {
  open: boolean;
  onClose: () => void;
  model: ModelConfig | null;
  onSubmit: (data: CreateModelConfig | UpdateModelConfig, id?: number) => Promise<any>;
}

const DEFAULT_CONFIG: CreateModelConfig = {
  name: '',
  type: 'llm',
  provider: 'openai',
  apiKey: '',
  baseUrl: '',
  modelName: '',
  temperature: 0.7,
  maxTokens: 4000,
  isDefault: false,
  isEnabled: true
};

// 提供商默认 BaseURL
const PROVIDER_URLS: Record<ModelProvider, string> = {
  openai: 'https://api.openai.com/v1',
  gemini: 'https://generativelanguage.googleapis.com/v1',
  claude: '',
  azure: '',
  custom: ''
};

// 类型名称映射
const TYPE_NAMES: Record<ModelType, string> = {
  llm: 'LLM',
  vision: 'Vision',
  embed: 'Embed',
  tts: 'TTS',
  stt: 'STT'
};

export const ModelDrawer: React.FC<ModelDrawerProps> = ({
  open,
  onClose,
  model,
  onSubmit
}) => {
  const [form, setForm] = useState<CreateModelConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // 初始化表单
  useEffect(() => {
    if (open) {
      if (model) {
        // 编辑模式
        setForm({
          name: model.name,
          type: model.type,
          provider: model.provider,
          apiKey: model.apiKey || '',
          baseUrl: model.baseUrl || '',
          modelName: model.modelName,
          temperature: model.temperature,
          maxTokens: model.maxTokens,
          extraConfig: model.extraConfig || '',
          isDefault: model.isDefault,
          isEnabled: model.isEnabled
        });
      } else {
        // 添加模式
        setForm(DEFAULT_CONFIG);
      }
      setMessage(null);
    }
  }, [open, model]);

  // 处理输入变化
  const handleChange = (field: keyof CreateModelConfig, value: any) => {
    setForm((prev: CreateModelConfig) => {
      const newForm = { ...prev, [field]: value };

      // 如果切换提供商，自动设置默认 URL
      if (field === 'provider') {
        const url = PROVIDER_URLS[value as ModelProvider];
        if (url) {
          newForm.baseUrl = url;
        }
      }

      // 如果切换类型且未设置名称，自动生成名称
      if (field === 'type' || field === 'provider' || field === 'modelName') {
        if (!model) { // 仅在添加时自动生成
          const typeLabel = TYPE_NAMES[newForm.type];
          const providerLabel = newForm.provider.charAt(0).toUpperCase() + newForm.provider.slice(1);
          const modelLabel = newForm.modelName ? ` ${newForm.modelName}` : '';
          newForm.name = `${providerLabel} ${typeLabel}${modelLabel}`;
        }
      }

      return newForm;
    });
  };

  // 测试模型 (在抽屉中测试当前配置)
  const handleTest = async () => {
    // 验证必填字段
    if (!form.apiKey || !form.modelName || !form.baseUrl) {
      console.log(`[ModelTest] ❌ 验证失败: 缺少必填字段`);
      setMessage({ type: 'error', text: '请填写 API Key、Base URL 和模型名称' });
      return;
    }

    console.log(`[ModelTest] 开始测试配置（未保存）`);
    console.log(`[ModelTest] 配置详情:`, form);

    setTesting(true);
    setMessage(null);

    try {
      // 构建临时配置对象用于测试
      const testConfig = {
        ...form,
        id: model?.id || 0,  // 如果是编辑模式使用现有ID,否则为0
        userId: 1,  // 临时用户ID
        testPassed: false,
        isDefault: false,
        isEnabled: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      console.log(`[ModelTest] 调用前端测试方法...`);
      const result = await testConfiguration(testConfig);
      console.log(`[ModelTest] 测试结果:`, result);

      if (result.success) {
        console.log(`[ModelTest] ✅ 测试通过！`);
        setMessage({ type: 'success', text: `✅ 测试通过！${result.message}` });
      } else {
        console.log(`[ModelTest] ❌ 测试失败:`, result.message);
        setMessage({ type: 'error', text: `❌ 测试失败: ${result.message}` });
      }
    } catch (error) {
      console.log(`[ModelTest] ⚠️ 测试出错:`, error);
      setMessage({ type: 'error', text: `⚠️ 测试出错: ${error}` });
    } finally {
      setTesting(false);
    }
  };

  // 临时测试配置的方法 (不保存到数据库)
  const testConfiguration = async (config: any): Promise<{ success: boolean; message: string }> => {
    try {
      // 构建 API URL
      let apiURL = config.baseUrl || '';
      // 移除末尾的斜杠，避免重复
      apiURL = apiURL.replace(/\/+$/, '');
      // 确保末尾有斜杠
      apiURL = apiURL + '/';

      // 根据类型选择测试端点
      let testURL: string;
      let payload: any;

      if (config.type === 'llm' || config.type === 'vision') {
        testURL = apiURL + 'chat/completions';
        payload = {
          model: config.modelName,
          messages: [
            { role: 'system', content: 'You are a helpful assistant.' },
            { role: 'user', content: 'Say hello in one word.' }
          ],
          max_tokens: 5,
          temperature: config.temperature || 0.7
        };
        console.log(`[ModelTest] 使用 chat/completions 端点: ${testURL}`);
      } else {
        testURL = apiURL + 'models';
        payload = null;
        console.log(`[ModelTest] 使用 models 端点: ${testURL}`);
      }

      console.log(`[ModelTest] 发送 HTTP 请求...`);
      console.log(`[ModelTest] 请求 Payload:`, payload);

      // 发送请求
      const response = await fetch(testURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`
        },
        body: payload ? JSON.stringify(payload) : undefined
      });

      console.log(`[ModelTest] 收到响应 - 状态码: ${response.status}`);

      if (response.ok) {
        console.log(`[ModelTest] ✅ API 响应正常`);
        return { success: true, message: 'API 连接正常,配置有效' };
      } else {
        const errorData = await response.json().catch(() => ({}));
        const errorMsg = errorData?.error?.message || `HTTP ${response.status}`;
        console.log(`[ModelTest] ❌ API 响应错误:`, errorMsg);
        return { success: false, message: errorMsg };
      }
    } catch (error) {
      console.log(`[ModelTest] ❌ 网络错误:`, error);
      return { success: false, message: `网络错误: ${error}` };
    }
  };

  // 提交表单
  const handleSubmit = async () => {
    // 验证必填字段
    if (!form.name.trim()) {
      setMessage({ type: 'error', text: '请输入模型名称' });
      return;
    }
    if (!form.modelName.trim()) {
      setMessage({ type: 'error', text: '请输入 API 模型名称' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      await onSubmit(form, model?.id);
      onClose();
    } catch (error) {
      setMessage({ type: 'error', text: '保存失败: ' + error });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      isOpen={open}
      onClose={onClose}
      title={model ? '编辑模型' : '添加新模型'}
      width="max-w-2xl"
      closeOnOverlayClick={false}
    >
      {/* Message */}
      {message && (
        <div className={`mb-4 px-4 py-3 rounded-lg flex items-start gap-2 ${
          message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          )}
          <div className="text-sm">{message.text}</div>
        </div>
      )}

      {/* Form */}
      <div className="space-y-5">
          {/* 基本信息 */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-orange-500 rounded-full"></span>
              基本信息
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  模型类型 <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.type}
                  onChange={(e) => handleChange('type', e.target.value as ModelType)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm"
                >
                  <option value="llm">🤖 LLM - 大语言模型</option>
                  <option value="vision">👁️ Vision - 视觉模型</option>
                  <option value="embed">🔗 Embed - 嵌入模型</option>
                  <option value="tts">🗣️ TTS - 语音合成</option>
                  <option value="stt">🎙️ STT - 语音识别</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  提供商 <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.provider}
                  onChange={(e) => handleChange('provider', e.target.value as ModelProvider)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm"
                >
                  <option value="openai">OpenAI</option>
                  <option value="gemini">Gemini</option>
                  <option value="claude">Claude</option>
                  <option value="azure">Azure</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                显示名称 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="例如: OpenAI GPT-4"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm"
              />
            </div>
          </div>

          {/* API 配置 */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-orange-500 rounded-full"></span>
              API 配置
            </h3>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                API 密钥 <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                value={form.apiKey}
                onChange={(e) => handleChange('apiKey', e.target.value)}
                placeholder="sk-... 或 AIza..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm font-mono"
              />
              <p className="text-xs text-gray-500 mt-1">您的密钥将加密存储在本地</p>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                API Base URL
              </label>
              <input
                type="text"
                value={form.baseUrl}
                onChange={(e) => handleChange('baseUrl', e.target.value)}
                placeholder="https://api.openai.com/v1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm font-mono"
              />
              <p className="text-xs text-gray-500 mt-1">支持中转服务或本地模型 (如 LocalAI/Ollama)</p>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                模型名称 (API) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.modelName}
                onChange={(e) => handleChange('modelName', e.target.value)}
                placeholder="gpt-4-turbo, gemini-1.5-pro, etc."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm font-mono"
              />
            </div>
          </div>

          {/* 参数配置 */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-orange-500 rounded-full"></span>
              模型参数
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  温度: {form.temperature}
                </label>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={form.temperature}
                  onChange={(e) => handleChange('temperature', parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>0</span>
                  <span>1</span>
                  <span>2</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  最大令牌
                </label>
                <input
                  type="number"
                  value={form.maxTokens}
                  onChange={(e) => handleChange('maxTokens', parseInt(e.target.value))}
                  min="1"
                  max="100000"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm"
                />
              </div>
            </div>
          </div>

          {/* 选项配置 */}
          <div className="space-y-3 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="font-medium text-sm text-gray-900">设为默认模型</div>
                <div className="text-xs text-gray-500">同类型中仅有一个默认模型</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(e) => handleChange('isDefault', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
              </label>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="font-medium text-sm text-gray-900">启用此模型</div>
                <div className="text-xs text-gray-500">禁用后将无法使用此模型</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isEnabled}
                  onChange={(e) => handleChange('isEnabled', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
          <button
            onClick={handleTest}
            disabled={loading || testing || !form.apiKey || !form.modelName}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <TestTube className="w-4 h-4" />
            {testing ? '测试中...' : '测试配置'}
          </button>

          <div className="flex-1" />

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4" />
            {loading ? '保存中...' : (model ? '更新' : '创建')}
          </button>
        </div>
    </Drawer>
  );
};

export default ModelDrawer;
