import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { StatementList } from './pages/StatementList';
import { StatementFiles } from './pages/StatementFiles';
import { TransactionList } from './pages/TransactionList';
import { Settings } from './pages/Settings';
import { Billing } from './pages/Billing';
import { CompanyManagement } from './pages/CompanyManagement';
import { ReportManagement } from './pages/ReportManagement';
import { AppRoute } from './types';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { HelpProvider } from './contexts/HelpContext';
import { AlertProvider } from './contexts/AlertContext';
import { Login } from './pages/Login';
import { AlertCenter } from './components/AlertCenter';

const AppContent: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(AppRoute.DASHBOARD);

  if (!isAuthenticated) {
    return <Login />;
  }

  const renderContent = () => {
    switch (currentRoute) {
      case AppRoute.DASHBOARD:
        return <Dashboard />;
      case AppRoute.STATEMENTS:
        return <StatementList />;
      case AppRoute.FILES:
        return <StatementFiles />;
      case AppRoute.TRANSACTIONS:
        return <TransactionList />;
      case AppRoute.SETTINGS:
        return <Settings />;
      case AppRoute.BILLING:
        return <Billing />;
      case AppRoute.COMPANIES:
        return <CompanyManagement />;
      case AppRoute.REPORTS:
        return <ReportManagement />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout currentRoute={currentRoute} onNavigate={setCurrentRoute}>
      {renderContent()}
      <AlertCenter />
    </Layout>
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