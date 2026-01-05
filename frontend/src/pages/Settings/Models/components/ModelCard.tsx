import React from 'react';
import { Edit2, Trash2, TestTube, Star, CheckCircle2, XCircle, Power } from 'lucide-react';
import type { ModelConfig, ModelType, ModelProvider } from '@/types';

interface ModelCardProps {
  model: ModelConfig;
  onEdit: (model: ModelConfig) => void;
  onDelete: (id: number) => void;
  onTest: (id: number) => void;
  onSetDefault: (id: number) => void;
}

// 类型图标映射
const getTypeIcon = (type: ModelType) => {
  switch (type) {
    case 'llm': return '🤖';
    case 'vision': return '👁️';
    case 'embed': return '🔗';
    case 'tts': return '🗣️';
    case 'stt': return '🎙️';
    default: return '📦';
  }
};

// 类型标签样式
const TYPE_STYLES: Record<ModelType, string> = {
  llm: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  vision: 'bg-pink-100 text-pink-700 border-pink-200',
  embed: 'bg-teal-100 text-teal-700 border-teal-200',
  tts: 'bg-amber-100 text-amber-700 border-amber-200',
  stt: 'bg-emerald-100 text-emerald-700 border-emerald-200'
};

const getTypeBadge = (type: ModelType) => {
  return TYPE_STYLES[type] || 'bg-gray-100 text-gray-700 border-gray-200';
};

// 提供商颜色映射
const PROVIDER_COLORS: Record<ModelProvider, string> = {
  openai: 'bg-black text-white',
  gemini: 'bg-blue-600 text-white',
  claude: 'bg-red-500 text-white',
  azure: 'bg-blue-700 text-white',
  custom: 'bg-gray-500 text-white'
};

const getProviderColor = (provider: ModelProvider) => {
  return PROVIDER_COLORS[provider] || 'bg-gray-500 text-white';
};

export const ModelCard: React.FC<ModelCardProps> = ({
  model,
  onEdit,
  onDelete,
  onTest,
  onSetDefault
}) => {
  return (
    <div className={`
      flex items-center justify-between gap-4 p-4 border rounded-lg transition-all hover:shadow-md
      ${model.isDefault ? 'border-orange-500 bg-orange-50' : 'border-gray-200 bg-white'}
      ${!model.isEnabled && 'opacity-60'}
    `}>
      {/* Left: Model Info */}
      <div className="flex items-center gap-4 flex-1 min-w-0">
        {/* Type Icon */}
        <div className="text-2xl flex-shrink-0">{getTypeIcon(model.type)}</div>

        {/* Name & Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-gray-900 truncate">{model.name}</h3>
            {model.isDefault && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-orange-500 text-white text-xs rounded-full flex-shrink-0">
                <Star className="w-3 h-3 fill-current" /> 默认
              </span>
            )}
            {model.testPassed && (
              <span className="inline-flex items-center gap-1 text-green-600 text-xs flex-shrink-0">
                <CheckCircle2 className="w-3 h-3" /> 已测试
              </span>
            )}
            {!model.isEnabled && (
              <span className="inline-flex items-center gap-1 text-gray-400 text-xs flex-shrink-0">
                <Power className="w-3 h-3" /> 已禁用
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500 flex-wrap">
            <span className={`px-2 py-0.5 rounded border ${getTypeBadge(model.type)}`}>
              {getTypeIcon(model.type)} {model.type.toUpperCase()}
            </span>
            <span className={`px-2 py-0.5 rounded border ${getProviderColor(model.provider)} bg-opacity-10`}>
              {model.provider.toUpperCase()}
            </span>
            <span className="font-mono text-gray-600">{model.modelName}</span>
            <span className="text-gray-400">|</span>
            <span className="font-mono">温度: {model.temperature}</span>
            <span className="text-gray-400">|</span>
            <span className="font-mono">令牌: {model.maxTokens}</span>
            {model.apiKey && (
              <>
                <span className="text-gray-400">|</span>
                <span className="font-mono text-xs text-gray-400">••••••••</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={() => onTest(model.id)}
          disabled={model.isTesting}
          className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
            model.isTesting
              ? 'text-gray-500 bg-gray-100 cursor-not-allowed'
              : 'text-blue-600 bg-blue-50 hover:bg-blue-100'
          }`}
          title={model.isTesting ? '测试中...' : '测试模型连接'}
        >
          {model.isTesting ? (
            <div className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <TestTube className="w-3 h-3" />
          )}
          {model.isTesting ? '测试中...' : '测试'}
        </button>

        <button
          onClick={() => onEdit(model)}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 rounded transition-colors"
          title="编辑模型"
        >
          <Edit2 className="w-3 h-3" />
          编辑
        </button>

        {!model.isDefault && (
          <button
            onClick={() => onSetDefault(model.id)}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-orange-600 bg-orange-50 hover:bg-orange-100 rounded transition-colors"
            title="设为默认模型"
          >
            <Star className="w-3 h-3" />
            设为默认
          </button>
        )}

        <button
          onClick={() => onDelete(model.id)}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded transition-colors"
          title="删除模型"
        >
          <Trash2 className="w-3 h-3" />
          删除
        </button>
      </div>
    </div>
  );
};

export default ModelCard;
