import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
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

// 用于传递 fileId 到 TransactionList 的上下文
interface NavigationContextType {
  fileId?: number;
  setFileId?: (id?: number) => void;
}

export const NavigationContext = React.createContext<NavigationContextType>({});

const AppContent: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(AppRoute.DASHBOARD);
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
    setCurrentRoute(route);
  };

  const renderContent = () => {
    switch (currentRoute) {
      case AppRoute.DASHBOARD:
        return <Dashboard />;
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
        // Redirect to Dashboard for reports (new report page can be added later)
        return <Dashboard />;
      case AppRoute.RECONCILIATION:
        return <Reconciliation />;
      default:
        return <Dashboard />;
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