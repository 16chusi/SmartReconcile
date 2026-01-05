import React, { useState, useMemo } from 'react';
import { 
  Search, Filter, Calendar, RefreshCw, ArrowUpRight, ArrowDownLeft, FileText, Download 
} from 'lucide-react';
import { MOCK_TRANSACTIONS, MOCK_FILES } from '../services/mockData';
import { StatementFile } from '../types';
import { FileDetailDrawer } from '../components/FileDetailDrawer';

export const TransactionList: React.FC = () => {
  // Filter States
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    type: 'all',
    search: ''
  });

  // State for file detail drawer
  const [viewingFile, setViewingFile] = useState<StatementFile | null>(null);

  // Unique types for dropdown
  const uniqueTypes = useMemo(() => {
    const types = new Set(MOCK_TRANSACTIONS.map(t => t.type));
    return Array.from(types);
  }, []);

  // Filter Logic
  const filteredTransactions = useMemo(() => {
    return MOCK_TRANSACTIONS.filter(t => {
      const matchStart = filters.startDate ? t.date >= filters.startDate : true;
      const matchEnd = filters.endDate ? t.date <= filters.endDate : true;
      const matchType = filters.type !== 'all' ? t.type === filters.type : true;
      const matchSearch = filters.search 
        ? (t.description.toLowerCase().includes(filters.search.toLowerCase()) || 
           t.oppositeAccountName.toLowerCase().includes(filters.search.toLowerCase()) || 
           t.voucherNo.includes(filters.search) ||
           t.referenceNo?.includes(filters.search))
        : true;

      return matchStart && matchEnd && matchType && matchSearch;
    });
  }, [filters]);

  // Aggregates
  const summary = useMemo(() => {
    return filteredTransactions.reduce((acc, curr) => {
      if (curr.direction === 'debit') {
        acc.debit += curr.amount;
      } else {
        acc.credit += curr.amount;
      }
      return acc;
    }, { debit: 0, credit: 0 });
  }, [filteredTransactions]);

  // Helper to get filename
  const getFileName = (fileId: string) => {
    return MOCK_FILES.find(f => f.id === fileId)?.fileName || '未知文件';
  };

  const handleOpenFile = (fileId: string) => {
    const file = MOCK_FILES.find(f => f.id === fileId);
    if (file) {
      setViewingFile(file);
    }
  };

  const handleReset = () => {
    setFilters({ startDate: '', endDate: '', type: 'all', search: '' });
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-gray-800">预收停车费</h1>
           <p className="text-sm text-gray-500 mt-1">查看所有解析自银行对账单的客户充值/预缴记录</p>
        </div>
        <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium">
          <Download className="w-4 h-4" />
          <span>导出 Excel</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-4 md:space-y-0 md:flex md:items-center md:space-x-4">
         <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500 whitespace-nowrap">日期范围:</span>
            <div className="relative">
               <input 
                  type="date" 
                  className="pl-3 pr-2 py-1.5 border border-gray-300 rounded-md text-sm outline-none focus:border-blue-500"
                  value={filters.startDate}
                  onChange={(e) => setFilters({...filters, startDate: e.target.value})}
               />
            </div>
            <span className="text-gray-400">-</span>
            <div className="relative">
               <input 
                  type="date" 
                  className="pl-3 pr-2 py-1.5 border border-gray-300 rounded-md text-sm outline-none focus:border-blue-500"
                  value={filters.endDate}
                  onChange={(e) => setFilters({...filters, endDate: e.target.value})}
               />
            </div>
         </div>

         <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500 whitespace-nowrap">类型:</span>
            <div className="relative">
               <select 
                  className="pl-3 pr-8 py-1.5 border border-gray-300 rounded-md text-sm outline-none focus:border-blue-500 appearance-none bg-white w-32"
                  value={filters.type}
                  onChange={(e) => setFilters({...filters, type: e.target.value})}
               >
                  <option value="all">全部</option>
                  {uniqueTypes.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
               </select>
               <Filter className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3 pointer-events-none" />
            </div>
         </div>

         <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input 
               type="text" 
               placeholder="搜索付款方、摘要、凭证号..."
               className="w-full pl-9 pr-4 py-1.5 border border-gray-300 rounded-md text-sm outline-none focus:border-blue-500"
               value={filters.search}
               onChange={(e) => setFilters({...filters, search: e.target.value})}
            />
         </div>

         <button 
            onClick={handleReset}
            className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors flex items-center space-x-1"
            title="重置所有筛选"
         >
            <RefreshCw className="w-4 h-4" />
            <span className="text-sm md:hidden">重置</span>
         </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
         <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 flex items-center justify-between">
            <div>
               <p className="text-xs text-blue-600 font-medium mb-1">记录笔数</p>
               <p className="text-xl font-bold text-blue-800">{filteredTransactions.length}</p>
            </div>
            <FileText className="w-8 h-8 text-blue-200" />
         </div>
         <div className="bg-green-50 p-4 rounded-lg border border-green-100 flex items-center justify-between">
            <div>
               <p className="text-xs text-green-600 font-medium mb-1">预收总计 (贷方)</p>
               <p className="text-xl font-bold text-green-800">¥ {summary.credit.toLocaleString(undefined, {minimumFractionDigits: 2})}</p>
            </div>
            <ArrowDownLeft className="w-8 h-8 text-green-200" />
         </div>
         <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 flex items-center justify-between">
            <div>
               <p className="text-xs text-gray-500 font-medium mb-1">其他支出 (借方)</p>
               <p className="text-xl font-bold text-gray-800">¥ {summary.debit.toLocaleString(undefined, {minimumFractionDigits: 2})}</p>
            </div>
            <ArrowUpRight className="w-8 h-8 text-gray-200" />
         </div>
      </div>

      {/* Main Table */}
      <div className="flex-1 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
        <div className="overflow-auto flex-1 scrollbar-default">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200 sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="px-4 py-3 border-r border-gray-100 w-12 text-center">序号</th>
                <th className="px-4 py-3 border-r border-gray-100 w-28">到账日期</th>
                <th className="px-4 py-3 border-r border-gray-100 w-24">类型</th>
                <th className="px-4 py-3 border-r border-gray-100 min-w-[240px]">摘要/业务编号</th>
                <th className="px-4 py-3 border-r border-gray-100 text-right w-32">预收金额 (贷)</th>
                <th className="px-4 py-3 border-r border-gray-100 min-w-[200px]">付款方户名</th>
                <th className="px-4 py-3 border-r border-gray-100 w-32">流水号</th>
                <th className="px-4 py-3 min-w-[150px]">来源文件</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTransactions.map((t, index) => (
                <tr key={t.id} className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-4 py-3 text-center text-gray-500">{index + 1}</td>
                  <td className="px-4 py-3 text-gray-800">{t.date}</td>
                  <td className="px-4 py-3">
                     <span className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600 border border-gray-200">
                        {t.type}
                     </span>
                  </td>
                  <td className="px-4 py-3">
                     <div className="flex flex-col">
                        <span className="font-mono text-xs text-gray-500 mb-0.5">{t.voucherNo}</span>
                        <span className="text-gray-800 truncate max-w-xs" title={t.description}>{t.description}</span>
                     </div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-medium text-green-600">
                     {t.direction === 'credit' ? t.amount.toLocaleString(undefined, {minimumFractionDigits: 2}) : '-'}
                  </td>
                  <td className="px-4 py-3 text-gray-700 truncate max-w-xs" title={t.oppositeAccountName}>
                     {t.oppositeAccountName}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-500 truncate max-w-[120px]" title={t.referenceNo}>
                     {t.referenceNo || '-'}
                  </td>
                  <td 
                    className="px-4 py-3 text-xs text-blue-600 truncate max-w-[150px] cursor-pointer hover:underline" 
                    title={getFileName(t.fileId)}
                    onClick={() => handleOpenFile(t.fileId)}
                  >
                     {getFileName(t.fileId)}
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                 <tr>
                    <td colSpan={9} className="px-4 py-12 text-center text-gray-500">
                       没有找到符合条件的记录
                    </td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Detail Drawer for Source File */}
      <FileDetailDrawer 
        isOpen={!!viewingFile}
        onClose={() => setViewingFile(null)}
        file={viewingFile}
      />
    </div>
  );
};