import React from 'react';
import { Drawer } from './ui/Drawer';
import { useHelp } from '../contexts/HelpContext';
import { HELP_CONTENT } from '../services/helpData';
import { ChevronRight, BookOpen, HelpCircle, ArrowLeft } from 'lucide-react';

export const HelpDrawer: React.FC = () => {
  const { isOpen, closeHelp, currentTopic, openHelp } = useHelp();

  // Helper to get title safely
  const getTitle = () => {
     if (currentTopic === 'index') return '帮助中心';
     return HELP_CONTENT[currentTopic]?.title || '帮助文档';
  };

  const renderContent = () => {
    if (currentTopic === 'index') {
       return (
         <div className="space-y-2 animate-in slide-in-from-right duration-300">
            <div className="p-4 bg-orange-50 rounded-lg mb-6 flex items-start space-x-3">
               <HelpCircle className="w-6 h-6 text-jianshu flex-shrink-0" />
               <div className="text-sm text-gray-700">
                  <p className="font-bold text-gray-900 mb-1">欢迎使用帮助中心</p>
                  <p>这里汇总了 SmartReconcile AI 各个模块的操作指南。点击下方列表查看详细说明。</p>
               </div>
            </div>

            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 pl-2">所有主题</p>
            {Object.entries(HELP_CONTENT).map(([key, topic]) => {
               if (key === 'index') return null;
               return (
                 <button
                   key={key}
                   onClick={() => openHelp(key)}
                   className="w-full flex items-center justify-between p-4 bg-white hover:bg-orange-50 rounded-xl group transition-all border border-gray-100 hover:border-orange-200 shadow-sm hover:shadow-md mb-2"
                 >
                    <div className="flex items-center space-x-3">
                       <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-white transition-colors">
                          <BookOpen className="w-5 h-5 text-gray-400 group-hover:text-jianshu" />
                       </div>
                       <span className="font-medium text-gray-700 group-hover:text-jianshu transition-colors">{topic.title}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-jianshu" />
                 </button>
               )
            })}
         </div>
       );
    }

    const topic = HELP_CONTENT[currentTopic];
    return (
       <div className="animate-in slide-in-from-right duration-300 h-full flex flex-col">
          <button 
            onClick={() => openHelp('index')}
            className="mb-4 text-sm text-gray-500 hover:text-jianshu flex items-center transition-colors py-2"
          >
             <ArrowLeft className="w-4 h-4 mr-1" />
             返回全部主题
          </button>
          
          <div className="prose prose-orange prose-sm max-w-none flex-1 overflow-y-auto pr-2">
             {topic ? topic.content : (
                <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                   <HelpCircle className="w-10 h-10 mb-2 opacity-50" />
                   <p>暂无该模块的帮助文档。</p>
                </div>
             )}
          </div>
       </div>
    );
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={closeHelp}
      title={getTitle()}
      width="max-w-md"
    >
       {renderContent()}
    </Drawer>
  );
};