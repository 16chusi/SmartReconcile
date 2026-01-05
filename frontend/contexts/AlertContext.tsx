import React, { createContext, useContext, useState } from 'react';
import { SystemAlert } from '../types';
import { MOCK_ALERTS } from '../services/mockData';

interface AlertContextType {
  alerts: SystemAlert[];
  unreadCount: number;
  viewingAlert: SystemAlert | null;
  isDrawerOpen: boolean;
  openAlertDrawer: () => void;
  closeAlertDrawer: () => void;
  openAlertDetail: (alert: SystemAlert) => void;
  closeAlertDetail: () => void;
  markAsResolved: (id: string) => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [alerts, setAlerts] = useState<SystemAlert[]>(MOCK_ALERTS);
  const [viewingAlert, setViewingAlert] = useState<SystemAlert | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const unreadCount = alerts.filter(a => a.status === 'pending').length;

  const openAlertDrawer = () => setIsDrawerOpen(true);
  const closeAlertDrawer = () => setIsDrawerOpen(false);

  const openAlertDetail = (alert: SystemAlert) => {
    setViewingAlert(alert);
  };

  const closeAlertDetail = () => {
    setViewingAlert(null);
  };

  const markAsResolved = (id: string) => {
    setAlerts(prev => prev.map(a => 
      a.id === id ? { ...a, status: 'resolved' } : a
    ));
    // If the currently viewed alert is resolved, update its state in the view too if needed
    if (viewingAlert && viewingAlert.id === id) {
      setViewingAlert(prev => prev ? { ...prev, status: 'resolved' } : null);
    }
  };

  return (
    <AlertContext.Provider value={{ 
      alerts, 
      unreadCount, 
      viewingAlert,
      isDrawerOpen,
      openAlertDrawer, 
      closeAlertDrawer,
      openAlertDetail,
      closeAlertDetail,
      markAsResolved 
    }}>
      {children}
    </AlertContext.Provider>
  );
};

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) throw new Error('useAlert must be used within AlertProvider');
  return context;
};