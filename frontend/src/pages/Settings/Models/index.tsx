import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Search, Cpu, Globe, Trash2, Edit2, TestTube, Star, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { services } from '@/services/factory';
import type { ModelConfig, CreateModelConfig, UpdateModelConfig, ModelType } from '@/types';
import { ModelDrawer } from './components/ModelDrawer';
import { ModelCard } from './components/ModelCard';
import { ModelGroup } from './components/ModelGroup';
import { ShowMessageDialog } from '@/wailsjs/go/main/App';

export const ModelsPage: React.FC = () => {
  const [models, setModels] = useState<ModelConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingModel, setEditingModel] = useState<ModelConfig | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // 加载模型列表
  const loadModels = async () => {
    try {
      setLoading(true);
      const data = await services.modelConfig.getModels();
      setModels(data);
    } catch (error) {
      console.error('加载模型失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadModels();
  }, []);

  // 搜索过滤
  const filteredModels = useMemo(() => {
    if (!searchQuery.trim()) return models;
    const query = searchQuery.toLowerCase();
    return models.filter(
      m =>
        m.name.toLowerCase().includes(query) ||
        m.modelName.toLowerCase().includes(query) ||
        m.provider.toLowerCase().includes(query) ||
        m.type.toLowerCase().includes(query)
    );
  }, [models, searchQuery]);

  // 按类型分组
  const groupedModels = useMemo(() => {
    const groups: Record<ModelType, ModelConfig[]> = {
      llm: [],
      vision: [],
      embed: [],
      tts: [],
      stt: []
    };

    filteredModels.forEach(model => {
      groups[model.type].push(model);
    });

    return groups;
  }, [filteredModels]);

  // 打开添加抽屉
  const handleAdd = () => {
    setEditingModel(null);
    setDrawerOpen(true);
  };

  // 打开编辑抽屉
  const handleEdit = (model: ModelConfig) => {
    setEditingModel(model);
    setDrawerOpen(true);
  };

  // 删除模型
  const handleDelete = async (id: number) => {
    const result = await ShowMessageDialog('确认删除', '确定要删除这个模型吗？', 'question');
    const confirmValues = ["确定", "OK", "Yes", "是"];
    const cancelValues = ["取消", "Cancel", "No", "否", ""];

    if (!result || cancelValues.includes(result)) {
      return;
    }

    try {
      await services.modelConfig.deleteModel(id);
      setModels(prev => prev.filter(m => m.id !== id));
    } catch (error) {
      await ShowMessageDialog('错误', `删除失败: ${error}`, 'error');
    }
  };

  // 测试模型
  const handleTest = async (id: number) => {
    const model = models.find(m => m.id === id);
    if (!model) return;

    console.log(`[ModelTest] 开始测试模型 - ID: ${id}, 名称: ${model.name}`);
    console.log(`[ModelTest] 模型详情:`, {
      name: model.name,
      type: model.type,
      provider: model.provider,
      modelName: model.modelName,
      baseUrl: model.baseUrl
    });

    // 显示测试中状态
    setModels(prev => prev.map(m =>
      m.id === id ? { ...m, isTesting: true } : m
    ));

    try {
      console.log(`[ModelTest] 调用后端测试接口...`);
      const result = await services.modelConfig.testModel(id);
      console.log(`[ModelTest] 收到后端响应:`, result);

      if (result.success) {
        // 测试通过
        console.log(`[ModelTest] ✅ 测试通过！`);
        setModels(prev => prev.map(m =>
          m.id === id ? { ...m, testPassed: true, isTesting: false } : m
        ));

        // 显示成功提示
        const message = result.message || '模型连接正常';
        await ShowMessageDialog('测试通过', `✅ 测试通过!\n\n${message}\n\n模型: ${model.name}\n提供商: ${model.provider}\n类型: ${model.type}`, 'info');
      } else {
        // 测试失败
        console.log(`[ModelTest] ❌ 测试失败:`, result.message);
        setModels(prev => prev.map(m =>
          m.id === id ? { ...m, testPassed: false, isTesting: false } : m
        ));

        // 显示失败提示
        const message = result.message || '模型连接失败';
        await ShowMessageDialog('测试失败', `❌ 测试失败!\n\n${message}\n\n请检查:\n1. API Key 是否正确\n2. Base URL 是否可访问\n3. 模型名称是否正确\n4. 网络连接是否正常`, 'error');
      }
    } catch (error) {
      // 出错
      console.log(`[ModelTest] ⚠️ 测试出错:`, error);
      setModels(prev => prev.map(m =>
        m.id === id ? { ...m, testPassed: false, isTesting: false } : m
      ));

      await ShowMessageDialog('测试出错', `⚠️ 测试出错!\n\n${error}\n\n请检查控制台日志获取详细信息`, 'warning');
    }
  };

  // 设置默认模型
  const handleSetDefault = async (id: number) => {
    try {
      await services.modelConfig.setDefaultModel(id);

      // 更新本地状态
      const model = models.find(m => m.id === id);
      if (model) {
        setModels(prev => prev.map(m => ({
          ...m,
          isDefault: m.type === model.type ? m.id === id : false
        })));
      }
    } catch (error) {
      await ShowMessageDialog('错误', `设置默认模型失败: ${error}`, 'error');
    }
  };

  // 保存/更新模型
  const handleSubmit = async (formData: CreateModelConfig | UpdateModelConfig, id?: number) => {
    try {
      let result: ModelConfig;

      if (id) {
        // 编辑
        result = await services.modelConfig.updateModel(id, formData as UpdateModelConfig);
        setModels(prev => prev.map(m => m.id === id ? result : m));
      } else {
        // 添加
        result = await services.modelConfig.createModel(formData as CreateModelConfig);
        setModels(prev => [result, ...prev]);
      }

      setDrawerOpen(false);
      return result;
    } catch (error) {
      throw error;
    }
  };

  // 统计信息
  const stats = useMemo(() => {
    return {
      total: models.length,
      enabled: models.filter(m => m.isEnabled).length,
      default: models.filter(m => m.isDefault).length,
      tested: models.filter(m => m.testPassed).length
    };
  }, [models]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
        <span className="ml-3 text-gray-600">加载中...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-orange-500" />
              AI 模型配置
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              管理您的 AI 模型，支持 LLM、Vision、Embed、TTS、STT 等多种类型
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Stats */}
            <div className="hidden md:flex items-center gap-3 text-xs text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
              <span>总计: <b className="text-gray-900">{stats.total}</b></span>
              <span>启用: <b className="text-green-600">{stats.enabled}</b></span>
              <span>默认: <b className="text-orange-600">{stats.default}</b></span>
              <span>已测试: <b className="text-blue-600">{stats.tested}</b></span>
            </div>

            {/* Add Button */}
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              添加模型
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-4 flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索模型名称、提供商、类型..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Empty State */}
      {models.length === 0 && (
        <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
          <Cpu className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">暂无模型配置</h3>
          <p className="text-sm text-gray-500 mb-4">点击右上角的"添加模型"按钮开始配置您的第一个 AI 模型</p>
          <button
            onClick={handleAdd}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            添加第一个模型
          </button>
        </div>
      )}

      {/* Model Groups */}
      {models.length > 0 && (
        <div className="space-y-6">
          {(['llm', 'vision', 'embed', 'tts', 'stt'] as ModelType[]).map(type => {
            const typeModels = groupedModels[type];
            if (typeModels.length === 0) return null;

            return (
              <ModelGroup
                key={type}
                type={type}
                models={typeModels}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onTest={handleTest}
                onSetDefault={handleSetDefault}
              />
            );
          })}
        </div>
      )}

      {/* Drawer */}
      <ModelDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        model={editingModel}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default ModelsPage;
