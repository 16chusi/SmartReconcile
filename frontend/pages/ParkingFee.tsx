import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Box,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  IconButton,
  Button,
  TextField,
  Stack,
  Tooltip,
  Drawer,
  Alert,
  MenuItem,
  TablePagination,
} from '@mui/material';
import {
  Search as SearchIcon,
  Edit as EditIcon,
  Upload as UploadIcon,
  Add as AddIcon,
  Close as CloseIcon,
  Save as SaveIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { services } from '../services/factory';
import { ParkingFeeRecord, CreateFeeRequest, Company, CompanyMonthlySummary } from '../types';
import { ShowMessageDialog } from '../wailsjs/go/main/App';
import { useHelp } from '../contexts/HelpContext';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

// 工具函数：格式化金额
const formatAmount = (amount: number | undefined): string => {
  if (amount === undefined || amount === null) return '0.00';
  return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

interface EditDrawerProps {
  open: boolean;
  onClose: () => void;
  companyName: string;
  year: string;
  onSave: (updates: CreateFeeRequest[]) => Promise<void>;
}

// 编辑抽屉组件 - 修改12个月的数据
const EditDrawer: React.FC<EditDrawerProps> = React.memo(({ open, onClose, companyName, year, onSave }) => {
  const [monthData, setMonthData] = useState<Record<string, { amount: number; times: number }>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && companyName && year) {
      // 从后端获取该公司的月度数据
      const loadData = async () => {
        try {
          const data = await services.parkingFee.getCompanyMonthlyData(companyName, year);
          // 初始化12个月的数据，如果某月没有数据则填充0
          const initData: Record<string, { amount: number; times: number }> = {};
          for (let i = 1; i <= 12; i++) {
            const monthKey = i.toString().padStart(2, '0');
            initData[monthKey] = data[monthKey] || { amount: 0, times: 0 };
          }
          setMonthData(initData);
        } catch (error) {
          console.error('加载月度数据失败:', error);
        }
      };
      loadData();
    }
  }, [open, companyName, year]);

  const handleMonthChange = (month: string, field: 'amount' | 'times', value: string) => {
    setMonthData(prev => ({
      ...prev,
      [month]: {
        ...prev[month],
        [field]: parseFloat(value) || 0,
      },
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // 转换为批量更新请求
      const updates: CreateFeeRequest[] = [];
      for (let i = 1; i <= 12; i++) {
        const monthKey = i.toString().padStart(2, '0');
        const data = monthData[monthKey];
        if (data && (data.amount > 0 || data.times > 0)) {
          updates.push({
            companyName,
            consumptionMonth: `${year}-${monthKey}`,
            consumptionTimes: data.times,
            amount: data.amount,
          });
        }
      }
      await onSave(updates);
      await ShowMessageDialog('成功', '月度数据更新成功', 'info');
      onClose();
    } catch (error) {
      await ShowMessageDialog('错误', `保存失败: ${error}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: 450, p: 3 } }}
    >
      <Box>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" fontWeight="bold">
            编辑月度数据
          </Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Stack>

        <Alert severity="info" sx={{ mb: 2 }}>
          编辑公司 <strong>{companyName}</strong> 的各月消费数据
        </Alert>

        <Box sx={{ maxHeight: '60vh', overflowY: 'auto' }}>
          {Object.keys(monthData).sort().map(month => (
            <Card variant="outlined" key={month} sx={{ p: 2, mb: 1, bgcolor: '#fafafa' }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box sx={{ width: 60 }}>
                  <Typography variant="subtitle2" fontWeight="bold">
                    {month}月
                  </Typography>
                </Box>
                <TextField
                  label="金额"
                  size="small"
                  type="number"
                  value={monthData[month].amount || ''}
                  onChange={(e) => handleMonthChange(month, 'amount', e.target.value)}
                  sx={{ flex: 1 }}
                  InputProps={{ startAdornment: <Typography>¥</Typography> }}
                />
                <TextField
                  label="次数"
                  size="small"
                  type="number"
                  value={monthData[month].times || ''}
                  onChange={(e) => handleMonthChange(month, 'times', e.target.value)}
                  sx={{ width: 100 }}
                />
              </Stack>
            </Card>
          ))}
        </Box>

        <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
          <Button
            variant="outlined"
            onClick={onClose}
            fullWidth
            disabled={loading}
          >
            取消
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            fullWidth
            disabled={loading}
            startIcon={<SaveIcon />}
          >
            保存
          </Button>
        </Stack>
      </Box>
    </Drawer>
  );
});

interface ManualEntry {
  id: number;
  companyName: string;
  consumptionMonth: string;
  consumptionTimes: number;
  amount: number;
}

interface ManualEntryDrawerProps {
  open: boolean;
  onClose: () => void;
  onSave: (entries: CreateFeeRequest[]) => Promise<void>;
  companies: Company[];
}

// 手动录入抽屉组件
const ManualEntryDrawer: React.FC<ManualEntryDrawerProps> = React.memo(({ open, onClose, onSave, companies }) => {
  const [entries, setEntries] = useState<ManualEntry[]>([]);
  const [companyQuery, setCompanyQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLDivElement>(null);

  // 过滤公司建议
  const filteredCompanies = useMemo(() => {
    if (!companyQuery) return [];
    return companies.filter(c =>
      c.name.toLowerCase().includes(companyQuery.toLowerCase())
    ).slice(0, 5);
  }, [companies, companyQuery]);

  // 点击外部关闭建议
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open) {
      setEntries([]);
      setCompanyQuery('');
    }
  }, [open]);

  const addEntry = () => {
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const newEntry: ManualEntry = {
      id: Date.now(),
      companyName: '',
      consumptionMonth: currentMonth,
      consumptionTimes: 1,
      amount: 0,
    };
    setEntries([...entries, newEntry]);
  };

  const updateEntry = (id: number, field: keyof ManualEntry, value: any) => {
    setEntries(entries.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  const removeEntry = (id: number) => {
    setEntries(entries.filter(e => e.id !== id));
  };

  const handleCompanySelect = (entryId: number, companyName: string) => {
    updateEntry(entryId, 'companyName', companyName);
    setCompanyQuery(companyName);
    setShowSuggestions(false);
  };

  const handleSave = async () => {
    if (entries.length === 0) {
      await ShowMessageDialog('提示', '请至少添加一条记录', 'warning');
      return;
    }

    const invalidEntries = entries.filter(e =>
      !e.companyName || !e.consumptionMonth || e.amount <= 0
    );

    if (invalidEntries.length > 0) {
      await ShowMessageDialog('提示', '请填写完整的记录信息（公司、月份、金额）', 'warning');
      return;
    }

    setLoading(true);
    try {
      const requests: CreateFeeRequest[] = entries.map(e => ({
        companyName: e.companyName,
        consumptionMonth: e.consumptionMonth,
        consumptionTimes: e.consumptionTimes,
        amount: e.amount,
      }));

      await onSave(requests);
      await ShowMessageDialog('成功', `已保存 ${entries.length} 条记录`, 'info');
      onClose();
    } catch (error) {
      await ShowMessageDialog('错误', `保存失败: ${error}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: 550, p: 3 } }}
    >
      <Box>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" fontWeight="bold">
            手动录入数据
          </Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Stack>

        <Alert severity="info" sx={{ mb: 2 }}>
          支持录入多条记录，公司名称会自动创建（如果不存在）。同月份同公司会更新数据。
        </Alert>

        <Box sx={{ maxHeight: '60vh', overflowY: 'auto' }}>
          {entries.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
              <Typography>暂无记录，请点击"添加数据"按钮</Typography>
            </Box>
          )}

          {entries.map((entry, index) => (
            <Card variant="outlined" key={entry.id} sx={{ p: 2, mb: 2, bgcolor: '#fafafa' }}>
              <Stack spacing={2}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="subtitle2" sx={{ width: 30 }}>#{index + 1}</Typography>
                  <Box sx={{ flex: 1, position: 'relative' }} ref={inputRef}>
                    <TextField
                      label="公司名称"
                      size="small"
                      fullWidth
                      value={entry.companyName}
                      onChange={(e) => {
                        updateEntry(entry.id, 'companyName', e.target.value);
                        setCompanyQuery(e.target.value);
                        setShowSuggestions(true);
                      }}
                      onFocus={() => setShowSuggestions(true)}
                    />
                    {showSuggestions && companyQuery && filteredCompanies.length > 0 && (
                      <Paper
                        sx={{
                          position: 'absolute',
                          top: '100%',
                          left: 0,
                          right: 0,
                          zIndex: 1000,
                          mt: 0.5,
                          maxHeight: 150,
                          overflow: 'auto',
                        }}
                      >
                        {filteredCompanies.map(company => (
                          <MenuItem
                            key={company.id}
                            onClick={() => handleCompanySelect(entry.id, company.name)}
                          >
                            {company.name}
                          </MenuItem>
                        ))}
                      </Paper>
                    )}
                  </Box>
                  <IconButton onClick={() => removeEntry(entry.id)} color="error" size="small">
                    <DeleteIcon />
                  </IconButton>
                </Stack>

                <Stack direction="row" spacing={1}>
                  <TextField
                    label="月份"
                    size="small"
                    type="month"
                    sx={{ flex: 1 }}
                    value={entry.consumptionMonth}
                    onChange={(e) => updateEntry(entry.id, 'consumptionMonth', e.target.value)}
                    inputProps={{ min: "2020-01", max: "2030-12" }}
                  />

                  <TextField
                    label="次数"
                    size="small"
                    type="number"
                    sx={{ width: 100 }}
                    value={entry.consumptionTimes}
                    onChange={(e) => updateEntry(entry.id, 'consumptionTimes', parseInt(e.target.value) || 0)}
                  />

                  <TextField
                    label="金额"
                    size="small"
                    type="number"
                    sx={{ flex: 1 }}
                    value={entry.amount}
                    onChange={(e) => updateEntry(entry.id, 'amount', parseFloat(e.target.value) || 0)}
                    InputProps={{ startAdornment: <Typography>¥</Typography> }}
                  />
                </Stack>
              </Stack>
            </Card>
          ))}
        </Box>

        <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
          <Button
            variant="outlined"
            onClick={addEntry}
            startIcon={<AddIcon />}
            sx={{ flex: 1 }}
          >
            添加数据
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={entries.length === 0 || loading}
            sx={{ flex: 1 }}
          >
            保存全部
          </Button>
        </Stack>
      </Box>
    </Drawer>
  );
});

interface ImportDrawerProps {
  open: boolean;
  onClose: () => void;
  onImport: (month: string, records: CreateFeeRequest[]) => Promise<void>;
  companies: Company[];
}

// 导入抽屉组件 - 解析后显示明细，确认后才导入
const ImportDrawer: React.FC<ImportDrawerProps> = React.memo(({ open, onClose, onImport, companies }) => {
  const [month, setMonth] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [parsedRecords, setParsedRecords] = useState<CreateFeeRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [parsing, setParsing] = useState(false);

  useEffect(() => {
    if (!open) {
      setMonth('');
      setFile(null);
      setParsedRecords([]);
    }
  }, [open]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;

    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setParsedRecords([]);
  };

  const handleParse = async () => {
    if (!file || !month) {
      await ShowMessageDialog('提示', '请先选择月份和文件', 'warning');
      return;
    }

    setParsing(true);
    try {
      // 读取文件并解析
      const buffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(buffer);

      // 调用后端解析方法
      const parsedRequests = await services.parkingFee.parseExcel(uint8Array);

      // 过滤掉空记录和"合计"行，并为每条记录设置月份
      const validRecords = parsedRequests
        .filter((req: CreateFeeRequest) => req.companyName && req.companyName.trim() !== '' && req.companyName !== '合计')
        .map((req: CreateFeeRequest) => ({
          ...req,
          consumptionMonth: month, // 使用用户选择的月份
        }));

      if (validRecords.length === 0) {
        await ShowMessageDialog('提示', '未解析到有效的记录，请检查文件格式', 'warning');
        return;
      }

      setParsedRecords(validRecords);
      await ShowMessageDialog('成功', `解析成功，共 ${validRecords.length} 条记录`, 'info');
    } catch (error) {
      await ShowMessageDialog('错误', `解析失败: ${error}`, 'error');
    } finally {
      setParsing(false);
    }
  };

  const handleConfirmImport = async () => {
    if (parsedRecords.length === 0) {
      await ShowMessageDialog('提示', '没有可导入的数据', 'warning');
      return;
    }

    setLoading(true);
    try {
      await onImport(month, parsedRecords);
      await ShowMessageDialog('成功', `成功导入 ${parsedRecords.length} 条记录`, 'info');
      onClose();
    } catch (error) {
      await ShowMessageDialog('错误', `导入失败: ${error}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: 600, p: 3 } }}
    >
      <Box>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" fontWeight="bold">
            导入Excel/CSV文件
          </Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Stack>

        <Alert severity="info" sx={{ mb: 2 }}>
          1. 选择月份<br />
          2. 上传文件<br />
          3. 查看解析明细<br />
          4. 确认导入
        </Alert>

        {/* 月份选择 */}
        <Box sx={{ mb: 2 }}>
          <TextField
            label="消费月份"
            type="month"
            fullWidth
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            inputProps={{ min: "2020-01", max: "2030-12" }}
          />
        </Box>

        {/* 文件上传 */}
        <Box sx={{ border: '2px dashed #ccc', borderRadius: 1, p: 3, textAlign: 'center', mb: 2 }}>
          <input
            accept=".xlsx,.xls,.csv"
            style={{ display: 'none' }}
            id="file-upload"
            type="file"
            onChange={handleFileChange}
          />
          <label htmlFor="file-upload">
            <Button variant="outlined" component="span" startIcon={<UploadIcon />}>
              选择文件
            </Button>
          </label>
          {file && (
            <Typography sx={{ mt: 1, color: 'text.secondary' }}>
              已选择: {file.name}
            </Typography>
          )}
        </Box>

        {/* 解析按钮 */}
        {file && month && (
          <Box sx={{ mb: 2, textAlign: 'center' }}>
            <Button
              variant="contained"
              onClick={handleParse}
              disabled={parsing}
              startIcon={<SearchIcon />}
            >
              {parsing ? '解析中...' : '解析文件查看明细'}
            </Button>
          </Box>
        )}

        {/* 解析结果明细 */}
        {parsedRecords.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1 }}>
              解析明细 ({parsedRecords.length} 条)
            </Typography>
            <Box sx={{ maxHeight: 300, overflowY: 'auto', border: '1px solid #e0e0e0', borderRadius: 1 }}>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                      <TableCell>公司名称</TableCell>
                      <TableCell align="right">次数</TableCell>
                      <TableCell align="right">金额</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {parsedRecords.map((record, idx) => (
                      <TableRow key={idx} hover>
                        <TableCell>{record.companyName}</TableCell>
                        <TableCell align="right">{record.consumptionTimes}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 'bold', color: 'error.main' }}>
                          ¥{formatAmount(record.amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </Box>
        )}

        {/* 操作按钮 */}
        <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
          <Button
            variant="outlined"
            onClick={onClose}
            fullWidth
            disabled={loading}
          >
            取消
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmImport}
            disabled={parsedRecords.length === 0 || loading}
            fullWidth
            startIcon={<SaveIcon />}
          >
            {loading ? '导入中...' : '确认导入'}
          </Button>
        </Stack>
      </Box>
    </Drawer>
  );
});

// 主组件
export const ParkingFee: React.FC = () => {
  const { openHelp } = useHelp();

  // 数据状态
  const [companySummary, setCompanySummary] = useState<CompanyMonthlySummary[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);

  // 筛选状态 - 只保留年份筛选
  const [yearFilter, setYearFilter] = useState<string>(() => {
    const now = new Date();
    return now.getFullYear().toString();
  });

  // UI状态
  const [loading, setLoading] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingCompanyName, setEditingCompanyName] = useState('');

  // 分页状态
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // 加载数据
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // 加载公司列表（用于手动创建时的搜索）
      const companyList = await services.company.getCompanies();
      setCompanies(companyList);

      // 加载公司维度的月度汇总数据
      const summaryData = await services.parkingFee.getCompanyMonthlySummary(yearFilter);
      setCompanySummary(summaryData);
      setPage(0); // Reset page on data reload
    } catch (error) {
      console.error('加载数据失败:', error);
      await ShowMessageDialog('错误', '加载数据失败', 'error');
    } finally {
      setLoading(false);
    }
  }, [yearFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // 处理Excel导入（接收解析后的数据）
  const handleImport = useCallback(async (month: string, records: CreateFeeRequest[]) => {
    // 批量创建
    await services.parkingFee.batchCreate(records);
    await loadData();
  }, [loadData]);

  // 处理手动创建/批量保存
  const handleSaveEntries = useCallback(async (requests: CreateFeeRequest[]) => {
    await services.parkingFee.batchCreate(requests);
    await loadData();
  }, [loadData]);

  // 处理月度数据编辑保存
  const handleEditSave = useCallback(async (updates: CreateFeeRequest[]) => {
    await services.parkingFee.batchUpdate(updates);
    await loadData();
  }, [loadData]);

  // 打开编辑抽屉
  const handleOpenEdit = (companySummary: CompanyMonthlySummary) => {
    setEditingCompanyName(companySummary.company_name);
    setEditOpen(true);
  };

  // 分页处理
  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // 公司汇总数据（按年份筛选后显示所有月份数据）
  const filteredCompanySummary = useMemo(() => {
    return companySummary;
  }, [companySummary]);

  // 分页数据
  const paginatedCompanySummary = useMemo(() => {
    return filteredCompanySummary.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [filteredCompanySummary, page, rowsPerPage]);

  // 计算总金额和总笔数
  const totalStats = useMemo(() => {
    const totalAmount = filteredCompanySummary.reduce((sum, item) => sum + (item.total as number), 0);
    const totalCount = filteredCompanySummary.length;
    return { totalAmount, totalCount };
  }, [filteredCompanySummary]);

  return (
    <Box sx={{ p: 3 }}>
      {/* 标题和操作按钮 */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Box>
          <Typography variant="h5" fontWeight="bold">
            实扣停车费管理
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Excel导入、手动录入、月度汇总
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} alignItems="center">
          <Tooltip title="查看帮助">
            <IconButton onClick={() => openHelp('billing')} color="primary" size="small">
              <HelpOutlineIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="outlined"
            startIcon={<UploadIcon />}
            onClick={() => setImportOpen(true)}
          >
            导入Excel
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setManualOpen(true)}
          >
            手动录入
          </Button>
        </Stack>
      </Stack>

      {/* 筛选栏 - 只保留年份筛选 */}
      <Card variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
          <TextField
            label="年份筛选"
            type="number"
            size="small"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            sx={{ minWidth: 120 }}
            inputProps={{ min: 2000, max: 2100 }}
          />

          <Button
            variant="outlined"
            onClick={loadData}
            disabled={loading}
            startIcon={<SearchIcon />}
          >
            查询
          </Button>
        </Stack>
      </Card>

      {/* 汇总卡片 */}
      <Card variant="outlined" sx={{ p: 2, mb: 2, bgcolor: '#e3f2fd' }}>
        <Stack direction="row" spacing={4} alignItems="center">
          <Box>
            <Typography variant="caption" color="text.secondary">总金额</Typography>
            <Typography variant="h5" fontWeight="bold" color="primary">
              ¥{formatAmount(totalStats.totalAmount)}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">公司数量</Typography>
            <Typography variant="h5" fontWeight="bold">
              {totalStats.totalCount}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">筛选年份</Typography>
            <Typography variant="h5" fontWeight="bold">
              {yearFilter || '全部'}
            </Typography>
          </Box>
        </Stack>
      </Card>

      {/* 12个月汇总表格 - 横向滚动，公司名和总计固定 */}
      <Card variant="outlined" sx={{ mb: 3 }}>
        <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0' }}>
          <Typography variant="subtitle1" fontWeight="bold">
            公司月度汇总
          </Typography>
          <Typography variant="caption" color="text.secondary">
            点击编辑按钮修改各月数据，支持横向滚动查看
          </Typography>
        </Box>

        <Box sx={{ overflowX: 'auto' }}>
          <TableContainer component={Paper} sx={{ maxHeight: 'calc(100vh - 400px)' }}>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                  <TableCell
                    sx={{
                      left: 0,
                      bgcolor: '#f5f5f5',
                      zIndex: 3,
                      minWidth: 150,
                      fontWeight: 'bold',
                      position: 'sticky',
                    }}
                  >
                    公司名称
                  </TableCell>
                  {Array.from({ length: 12 }, (_, i) => (
                    <TableCell key={i} align="center" sx={{ minWidth: 80, fontWeight: 'bold' }}>
                      {String(i + 1).padStart(2, '0')}月
                    </TableCell>
                  ))}
                  <TableCell
                    sx={{
                      right: 0,
                      bgcolor: '#f5f5f5',
                      zIndex: 3,
                      minWidth: 120,
                      fontWeight: 'bold',
                      position: 'sticky',
                    }}
                    align="right"
                  >
                    总计
                  </TableCell>
                  <TableCell
                    sx={{
                      right: 0,
                      bgcolor: '#f5f5f5',
                      zIndex: 2,
                      minWidth: 80,
                      left: 0,
                      transform: 'translateX(100%)',
                      fontWeight: 'bold',
                      position: 'sticky',
                    }}
                    align="center"
                  >
                    操作
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={15} align="center" sx={{ p: 4 }}>
                      <Typography color="text.secondary">加载中...</Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredCompanySummary.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={15} align="center" sx={{ p: 4 }}>
                      <Typography color="text.secondary">暂无数据</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedCompanySummary.map((row, index) => (
                    <TableRow key={index} hover>
                      <TableCell
                        sx={{
                          left: 0,
                          bgcolor: 'background.paper',
                          zIndex: 2,
                          fontWeight: 'bold',
                          position: 'sticky',
                        }}
                      >
                        {row.company_name}
                      </TableCell>
                      {Array.from({ length: 12 }, (_, i) => {
                        const monthKey = String(i + 1).padStart(2, '0');
                        const value = row[monthKey] as number;
                        return (
                          <TableCell key={monthKey} align="center">
                            {value > 0 ? formatAmount(value) : '-'}
                          </TableCell>
                        );
                      })}
                      <TableCell
                        sx={{
                          right: 0,
                          bgcolor: 'background.paper',
                          zIndex: 2,
                          fontWeight: 'bold',
                          position: 'sticky',
                        }}
                        align="right"
                      >
                        {formatAmount(row.total as number)}
                      </TableCell>
                      <TableCell
                        sx={{
                          right: 0,
                          bgcolor: 'background.paper',
                          zIndex: 1,
                          left: 0,
                          transform: 'translateX(100%)',
                          position: 'sticky',
                        }}
                        align="center"
                      >
                        <IconButton
                          size="small"
                          onClick={() => handleOpenEdit(row)}
                          color="primary"
                        >
                          <EditIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[10, 25, 50, 100]}
            component="div"
            count={filteredCompanySummary.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="每页行数:"
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} 共 ${count !== -1 ? count : `超过 ${to}`}`}
          />
        </Box>
      </Card>

      {/* 各种抽屉 */}
      <ImportDrawer
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={handleImport}
        companies={companies}
      />

      <ManualEntryDrawer
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        onSave={handleSaveEntries}
        companies={companies}
      />

      <EditDrawer
        open={editOpen}
        onClose={() => setEditOpen(false)}
        companyName={editingCompanyName}
        year={yearFilter}
        onSave={handleEditSave}
      />
    </Box>
  );
};
