import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ModelConfig, ModelType } from '@/types';
import { ModelCard } from './ModelCard';

interface ModelGroupProps {
  type: ModelType;
  models: ModelConfig[];
  onEdit: (model: ModelConfig) => void;
  onDelete: (id: number) => void;
  onTest: (id: number) => void;
  onSetDefault: (id: number) => void;
}

// 类型信息映射
const TYPE_INFO: Record<ModelType, { label: string; icon: string; description: string }> = {
  llm: {
    label: '大语言模型',
    icon: '🤖',
    description: '文本生成、对话、分析'
  },
  vision: {
    label: '视觉模型',
    icon: '👁️',
    description: '图像识别、PDF解析'
  },
  embed: {
    label: '嵌入模型',
    icon: '🔗',
    description: '向量生成、语义搜索'
  },
  tts: {
    label: '语音合成',
    icon: '🗣️',
    description: '文本转语音'
  },
  stt: {
    label: '语音识别',
    icon: '🎙️',
    description: '语音转文本'
  }
};

export const ModelGroup: React.FC<ModelGroupProps> = ({
  type,
  models,
  onEdit,
  onDelete,
  onTest,
  onSetDefault
}) => {
  const [expanded, setExpanded] = React.useState(true);
  const info = TYPE_INFO[type];

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {/* Group Header */}
      <div
        className="flex items-center justify-between px-4 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{info.icon}</span>
          <div>
            <h3 className="font-bold text-gray-900">
              {info.label} ({type.toUpperCase()})
            </h3>
            <p className="text-xs text-gray-500">{info.description}</p>
          </div>
          <span className="ml-2 px-2 py-0.5 bg-gray-200 text-gray-700 text-xs rounded-full">
            {models.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {models.some(m => m.isDefault) && (
            <span className="text-xs text-orange-600 font-medium">✓ 有默认模型</span>
          )}
          {expanded ? (
            <ChevronUp className="w-5 h-5 text-gray-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-500" />
          )}
        </div>
      </div>

      {/* Group Content */}
      {expanded && (
        <div className="p-4 space-y-3">
          {models.map(model => (
            <ModelCard
              key={model.id}
              model={model}
              onEdit={onEdit}
              onDelete={onDelete}
              onTest={onTest}
              onSetDefault={onSetDefault}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ModelGroup;
