import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Download, Plus, Search, FileSpreadsheet, Loader2, Save,
  Calendar, DollarSign, User, AlertCircle, Building2, Check
} from 'lucide-react';
import { MOCK_BILLING_DATA, MOCK_COMPANIES } from '../services/mockData';
import { Drawer } from '../components/ui/Drawer';
import { MonthlySummary, Company } from '../types';
import { ShowMessageDialog } from '../wailsjs/go/main/App';
import { useHelp } from '../contexts/HelpContext';
import { IconButton, Tooltip } from '@mui/material';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

export const Billing: React.FC = () => {
  const [data, setData] = useState<MonthlySummary[]>(MOCK_BILLING_DATA);
  const [companies, setCompanies] = useState<Company[]>(MOCK_COMPANIES);
  const [searchQuery, setSearchQuery] = useState('');
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const { openHelp } = useHelp();

  // Drawer States
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isManualEntryOpen, setIsManualEntryOpen] = useState(false);
  
  // Manual Entry Form State
  const [manualForm, setManualForm] = useState({
    date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
    amount: '',
    payer: '', // This will store the Company Name
    description: ''
  });

  // Company Autocomplete State
  const [showCompanySuggestions, setShowCompanySuggestions] = useState(false);
  const companyInputRef = useRef<HTMLDivElement>(null);

  // Filter Data based on Company Name and Year
  const filteredData = useMemo(() => {
    return data.filter(item => 
      item.year === year && 
      item.companyName.includes(searchQuery)
    );
  }, [data, year, searchQuery]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (companyInputRef.current && !companyInputRef.current.contains(event.target as Node)) {
        setShowCompanySuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtered companies for autocomplete
  const filteredCompanySuggestions = useMemo(() => {
    return companies.filter(c => 
      c.name.toLowerCase().includes(manualForm.payer.toLowerCase())
    );
  }, [companies, manualForm.payer]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadStep('analyzing');
      setTimeout(() => {
        setUploadStep('complete');
      }, 2000);
    }
  };

  const handleConfirmImport = async () => {
    setIsImportOpen(false);
    setUploadStep('upload');
    await ShowMessageDialog('导入成功', '消费单据导入成功，未知公司已自动创建并更新至列表', 'info');
  };

  const handleSaveManualEntry = async () => {
    if (!manualForm.payer || !manualForm.amount || !manualForm.date) {
      await ShowMessageDialog('提示', '请填写必填项', 'warning');
      return;
    }

    // Check if company exists, if not, auto create
    const existingCompany = companies.find(c => c.name === manualForm.payer);
    if (!existingCompany) {
      const newCompany: Company = {
        id: `c${Date.now()}`,
        name: manualForm.payer,
        createdAt: new Date().toISOString().split('T')[0]
      };
      setCompanies([...companies, newCompany]);
      await ShowMessageDialog('提示', `新公司 "${manualForm.payer}" 已自动创建`, 'info');
    }

    await ShowMessageDialog('保存成功', '新增记录已保存', 'info');
    setIsManualEntryOpen(false);
    // Reset form
    setManualForm({
      date: new Date().toISOString().split('T')[0],
      amount: '',
      payer: '',
      description: ''
    });
  };

  const [uploadStep, setUploadStep] = useState<'upload' | 'analyzing' | 'complete'>('upload');
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div className="h-full flex flex-col space-y-4">
       {/* Top Bar */}
       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
         <div>
            <h1 className="text-2xl font-bold text-gray-800">实扣停车费</h1>
            <p className="text-sm text-gray-500 mt-1">查看和管理各企业每月的实际消费扣费情况</p>
         </div>
         
         <div className="flex items-center space-x-3 w-full sm:w-auto">
            {/* Search */}
            <div className="relative flex-1 sm:flex-initial">
               <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
               <input 
                 type="text" 
                 placeholder="搜索企业名称..." 
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full sm:w-64"
               />
            </div>

            {/* Year Filter */}
            <div className="flex border border-gray-300 rounded-lg overflow-hidden bg-white">
                <span className="px-3 py-2 bg-gray-50 text-gray-500 text-sm border-r border-gray-200">年份</span>
                <select 
                  value={year} 
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="px-3 py-2 text-sm text-gray-700 outline-none cursor-pointer"
                >
                  <option value={2026}>2026年</option>
                  <option value={2025}>2025年</option>
                  <option value={2024}>2024年</option>
                </select>
            </div>

            {/* Actions */}
            <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600" title="导出Excel">
               <Download className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsImportOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>导入单据</span>
            </button>

            <Tooltip title="查看帮助">
              <IconButton onClick={() => openHelp('billing')} color="primary" size="small">
                <HelpOutlineIcon />
              </IconButton>
            </Tooltip>

            <button
                onClick={() => setIsManualEntryOpen(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium shadow-sm whitespace-nowrap"
            >
                <Plus className="w-4 h-4" />
                <span>新增记录</span>
            </button>
         </div>
       </div>

       {/* Matrix Table */}
       <div className="flex-1 bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col shadow-sm">
         <div className="overflow-auto flex-1 scrollbar-default">
           <table className="min-w-max w-full text-sm text-left border-collapse">
             <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
               <tr>
                 <th className="sticky left-0 z-20 bg-gray-50 px-4 py-3 border-r border-gray-200 w-16 text-center">序号</th>
                 <th className="sticky left-16 z-20 bg-gray-50 px-6 py-3 border-r border-gray-200 min-w-[240px]">企业名称</th>
                 {months.map(m => (
                   <th key={m} className="px-4 py-3 border-r border-gray-100 min-w-[100px] text-right">{m}月扣费</th>
                 ))}
                 <th className="px-6 py-3 border-r border-gray-200 min-w-[120px] text-right bg-blue-50/50 font-bold text-gray-800">合计</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-gray-100">
               {filteredData.map((item, index) => (
                 <tr key={item.id} className="hover:bg-blue-50/30 transition-colors group">
                   <td className="sticky left-0 z-10 bg-white group-hover:bg-blue-50/30 px-4 py-3 border-r border-gray-200 text-gray-500 font-mono text-center">
                     {index + 1}
                   </td>
                   <td className="sticky left-16 z-10 bg-white group-hover:bg-blue-50/30 px-6 py-3 border-r border-gray-200 font-medium text-gray-800">
                     {item.companyName}
                   </td>
                   {months.map(m => (
                     <td key={m} className="px-4 py-3 text-right border-r border-gray-100 text-gray-600">
                       {item.data[m] !== undefined 
                         ? item.data[m].toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) 
                         : ''}
                     </td>
                   ))}
                   <td className="px-6 py-3 text-right border-r border-gray-200 font-bold text-gray-900 bg-blue-50/10">
                     {item.total.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                   </td>
                 </tr>
               ))}
               {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={15} className="py-12 text-center text-gray-500">
                       暂无 {year} 年的消费数据
                    </td>
                  </tr>
               )}
             </tbody>
           </table>
         </div>
         <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex justify-between items-center text-xs text-gray-500">
           <span>共 {filteredData.length} 家企业</span>
           <div className="font-medium text-gray-700">
              总计: ¥ {filteredData.reduce((sum, item) => sum + item.total, 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
           </div>
         </div>
       </div>

       {/* Import Drawer */}
       <Drawer
         isOpen={isImportOpen}
         onClose={() => setIsImportOpen(false)}
         title="导入消费单据"
         width="max-w-xl"
       >
         <div className="space-y-6">
            {uploadStep === 'upload' && (
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-10 flex flex-col items-center justify-center space-y-4 hover:border-blue-500 hover:bg-blue-50 transition-all bg-gray-50 cursor-pointer relative">
                <input 
                  type="file" 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  accept=".xls,.xlsx,.csv,.pdf"
                  onChange={handleFileUpload}
                />
                <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                  <FileSpreadsheet className="w-8 h-8" />
                </div>
                <div className="text-center">
                  <h3 className="text-lg font-medium text-gray-900">点击上传消费明细表</h3>
                  <p className="text-sm text-gray-500 mt-1">支持 Excel 或 PDF 格式</p>
                </div>
              </div>
            )}

            {uploadStep === 'analyzing' && (
              <div className="flex flex-col items-center justify-center py-20 space-y-6">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
                <div className="text-center space-y-2">
                  <h3 className="text-lg font-medium text-gray-900">正在解析数据...</h3>
                  <p className="text-sm text-gray-500">系统正在提取企业名称和消费金额</p>
                </div>
              </div>
            )}

            {uploadStep === 'complete' && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start space-x-3">
                  <div className="p-1 bg-green-100 rounded-full">
                     <Save className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-green-800">解析完成</h4>
                    <p className="text-sm text-green-700 mt-1">成功识别 12 家企业的消费记录，合计金额 ¥ 128,531.20。未录入系统的公司将自动创建档案。</p>
                  </div>
                </div>
                <div className="flex justify-end space-x-3">
                  <button onClick={() => setUploadStep('upload')} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm">重新上传</button>
                  <button onClick={handleConfirmImport} className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg text-sm">确认入库</button>
                </div>
              </div>
            )}
         </div>
       </Drawer>

       {/* Manual Entry Drawer with Smart Company Selector */}
       <Drawer
         isOpen={isManualEntryOpen}
         onClose={() => setIsManualEntryOpen(false)}
         title="新增消费记录"
         width="max-w-md"
       >
         <div className="space-y-6">
            <div className="bg-blue-50 p-4 rounded-lg flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-700">
                   <p className="font-semibold">提示</p>
                   <p className="mt-1">您可以直接选择现有公司，或输入新名称自动创建公司档案。</p>
                </div>
            </div>

            <div className="space-y-4">
                <div className="relative" ref={companyInputRef}>
                   <label className="block text-sm font-medium text-gray-700 mb-1">
                      企业名称 <span className="text-red-500">*</span>
                   </label>
                   <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input 
                         type="text" 
                         placeholder="输入公司名称"
                         className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                         value={manualForm.payer}
                         onChange={e => {
                             setManualForm({...manualForm, payer: e.target.value});
                             setShowCompanySuggestions(true);
                         }}
                         onFocus={() => setShowCompanySuggestions(true)}
                      />
                   </div>
                   
                   {/* Autocomplete Dropdown */}
                   {showCompanySuggestions && manualForm.payer && (
                     <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                        {filteredCompanySuggestions.length > 0 ? (
                           filteredCompanySuggestions.map(company => (
                              <div 
                                key={company.id}
                                className="px-4 py-2 hover:bg-blue-50 cursor-pointer flex justify-between items-center group"
                                onClick={() => {
                                    setManualForm({...manualForm, payer: company.name});
                                    setShowCompanySuggestions(false);
                                }}
                              >
                                 <span className="text-sm text-gray-700 group-hover:text-blue-700">{company.name}</span>
                              </div>
                           ))
                        ) : (
                           <div className="px-4 py-3 text-sm text-gray-500 bg-gray-50">
                              <span className="flex items-center text-blue-600 font-medium">
                                 <Plus className="w-3 h-3 mr-1" />
                                 将自动创建新公司
                              </span>
                           </div>
                        )}
                     </div>
                   )}
                </div>

                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">
                      日期 (确定月份) <span className="text-red-500">*</span>
                   </label>
                   <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input 
                         type="date" 
                         className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                         value={manualForm.date}
                         onChange={e => setManualForm({...manualForm, date: e.target.value})}
                      />
                   </div>
                </div>

                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">
                      扣费金额 (¥) <span className="text-red-500">*</span>
                   </label>
                   <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input 
                         type="number" 
                         placeholder="0.00"
                         className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-mono"
                         value={manualForm.amount}
                         onChange={e => setManualForm({...manualForm, amount: e.target.value})}
                      />
                   </div>
                </div>

                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">
                      备注
                   </label>
                   <textarea 
                      rows={3}
                      placeholder="选填..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                      value={manualForm.description}
                      onChange={e => setManualForm({...manualForm, description: e.target.value})}
                   />
                </div>
            </div>

            <div className="pt-4 border-t border-gray-100 flex justify-end space-x-3">
               <button 
                 onClick={() => setIsManualEntryOpen(false)}
                 className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium"
               >
                 取消
               </button>
               <button 
                 onClick={handleSaveManualEntry}
                 className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium shadow-sm"
               >
                 <Save className="w-4 h-4" />
                 <span>保存</span>
               </button>
            </div>
         </div>
       </Drawer>
    </div>
  );
};