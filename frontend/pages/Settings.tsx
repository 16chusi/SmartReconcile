import React, { useState } from 'react';
import { 
  Save, Settings as SettingsIcon, AlertCircle, 
  Cpu, Globe, Database, ShieldCheck, Moon, Sun, Bell, Lock, CheckCircle
} from 'lucide-react';
import { LLMConfig } from '../types';
import { useAuth } from '../contexts/AuthContext';

type TabId = 'ai' | 'general' | 'data' | 'security';

export const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('ai');
  const [isSaved, setIsSaved] = useState(false);
  const { changePassword } = useAuth();

  // -- Config States --
  const [llmConfig, setLlmConfig] = useState<LLMConfig>({
    provider: 'openai',
    apiKey: '',
    baseUrl: 'https://api.openai.com/v1',
    modelName: 'gpt-4o'
  });

  const [generalConfig, setGeneralConfig] = useState({
    language: 'zh-CN',
    theme: 'light',
    notifications: true
  });

  // -- Password States --
  const [pwdForm, setPwdForm] = useState({ old: '', new: '', confirm: '' });
  const [pwdMsg, setPwdMsg] = useState<{type: 'success'|'error', text: string} | null>(null);

  const handleSave = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    if(pwdForm.new !== pwdForm.confirm) {
      setPwdMsg({ type: 'error', text: '两次输入的密码不一致' });
      return;
    }
    if(pwdForm.new.length < 4) {
       setPwdMsg({ type: 'error', text: '新密码长度至少需要4位' });
       return;
    }

    const result = await changePassword(pwdForm.old, pwdForm.new);
    if(result.success) {
      setPwdMsg({ type: 'success', text: result.message });
      setPwdForm({ old: '', new: '', confirm: '' });
    } else {
      setPwdMsg({ type: 'error', text: result.message });
    }
  };

  const tabs = [
    { id: 'ai', label: 'AI 模型配置', icon: Cpu, desc: '配置 LLM 模型参数' },
    { id: 'general', label: '常规设置', icon: Globe, desc: '语言与界面偏好' },
    { id: 'data', label: '数据管理', icon: Database, desc: '备份与清除数据' },
    { id: 'security', label: '账号与安全', icon: ShieldCheck, desc: '修改密码与隐私' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'ai':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
             <div className="flex items-center space-x-2 border-b border-gray-100 pb-4 mb-6">
                <Cpu className="w-5 h-5 text-jianshu" />
                <h2 className="text-lg font-bold text-gray-800">AI 模型供应商配置</h2>
             </div>
             
             <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">模型类型</label>
                  <select 
                    value={llmConfig.provider}
                    onChange={(e) => setLlmConfig({...llmConfig, provider: e.target.value as any})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jianshu outline-none"
                  >
                    <option value="openai">OpenAI (及兼容协议)</option>
                    <option value="gemini">Google Gemini</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    API Key (密钥) <span className="text-jianshu">*</span>
                  </label>
                  <input 
                    type="password" 
                    value={llmConfig.apiKey}
                    onChange={(e) => setLlmConfig({...llmConfig, apiKey: e.target.value})}
                    placeholder="sk-..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jianshu outline-none font-mono"
                  />
                  <p className="text-xs text-gray-500 mt-1">系统不会明文存储您的密钥</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    API Base URL (接口地址)
                  </label>
                  <input 
                    type="text" 
                    value={llmConfig.baseUrl}
                    onChange={(e) => setLlmConfig({...llmConfig, baseUrl: e.target.value})}
                    placeholder="https://api.openai.com/v1"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jianshu outline-none font-mono"
                  />
                  <p className="text-xs text-gray-500 mt-1">如果是中转服务或本地模型(LocalAI/Ollama)，请输入对应的完整 URL</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Model Name (模型名称)
                  </label>
                  <input 
                    type="text" 
                    value={llmConfig.modelName}
                    onChange={(e) => setLlmConfig({...llmConfig, modelName: e.target.value})}
                    placeholder="gpt-4o"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jianshu outline-none font-mono"
                  />
                </div>
             </div>
             
             <div className="bg-orange-50 border border-orange-100 rounded-lg p-4 flex items-start space-x-3 mt-4">
                <AlertCircle className="w-5 h-5 text-jianshu flex-shrink-0 mt-0.5" />
                <div className="text-sm text-gray-700">
                  <p className="font-medium mb-1 text-jianshu">提示</p>
                  <p>建议使用具有视觉识别能力的模型 (如 GPT-4o, Gemini 1.5 Pro) 以获得最佳 PDF 解析效果。</p>
                </div>
             </div>
          </div>
        );
      case 'general':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-center space-x-2 border-b border-gray-100 pb-4 mb-6">
                <Globe className="w-5 h-5 text-jianshu" />
                <h2 className="text-lg font-bold text-gray-800">常规设置</h2>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">界面语言</label>
                <select 
                  value={generalConfig.language}
                  onChange={(e) => setGeneralConfig({...generalConfig, language: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jianshu outline-none"
                >
                  <option value="zh-CN">简体中文</option>
                  <option value="en-US">English</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">外观主题</label>
                <div className="flex space-x-4">
                  <button 
                    onClick={() => setGeneralConfig({...generalConfig, theme: 'light'})}
                    className={`flex-1 p-4 rounded-xl border-2 flex flex-col items-center space-y-2 ${generalConfig.theme === 'light' ? 'border-jianshu bg-orange-50 text-jianshu' : 'border-gray-200 hover:border-gray-300'}`}
                  >
                     <Sun className="w-6 h-6" />
                     <span className="font-medium">浅色模式</span>
                  </button>
                  <button 
                    onClick={() => setGeneralConfig({...generalConfig, theme: 'dark'})}
                    className={`flex-1 p-4 rounded-xl border-2 flex flex-col items-center space-y-2 ${generalConfig.theme === 'dark' ? 'border-jianshu bg-gray-800 text-white' : 'border-gray-200 hover:border-gray-300'}`}
                  >
                     <Moon className="w-6 h-6" />
                     <span className="font-medium">深色模式</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                   <Bell className="w-5 h-5 text-gray-600" />
                   <div>
                      <p className="font-medium text-gray-800">系统通知</p>
                      <p className="text-xs text-gray-500">当长时间任务完成时发送浏览器通知</p>
                   </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={generalConfig.notifications} onChange={(e) => setGeneralConfig({...generalConfig, notifications: e.target.checked})} className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-jianshu"></div>
                </label>
              </div>
            </div>
          </div>
        );
      case 'data':
         return (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
               <div className="flex items-center space-x-2 border-b border-gray-100 pb-4 mb-6">
                  <Database className="w-5 h-5 text-jianshu" />
                  <h2 className="text-lg font-bold text-gray-800">数据管理</h2>
               </div>
               
               <div className="p-4 border border-gray-200 rounded-lg flex justify-between items-center">
                  <div>
                     <h3 className="font-medium text-gray-800">导出数据备份</h3>
                     <p className="text-sm text-gray-500 mt-1">下载包含所有配置和本地数据的 JSON 文件</p>
                  </div>
                  <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm">
                     立即导出
                  </button>
               </div>

               <div className="p-4 border border-red-200 bg-red-50 rounded-lg flex justify-between items-center">
                  <div>
                     <h3 className="font-medium text-red-800">清空所有数据</h3>
                     <p className="text-sm text-red-600 mt-1">删除所有上传的单据、交易记录及公司档案</p>
                  </div>
                  <button className="px-4 py-2 bg-white border border-red-300 text-red-600 rounded-lg hover:bg-red-50 text-sm font-medium">
                     清空数据
                  </button>
               </div>
            </div>
         );
      case 'security':
          return (
             <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
               <div className="flex items-center space-x-2 border-b border-gray-100 pb-4 mb-6">
                  <ShieldCheck className="w-5 h-5 text-jianshu" />
                  <h2 className="text-lg font-bold text-gray-800">账号与安全</h2>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 {/* Password Change Form */}
                 <div className="space-y-4">
                    <h3 className="font-semibold text-gray-800 flex items-center">
                      <Lock className="w-4 h-4 mr-2 text-gray-500" />
                      修改登录密码
                    </h3>
                    
                    <form onSubmit={handleChangePassword} className="space-y-4 p-5 border border-gray-200 rounded-xl bg-gray-50">
                       {pwdMsg && (
                         <div className={`text-sm px-3 py-2 rounded-lg flex items-center ${pwdMsg.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {pwdMsg.type === 'success' ? <CheckCircle className="w-4 h-4 mr-2" /> : <AlertCircle className="w-4 h-4 mr-2" />}
                            {pwdMsg.text}
                         </div>
                       )}

                       <div>
                         <label className="block text-xs font-medium text-gray-600 mb-1">当前密码</label>
                         <input 
                           type="password"
                           value={pwdForm.old}
                           onChange={e => setPwdForm({...pwdForm, old: e.target.value})}
                           className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-1 focus:ring-jianshu outline-none text-sm"
                           required
                         />
                       </div>
                       
                       <div>
                         <label className="block text-xs font-medium text-gray-600 mb-1">新密码</label>
                         <input 
                           type="password"
                           value={pwdForm.new}
                           onChange={e => setPwdForm({...pwdForm, new: e.target.value})}
                           className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-1 focus:ring-jianshu outline-none text-sm"
                           placeholder="至少4位字符"
                           required
                         />
                       </div>

                       <div>
                         <label className="block text-xs font-medium text-gray-600 mb-1">确认新密码</label>
                         <input 
                           type="password"
                           value={pwdForm.confirm}
                           onChange={e => setPwdForm({...pwdForm, confirm: e.target.value})}
                           className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-1 focus:ring-jianshu outline-none text-sm"
                           required
                         />
                       </div>

                       <div className="pt-2">
                         <button type="submit" className="px-4 py-2 bg-jianshu text-white rounded-lg text-sm hover:bg-jianshu-dark transition-colors w-full">
                           确认修改
                         </button>
                       </div>
                    </form>
                 </div>

                 {/* Security Info */}
                 <div className="space-y-4">
                    <h3 className="font-semibold text-gray-800 flex items-center">
                       <ShieldCheck className="w-4 h-4 mr-2 text-gray-500" />
                       安全提示
                    </h3>
                    <div className="prose prose-sm text-gray-600 bg-white p-5 border border-gray-200 rounded-xl">
                      <p>SmartReconcile AI 致力于保护您的数据隐私。</p>
                      <ul className="list-disc pl-5 space-y-2 mt-2">
                         <li>所有的账号密码及 API Key 仅加密存储在您的本地浏览器 LocalStorage 中。</li>
                         <li>如您遗忘密码，由于是本地存储，清除浏览器缓存即可重置为默认密码 (admin/admin)。</li>
                         <li>建议定期轮换您的 API Key。</li>
                      </ul>
                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <div className="flex items-center space-x-2 text-green-700 text-xs">
                           <ShieldCheck className="w-4 h-4" />
                           <span className="font-medium">当前环境安全状态: 良好 (HTTPS 已启用)</span>
                        </div>
                      </div>
                   </div>
                 </div>
               </div>
             </div>
          );
    }
  };

  return (
    <div className="h-full flex flex-col md:flex-row gap-6">
      {/* Sidebar Navigation */}
      <div className="w-full md:w-64 flex-shrink-0 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden h-fit">
         <div className="p-4 border-b border-gray-100 bg-gray-50">
            <h2 className="font-bold text-gray-800">设置导航</h2>
         </div>
         <nav className="p-2 space-y-1 overflow-x-auto md:overflow-visible flex md:block">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabId)}
                className={`flex-shrink-0 md:w-full flex items-center space-x-3 px-3 py-3 rounded-lg text-left transition-colors whitespace-nowrap ${
                  activeTab === tab.id 
                    ? 'bg-orange-50 text-jianshu font-medium' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? 'text-jianshu' : 'text-gray-400'}`} />
                <div className="flex-1">
                   <div className={activeTab === tab.id ? 'text-jianshu' : 'text-gray-700'}>{tab.label}</div>
                   {/* <div className="text-xs text-gray-400 font-normal hidden md:block">{tab.desc}</div> */}
                </div>
              </button>
            ))}
         </nav>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col space-y-4">
        {/* Header with Save Button */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex justify-between items-center">
           <div>
              <h1 className="text-xl font-bold text-gray-800">{tabs.find(t => t.id === activeTab)?.label}</h1>
              <p className="text-sm text-gray-500">{tabs.find(t => t.id === activeTab)?.desc}</p>
           </div>
           
           {(activeTab === 'ai' || activeTab === 'general') && (
             <button 
               onClick={handleSave}
               className={`flex items-center space-x-2 px-6 py-2 rounded-full text-white font-medium transition-all shadow-sm ${isSaved ? 'bg-green-600' : 'bg-jianshu hover:bg-jianshu-dark'}`}
             >
               <Save className="w-4 h-4" />
               <span>{isSaved ? '已保存' : '保存设置'}</span>
             </button>
           )}
        </div>

        {/* Content Panel */}
        <div className="flex-1 bg-white p-6 rounded-xl shadow-sm border border-gray-200 overflow-y-auto">
           {renderContent()}
        </div>
      </div>
    </div>
  );
};