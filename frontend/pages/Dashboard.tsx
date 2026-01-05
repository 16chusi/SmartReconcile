import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line 
} from 'recharts';
import { TrendingUp, FileText, DollarSign, Activity, Bell, CheckCircle } from 'lucide-react';
import { useAlert } from '../contexts/AlertContext';

const data = [
  { name: 'Jan', income: 4000, expense: 2400 },
  { name: 'Feb', income: 3000, expense: 1398 },
  { name: 'Mar', income: 2000, expense: 9800 },
  { name: 'Apr', income: 2780, expense: 3908 },
  { name: 'May', income: 1890, expense: 4800 },
  { name: 'Jun', income: 2390, expense: 3800 },
  { name: 'Jul', income: 3490, expense: 4300 },
];

const StatCard = ({ title, value, icon: Icon, trend }: any) => (
  <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-center space-x-4 hover:shadow-md transition-shadow">
    <div className="p-3 bg-orange-50 rounded-full">
      <Icon className="w-6 h-6 text-jianshu" />
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <h3 className="text-2xl font-bold text-gray-800 font-sans">{value}</h3>
      <p className={`text-xs mt-1 ${trend.startsWith('+') ? 'text-jianshu' : 'text-gray-400'}`}>
        {trend} 较上月
      </p>
    </div>
  </div>
);

export const Dashboard: React.FC = () => {
  const { alerts, openAlertDetail } = useAlert();
  
  // Filter only pending alerts for the dashboard widget
  const pendingAlerts = alerts.filter(a => a.status === 'pending');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">工作台</h1>
        <div className="text-sm text-gray-400">更新时间: {new Date().toLocaleDateString()}</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="本月总收入" value="¥ 1,294,095" icon={DollarSign} trend="+12%" />
        <StatCard title="本月处理单据" value="128" icon={FileText} trend="+5%" />
        <StatCard title="待对账公司" value="14" icon={Activity} trend="-2" />
        <StatCard title="年度累计停车费" value="¥ 2,442,701" icon={TrendingUp} trend="+8%" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6 border-l-4 border-jianshu pl-3">收支趋势 (2025)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#888'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#888'}} />
                <Tooltip 
                  cursor={{fill: '#fff7f5'}}
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #eee', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="income" fill="#ea6f5a" radius={[4, 4, 0, 0]} name="收入" />
                <Bar dataKey="expense" fill="#e5e5e5" radius={[4, 4, 0, 0]} name="支出" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex flex-col">
          <div className="flex justify-between items-center mb-6">
             <h3 className="text-lg font-bold text-gray-800 border-l-4 border-jianshu pl-3">
               预警处理 <span className="ml-2 text-xs font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{pendingAlerts.length} 待办</span>
             </h3>
          </div>
          
          <div className="flex-1 overflow-y-auto scrollbar-default pr-2">
            {pendingAlerts.length > 0 ? (
                <ul className="space-y-3">
                {pendingAlerts.map((alert) => (
                    <li 
                    key={alert.id} 
                    onClick={() => openAlertDetail(alert)}
                    className="flex items-start justify-between p-3 bg-gray-50 rounded-lg hover:bg-orange-50 transition-colors cursor-pointer group border border-transparent hover:border-orange-100"
                    >
                    <div className="flex items-start space-x-3 overflow-hidden">
                        <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                            alert.type === 'error' ? 'bg-red-500' : 
                            alert.type === 'warning' ? 'bg-orange-500' : 'bg-blue-500'
                        }`}></div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-700 group-hover:text-jianshu font-medium truncate">
                                {alert.title}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5 truncate">
                                {alert.message}
                            </p>
                        </div>
                    </div>
                    <span className="text-xs text-gray-400 whitespace-nowrap ml-2 mt-0.5">{alert.time}</span>
                    </li>
                ))}
                </ul>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400">
                    <CheckCircle className="w-12 h-12 mb-3 text-green-200" />
                    <p>所有预警已处理完毕</p>
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};