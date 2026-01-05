import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const success = await login(username, password);
      if (!success) {
        setError('用户名或密码错误');
      }
    } catch (err) {
      setError('登录发生错误');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f1f1f1] flex flex-col justify-center items-center p-4">
      {/* Brand Logo/Title - simplified for login screen */}
      <div className="mb-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
         <div className="w-16 h-16 bg-jianshu rounded-2xl flex items-center justify-center shadow-lg mx-auto mb-4">
            <span className="text-white font-bold text-3xl">S</span>
         </div>
         <h1 className="text-3xl font-bold text-jianshu tracking-tight">SmartReconcile AI</h1>
         <p className="text-gray-500 mt-2 font-light">智能银行对账单管理系统</p>
      </div>

      <div className="w-full max-w-md bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6 text-center">管理员登录</h2>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-lg text-sm flex items-center">
                <AlertCircle className="w-4 h-4 mr-2" />
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">账号</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jianshu focus:border-jianshu outline-none transition-all bg-gray-50 focus:bg-white"
                placeholder="请输入管理员账号"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">密码</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jianshu focus:border-jianshu outline-none transition-all bg-gray-50 focus:bg-white"
                  placeholder="请输入密码"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-jianshu hover:bg-jianshu-dark text-white font-bold py-3 px-4 rounded-full transition-all duration-200 transform hover:scale-[1.02] active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none shadow-md hover:shadow-lg flex justify-center items-center"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  登录中...
                </>
              ) : (
                '立即登录'
              )}
            </button>
          </form>
        </div>
        <div className="bg-gray-50 px-8 py-4 border-t border-gray-100 text-center">
          <p className="text-xs text-gray-500">
             默认账号: <span className="font-mono font-bold text-gray-700 mx-1">admin</span> 
             默认密码: <span className="font-mono font-bold text-gray-700 mx-1">admin</span>
          </p>
        </div>
      </div>
      
      <div className="mt-8 text-center text-xs text-gray-400">
        &copy; 2025 SmartReconcile AI. All rights reserved.
      </div>
    </div>
  );
};