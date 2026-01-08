import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { NewDashboard } from './pages/NewDashboard';
import { FileManagement } from './pages/FileManagement';
import { TransactionList } from './pages/TransactionList';
import { PrepaidParking } from './pages/PrepaidParking';
import { FileDetail } from './pages/FileDetail';
import { Settings } from './pages/Settings';
import { ParkingFee } from './pages/ParkingFee';
import { CompanyManagement } from './pages/CompanyManagement';
import Reconciliation from './pages/Reconciliation';
import { AppRoute } from './types';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { HelpProvider } from './contexts/HelpContext';
import { AlertProvider } from './contexts/AlertContext';
import { Login } from './pages/Login';
import { AlertCenter } from './components/AlertCenter';
// Report pages
import { ReportDashboard } from './pages/ReportDashboard';
import { FinancialSummary } from './pages/FinancialSummary';
import { CompanyComparison } from './pages/CompanyComparison';
import { OverdueDetails } from './pages/OverdueDetails';
import { YearlyTrend } from './pages/YearlyTrend';
import { ConsumptionTrend } from './pages/ConsumptionTrend';

// 用于传递 fileId 到 TransactionList 的上下文
interface NavigationContextType {
  fileId?: number;
  setFileId?: (id?: number) => void;
}

export const NavigationContext = React.createContext<NavigationContextType>({});

// Report sub-route type
type ReportSubRoute = 'dashboard' | 'financial-summary' | 'company-comparison' | 'overdue-details' | 'yearly-trend' | 'consumption-trend';

const AppContent: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(AppRoute.DASHBOARD);
  const [reportSubRoute, setReportSubRoute] = useState<ReportSubRoute>('dashboard');
  const [fileId, setFileId] = useState<number | undefined>(undefined);

  if (!isAuthenticated) {
    return <Login />;
  }

  const handleNavigate = (route: AppRoute, data?: any) => {
    if (route === AppRoute.FILE_DETAIL && data?.fileId) {
      setFileId(data.fileId);
    } else {
      setFileId(undefined);
    }

    // Handle report sub-routes
    if (route === AppRoute.REPORTS && data?.subRoute) {
      setReportSubRoute(data.subRoute);
    } else if (route === AppRoute.REPORTS && !data?.subRoute) {
      setReportSubRoute('dashboard');
    }

    setCurrentRoute(route);
  };

  const renderContent = () => {
    switch (currentRoute) {
      case AppRoute.DASHBOARD:
        return <NewDashboard onNavigate={handleNavigate} />;
      case AppRoute.STATEMENTS:
        // Redirect to FileManagement for new document management
        return <FileManagement onNavigate={handleNavigate} />;
      case AppRoute.FILES:
        return <FileManagement onNavigate={handleNavigate} />;
      case AppRoute.FILE_DETAIL:
        if (!fileId) {
          return <FileManagement onNavigate={handleNavigate} />;
        }
        return <FileDetail fileId={fileId} onBack={() => handleNavigate(AppRoute.FILES)} />;
      case AppRoute.TRANSACTIONS:
        return <PrepaidParking />;
      case AppRoute.SETTINGS:
        return <Settings />;
      case AppRoute.BILLING:
        return <ParkingFee />;
      case AppRoute.COMPANIES:
        return <CompanyManagement />;
      case AppRoute.REPORTS:
        // Render report sub-routes
        const backToDashboard = () => {
          setReportSubRoute('dashboard');
        };
        switch (reportSubRoute) {
          case 'dashboard':
            return <ReportDashboard onNavigate={handleNavigate} />;
          case 'financial-summary':
            return <FinancialSummary onBack={backToDashboard} />;
          case 'company-comparison':
            return <CompanyComparison onBack={backToDashboard} />;
          case 'overdue-details':
            return <OverdueDetails onBack={backToDashboard} />;
          case 'yearly-trend':
            return <YearlyTrend onBack={backToDashboard} />;
          case 'consumption-trend':
            return <ConsumptionTrend onBack={backToDashboard} />;
          default:
            return <ReportDashboard onNavigate={handleNavigate} />;
        }
      case AppRoute.RECONCILIATION:
        return <Reconciliation />;
      default:
        return <NewDashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <NavigationContext.Provider value={{ fileId, setFileId }}>
      <Layout currentRoute={currentRoute} onNavigate={handleNavigate}>
        {renderContent()}
        <AlertCenter />
      </Layout>
    </NavigationContext.Provider>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AlertProvider>
        <HelpProvider>
          <AppContent />
        </HelpProvider>
      </AlertProvider>
    </AuthProvider>
  );
};

export default App;