import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  username: string;
  name: string;
  avatar?: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  changePassword: (oldPwd: string, newPwd: string) => Promise<{ success: boolean; message: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Default admin credentials
const DEFAULT_USER = 'admin';
const DEFAULT_PASS = 'admin'; // Initial password
const STORAGE_KEY_IS_LOGGED_IN = 'sra_is_logged_in';
const STORAGE_KEY_ADMIN_PWD = 'sra_admin_pwd';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Check local storage on mount
    const loggedIn = localStorage.getItem(STORAGE_KEY_IS_LOGGED_IN) === 'true';
    if (loggedIn) {
      setIsAuthenticated(true);
      setUser({ username: 'admin', name: '财务管理员' });
    }
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const currentPwd = localStorage.getItem(STORAGE_KEY_ADMIN_PWD) || DEFAULT_PASS;

    if (username === DEFAULT_USER && password === currentPwd) {
      setIsAuthenticated(true);
      setUser({ username: 'admin', name: '财务管理员' });
      localStorage.setItem(STORAGE_KEY_IS_LOGGED_IN, 'true');
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem(STORAGE_KEY_IS_LOGGED_IN);
  };

  const changePassword = async (oldPwd: string, newPwd: string): Promise<{ success: boolean; message: string }> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const currentPwd = localStorage.getItem(STORAGE_KEY_ADMIN_PWD) || DEFAULT_PASS;

    if (oldPwd !== currentPwd) {
      return { success: false, message: '旧密码不正确' };
    }

    localStorage.setItem(STORAGE_KEY_ADMIN_PWD, newPwd);
    return { success: true, message: '密码修改成功' };
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};