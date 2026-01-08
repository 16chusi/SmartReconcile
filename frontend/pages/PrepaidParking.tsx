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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Drawer,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TablePagination,
} from '@mui/material';
import {
  Search as SearchIcon,
  Edit as EditIcon,
  Visibility as VisibilityIcon,
  Summarize as SummarizeIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { services } from '../services/factory';
import { PrepaidParkingRecord, PrepaidParkingFilter, Company, BankTransaction, PrepaidParkingSummary } from '../types';
import { ShowMessageDialog } from '../wailsjs/go/main/App';
import { useHelp } from '../contexts/HelpContext';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

// 工具函数：格式化金额（使用缓存避免重复计算）
const formatAmountCache = new Map<number, string>();
const formatAmount = (amount: number | undefined): string => {
  if (amount === undefined || amount === null) return '0.00';
  const key = Math.round(amount * 100) / 100; // 保留2位小数作为key
  if (formatAmountCache.has(key)) {
    return formatAmountCache.get(key)!;
  }
  const result = key.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  formatAmountCache.set(key, result);
  // 限制缓存大小
  if (formatAmountCache.size > 1000) {
    const firstKey = formatAmountCache.keys().next().value;
    if (firstKey !== undefined) {
      formatAmountCache.delete(firstKey);
    }
  }
  return result;
};

interface SummaryCardProps {
  totalAmount: number;
  totalCount: number;
  companySummaries: { companyName: string; totalAmount: number; count: number }[];
}

const SummaryCard: React.FC<SummaryCardProps> = React.memo(({ totalAmount, totalCount, companySummaries }) => {
  // 使用 useMemo 缓存格式化结果
  const formattedAmount = useMemo(() => formatAmount(totalAmount), [totalAmount]);

  return (
    <Card variant="outlined" sx={{ p: 2, mb: 2, bgcolor: '#f5f5f5' }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} useFlexGap flexWrap="wrap">
        <Box sx={{ flex: 1, minWidth: 150, textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">总金额</Typography>
          <Typography variant="h5" fontWeight="bold" color="primary">
            ¥{formattedAmount}
          </Typography>
        </Box>
        <Box sx={{ flex: 1, minWidth: 100, textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">总笔数</Typography>
          <Typography variant="h5" fontWeight="bold">
            {totalCount}
          </Typography>
        </Box>
        <Box sx={{ flex: 2, minWidth: 250 }}>
          <Typography variant="caption" color="text.secondary" gutterBottom display="block">
            共 {companySummaries.length} 个公司
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {companySummaries.length > 0 ? '已按消费公司汇总' : '暂无汇总数据'}
          </Typography>
        </Box>
      </Stack>
    </Card>
  );
});

interface DetailDrawerProps {
  open: boolean;
  onClose: () => void;
  details: BankTransaction[];
  companies: Company[];
  onUpdate: (id: number, consumptionCompanyID: number, notes?: string) => Promise<void>;
  consumptionCompanyName: string;
}

const DetailDrawer: React.FC<DetailDrawerProps> = React.memo(({ open, onClose, details, companies, onUpdate, consumptionCompanyName }) => {
  const [editingRecord, setEditingRecord] = useState<BankTransaction | null>(null);
  const [consumptionCompanyID, setConsumptionCompanyID] = useState<number>(0);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(15);

  // Reset pagination when details change
  useEffect(() => {
    setPage(0);
  }, [details]);

  const handleEditClick = (record: BankTransaction) => {
    setEditingRecord(record);
    setConsumptionCompanyID(record.companyId || 0);
    setNotes(record.notes || '');
    setDialogOpen(true);
  };

  const handleUpdate = async () => {
    if (!editingRecord) return;
    setLoading(true);
    try {
      await onUpdate(editingRecord.id, consumptionCompanyID, notes);
      await ShowMessageDialog('成功', '消费公司更新成功', 'success');
      setDialogOpen(false);
      setEditingRecord(null);
    } catch (error) {
      await ShowMessageDialog('错误', `更新失败: ${error}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setEditingRecord(null);
  };

  const handleDrawerClose = () => {
    onClose();
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  if (!open) return null;

  // Paginated details
  const paginatedDetails = details.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <>
      <Drawer
        anchor="right"
        open={open}
        onClose={handleDrawerClose}
        PaperProps={{ sx: { width: { xs: '100%', sm: 700 }, maxWidth: '100%' } }}
      >
        <Box sx={{ width: '100%', p: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <VisibilityIcon color="primary" />
              <Typography variant="h6" fontWeight="bold">
                消费明细 - {consumptionCompanyName}
              </Typography>
            </Stack>
            <IconButton onClick={handleDrawerClose} size="small">
              <CloseIcon />
            </IconButton>
          </Stack>

          <Typography variant="caption" color="text.secondary" gutterBottom display="block" sx={{ mb: 2 }}>
            共 {details.length} 条明细记录，可单独修改每条记录的消费公司
          </Typography>

          <Paper variant="outlined" sx={{ mb: 2 }}>
            <TableContainer sx={{ maxHeight: 400 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow sx={{ bgcolor: 'grey.100' }}>
                    <TableCell sx={{ fontWeight: 'bold' }}>日期</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>金额</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>缴费公司</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>摘要</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>操作</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedDetails.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ p: 3 }}>
                        <Typography color="text.secondary">暂无明细数据</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedDetails.map((record) => (
                      <TableRow key={record.id} hover>
                        <TableCell>{record.bookingDate}</TableCell>
                        <TableCell>
                          <Typography color="error.main" fontWeight="bold">
                            ¥{formatAmount(record.creditAmount)}
                          </Typography>
                        </TableCell>
                        <TableCell>{record.companyName}</TableCell>
                        <TableCell>
                          <Tooltip title={record.details}>
                            <Typography variant="body2" noWrap sx={{ maxWidth: 180 }}>
                              {record.details}
                            </Typography>
                          </Tooltip>
                        </TableCell>
                        <TableCell>
                          <Tooltip title="修改消费公司">
                            <IconButton
                              size="small"
                              onClick={() => handleEditClick(record)}
                              color="primary"
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[15, 30, 50]}
              component="div"
              count={details.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              labelRowsPerPage="每页行数:"
              labelDisplayedRows={({ from, to, count }) => `${from}-${to} 共 ${count !== -1 ? count : `超过 ${to}`}`}
            />
          </Paper>
        </Box>
      </Drawer>

      {/* 编辑对话框 - 点击背景不会关闭 */}
      <Dialog
        open={dialogOpen}
        onClose={(event, reason) => {
          if (reason === 'backdropClick' || reason === 'escapeKeyDown') {
            return;
          }
          handleDialogClose();
        }}
        maxWidth="sm"
        fullWidth
        disableEscapeKeyDown
      >
        <DialogTitle>修改消费公司</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Box>
              <Typography variant="caption" color="text.secondary">原缴费公司</Typography>
              <Typography variant="body1" fontWeight="bold">
                {editingRecord?.companyName}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">交易日期</Typography>
              <Typography variant="body1" fontWeight="bold">
                {editingRecord?.bookingDate}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">金额</Typography>
              <Typography variant="body1" fontWeight="bold" color="error.main">
                ¥{editingRecord ? formatAmount(editingRecord.creditAmount) : '0.00'}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                消费公司 <span style={{ color: '#d32f2f' }}>*</span>
              </Typography>
              <FormControl fullWidth size="small">
                <InputLabel>选择消费公司</InputLabel>
                <Select
                  value={consumptionCompanyID}
                  onChange={(e) => setConsumptionCompanyID(e.target.value as number)}
                  label="选择消费公司"
                >
                  <MenuItem value={0}>
                    <em>未分配</em>
                  </MenuItem>
                  {companies.map((comp) => (
                    <MenuItem key={comp.id} value={parseInt(comp.id)}>
                      {comp.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                备注
              </Typography>
              <TextField
                fullWidth
                size="small"
                multiline
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="请输入备注信息（可选）"
              />
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose} color="secondary">
            取消
          </Button>
          <Button onClick={handleUpdate} variant="contained" disabled={loading}>
            保存
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
});

interface SummaryTableProps {
  summaries: PrepaidParkingSummary['companySummaries'];
  loading: boolean;
  onOpenDetail: (companyName: string) => void;
}

const SummaryTable: React.FC<SummaryTableProps> = React.memo(({ summaries, loading, onOpenDetail }) => {
  // 分页状态
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // 分页数据
  const paginatedSummaries = summaries.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Paper variant="outlined" sx={{ width: '100%', overflow: 'hidden' }}>
      <TableContainer sx={{ maxHeight: 'calc(100vh - 450px)' }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>序号</TableCell>
              <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>消费公司</TableCell>
              <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>充值金额合计</TableCell>
              <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>笔数</TableCell>
              <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>最后缴费日期</TableCell>
              <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>操作</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ p: 4 }}>
                  <Typography color="text.secondary">加载中...</Typography>
                </TableCell>
              </TableRow>
            ) : summaries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ p: 4 }}>
                  <Typography color="text.secondary">
                    暂无数据，请先上传对账单或调整筛选条件
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginatedSummaries.map((comp, idx) => (
                <TableRow
                  key={comp.companyId || comp.companyName}
                  hover
                  sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                >
                  <TableCell>{page * rowsPerPage + idx + 1}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium">
                      {comp.companyName}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography color="success.main" fontWeight="bold">
                      ¥{formatAmount(comp.totalAmount)}
                    </Typography>
                  </TableCell>
                  <TableCell>{comp.count}</TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {comp.lastPaymentDate || '-'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Tooltip title="查看明细">
                      <IconButton
                        size="small"
                        onClick={() => onOpenDetail(comp.companyName)}
                        color="primary"
                      >
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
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
        count={summaries.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        labelRowsPerPage="每页行数:"
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} 共 ${count !== -1 ? count : `超过 ${to}`}`}
      />
    </Paper>
  );
});


export const PrepaidParking: React.FC = () => {
  const { openHelp } = useHelp();

  // 状态定义
  const [summary, setSummary] = useState<PrepaidParkingSummary>({
    totalAmount: 0,
    totalCount: 0,
    companySummaries: [],
  });
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // 筛选条件 - 默认当月
  const defaultStartDate = '2025-12-01';
  const defaultEndDate = '2025-12-31';

  const [filters, setFilters] = useState<PrepaidParkingFilter>({
    consumptionCompanyName: '',
    startDate: defaultStartDate,
    endDate: defaultEndDate,
    page: 1,
    pageSize: 1000, // 获取所有汇总，前端分页
  });

  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);
  const [selectedDetails, setSelectedDetails] = useState<BankTransaction[]>([]);
  const [selectedConsumptionCompanyName, setSelectedConsumptionCompanyName] = useState('');

  // 防抖计时器引用
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  // Ref for stable callbacks
  const filtersRef = useRef(filters);
  useEffect(() => {
    filtersRef.current = filters;
  }, [filters]);

  // 加载汇总数据函数 (防抖)
  const loadSummaryData = useCallback(async (currentFilters: PrepaidParkingFilter) => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    debounceTimer.current = setTimeout(async () => {
      setLoading(true);
      try {
        const summaryResult = await services.prepaidParking.getList(currentFilters);
        setSummary(summaryResult.summary);
      } catch (err) {
        console.error('加载汇总数据失败:', err);
        await ShowMessageDialog('错误', `加载汇总数据失败: ${err}`, 'error');
      } finally {
        setLoading(false);
        setInitialLoading(false);
      }
    }, 250); // 增加防抖时间
  }, []);

  // 初始加载：仅加载一次公司列表，然后加载汇总数据
  useEffect(() => {
    const fetchInitialData = async () => {
      setInitialLoading(true);
      try {
        const companyData = await services.company.getCompanies('');
        setCompanies(companyData);
        await loadSummaryData(filters);
      } catch (err) {
        console.error('加载初始数据失败:', err);
        await ShowMessageDialog('错误', `加载公司列表失败: ${err}`, 'error');
      }
    };
    fetchInitialData();

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // 确保只在挂载时运行

  // filters 变化时仅重新加载汇总数据
  useEffect(() => {
    if (!initialLoading) {
      loadSummaryData(filters);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, initialLoading]);


  // 处理筛选变化
  const handleFilterChange = useCallback((field: keyof PrepaidParkingFilter, value: any) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
      page: 1,
    }));
  }, []);

  // 手动查询按钮
  const handleManualSearch = useCallback(() => {
    loadSummaryData(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  // 打开详情 (稳定)
  const handleOpenDetail = useCallback(async (companyName: string) => {
    setDetailDrawerOpen(true);
    setSelectedConsumptionCompanyName(companyName);
    try {
      // 使用 ref 获取最新 filters，避免 callback 依赖
      const details = await services.prepaidParking.getDetailsByConsumptionCompany(companyName, filtersRef.current);
      setSelectedDetails(details);
    } catch (err) {
      console.error('加载明细失败:', err);
      await ShowMessageDialog('错误', `加载明细失败: ${err}`, 'error');
    }
  }, []);

  // 更新消费公司 (稳定)
  const handleUpdateConsumption = useCallback(async (id: number, consumptionCompanyID: number, notes?: string) => {
    await services.prepaidParking.updateConsumptionCompany(id, consumptionCompanyID, notes);
    // 重新加载数据
    await loadSummaryData(filtersRef.current);
    // 如果详情抽屉还开着，重新加载明细
    if (detailDrawerOpen && selectedConsumptionCompanyName) {
      const details = await services.prepaidParking.getDetailsByConsumptionCompany(selectedConsumptionCompanyName, filtersRef.current);
      setSelectedDetails(details);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detailDrawerOpen, selectedConsumptionCompanyName]);

  return (
    <Box sx={{ p: 3 }}>
      {/* 顶部标题 */}
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="h5" fontWeight="bold" display="flex" alignItems="center" gap={1}>
            <SummarizeIcon color="primary" />
            预收停车费管理
          </Typography>
          <Typography variant="caption" color="text.secondary">
            管理银行充值记录，按消费公司汇总并分配
          </Typography>
        </Box>
        <Tooltip title="查看帮助">
          <IconButton onClick={() => openHelp('transactions')} color="primary" size="small">
            <HelpOutlineIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* 汇总信息 */}
      <SummaryCard
        totalAmount={summary.totalAmount}
        totalCount={summary.totalCount}
        companySummaries={summary.companySummaries}
      />

      {/* 筛选面板 - 平铺显示 */}
      <Card variant="outlined" sx={{ mb: 2, p: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="flex-end">
          <TextField
            label="消费公司（模糊查询）"
            size="small"
            value={filters.consumptionCompanyName || ''}
            onChange={(e) => handleFilterChange('consumptionCompanyName', e.target.value)}
            placeholder="输入公司名称模糊查询"
            sx={{ flex: 1, minWidth: 180 }}
          />
          <TextField
            label="开始日期"
            type="date"
            size="small"
            value={filters.startDate || ''}
            onChange={(e) => handleFilterChange('startDate', e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ flex: 1, minWidth: 150 }}
          />
          <TextField
            label="结束日期"
            type="date"
            size="small"
            value={filters.endDate || ''}
            onChange={(e) => handleFilterChange('endDate', e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ flex: 1, minWidth: 150 }}
          />
          <Button
            variant="contained"
            onClick={handleManualSearch}
            startIcon={<SearchIcon />}
            sx={{ minWidth: 100 }}
            disabled={loading || initialLoading}
          >
            查询
          </Button>
        </Stack>
      </Card>

      {/* 汇总表格 */}
      <SummaryTable
        summaries={summary.companySummaries}
        loading={loading || initialLoading}
        onOpenDetail={handleOpenDetail}
      />

      {/* 详情抽屉 */}
      <DetailDrawer
        open={detailDrawerOpen}
        onClose={() => {
          setDetailDrawerOpen(false);
          setSelectedDetails([]);
          setSelectedConsumptionCompanyName('');
        }}
        details={selectedDetails}
        companies={companies}
        onUpdate={handleUpdateConsumption}
        consumptionCompanyName={selectedConsumptionCompanyName}
      />
    </Box>
  );
};

export default PrepaidParking;
