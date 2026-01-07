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
    <Card sx={{ p: 2, mb: 2, bgcolor: '#f5f5f5' }}>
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
    // 只有点击取消或关闭按钮时才关闭，点击背景不关闭
    setDialogOpen(false);
    setEditingRecord(null);
  };

  const handleDrawerClose = () => {
    onClose();
  };

  if (!open) return null;

  return (
    <>
      <Drawer
        anchor="right"
        open={open}
        onClose={handleDrawerClose}
        PaperProps={{ sx: { width: { xs: '100%', sm: 600 }, maxWidth: '100%' } }}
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
            <TableContainer>
              <Table size="small">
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
                  {details.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ p: 3 }}>
                        <Typography color="text.secondary">暂无明细数据</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    details.map((record) => (
                      <TableRow key={record.id} hover>
                        <TableCell>{record.bookingDate}</TableCell>
                        <TableCell>
                          <Typography color="error.main" fontWeight="bold">
                            ¥{formatAmount(record.creditAmount)}
                          </Typography>
                        </TableCell>
                        <TableCell>{record.companyName}</TableCell>
                        <TableCell>
                          <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                            {record.details}
                          </Typography>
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
          </Paper>
        </Box>
      </Drawer>

      {/* 编辑对话框 - 点击背景不会关闭 */}
      <Dialog
        open={dialogOpen}
        onClose={(event, reason) => {
          // 只有通过 ESC 键或点击背景时才阻止关闭
          // 通过按钮调用 handleDialogClose 时会正常关闭
          if (reason === 'backdropClick') {
            return; // 不关闭
          }
          if (reason === 'escapeKeyDown') {
            return; // 不关闭（已通过 disableEscapeKeyDown 禁用）
          }
          handleDialogClose();
        }}
        maxWidth="sm"
        fullWidth
        disableEscapeKeyDown  // 禁用ESC键关闭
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

export const PrepaidParking: React.FC = () => {
  // 状态定义
  const [summary, setSummary] = useState<PrepaidParkingSummary>({
    totalAmount: 0,
    totalCount: 0,
    companySummaries: [],
  });
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);

  // 筛选条件 - 默认当前月
  const defaultStartDate = '2025-12-01';
  const defaultEndDate = '2025-12-31';

  const [filters, setFilters] = useState<PrepaidParkingFilter>({
    consumptionCompanyName: '',
    startDate: defaultStartDate,
    endDate: defaultEndDate,
    page: 1,
    pageSize: 20,
  });

  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);
  const [selectedDetails, setSelectedDetails] = useState<BankTransaction[]>([]);
  const [selectedConsumptionCompanyName, setSelectedConsumptionCompanyName] = useState('');

  // 防抖计时器引用
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  // 数据加载函数
  const loadData = useCallback(async () => {
    // 清除之前的防抖计时器
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    return new Promise<void>((resolve) => {
      debounceTimer.current = setTimeout(async () => {
        setLoading(true);
        try {
          // 并行加载公司列表和汇总数据
          const [companyData, summaryResult] = await Promise.all([
            services.company.getCompanies(''),
            services.prepaidParking.getList(filters),
          ]);

          setCompanies(companyData);
          setSummary(summaryResult.summary);
        } catch (err) {
          console.error('加载数据失败:', err);
          await ShowMessageDialog('错误', `加载失败: ${err}`, 'error');
        } finally {
          setLoading(false);
          resolve();
        }
      }, 100); // 100ms 防抖
    });
  }, [filters]);

  // 初始加载和 filters 变化时重新加载
  useEffect(() => {
    loadData();
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [loadData]);

  // 处理筛选变化
  const handleFilterChange = useCallback((field: keyof PrepaidParkingFilter, value: any) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
      page: 1,
    }));
  }, []);

  // 打开详情
  const handleOpenDetail = useCallback(async (companyName: string) => {
    try {
      setSelectedConsumptionCompanyName(companyName);
      setDetailDrawerOpen(true);

      const details = await services.prepaidParking.getDetailsByConsumptionCompany(companyName, filters);
      setSelectedDetails(details);
    } catch (err) {
      console.error('加载明细失败:', err);
      await ShowMessageDialog('错误', `加载明细失败: ${err}`, 'error');
    }
  }, [filters]);

  // 更新消费公司
  const handleUpdateConsumption = useCallback(async (id: number, consumptionCompanyID: number, notes?: string) => {
    await services.prepaidParking.updateConsumptionCompany(id, consumptionCompanyID, notes);
    // 重新加载数据
    await loadData();
    // 如果详情抽屉还开着，重新加载明细
    if (detailDrawerOpen && selectedConsumptionCompanyName) {
      const details = await services.prepaidParking.getDetailsByConsumptionCompany(selectedConsumptionCompanyName, filters);
      setSelectedDetails(details);
    }
  }, [loadData, detailDrawerOpen, selectedConsumptionCompanyName, filters]);

  return (
    <Box sx={{ p: 3 }}>
      {/* 顶部标题 */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="h5" fontWeight="bold" display="flex" alignItems="center" gap={1}>
          <SummarizeIcon color="primary" />
          预收停车费管理
        </Typography>
        <Typography variant="caption" color="text.secondary">
          管理银行充值记录，按消费公司汇总并分配
        </Typography>
      </Box>

      {/* 汇总信息 */}
      <SummaryCard
        totalAmount={summary.totalAmount}
        totalCount={summary.totalCount}
        companySummaries={summary.companySummaries}
      />

      {/* 筛选面板 - 平铺显示 */}
      <Card sx={{ mb: 2, p: 2 }}>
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
            onClick={loadData}
            startIcon={<SearchIcon />}
            sx={{ minWidth: 100 }}
          >
            查询
          </Button>
        </Stack>
      </Card>

      {/* 汇总表格 */}
      <Paper sx={{ width: '100%', overflow: 'hidden' }}>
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
              ) : summary.companySummaries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ p: 4 }}>
                    <Typography color="text.secondary">
                      暂无数据，请先上传对账单
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                summary.companySummaries.map((comp, idx) => (
                  <TableRow
                    key={comp.companyName + '_' + idx}
                    hover
                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                  >
                    <TableCell>{idx + 1}</TableCell>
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
                          onClick={() => handleOpenDetail(comp.companyName)}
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
      </Paper>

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
