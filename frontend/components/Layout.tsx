import React, { useState } from 'react';
import {
  LayoutDashboard, FileText, Settings as SettingsIcon, CreditCard,
  Menu, Bell, User, FileInput, ChevronLeft, ChevronRight, Building2, ClipboardList, X, LogOut, HelpCircle,
  PieChart
} from 'lucide-react';
import { AppRoute } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useHelp } from '../contexts/HelpContext';
import { useAlert } from '../contexts/AlertContext';
import { HelpDrawer } from './HelpDrawer';
import { ShowMessageDialog } from '../wailsjs/go/main/App';

interface LayoutProps {
  children: React.ReactNode;
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute, data?: any) => void;
}

const SidebarItem = ({ 
  icon: Icon, 
  label, 
  active, 
  onClick,
  collapsed
}: { icon: any, label: string, active: boolean, onClick: () => void, collapsed: boolean }) => (
  <button
    onClick={onClick}
    title={collapsed ? label : undefined}
    className={`w-full flex items-center ${collapsed ? 'justify-center px-2' : 'px-4 space-x-3'} py-3 rounded-lg transition-all mb-1 ${
      active 
        ? 'text-jianshu bg-orange-50 font-semibold' 
        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
    }`}
  >
    <Icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-jianshu' : 'text-gray-500'}`} />
    {!collapsed && (
      <span className="whitespace-nowrap overflow-hidden transition-all duration-200">
        {label}
      </span>
    )}
  </button>
);

export const Layout: React.FC<LayoutProps> = ({ children, currentRoute, onNavigate }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { logout, user } = useAuth();
  const { openHelp } = useHelp();
  const { openAlertDrawer, unreadCount } = useAlert();

  const handleNavigate = (route: AppRoute) => {
    onNavigate(route);
    setIsMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    const result = await ShowMessageDialog('确认退出', '确定要退出登录吗？', 'question');
    const confirmValues = ["确定", "OK", "Yes", "是"];
    const cancelValues = ["取消", "Cancel", "No", "否", ""];

    if (!result || cancelValues.includes(result)) {
      return;
    }

    if (confirmValues.includes(result)) {
      logout();
    }
  };

  const SidebarContent = ({ collapsed }: { collapsed: boolean }) => (
    <>
        <div 
          className={`p-6 flex items-center ${collapsed ? 'justify-center' : 'space-x-3'} overflow-hidden whitespace-nowrap`}
          style={{ "--wails-draggable": "drag" } as React.CSSProperties}
        >
          {/* Logo changed to Jianshu style */}
          <div className="w-8 h-8 bg-jianshu rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
            <span className="text-white font-bold text-lg">S</span>
          </div>
          {!collapsed && (
            <span className="text-xl font-bold text-jianshu transition-opacity duration-200 tracking-tight">
              SmartReconcile
            </span>
          )}
        </div>
        
        <nav className="flex-1 p-4 overflow-x-hidden">
          <SidebarItem 
            icon={LayoutDashboard} 
            label="工作台" 
            active={currentRoute === AppRoute.DASHBOARD}
            onClick={() => handleNavigate(AppRoute.DASHBOARD)} 
            collapsed={collapsed}
          />
          <SidebarItem 
            icon={ClipboardList} 
            label="预收停车费" 
            active={currentRoute === AppRoute.TRANSACTIONS}
            onClick={() => handleNavigate(AppRoute.TRANSACTIONS)} 
            collapsed={collapsed}
          />
          <SidebarItem 
            icon={CreditCard} 
            label="实扣停车费" 
            active={currentRoute === AppRoute.BILLING}
            onClick={() => handleNavigate(AppRoute.BILLING)} 
            collapsed={collapsed}
          />
          <SidebarItem
            icon={FileText}
            label="对账管理"
            active={currentRoute === AppRoute.RECONCILIATION}
            onClick={() => handleNavigate(AppRoute.RECONCILIATION)}
            collapsed={collapsed}
          />
          <SidebarItem 
            icon={PieChart} 
            label="报表管理" 
            active={currentRoute === AppRoute.REPORTS}
            onClick={() => handleNavigate(AppRoute.REPORTS)} 
            collapsed={collapsed}
          />
          <SidebarItem 
            icon={FileInput} 
            label="单据管理" 
            active={currentRoute === AppRoute.FILES}
            onClick={() => handleNavigate(AppRoute.FILES)} 
            collapsed={collapsed}
          />
          <SidebarItem 
            icon={Building2} 
            label="公司管理" 
            active={currentRoute === AppRoute.COMPANIES}
            onClick={() => handleNavigate(AppRoute.COMPANIES)} 
            collapsed={collapsed}
          />
          <div className="my-4 border-t border-gray-100"></div>
          <SidebarItem 
            icon={SettingsIcon} 
            label="系统设置" 
            active={currentRoute === AppRoute.SETTINGS}
            onClick={() => handleNavigate(AppRoute.SETTINGS)} 
            collapsed={collapsed}
          />
          <SidebarItem 
            icon={HelpCircle} 
            label="帮助中心" 
            active={false}
            onClick={() => openHelp('index')} // Open all topics
            collapsed={collapsed}
          />
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'space-x-3'} p-2 rounded-lg bg-gray-50 transition-all hover:bg-gray-100`}>
            <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-jianshu flex-shrink-0">
               <User className="w-5 h-5" />
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0 overflow-hidden">
                <p className="text-sm font-medium text-gray-900 truncate">{user?.name || '管理员'}</p>
                <p className="text-xs text-gray-500 truncate">{user?.username || 'admin'}</p>
              </div>
            )}
            {!collapsed && (
              <button 
                onClick={handleLogout}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                title="退出登录"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
          {collapsed && (
             <button 
                onClick={handleLogout}
                className="mt-2 w-full flex justify-center p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="退出登录"
              >
                <LogOut className="w-5 h-5" />
              </button>
          )}
        </div>
    </>
  );

  return (
    <div className="flex h-screen bg-[#f9f9f9]">
      {/* Help Drawer Component */}
      <HelpDrawer />

      {/* Desktop Sidebar */}
      <aside 
        className={`${isCollapsed ? 'w-20' : 'w-64'} bg-white border-r border-gray-200 flex flex-col hidden md:flex transition-all duration-300 ease-in-out relative z-20`}
      >
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-9 bg-white border border-gray-200 rounded-full p-1 shadow-sm text-gray-400 hover:text-jianshu z-50 hover:shadow-md transition-shadow"
          style={{ "--wails-draggable": "no-drag" } as React.CSSProperties}
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
        <SidebarContent collapsed={isCollapsed} />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
           <div 
             className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
             onClick={() => setIsMobileMenuOpen(false)}
           />
           <div className="relative bg-white w-64 h-full shadow-xl flex flex-col transition-transform animate-in slide-in-from-left duration-200">
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                className="absolute top-4 right-4 p-2 text-gray-500 hover:bg-gray-100 rounded-full z-10"
              >
                <X className="w-5 h-5" />
              </button>
              <SidebarContent collapsed={false} />
           </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header 
          className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm z-10"
          style={{ "--wails-draggable": "drag" } as React.CSSProperties}
        >
          <div className="md:hidden" style={{ "--wails-draggable": "no-drag" } as React.CSSProperties}>
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
          <div className="flex-1"></div>
          <div className="flex items-center space-x-4" style={{ "--wails-draggable": "no-drag" } as React.CSSProperties}>
            {/* Bell Icon now connected to AlertDrawer */}
            <button 
               onClick={openAlertDrawer}
               className="relative p-2 text-gray-400 hover:text-jianshu hover:bg-orange-50 rounded-full transition-colors"
               title="预警通知"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                 <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-jianshu rounded-full border border-white animate-pulse"></span>
              )}
            </button>
            <button 
              onClick={() => openHelp(currentRoute)} // Open help for CURRENT module
              className="hidden md:flex items-center space-x-1 text-sm text-gray-500 font-medium cursor-pointer hover:text-jianshu transition-colors px-2 py-1 rounded-md hover:bg-orange-50"
            >
                <HelpCircle className="w-4 h-4" />
                <span>帮助中心</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-3 scrollbar-default">
          <div className="h-full w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};