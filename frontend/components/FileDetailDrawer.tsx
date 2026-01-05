import React, { useState, useMemo } from 'react';
import {
  CreditCard, Building, Calendar, Wallet, Filter, RefreshCw, Search,
  FileText, Image as ImageIcon, ZoomIn, ZoomOut, RotateCw, ChevronLeft, ChevronRight, Download
} from 'lucide-react';
import { StatementFile } from '../types';
import { Drawer } from './ui/Drawer';
import { MOCK_TRANSACTIONS } from '../services/mockData';

interface FileDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  file: StatementFile | null;
}

export const FileDetailDrawer: React.FC<FileDetailDrawerProps> = ({ isOpen, onClose, file }) => {
  const [activeTab, setActiveTab] = useState<'parsed' | 'original'>('parsed');
  
  // Parsed Tab Filters
  const [detailFilters, setDetailFilters] = useState({
    date: '',
    type: 'all',
    search: ''
  });

  // Original Tab Mock States
  const [zoomLevel, setZoomLevel] = useState(100);

  const selectedTransactions = useMemo(() => {
    if (!file) return [];
    return MOCK_TRANSACTIONS.filter(t => {
      const matchFile = t.fileId === file.id;
      const matchDate = detailFilters.date ? t.date === detailFilters.date : true;
      const matchType = detailFilters.type !== 'all' ? t.type === detailFilters.type : true;
      const matchSearch = detailFilters.search
        ? (t.description.includes(detailFilters.search) || t.oppositeAccountName.includes(detailFilters.search) || t.voucherNo.includes(detailFilters.search))
        : true;
      return matchFile && matchDate && matchType && matchSearch;
    });
  }, [file, detailFilters]);

  const availableTypes = useMemo(() => {
    if (!file) return [];
    const types = new Set(MOCK_TRANSACTIONS.filter(t => t.fileId === file.id).map(t => t.type));
    return Array.from(types);
  }, [file]);

  const InfoRow = ({ label, value, icon: Icon, className = "" }: any) => (
    <div className={`flex items-start space-x-3 p-3 bg-gray-50 rounded-lg ${className}`}>
      {Icon && <Icon className="w-4 h-4 text-gray-400 mt-0.5" />}
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500 mb-0.5">{label}</p>
        <p className="text-sm font-medium text-gray-900 truncate" title={value?.toString()}>{value || '-'}</p>
      </div>
    </div>
  );

  const renderParsedContent = () => (
    <div className="space-y-6 h-full flex flex-col animate-in fade-in duration-300">
        {/* Header Info Section */}
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
        <h3 className="text-sm font-bold text-gray-800 mb-3 border-l-4 border-blue-600 pl-2">账户信息 (页头)</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <InfoRow icon={CreditCard} label="账号" value={file?.accountNo} />
            <InfoRow icon={Building} label="账户名称" value={file?.accountName} />
            <InfoRow icon={Calendar} label="对账周期" value={`${file?.periodStart} - ${file?.periodEnd}`} />
            <InfoRow icon={Wallet} label="承前页余额" value={`¥ ${file?.previousBalance?.toLocaleString()}`} />
        </div>
        </div>

        {/* Transactions Section */}
        <div className="flex-1 flex flex-col min-h-0">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-3 space-y-3 md:space-y-0">
            <h3 className="text-sm font-bold text-gray-800 border-l-4 border-blue-600 pl-2">
            交易明细 <span className="text-gray-400 font-normal ml-1">({selectedTransactions.length} 笔)</span>
            </h3>

            {/* Filter Toolbar */}
            <div className="flex items-center space-x-2 w-full md:w-auto overflow-x-auto">
            <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                <input
                type="date"
                className="pl-8 pr-3 py-1.5 border border-gray-300 rounded-md text-sm outline-none focus:border-blue-500"
                value={detailFilters.date}
                onChange={(e) => setDetailFilters({ ...detailFilters, date: e.target.value })}
                />
            </div>

            <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                <select
                className="pl-8 pr-8 py-1.5 border border-gray-300 rounded-md text-sm outline-none focus:border-blue-500 appearance-none bg-white"
                value={detailFilters.type}
                onChange={(e) => setDetailFilters({ ...detailFilters, type: e.target.value })}
                >
                <option value="all">所有类型</option>
                {availableTypes.map(t => (
                    <option key={t} value={t}>{t}</option>
                ))}
                </select>
            </div>

            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                <input
                type="text"
                placeholder="搜索摘要/户名/凭证..."
                className="pl-8 pr-3 py-1.5 border border-gray-300 rounded-md text-sm outline-none focus:border-blue-500 w-48"
                value={detailFilters.search}
                onChange={(e) => setDetailFilters({ ...detailFilters, search: e.target.value })}
                />
            </div>

            {(detailFilters.date || detailFilters.type !== 'all' || detailFilters.search) && (
                <button
                onClick={() => setDetailFilters({ date: '', type: 'all', search: '' })}
                className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-md"
                title="重置筛选"
                >
                <RefreshCw className="w-4 h-4" />
                </button>
            )}
            </div>
        </div>

        <div className="border border-gray-200 rounded-lg overflow-auto flex-1 scrollbar-default">
            <table className="w-full text-xs text-left whitespace-nowrap">
            <thead className="bg-gray-100 text-gray-600 font-semibold sticky top-0 z-10 shadow-sm">
                <tr>
                <th className="px-3 py-2 border-b w-12 text-center">序号</th>
                <th className="px-3 py-2 border-b w-24">记账日期</th>
                <th className="px-3 py-2 border-b w-24">交易类型</th>
                <th className="px-3 py-2 border-b min-w-[200px]">凭证号码/业务编号/摘要</th>
                <th className="px-3 py-2 border-b text-right w-28">借方发生额</th>
                <th className="px-3 py-2 border-b text-right w-28">贷方发生额</th>
                <th className="px-3 py-2 border-b text-right w-28">余额</th>
                <th className="px-3 py-2 border-b w-32">机构/柜员/流水</th>
                <th className="px-3 py-2 border-b min-w-[200px]">备注/对方户名</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
                {selectedTransactions.map((t, idx) => (
                <tr key={t.id} className="hover:bg-blue-50/50 transition-colors">
                    <td className="px-3 py-2 text-center text-gray-500">{idx + 1}</td>
                    <td className="px-3 py-2 text-gray-800">{t.date.replace(/-/g, '')}</td>
                    <td className="px-3 py-2 text-gray-700">{t.type}</td>
                    <td className="px-3 py-2">
                    <div className="flex flex-col">
                        <span className="font-mono text-gray-600">{t.voucherNo}</span>
                        <span className="text-gray-500 truncate max-w-[250px]" title={t.description}>{t.description}</span>
                    </div>
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-gray-800">
                    {t.direction === 'debit' ? t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 }) : ''}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-gray-800 font-medium">
                    {t.direction === 'credit' ? t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 }) : ''}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-gray-600">
                    {t.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-3 py-2 font-mono text-gray-400 text-[10px] truncate max-w-[120px]" title={t.referenceNo}>
                    {t.referenceNo || '-'}
                    </td>
                    <td className="px-3 py-2 text-gray-600 truncate max-w-[200px]" title={t.oppositeAccountName}>
                    {t.oppositeAccountName}
                    </td>
                </tr>
                ))}
                {selectedTransactions.length === 0 && (
                <tr>
                    <td colSpan={9} className="px-4 py-12 text-center text-gray-400">
                    未找到符合条件的交易记录
                    </td>
                </tr>
                )}
            </tbody>
            </table>
        </div>
        </div>

        {/* Footer Totals Section */}
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex-shrink-0">
        <h3 className="text-sm font-bold text-gray-800 mb-3 pl-2 border-l-4 border-blue-600">本页合计 (页尾)</h3>
        <div className="flex flex-wrap gap-8">
            <div>
            <p className="text-xs text-gray-500 mb-1">借方合计 (Debit Total)</p>
            <p className="text-lg font-bold text-gray-800">¥ {file?.debitTotal?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}</p>
            </div>
            <div>
            <p className="text-xs text-gray-500 mb-1">贷方合计 (Credit Total)</p>
            <p className="text-lg font-bold text-green-600">¥ {file?.creditTotal?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}</p>
            </div>
            <div>
            <p className="text-xs text-gray-500 mb-1">本对账期末余额 (Closing Balance)</p>
            <p className="text-lg font-bold text-blue-600">¥ {file?.closingBalance?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}</p>
            </div>
        </div>
        </div>
    </div>
  );

  const renderOriginalContent = () => (
      <div className="h-full flex flex-col bg-gray-100 rounded-lg overflow-hidden border border-gray-200 animate-in fade-in duration-300">
          {/* Toolbar */}
          <div className="bg-white border-b border-gray-200 p-2 flex justify-between items-center">
             <div className="flex items-center space-x-2">
                 <button onClick={() => setZoomLevel(Math.max(50, zoomLevel - 10))} className="p-1.5 hover:bg-gray-100 rounded text-gray-600" title="缩小">
                     <ZoomOut className="w-4 h-4" />
                 </button>
                 <span className="text-xs font-mono w-10 text-center">{zoomLevel}%</span>
                 <button onClick={() => setZoomLevel(Math.min(200, zoomLevel + 10))} className="p-1.5 hover:bg-gray-100 rounded text-gray-600" title="放大">
                     <ZoomIn className="w-4 h-4" />
                 </button>
                 <div className="h-4 w-px bg-gray-300 mx-2"></div>
                 <button className="p-1.5 hover:bg-gray-100 rounded text-gray-600" title="旋转">
                     <RotateCw className="w-4 h-4" />
                 </button>
             </div>

             <div className="flex items-center space-x-2 bg-gray-50 rounded-md px-2 py-1">
                 <button className="text-gray-400 hover:text-gray-700 disabled:opacity-50"><ChevronLeft className="w-4 h-4" /></button>
                 <span className="text-xs text-gray-600">第 1 / 1 页</span>
                 <button className="text-gray-400 hover:text-gray-700 disabled:opacity-50"><ChevronRight className="w-4 h-4" /></button>
             </div>

             <button className="p-1.5 hover:bg-gray-100 rounded text-gray-600" title="下载原文件">
                 <Download className="w-4 h-4" />
             </button>
          </div>

          {/* Viewer Area */}
          <div className="flex-1 overflow-auto bg-gray-200/50 p-8 flex justify-center scrollbar-default">
             <div 
               className="bg-white shadow-lg transition-transform duration-200 ease-out origin-top"
               style={{ 
                   width: `${794 * (zoomLevel / 100)}px`, // A4 width ratio
                   minHeight: `${1123 * (zoomLevel / 100)}px`, // A4 height ratio
                   transform: `scale(${1})` // Controlled via width/height for better layout
               }}
             >
                 {/* Mock Content for PDF */}
                 <div className="p-12 flex flex-col items-center justify-center h-full border-2 border-transparent">
                     <div className="text-center space-y-4">
                         <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                             <ImageIcon className="w-10 h-10 text-gray-300" />
                         </div>
                         <div>
                            <h3 className="text-lg font-bold text-gray-400">PDF 预览模式</h3>
                            <p className="text-sm text-gray-400 mt-2">{file?.fileName}</p>
                            <p className="text-xs text-gray-300 mt-1">文件 ID: {file?.id}</p>
                         </div>
                         <div className="pt-8 border-t border-gray-100 w-full">
                             <p className="text-xs text-gray-300">实际部署时此处将显示真实的 PDF 或图片文件</p>
                         </div>
                     </div>
                 </div>
             </div>
          </div>
      </div>
  );

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={file ? `解析详情: ${file.fileName}` : '解析详情'}
      width="max-w-[1200px]"
    >
      {file && (
        <div className="h-full flex flex-col">
            {/* Tab Navigation */}
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit mb-4">
                <button
                    onClick={() => setActiveTab('parsed')}
                    className={`flex items-center space-x-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                        activeTab === 'parsed' 
                        ? 'bg-white text-jianshu shadow-sm' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                    <FileText className="w-4 h-4" />
                    <span>解析明细</span>
                </button>
                <button
                    onClick={() => setActiveTab('original')}
                    className={`flex items-center space-x-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                        activeTab === 'original' 
                        ? 'bg-white text-jianshu shadow-sm' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                    <ImageIcon className="w-4 h-4" />
                    <span>原始单据</span>
                </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 min-h-0">
                {activeTab === 'parsed' ? renderParsedContent() : renderOriginalContent()}
            </div>
        </div>
      )}
    </Drawer>
  );
};