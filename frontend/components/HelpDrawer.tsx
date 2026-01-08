import React from 'react';
import { Drawer } from './ui/Drawer';
import { useHelp } from '../contexts/HelpContext';
import { HELP_CONTENT } from '../services/helpData';
import { ChevronRight, BookOpen, HelpCircle, ArrowLeft, Info, AlertCircle, CheckCircle } from 'lucide-react';
import { HELP_TOPICS } from '../services/helpData';

export const HelpDrawer: React.FC = () => {
  const { isOpen, closeHelp, currentTopic, openHelp } = useHelp();

  // Helper to get title safely
  const getTitle = () => {
     if (currentTopic === 'index') return '帮助中心';
     return HELP_CONTENT[currentTopic]?.title || '帮助文档';
  };

  // Get icon for topic
  const getTopicIcon = (key: string) => {
    const topic = HELP_TOPICS.find((t: { key: string; title: string; icon: string; route?: string }) => t.key === key);
    if (!topic) return <BookOpen className="w-5 h-5 text-gray-400" />;

    // Return emoji icon as component
    return <span className="text-lg">{topic.icon}</span>;
  };

  const renderContent = () => {
    if (currentTopic === 'index') {
       return (
         <div className="space-y-3 animate-in slide-in-from-right duration-300 pb-4">
            {/* 欢迎区域 */}
            <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg mb-4 flex items-start space-x-3 border border-blue-100">
               <HelpCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
               <div className="text-sm text-gray-700">
                  <p className="font-bold text-blue-900 mb-1">👋 欢迎使用帮助中心</p>
                  <p>这里汇总了智能对账系统各模块的详细使用指南，帮助您快速上手。</p>
               </div>
            </div>

            {/* 快速导航 */}
            <div className="bg-white rounded-lg border border-gray-200 p-3">
               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 pl-1">🎯 快速开始</p>
               <div className="grid grid-cols-2 gap-2">
                  <button
                     onClick={() => openHelp('dashboard')}
                     className="p-2 bg-blue-50 hover:bg-blue-100 rounded-lg text-left transition-colors border border-blue-100"
                  >
                     <div className="font-medium text-blue-700 text-sm">📊 工作台</div>
                     <div className="text-xs text-blue-600 mt-1">查看概览</div>
                  </button>
                  <button
                     onClick={() => openHelp('reconciliation')}
                     className="p-2 bg-purple-50 hover:bg-purple-100 rounded-lg text-left transition-colors border border-purple-100"
                  >
                     <div className="font-medium text-purple-700 text-sm">⚖️ 对账</div>
                     <div className="text-xs text-purple-600 mt-1">核心功能</div>
                  </button>
               </div>
            </div>

            {/* 所有主题列表 */}
            <div className="bg-white rounded-lg border border-gray-200 p-3">
               <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 pl-1">📚 所有主题</p>
               <div className="space-y-1">
                  {HELP_TOPICS.map((topic) => (
                     <button
                       key={topic.key}
                       onClick={() => openHelp(topic.key)}
                       className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-orange-50 rounded-lg group transition-all border border-gray-100 hover:border-orange-200"
                     >
                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                           <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center border border-gray-200 group-hover:border-orange-200 transition-colors">
                              {getTopicIcon(topic.key)}
                           </div>
                           <div className="flex-1 min-w-0 text-left">
                              <div className="font-medium text-gray-700 text-sm truncate group-hover:text-orange-700 transition-colors">
                                 {topic.title}
                              </div>
                              <div className="text-xs text-gray-500 truncate">
                                 {HELP_CONTENT[topic.key]?.description || '点击查看详细帮助'}
                              </div>
                           </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-orange-400 transition-colors flex-shrink-0" />
                     </button>
                  ))}
               </div>
            </div>

            {/* 使用提示 */}
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded">
               <div className="flex items-start space-x-2">
                  <Info className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div className="text-xs text-yellow-800">
                     <p className="font-medium mb-1">💡 使用提示</p>
                     <ul className="list-disc pl-4 space-y-1">
                        <li>点击页面右上角"❓"查看当前页帮助</li>
                        <li>使用快捷键 Ctrl+H 打开帮助中心</li>
                        <li>按 Esc 键可快速关闭帮助</li>
                     </ul>
                  </div>
               </div>
            </div>
         </div>
       );
    }

    const topic = HELP_CONTENT[currentTopic];
    return (
       <div className="animate-in slide-in-from-right duration-300 h-full flex flex-col">
          {/* 返回按钮 */}
          <button
            onClick={() => openHelp('index')}
            className="mb-3 text-sm text-gray-600 hover:text-blue-600 flex items-center transition-colors py-2 px-2 rounded hover:bg-blue-50"
          >
             <ArrowLeft className="w-4 h-4 mr-1" />
             返回帮助中心
          </button>

          {/* 标题和描述 */}
          {topic?.description && (
             <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                <p className="text-sm text-blue-800">{topic.description}</p>
             </div>
          )}

          {/* 内容区域 */}
          <div className="flex-1 overflow-y-auto pr-2 pb-4">
             {topic ? (
                <div className="space-y-1">
                   {topic.content}
                </div>
             ) : (
                <div className="flex flex-col items-center justify-center py-12 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                   <HelpCircle className="w-12 h-12 mb-3 opacity-50" />
                   <p className="text-sm">暂无该模块的帮助文档</p>
                </div>
             )}
          </div>

          {/* 底部提示 */}
          <div className="mt-3 pt-3 border-t border-gray-200 text-xs text-gray-500 flex items-center justify-between">
             <span>按 Esc 键关闭</span>
             <span className="flex items-center space-x-1">
                <span>如有问题请联系技术支持</span>
             </span>
          </div>
       </div>
    );
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={closeHelp}
      title={getTitle()}
      width="max-w-2xl"
    >
       {renderContent()}
    </Drawer>
  );
};