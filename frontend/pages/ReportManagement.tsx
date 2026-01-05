import React, { useState, useMemo } from 'react';
import { 
  Download, Search, RefreshCw, TrendingUp, AlertCircle, ArrowRight, Calendar
} from 'lucide-react';
import { MOCK_BILLING_DATA, MOCK_TRANSACTIONS, MOCK_COMPANIES } from '../services/mockData';
import { FinancialReportItem } from '../types';

export const ReportManagement: React.FC = () => {
  // Date Range State
  const [startYear, setStartYear] = useState<number>(2025);
  const [startMonth, setStartMonth] = useState<number>(1);
  const [endYear, setEndYear] = useState<number>(2025);
  const [endMonth, setEndMonth] = useState<number>(12);
  
  const [searchQuery, setSearchQuery] = useState('');

  // Mock initial balance calculation based on company name hash
  const getInitialBalance = (companyName: string) => {
    return companyName.length * 5000 + 2000; 
  };

  // Helper to generate list of months between start and end
  const getMonthsInRange = (sY: number, sM: number, eY: number, eM: number) => {
    const list = [];
    let currentY = sY;
    let currentM = sM;

    // Safety limit to prevent infinite loops / excessive rendering
    let safety = 0;
    while (safety < 60) {
      if (currentY > eY || (currentY === eY && currentM > eM)) break;
      
      list.push({ year: currentY, month: currentM });
      
      currentM++;
      if (currentM > 12) {
        currentM = 1;
        currentY++;
      }
      safety++;
    }
    return list;
  };

  const reportData = useMemo<FinancialReportItem[]>(() => {
    const companies = MOCK_COMPANIES.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const targetMonths = getMonthsInRange(startYear, startMonth, endYear, endMonth);
    const allRows: FinancialReportItem[] = [];

    companies.forEach(company => {
        // Simulate a running balance. 
        // In a real app, you would query the opening balance of the Start Period from DB.
        // Here we just use a static seed for the start of the query range.
        let currentOpening = getInitialBalance(company.name);

        targetMonths.forEach(({ year, month }) => {
            // Calculate Prepaid (Income) for this specific Month/Year
            const prepaid = MOCK_TRANSACTIONS
                .filter(t => {
                    const tDate = new Date(t.date);
                    return t.oppositeAccountName === company.name && 
                        tDate.getFullYear() === year &&
                        tDate.getMonth() + 1 === month &&
                        t.direction === 'credit';
                })
                .reduce((sum, t) => sum + t.amount, 0);

            // Calculate Deducted (Expense) for this specific Month/Year
            const billingRecord = MOCK_BILLING_DATA.find(b => 
                b.companyName === company.name && b.year === year
            );
            const deducted = billingRecord ? (billingRecord.data[month] || 0) : 0;

            const closing = currentOpening + prepaid - deducted;

            allRows.push({
                companyId: company.id,
                companyName: company.name,
                month: `${year}-${month.toString().padStart(2, '0')}`,
                openingBalance: currentOpening,
                prepaidAmount: prepaid,
                deductedAmount: deducted,
                closingBalance: closing
            });

            // Carry over balance to next month
            currentOpening = closing;
        });
    });

    // Sort by Month (Desc) then Company Name
    // Usually for reports, chronological order is better. Let's do Month Ascending then Company.
    // Or if users want to see Company history, sort by Company then Month.
    // Let's stick to Month Descending (newest first) as default for "Management" view.
    return allRows.sort((a, b) => {
        if (a.month !== b.month) return b.month.localeCompare(a.month);
        return a.companyName.localeCompare(b.companyName);
    });

  }, [startYear, startMonth, endYear, endMonth, searchQuery]);

  // Aggregates for the footer
  const totalStats = useMemo(() => {
     return reportData.reduce((acc, curr) => ({
        prepaid: acc.prepaid + curr.prepaidAmount,
        deducted: acc.deducted + curr.deductedAmount,
        closing: acc.closing + curr.closingBalance
     }), { prepaid: 0, deducted: 0, closing: 0 });
  }, [reportData]);

  const handleExport = () => {
     const rangeText = `${startYear}年${startMonth}月 至 ${endYear}年${endMonth}月`;
     alert(`正在导出 [${rangeText}] 的财务报表...\n包含 ${reportData.length} 条明细记录。`);
  };

  const YearSelect = ({ val, setVal }: {val: number, setVal: (v: number) => void}) => (
    <select 
        value={val}
        onChange={e => setVal(Number(e.target.value))}
        className="px-2 py-1.5 text-sm text-gray-700 outline-none bg-gray-50 hover:bg-gray-100 border-r border-gray-300"
    >
        <option value={2026}>2026年</option>
        <option value={2025}>2025年</option>
        <option value={2024}>2024年</option>
    </select>
  );

  const MonthSelect = ({ val, setVal }: {val: number, setVal: (v: number) => void}) => (
    <select 
        value={val}
        onChange={e => setVal(Number(e.target.value))}
        className="px-2 py-1.5 text-sm text-gray-700 outline-none bg-white hover:bg-gray-50 w-20"
    >
        {Array.from({length: 12}, (_, i) => i + 1).map(m => (
            <option key={m} value={m}>{m}月</option>
        ))}
    </select>
  );

  return (
    <div className="h-full flex flex-col space-y-4">
       {/* Header */}
       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
          <div>
             <h1 className="text-2xl font-bold text-gray-800">报表管理</h1>
             <p className="text-sm text-gray-500 mt-1">停车费收支月度/季度/年度报表查询</p>
          </div>
          
          <button 
             onClick={handleExport}
             className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium shadow-sm transition-colors"
          >
             <Download className="w-4 h-4" />
             <span>导出当前报表</span>
          </button>
       </div>

       {/* Filters */}
       <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col lg:flex-row lg:items-center space-y-3 lg:space-y-0 lg:space-x-4">
          
          {/* Date Range Filter */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 lg:pb-0">
             <div className="flex items-center space-x-2 px-3 py-1 bg-gray-50 rounded-lg border border-gray-200">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600 font-medium whitespace-nowrap">账期范围</span>
             </div>

             <div className="flex items-center bg-white border border-gray-300 rounded-lg overflow-hidden shadow-sm">
                <YearSelect val={startYear} setVal={setStartYear} />
                <MonthSelect val={startMonth} setVal={setStartMonth} />
             </div>

             <ArrowRight className="w-4 h-4 text-gray-400" />

             <div className="flex items-center bg-white border border-gray-300 rounded-lg overflow-hidden shadow-sm">
                <YearSelect val={endYear} setVal={setEndYear} />
                <MonthSelect val={endMonth} setVal={setEndMonth} />
             </div>
          </div>

          <div className="h-6 w-px bg-gray-200 hidden lg:block"></div>

          {/* Search Filter */}
          <div className="relative flex-1 max-w-md">
             <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
             <input 
               type="text" 
               placeholder="搜索公司名称..."
               className="w-full pl-9 pr-4 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
               value={searchQuery}
               onChange={e => setSearchQuery(e.target.value)}
             />
          </div>

          <button 
            className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors" 
            title="重置/刷新"
            onClick={() => {
                setStartYear(2025); setStartMonth(1);
                setEndYear(2025); setEndMonth(12);
                setSearchQuery('');
            }}
          >
             <RefreshCw className="w-4 h-4" />
          </button>
       </div>

       {/* Report Content */}
       <div className="flex-1 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
          {/* Summary Banner */}
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-100 text-green-600 rounded-lg shadow-sm">
                   <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                   <p className="text-xs text-gray-500">区间预缴总额</p>
                   <p className="text-lg font-bold text-green-700">¥ {totalStats.prepaid.toLocaleString(undefined, {minimumFractionDigits: 2})}</p>
                </div>
             </div>
             <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 text-blue-600 rounded-lg shadow-sm">
                   <TrendingUp className="w-5 h-5 transform rotate-180" />
                </div>
                <div>
                   <p className="text-xs text-gray-500">区间实扣总额</p>
                   <p className="text-lg font-bold text-blue-700">¥ {totalStats.deducted.toLocaleString(undefined, {minimumFractionDigits: 2})}</p>
                </div>
             </div>
             <div className="flex items-center space-x-3">
                <div className="p-2 bg-orange-100 text-orange-600 rounded-lg shadow-sm">
                   <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                   <p className="text-xs text-gray-500">期末余额总计 (非累计)</p>
                   <p className="text-lg font-bold text-gray-800">¥ {totalStats.closing.toLocaleString(undefined, {minimumFractionDigits: 2})}</p>
                </div>
             </div>
          </div>

          <div className="overflow-auto flex-1 scrollbar-default">
             <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-[#fcfcfc] text-gray-600 font-medium border-b border-gray-200 sticky top-0 z-10 shadow-sm">
                   <tr>
                      <th className="px-6 py-3 w-16 text-center">序号</th>
                      <th className="px-6 py-3 w-32 border-r border-gray-100">月份</th>
                      <th className="px-6 py-3 min-w-[200px] border-r border-gray-100">公司名称</th>
                      <th className="px-6 py-3 text-right text-gray-500 border-r border-gray-100">期初余额</th>
                      <th className="px-6 py-3 text-right text-green-600 bg-green-50/20 border-r border-gray-100">预缴停车费 (+)</th>
                      <th className="px-6 py-3 text-right text-blue-600 bg-blue-50/20 border-r border-gray-100">实扣停车费 (-)</th>
                      <th className="px-6 py-3 text-right font-bold text-gray-800 bg-gray-50">期末余额 (=)</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                   {reportData.map((item, index) => (
                      <tr key={`${item.companyId}-${item.month}`} className="hover:bg-orange-50/50 transition-colors">
                         <td className="px-6 py-3 text-center text-gray-400 font-mono text-xs">{index + 1}</td>
                         <td className="px-6 py-3 text-gray-700 font-medium font-mono">{item.month}</td>
                         <td className="px-6 py-3 font-medium text-gray-800">{item.companyName}</td>
                         <td className="px-6 py-3 text-right text-gray-400 font-mono">
                            {item.openingBalance.toLocaleString(undefined, {minimumFractionDigits: 2})}
                         </td>
                         <td className="px-6 py-3 text-right font-mono text-green-600 bg-green-50/5 font-medium">
                            {item.prepaidAmount > 0 ? `+${item.prepaidAmount.toLocaleString(undefined, {minimumFractionDigits: 2})}` : '-'}
                         </td>
                         <td className="px-6 py-3 text-right font-mono text-blue-600 bg-blue-50/5 font-medium">
                            {item.deductedAmount > 0 ? `-${item.deductedAmount.toLocaleString(undefined, {minimumFractionDigits: 2})}` : '-'}
                         </td>
                         <td className={`px-6 py-3 text-right font-mono font-bold bg-gray-50/30 ${item.closingBalance < 0 ? 'text-red-600' : 'text-gray-800'}`}>
                            {item.closingBalance.toLocaleString(undefined, {minimumFractionDigits: 2})}
                         </td>
                      </tr>
                   ))}
                   {reportData.length === 0 && (
                      <tr>
                         <td colSpan={7} className="py-20 text-center text-gray-400 flex flex-col items-center justify-center w-full">
                            <Search className="w-10 h-10 mb-2 opacity-20" />
                            <span>未找到符合日期范围或搜索条件的数据</span>
                         </td>
                      </tr>
                   )}
                </tbody>
             </table>
          </div>
          
          <div className="px-6 py-2 bg-gray-50 border-t border-gray-200 text-xs text-gray-400 text-right">
             报表生成时间: {new Date().toLocaleString()}
          </div>
       </div>
    </div>
  );
};