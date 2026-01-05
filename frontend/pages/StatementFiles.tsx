import React, { useState } from 'react';
import { 
  FileText, Upload, CheckCircle, AlertTriangle, Eye, Trash2, 
  Search, FileSpreadsheet, Loader2
} from 'lucide-react';
import { MOCK_FILES } from '../services/mockData';
import { StatementFile } from '../types';
import { Drawer } from '../components/ui/Drawer';
import { FileDetailDrawer } from '../components/FileDetailDrawer';

export const StatementFiles: React.FC = () => {
  const [files, setFiles] = useState<StatementFile[]>(MOCK_FILES);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Drawer & Upload State
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<StatementFile | null>(null);
  const [uploadStep, setUploadStep] = useState<'upload' | 'analyzing' | 'complete'>('upload');

  const filteredFiles = files.filter(f => 
    f.fileName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除此对账单文件吗？相关的解析数据也将被移除。')) {
      setFiles(prev => prev.filter(f => f.id !== id));
    }
  };

  const handlePreview = (file: StatementFile) => {
    setSelectedFile(file);
    setIsPreviewOpen(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadStep('analyzing');
      // Mock AI processing
      setTimeout(() => {
        setUploadStep('complete');
      }, 2000);
    }
  };

  const handleConfirmUpload = () => {
    // Mock adding a new file
    const newFile: StatementFile = {
      id: `f${Date.now()}`,
      fileName: '2025年12月_新上传对账单.pdf',
      uploadDate: new Date().toLocaleString(),
      status: 'completed',
      recordCount: 4,
      creditTotal: 123000.00,
      debitTotal: 0,
      totalAmount: 123000.00,
      bankName: '中国银行巴彦淖尔市甘其毛都口岸支行',
      accountName: '内蒙古甘润贸易有限公司',
      accountNo: '154085703583',
      currency: '人民币(CNY)',
      accountType: '单位人民币活期专用账户存款',
      periodStart: '20251201',
      periodEnd: '20251231',
      previousBalance: 1952038.99,
      closingBalance: 2075038.99
    };
    setFiles([newFile, ...files]);
    setIsUploadOpen(false);
    setUploadStep('upload');
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'completed':
        return <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium flex items-center w-fit"><CheckCircle className="w-3 h-3 mr-1" /> 已解析</span>;
      case 'processing':
        return <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium flex items-center w-fit"><Loader2 className="w-3 h-3 mr-1 animate-spin" /> 解析中</span>;
      default:
        return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium flex items-center w-fit"><AlertTriangle className="w-3 h-3 mr-1" /> 失败</span>;
    }
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-gray-800">单据管理</h1>
           <p className="text-sm text-gray-500 mt-1">管理上传的原始银行对账单 (PDF/图片) 及其解析状态</p>
        </div>
        <button 
          onClick={() => setIsUploadOpen(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium shadow-sm"
        >
          <Upload className="w-4 h-4" />
          <span>上传对账单</span>
        </button>
      </div>

      <div className="flex items-center space-x-4 bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
        <div className="relative flex-1 max-w-md">
           <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
           <input 
             type="text" 
             placeholder="搜索文件名..." 
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
             className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full"
           />
        </div>
      </div>

      <div className="flex-1 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
        <div className="overflow-auto flex-1 scrollbar-default">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
              <tr>
                <th className="px-6 py-4">文件名</th>
                <th className="px-6 py-4">上传时间</th>
                <th className="px-6 py-4">解析状态</th>
                <th className="px-6 py-4">账户信息</th>
                <th className="px-6 py-4 text-right">包含交易数</th>
                <th className="px-6 py-4 text-center">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredFiles.map((file) => (
                <tr key={file.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div 
                      className="flex items-center space-x-3 cursor-pointer group"
                      onClick={() => handlePreview(file)}
                    >
                      <div className="p-2 bg-red-50 rounded text-red-600 group-hover:bg-red-100 transition-colors">
                        <FileText className="w-5 h-5" />
                      </div>
                      <span className="font-medium text-gray-800 group-hover:text-blue-600 transition-colors">{file.fileName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{file.uploadDate}</td>
                  <td className="px-6 py-4">{getStatusBadge(file.status)}</td>
                  <td className="px-6 py-4">
                    <div className="text-xs text-gray-500">
                       <p className="font-medium text-gray-700">{file.accountName}</p>
                       <p>{file.bankName}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right font-medium text-gray-700">{file.recordCount}</td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex justify-center space-x-3">
                      <button 
                        onClick={() => handlePreview(file)}
                        className="text-blue-600 hover:text-blue-800 text-xs font-medium flex items-center"
                      >
                        <Eye className="w-4 h-4 mr-1" /> 查看解析
                      </button>
                      <button 
                         onClick={() => handleDelete(file.id)}
                         className="text-gray-400 hover:text-red-600 transition-colors"
                      >
                         <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredFiles.length === 0 && (
                <tr>
                   <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      暂无文件，请点击右上角上传
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload Drawer */}
      <Drawer
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        title="上传原始对账单"
        width="max-w-xl"
      >
         <div className="space-y-6">
           {uploadStep === 'upload' && (
             <div className="border-2 border-dashed border-gray-300 rounded-xl p-10 flex flex-col items-center justify-center space-y-4 hover:border-blue-500 hover:bg-blue-50 transition-all bg-gray-50 cursor-pointer relative">
               <input 
                 type="file" 
                 className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                 accept=".pdf,.png,.jpg"
                 onChange={handleFileUpload}
               />
               <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                 <FileSpreadsheet className="w-8 h-8" />
               </div>
               <div className="text-center">
                 <h3 className="text-lg font-medium text-gray-900">点击或拖拽 PDF 文件</h3>
                 <p className="text-sm text-gray-500 mt-1">支持银行标准对账单格式</p>
               </div>
             </div>
           )}

           {uploadStep === 'analyzing' && (
             <div className="flex flex-col items-center justify-center py-20 space-y-6">
               <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
               <div className="text-center space-y-2">
                 <h3 className="text-lg font-medium text-gray-900">AI 正在解析单据...</h3>
                 <p className="text-sm text-gray-500">正在提取交易明细、对方户名及摘要信息</p>
               </div>
             </div>
           )}

           {uploadStep === 'complete' && (
             <div className="space-y-6 animate-fade-in">
               <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start space-x-3">
                 <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                 <div>
                   <h4 className="text-sm font-semibold text-green-800">解析完成</h4>
                   <p className="text-sm text-green-700 mt-1">成功识别 4 笔交易，总金额 ¥ 123,000.00</p>
                 </div>
               </div>
               <div className="flex justify-end space-x-3">
                 <button onClick={() => setUploadStep('upload')} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm">重新上传</button>
                 <button onClick={handleConfirmUpload} className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg text-sm">确认保存</button>
               </div>
             </div>
           )}
         </div>
      </Drawer>

      {/* Parsing Result Preview Drawer - Replaced with Component */}
      <FileDetailDrawer 
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        file={selectedFile}
      />
    </div>
  );
};