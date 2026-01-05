import React, { useState, useMemo } from 'react';
import { 
  Download, Plus, Trash2, Search, FileSpreadsheet, Eye, 
  Loader2, AlertCircle, FileText, CheckSquare, Square
} from 'lucide-react';
import { MOCK_TRANSACTIONS, MOCK_BILLING_DATA, MOCK_COMPANIES, MOCK_PDF_TRANSACTIONS, MOCK_FILES } from '../services/mockData';
import { Drawer } from '../components/ui/Drawer';
import { MonthlySummary } from '../types';

export const StatementList: React.FC = () => {
  const [year, setYear] = useState<number>(2025);
  const [searchQuery, setSearchQuery] = useState('');
  
  // View Configuration State
  const [viewConfig, setViewConfig] = useState({
    showPrepaid: true,
    showConsumption: true,
    showBalance: true
  });

  // Drawer States
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);

  // Import Process States
  const [uploadStep, setUploadStep] = useState<'upload' | 'analyzing' | 'review'>('upload');
  
  // Helper to generate mock initial balance based on company name
  const getInitialBalance = (name: string) => name.length * 5000 + 2000;

  // Process Data: Join Companies + Transactions (Prepaid) + Billing (Consumption)
  const processedData = useMemo(() => {
    // 1. Filter Companies
    const companies = MOCK_COMPANIES.filter(c => 
      c.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return companies.map(company => {
      let currentBalance = getInitialBalance(company.name); // Start with mock opening balance
      const monthlyData: Record<number, { prepaid: number, consumption: number, balance: number }> = {};
      let totalPrepaid = 0;
      let totalConsumption = 0;

      for (let m = 1; m <= 12; m++) {
         // Aggregate Prepaid (Credit Transactions)
         const prepaid = MOCK_TRANSACTIONS
            .filter(t => {
                const d = new Date(t.date);
                return t.oppositeAccountName === company.name && 
                       d.getFullYear() === year && 
                       d.getMonth() + 1 === m &&
                       t.direction === 'credit';
            })
            .reduce((sum, t) => sum + t.amount, 0);

         // Aggregate Consumption (Billing Data)
         const billingRecord = MOCK_BILLING_DATA.find(b => b.companyName === company.name && b.year === year);
         const consumption = billingRecord ? (billingRecord.data[m] || 0) : 0;

         // Calculate Running Balance
         currentBalance = currentBalance + prepaid - consumption;

         monthlyData[m] = {
           prepaid,
           consumption,
           balance: currentBalance
         };

         totalPrepaid += prepaid;
         totalConsumption += consumption;
      }

      return {
        id: company.id,
        companyName: company.name,
        monthlyData,
        totalPrepaid,
        totalConsumption,
        closingBalance: currentBalance
      };
    });
  }, [searchQuery, year]);

  const handleDelete = (id: string) => {
    if (window.confirm('确定要隐藏该公司的对账视图吗？')) {
      // In a real app, this would hide the company or delete relation
      alert("操作成功 (模拟)");
    }
  };

  const handleExport = () => {
    const fields = [];
    if(viewConfig.showPrepaid) fields.push('预缴费用');
    if(viewConfig.showConsumption) fields.push('消费金额');
    if(viewConfig.showBalance) fields.push('账户余额');
    
    if (fields.length === 0) {
        alert("请至少选择一个要导出的字段");
        return;
    }
    alert(`正在导出 ${year} 年对账单 Excel...\n包含字段: ${fields.join(', ')}`);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadStep('analyzing');
      setTimeout(() => {
        setUploadStep('review');
      }, 2000);
    }
  };

  const handleConfirmImport = () => {
    setIsImportOpen(false);
    setUploadStep('upload');
    alert("单据已成功识别并合并到对账表中");
  };

  // Helper component for checkbox
  const ViewToggle = ({ label, checked, onChange, colorClass }: any) => (
      <div 
        onClick={onChange}
        className="flex items-center space-x-1.5 cursor-pointer select-none hover:bg-gray-100 px-2 py-1 rounded transition-colors"
      >
          <div className={`relative flex items-center justify-center w-4 h-4 border rounded ${checked ? 'bg-white border-transparent' : 'border-gray-400 bg-white'}`}>
              {checked ? (
                  <CheckSquare className={`w-4 h-4 ${colorClass}`} />
              ) : (
                  <Square className="w-4 h-4 text-gray-300" />
              )}
          </div>
          <span className={`text-sm font-medium ${checked ? 'text-gray-700' : 'text-gray-400'}`}>{label}</span>
      </div>
  );

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Header Actions */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center space-y-4 xl:space-y-0">
        <div>
            <h1 className="text-2xl font-bold text-gray-800">对账管理</h1>
            <p className="text-sm text-gray-500 mt-1">综合展示企业各月预缴、消费及余额变动情况</p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-3 w-full xl:w-auto">
          {/* View Toggles */}
          <div className="flex items-center space-x-1 bg-white p-1.5 rounded-lg border border-gray-200 shadow-sm">
              <span className="text-xs text-gray-400 font-medium px-2">显示:</span>
              <ViewToggle 
                  label="消费" 
                  checked={viewConfig.showConsumption} 
                  onChange={() => setViewConfig(p => ({...p, showConsumption: !p.showConsumption}))} 
                  colorClass="text-blue-600"
              />
              <div className="w-px h-4 bg-gray-200 mx-1"></div>
              <ViewToggle 
                  label="预缴" 
                  checked={viewConfig.showPrepaid} 
                  onChange={() => setViewConfig(p => ({...p, showPrepaid: !p.showPrepaid}))} 
                  colorClass="text-green-600"
              />
              <div className="w-px h-4 bg-gray-200 mx-1"></div>
              <ViewToggle 
                  label="余额" 
                  checked={viewConfig.showBalance} 
                  onChange={() => setViewConfig(p => ({...p, showBalance: !p.showBalance}))} 
                  colorClass="text-gray-800"
              />
          </div>

          <div className="flex items-center space-x-3 flex-1 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input 
                type="text" 
                placeholder="搜索公司..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-jianshu outline-none w-full sm:w-48 bg-white"
                />
            </div>
            
            <select 
                value={year} 
                onChange={(e) => setYear(Number(e.target.value))}
                className="px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 outline-none cursor-pointer hover:border-jianshu transition-colors"
            >
                <option value={2026}>2026年</option>
                <option value={2025}>2025年</option>
                <option value={2024}>2024年</option>
            </select>

            <button 
                onClick={handleExport}
                className="p-2 bg-white border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
                title="导出Excel"
            >
                <Download className="w-4 h-4" />
            </button>
            
            <button 
                onClick={() => setIsImportOpen(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-jianshu text-white rounded-lg hover:bg-jianshu-dark text-sm font-medium shadow-sm transition-colors whitespace-nowrap"
            >
                <Plus className="w-4 h-4" />
                <span>导入票据</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="flex-1 bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col shadow-sm">
        <div className="overflow-auto flex-1 scrollbar-default">
          <table className="min-w-max w-full text-xs text-left border-collapse">
            <thead className="bg-[#fcfcfc] text-gray-600 font-medium border-b border-gray-200">
              <tr>
                <th className="sticky left-0 z-20 bg-[#fcfcfc] px-4 py-3 border-r border-gray-100 w-12 text-center">#</th>
                <th className="sticky left-12 z-20 bg-[#fcfcfc] px-4 py-3 border-r border-gray-100 min-w-[200px]">公司名称</th>
                {Array.from({length: 12}, (_, i) => i + 1).map(m => (
                  <th key={m} className="px-2 py-3 border-r border-gray-100 min-w-[100px] text-center font-normal">{m}月</th>
                ))}
                <th className="px-4 py-3 border-r border-gray-100 min-w-[120px] text-right bg-orange-50 font-bold text-gray-800">年度合计</th>
                <th className="sticky right-0 z-20 bg-[#fcfcfc] px-4 py-3 border-l border-gray-100 text-center w-20">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {processedData.map((item, index) => (
                <tr key={item.id} className="hover:bg-orange-50/30 transition-colors group">
                  <td className="sticky left-0 z-10 bg-white group-hover:bg-orange-50/30 px-4 py-3 border-r border-gray-100 text-gray-400 font-mono text-center">
                    {index + 1}
                  </td>
                  <td 
                    className="sticky left-12 z-10 bg-white group-hover:bg-orange-50/30 px-4 py-3 border-r border-gray-100 font-medium text-gray-800 cursor-pointer hover:text-jianshu"
                    onClick={() => {
                      setSelectedCompanyId(item.id);
                      setIsDetailOpen(true);
                    }}
                  >
                    <div className="line-clamp-2" title={item.companyName}>{item.companyName}</div>
                  </td>
                  
                  {/* Monthly Data Cells */}
                  {Array.from({length: 12}, (_, i) => i + 1).map(m => {
                      const mData = item.monthlyData[m];
                      return (
                        <td key={m} className="px-2 py-2 border-r border-gray-100 text-right align-top">
                           <div className="flex flex-col space-y-1">
                               {viewConfig.showConsumption && (
                                   <div className="text-blue-600" title="消费">
                                       {mData.consumption > 0 ? `-${mData.consumption.toLocaleString(undefined, {maximumFractionDigits: 0})}` : '-'}
                                   </div>
                               )}
                               {viewConfig.showPrepaid && (
                                   <div className="text-green-600" title="预缴">
                                       {mData.prepaid > 0 ? `+${mData.prepaid.toLocaleString(undefined, {maximumFractionDigits: 0})}` : '-'}
                                   </div>
                               )}
                               {viewConfig.showBalance && (
                                   <div className={`font-bold ${viewConfig.showConsumption || viewConfig.showPrepaid ? 'border-t border-gray-100 pt-1 mt-1' : ''} ${mData.balance < 0 ? 'text-red-600' : 'text-gray-800'}`} title="余额">
                                       {mData.balance.toLocaleString(undefined, {maximumFractionDigits: 0})}
                                   </div>
                               )}
                               {!viewConfig.showConsumption && !viewConfig.showPrepaid && !viewConfig.showBalance && (
                                   <span className="text-gray-300">-</span>
                               )}
                           </div>
                        </td>
                      );
                  })}

                  {/* Totals Column */}
                  <td className="px-4 py-3 text-right border-r border-gray-100 bg-orange-50/10 align-top">
                       <div className="flex flex-col space-y-1">
                           {viewConfig.showConsumption && (
                               <div className="text-blue-700 font-medium" title="年度总消费">
                                   -{item.totalConsumption.toLocaleString(undefined, {maximumFractionDigits: 0})}
                               </div>
                           )}
                           {viewConfig.showPrepaid && (
                               <div className="text-green-700 font-medium" title="年度总预缴">
                                   +{item.totalPrepaid.toLocaleString(undefined, {maximumFractionDigits: 0})}
                               </div>
                           )}
                           {viewConfig.showBalance && (
                               <div className={`font-bold text-gray-900 ${viewConfig.showConsumption || viewConfig.showPrepaid ? 'border-t border-gray-200 pt-1 mt-1' : ''}`} title="期末余额">
                                   {item.closingBalance.toLocaleString(undefined, {maximumFractionDigits: 0})}
                               </div>
                           )}
                       </div>
                  </td>

                  <td className="sticky right-0 z-10 bg-white group-hover:bg-orange-50/30 px-4 py-3 border-l border-gray-100 text-center align-middle">
                    <div className="flex justify-center items-center space-x-1">
                      <button 
                        onClick={() => {
                          setSelectedCompanyId(item.id);
                          setIsDetailOpen(true);
                        }}
                        className="p-1.5 text-gray-400 hover:text-jianshu hover:bg-orange-50 rounded transition-colors" 
                        title="查看详情"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors" 
                        title="隐藏"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {processedData.length === 0 && (
                  <tr>
                      <td colSpan={15} className="py-20 text-center text-gray-500">
                          没有找到符合条件的公司记录
                      </td>
                  </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="bg-gray-50 px-6 py-2 border-t border-gray-200 flex justify-between items-center text-xs text-gray-400">
          <span>共 {processedData.length} 家公司</span>
          <span>单位: 元 (¥)</span>
        </div>
      </div>

      {/* Import Drawer */}
      <Drawer 
        isOpen={isImportOpen} 
        onClose={() => setIsImportOpen(false)} 
        title="导入银行对账单"
        width="max-w-2xl"
      >
        <div className="space-y-6">
          {uploadStep === 'upload' && (
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-10 flex flex-col items-center justify-center space-y-4 hover:border-jianshu hover:bg-orange-50 transition-all bg-gray-50 cursor-pointer relative">
              <input 
                type="file" 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleFileUpload}
              />
              <div className="w-16 h-16 bg-orange-100 text-jianshu rounded-full flex items-center justify-center">
                <FileSpreadsheet className="w-8 h-8" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-medium text-gray-900">点击上传或拖拽文件到此处</h3>
                <p className="text-sm text-gray-500 mt-1">支持 PDF, JPG, PNG 格式的银行对账单</p>
              </div>
            </div>
          )}

          {uploadStep === 'analyzing' && (
            <div className="flex flex-col items-center justify-center py-20 space-y-6">
              <Loader2 className="w-12 h-12 text-jianshu animate-spin" />
              <div className="text-center space-y-2">
                <h3 className="text-lg font-medium text-gray-900">AI 正在智能识别单据内容...</h3>
                <p className="text-sm text-gray-500">正在通过配置的 LLM 模型解析交易明细、公司名称及金额</p>
              </div>
            </div>
          )}

          {uploadStep === 'review' && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-green-800">识别成功</h4>
                  <p className="text-sm text-green-700 mt-1">已从文件中提取出 4 条有效交易记录，请核对后入库。</p>
                </div>
              </div>

              {/* Preview of Parsed Data */}
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="px-4 py-2 text-left">日期</th>
                      <th className="px-4 py-2 text-left">对方户名</th>
                      <th className="px-4 py-2 text-left">摘要</th>
                      <th className="px-4 py-2 text-right">金额</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {MOCK_PDF_TRANSACTIONS.map(t => (
                      <tr key={t.id}>
                        <td className="px-4 py-2 text-gray-600">{t.date}</td>
                        <td className="px-4 py-2 font-medium text-gray-800">{t.oppositeAccountName}</td>
                        <td className="px-4 py-2 text-gray-500">{t.description}</td>
                        <td className="px-4 py-2 text-right font-mono text-gray-900">{t.amount.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
                <button 
                  onClick={() => setUploadStep('upload')}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-full text-sm font-medium"
                >
                  重新上传
                </button>
                <button 
                  onClick={handleConfirmImport}
                  className="px-6 py-2 bg-jianshu text-white hover:bg-jianshu-dark rounded-full text-sm font-medium"
                >
                  确认入库
                </button>
              </div>
            </div>
          )}
        </div>
      </Drawer>

      {/* Details Drawer */}
      <Drawer
         isOpen={isDetailOpen}
         onClose={() => setIsDetailOpen(false)}
         title="对账明细"
         width="max-w-4xl"
      >
        <div className="space-y-4">
           {selectedCompanyId && (() => {
               const data = processedData.find(d => d.id === selectedCompanyId);
               if (!data) return null;
               
               return (
                <>
                    <h3 className="text-lg font-bold text-gray-800 mb-4">{data.companyName} - {year}年概览</h3>
                    
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                            <span className="text-xs text-green-600">年度总预缴</span>
                            <div className="text-xl font-bold text-green-700">+{data.totalPrepaid.toLocaleString()}</div>
                        </div>
                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                            <span className="text-xs text-blue-600">年度总消费</span>
                            <div className="text-xl font-bold text-blue-700">-{data.totalConsumption.toLocaleString()}</div>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                            <span className="text-xs text-gray-500">期末余额</span>
                            <div className="text-xl font-bold text-gray-800">{data.closingBalance.toLocaleString()}</div>
                        </div>
                    </div>

                    <div className="flex items-center space-x-2 text-sm text-gray-600 bg-orange-50 p-3 rounded border border-orange-100 mb-4">
                        <FileText className="w-4 h-4 text-jianshu" />
                        <span>以下显示该公司的近期交易流水 (模拟数据)。</span>
                    </div>

                    <table className="w-full text-sm border border-gray-200 rounded-lg">
                        <thead className="bg-gray-100 text-gray-600 font-medium">
                            <tr>
                                <th className="px-4 py-2 text-left">日期</th>
                                <th className="px-4 py-2 text-left">类型</th>
                                <th className="px-4 py-2 text-left">摘要</th>
                                <th className="px-4 py-2 text-right">金额</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            <tr className="bg-green-50/30">
                                <td className="px-4 py-2">2025.12.08</td>
                                <td className="px-4 py-2 text-green-600">预缴/收入</td>
                                <td className="px-4 py-2">停车费转账</td>
                                <td className="px-4 py-2 text-right font-medium text-green-600">+10,000.00</td>
                            </tr>
                            <tr className="bg-blue-50/30">
                                <td className="px-4 py-2">2025.12.15</td>
                                <td className="px-4 py-2 text-blue-600">消费/扣费</td>
                                <td className="px-4 py-2">12月停车费扣除</td>
                                <td className="px-4 py-2 text-right font-medium text-blue-600">-5,000.00</td>
                            </tr>
                        </tbody>
                    </table>
                </>
               );
           })()}
        </div>
      </Drawer>
    </div>
  );
};