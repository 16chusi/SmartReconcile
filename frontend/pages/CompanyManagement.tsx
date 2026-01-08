import React, { useState, useEffect } from 'react';
import {
  Search, Plus, Building2, User, Phone,
  MoreHorizontal, Trash2, Edit2, Save, Tag
} from 'lucide-react';
import { services } from '../services/factory';
import { Company } from '../types';
import { Drawer } from '../components/ui/Drawer';
import { ShowMessageDialog } from '../wailsjs/go/main/App';
import { IconButton, Tooltip } from '@mui/material';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { useHelp } from '../contexts/HelpContext';

export const CompanyManagement: React.FC = () => {
  const { openHelp } = useHelp();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Company>>({
    name: '',
    shortName: '',
    contactPerson: '',
    phone: '',
    address: '',
    taxId: ''
  });

  // Load companies on mount
  useEffect(() => {
    loadCompanies();
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      loadCompanies();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadCompanies = async () => {
    setLoading(true);
    try {
      const data = await services.company.getCompanies(searchQuery);
      setCompanies(data);
    } catch (error) {
      console.error('加载公司列表失败:', error);
      await ShowMessageDialog('错误', `加载失败: ${error}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDrawer = (company?: Company) => {
    if (company) {
      setEditingCompany(company);
      setFormData(company);
    } else {
      setEditingCompany(null);
      setFormData({
        name: '',
        shortName: '',
        contactPerson: '',
        phone: '',
        address: '',
        taxId: ''
      });
    }
    setIsDrawerOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name) {
      await ShowMessageDialog('提示', '请输入公司名称', 'info');
      return;
    }

    try {
      if (editingCompany) {
        // Update
        const updated = await services.company.updateCompany(editingCompany.id, formData);
        setCompanies(companies.map(c =>
          c.id === editingCompany.id ? updated : c
        ));
      } else {
        // Create
        const newCompany = await services.company.createCompany(formData as Omit<Company, 'id' | 'createdAt'>);
        setCompanies([newCompany, ...companies]);
      }
      setIsDrawerOpen(false);
    } catch (error) {
      console.error('保存失败:', error);
      await ShowMessageDialog('错误', `保存失败: ${error}`, 'error');
    }
  };

  const handleDelete = async (id: string) => {
    const result = await ShowMessageDialog('确认删除', '确定要删除该公司吗？', 'question');
    const confirmValues = ["确定", "OK", "Yes", "是"];
    const cancelValues = ["取消", "Cancel", "No", "否", ""];

    if (!result || cancelValues.includes(result)) {
      return;
    }

    try {
      await services.company.deleteCompany(id);
      setCompanies(companies.filter(c => c.id !== id));
    } catch (error) {
      console.error('删除失败:', error);
      await ShowMessageDialog('错误', `删除失败: ${error}`, 'error');
    }
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-gray-800">公司管理</h1>
           <p className="text-sm text-gray-500 mt-1">维护合作企业基础信息，管理客户档案</p>
        </div>
        <div className="flex items-center gap-2">
          <Tooltip title="查看帮助">
            <IconButton onClick={() => openHelp('companies')} color="primary" size="small">
              <HelpOutlineIcon />
            </IconButton>
          </Tooltip>
          <button
            onClick={() => handleOpenDrawer()}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>新增公司</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
        <div className="relative max-w-md">
           <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
           <input
             type="text"
             placeholder="搜索公司名称、简称或联系人..."
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
             className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full"
           />
        </div>
      </div>

      {/* Loading State */}
      {loading && companies.length === 0 && (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">加载中...</span>
        </div>
      )}

      {/* Grid List */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto pb-4 scrollbar-default">
          {companies.map(company => (
            <div key={company.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow group relative">
               <div className="flex justify-between items-start mb-2">
                 <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                   <Building2 className="w-6 h-6" />
                 </div>
                 <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleOpenDrawer(company)} className="p-1.5 hover:bg-gray-100 rounded text-gray-500 hover:text-blue-600">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(company.id)} className="p-1.5 hover:bg-gray-100 rounded text-gray-500 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                 </div>
               </div>

               <h3 className="text-lg font-bold text-gray-800 mb-1 truncate" title={company.name}>{company.name}</h3>

               {company.shortName && (
                 <div className="mb-3">
                   <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                     <Tag className="w-3 h-3 mr-1" />
                     {company.shortName}
                   </span>
                 </div>
               )}

               <div className={`space-y-2 text-sm text-gray-600 ${company.shortName ? '' : 'mt-3'}`}>
                 <div className="flex items-center space-x-2">
                   <User className="w-4 h-4 text-gray-400" />
                   <span>{company.contactPerson || '未填写联系人'}</span>
                 </div>
                 <div className="flex items-center space-x-2">
                   <Phone className="w-4 h-4 text-gray-400" />
                   <span>{company.phone || '未填写电话'}</span>
                 </div>
                 {company.address && (
                   <div className="flex items-start space-x-2">
                     <span className="text-xs text-gray-400 mt-0.5">备注:</span>
                     <span className="truncate">{company.address}</span>
                   </div>
                 )}
               </div>

               <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-400 flex justify-between">
                  <span>纳税人识别号: {company.taxId || '-'}</span>
                  <span>创建于 {company.createdAt}</span>
               </div>
            </div>
          ))}
          {companies.length === 0 && !loading && (
            <div className="col-span-full flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-gray-200 border-dashed">
               <Building2 className="w-12 h-12 text-gray-300 mb-3" />
               <p className="text-gray-500">未找到相关公司</p>
            </div>
          )}
        </div>
      )}

      {/* Edit/Add Drawer */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={editingCompany ? '编辑公司信息' : '新增公司'}
        width="max-w-md"
      >
         <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                公司名称 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="请输入完整公司名称"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                公司简称
              </label>
              <input
                type="text"
                value={formData.shortName || ''}
                onChange={e => setFormData({...formData, shortName: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="例如：翔泰物流"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                纳税人识别号
              </label>
              <input
                type="text"
                value={formData.taxId || ''}
                onChange={e => setFormData({...formData, taxId: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono"
                placeholder="可选"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  联系人
                </label>
                <input
                  type="text"
                  value={formData.contactPerson || ''}
                  onChange={e => setFormData({...formData, contactPerson: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="姓名"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  联系电话
                </label>
                <input
                  type="text"
                  value={formData.phone || ''}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="手机或座机"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                备注
              </label>
              <textarea
                rows={3}
                value={formData.address || ''}
                onChange={e => setFormData({...formData, address: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                placeholder="备注信息"
              />
            </div>

            <div className="pt-4 border-t border-gray-100 flex justify-end space-x-3">
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium shadow-sm"
              >
                <Save className="w-4 h-4" />
                <span>保存</span>
              </button>
            </div>
         </div>
      </Drawer>
    </div>
  );
};
