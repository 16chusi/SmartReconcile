import React from 'react';
import { Drawer } from './ui/Drawer';
import { useAlert } from '../contexts/AlertContext';
import { 
  Bell, CheckCircle, AlertTriangle, Info, XCircle, Check, Clock, ChevronRight 
} from 'lucide-react';
import { AlertType, SystemAlert } from '../types';

const getIcon = (type: AlertType) => {
  switch(type) {
    case 'error': return <XCircle className="w-5 h-5 text-red-500" />;
    case 'warning': return <AlertTriangle className="w-5 h-5 text-orange-500" />;
    case 'success': return <CheckCircle className="w-5 h-5 text-green-500" />;
    default: return <Info className="w-5 h-5 text-blue-500" />;
  }
};

const AlertItem: React.FC<{ alert: SystemAlert }> = ({ alert }) => {
  const { openAlertDetail } = useAlert();
  return (
    <button 
      onClick={() => openAlertDetail(alert)}
      className={`w-full flex items-start space-x-3 p-4 rounded-xl border mb-3 transition-all text-left ${
        alert.status === 'resolved' 
        ? 'bg-gray-50 border-gray-100 opacity-60' 
        : `bg-white border-gray-100 shadow-sm hover:shadow-md border-l-4 ${
             alert.type === 'error' ? 'border-l-red-500' : 
             alert.type === 'warning' ? 'border-l-orange-500' : 'border-l-blue-500'
          }`
      }`}
    >
       <div className="flex-shrink-0 mt-0.5">
          {getIcon(alert.type)}
       </div>
       <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
             <h4 className={`text-sm font-bold truncate pr-2 ${alert.status === 'resolved' ? 'text-gray-500 line-through' : 'text-gray-800'}`}>
                {alert.title}
             </h4>
             <span className="text-xs text-gray-400 whitespace-nowrap">{alert.time}</span>
          </div>
          <p className="text-xs text-gray-500 mt-1 line-clamp-2">
             {alert.message}
          </p>
       </div>
       {alert.status === 'pending' && (
         <ChevronRight className="w-4 h-4 text-gray-300 self-center" />
       )}
    </button>
  );
};

export const AlertCenter: React.FC = () => {
  const { 
    isDrawerOpen, closeAlertDrawer, 
    alerts,
    viewingAlert, closeAlertDetail, markAsResolved
  } = useAlert();

  const pendingAlerts = alerts.filter(a => a.status === 'pending');
  const resolvedAlerts = alerts.filter(a => a.status === 'resolved');

  return (
    <>
      {/* 1. Main Alert List Drawer (The "Bell" Drawer) */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={closeAlertDrawer}
        title="预警通知中心"
        width="max-w-md"
      >
        <div className="space-y-6">
           <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                 <Bell className="w-5 h-5 text-jianshu" />
                 <span className="font-bold text-gray-700">待处理 ({pendingAlerts.length})</span>
              </div>
           </div>

           <div className="space-y-1">
              {pendingAlerts.length > 0 ? (
                pendingAlerts.map(alert => <AlertItem key={alert.id} alert={alert} />)
              ) : (
                <div className="py-8 text-center text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                   <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-400 opacity-50" />
                   <p>暂无待处理预警</p>
                </div>
              )}
           </div>

           {resolvedAlerts.length > 0 && (
             <>
               <div className="pt-4 border-t border-gray-100">
                  <span className="font-bold text-gray-500 text-sm">已解决历史</span>
               </div>
               <div className="space-y-1">
                  {resolvedAlerts.map(alert => <AlertItem key={alert.id} alert={alert} />)}
               </div>
             </>
           )}
        </div>
      </Drawer>

      {/* 2. Single Alert Detail Modal/Dialog */}
      {viewingAlert && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
           <div 
             className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
             onClick={closeAlertDetail}
           />
           <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
              {/* Header */}
              <div className={`px-6 py-4 flex justify-between items-center border-b border-gray-100 ${
                  viewingAlert.type === 'error' ? 'bg-red-50' : 
                  viewingAlert.type === 'warning' ? 'bg-orange-50' : 'bg-blue-50'
              }`}>
                 <div className="flex items-center space-x-3">
                    {getIcon(viewingAlert.type)}
                    <h3 className="font-bold text-gray-800 text-lg">{viewingAlert.title}</h3>
                 </div>
                 <button onClick={closeAlertDetail} className="text-gray-400 hover:text-gray-600">
                    <XCircle className="w-6 h-6" />
                 </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4">
                 <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <Clock className="w-4 h-4" />
                    <span>生成时间: {viewingAlert.time}</span>
                    <span className="mx-2">|</span>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        viewingAlert.status === 'pending' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                    }`}>
                        {viewingAlert.status === 'pending' ? '待处理' : '已解决'}
                    </span>
                 </div>

                 <div className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">
                    {viewingAlert.message}
                 </div>

                 {viewingAlert.status === 'resolved' && (
                    <div className="flex items-center justify-center space-x-2 text-green-600 bg-green-50 p-3 rounded-lg">
                        <CheckCircle className="w-5 h-5" />
                        <span className="font-medium">该问题已标记为解决</span>
                    </div>
                 )}
              </div>

              {/* Footer Actions */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end space-x-3">
                 <button 
                   onClick={closeAlertDetail}
                   className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors"
                 >
                    关闭
                 </button>
                 {viewingAlert.status === 'pending' && (
                   <button 
                     onClick={() => {
                        markAsResolved(viewingAlert.id);
                        closeAlertDetail();
                     }}
                     className="px-6 py-2 bg-jianshu text-white hover:bg-jianshu-dark rounded-lg text-sm font-medium shadow-md flex items-center space-x-2 transition-all"
                   >
                      <Check className="w-4 h-4" />
                      <span>标记已解决</span>
                   </button>
                 )}
              </div>
           </div>
        </div>
      )}
    </>
  );
};