import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { SystemAlert } from '../types';
import { services } from '../services/factory';

interface AlertContextType {
  alerts: SystemAlert[];
  unreadCount: number;
  viewingAlert: SystemAlert | null;
  isDrawerOpen: boolean;
  loading: boolean;
  refreshAlerts: () => Promise<void>;
  openAlertDrawer: () => void;
  closeAlertDrawer: () => void;
  openAlertDetail: (alert: SystemAlert) => void;
  closeAlertDetail: () => void;
  markAsResolved: (id: number) => Promise<void>;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);
  const [viewingAlert, setViewingAlert] = useState<SystemAlert | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load alerts on mount
  const refreshAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await services.alert.getAlerts();
      setAlerts(data);
    } catch (error) {
      console.error('加载告警失败:', error);
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAlerts();
    // Refresh every 30 seconds
    const interval = setInterval(refreshAlerts, 30000);
    return () => clearInterval(interval);
  }, [refreshAlerts]);

  const unreadCount = alerts.filter(a => a.status === 'pending').length;

  const openAlertDrawer = () => {
    setIsDrawerOpen(true);
    refreshAlerts(); // Refresh when opening
  };

  const closeAlertDrawer = () => setIsDrawerOpen(false);

  const openAlertDetail = (alert: SystemAlert) => {
    setViewingAlert(alert);
  };

  const closeAlertDetail = () => {
    setViewingAlert(null);
  };

  const markAsResolved = async (id: number) => {
    try {
      await services.alert.markAsResolved(id);
      // Update local state immediately for responsive UI
      setAlerts(prev => prev.map(a =>
        a.id === id ? { ...a, status: 'resolved' } : a
      ));
      if (viewingAlert && viewingAlert.id === id) {
        setViewingAlert(prev => prev ? { ...prev, status: 'resolved' } : null);
      }
    } catch (error) {
      console.error('标记告警为已解决失败:', error);
      throw error;
    }
  };

  return (
    <AlertContext.Provider value={{
      alerts,
      unreadCount,
      viewingAlert,
      isDrawerOpen,
      loading,
      refreshAlerts,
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