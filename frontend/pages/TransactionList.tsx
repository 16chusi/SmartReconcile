import React, { useState, useEffect, useCallback } from 'react';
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
  Chip,
  Tooltip,
  TablePagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Collapse,
  Divider,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Search as SearchIcon,
  FilterList as FilterListIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { services } from '../services/factory';
import { BankTransaction, StatementFile, TransactionFilters } from '../types';
import { ShowMessageDialog } from '../wailsjs/go/main/App';
import { useHelp } from '../contexts/HelpContext';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

interface TransactionListProps {
  fileId?: number;
}

export const TransactionList: React.FC<TransactionListProps> = ({ fileId: propFileId }) => {
  const fileId = propFileId ? String(propFileId) : undefined;

  const [file, setFile] = useState<StatementFile | null>(null);
  const [transactions, setTransactions] = useState<BankTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const { openHelp } = useHelp();

  // 筛选条件
  const [filters, setFilters] = useState<TransactionFilters>({
    startDate: '',
    endDate: '',
    transactionType: '',
    minAmount: undefined,
    maxAmount: undefined,
    search: '',
    sortBy: 'booking_date',
    sortOrder: 'desc',
    page: 1,
    pageSize: 50,
  });

  const [showFilters, setShowFilters] = useState(false);

  // 加载文件信息
  const loadFile = useCallback(async () => {
    if (!fileId) return;
    try {
      const result = await services.statementFile.getFileById(parseInt(fileId));
      setFile(result);
    } catch (err) {
      console.error('加载文件信息失败:', err);
    }
  }, [fileId]);

  // 加载交易记录
  const loadTransactions = useCallback(async () => {
    if (!fileId) return;
    setLoading(true);
    try {
      const result = await services.statementFile.getTransactions(parseInt(fileId), filters);
      setTransactions(result.transactions);
      setTotal(result.total);
    } catch (err) {
      console.error('加载交易记录失败:', err);
    } finally {
      setLoading(false);
    }
  }, [fileId, filters]);

  useEffect(() => {
    loadFile();
  }, [loadFile]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  // 处理筛选变化
  const handleFilterChange = (field: keyof TransactionFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
      page: 1, // 重置到第一页
    }));
  };

  // 处理分页变化
  const handlePageChange = (event: any, newPage: number) => {
    setFilters(prev => ({ ...prev, page: newPage + 1 }));
  };

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({
      ...prev,
      pageSize: parseInt(event.target.value, 10),
      page: 1,
    }));
  };

  // 导出交易记录
  const handleExport = async () => {
    // 这里可以实现导出功能
    await ShowMessageDialog('提示', '导出功能待实现', 'info');
  };

  // 格式化金额
  const formatAmount = (amount: number, type: 'debit' | 'credit') => {
    if (!amount || amount === 0) return '-';
    const formatted = amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (type === 'debit' && amount > 0) {
      return <span style={{ color: '#d32f2f' }}>{formatted}</span>;
    }
    if (type === 'credit' && amount > 0) {
      return <span style={{ color: '#2e7d32' }}>{formatted}</span>;
    }
    return formatted;
  };

  // 格式化日期
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN');
  };

  // 余额颜色
  const getBalanceColor = (balance: number) => {
    if (balance < 0) return 'error.main';
    if (balance > 100000) return 'success.main';
    return 'text.primary';
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* 顶部操作栏 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          {fileId && (
            <Typography variant="caption" color="text.secondary" sx={{ bgcolor: 'grey.100', px: 1, py: 0.5, borderRadius: 1 }}>
              文件ID: {fileId}
            </Typography>
          )}
          <Box>
            <Typography variant="h5" fontWeight="bold">
              交易明细
            </Typography>
            {file && (
              <Typography variant="caption" color="text.secondary">
                {file.originalName} - {file.accountName} ({file.periodStart} ~ {file.periodEnd})
              </Typography>
            )}
          </Box>
        </Stack>
        <Stack direction="row" spacing={1}>
          <Tooltip title="查看帮助">
            <IconButton onClick={() => openHelp('transactions')} color="primary">
              <HelpOutlineIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="outlined"
            startIcon={<FilterListIcon />}
            onClick={() => setShowFilters(!showFilters)}
          >
            筛选
          </Button>
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={handleExport}
          >
            导出
          </Button>
        </Stack>
      </Box>

      {/* 汇总信息卡片 */}
      {file && (
        <Card sx={{ mb: 2, p: 2 }}>
          <Stack direction="row" spacing={3} justifyContent="space-around" flexWrap="wrap">
            <Box textAlign="center">
              <Typography variant="caption" color="text.secondary">期初余额</Typography>
              <Typography variant="h6" fontWeight="bold" color="primary">
                {file.openingBalance?.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) || 0}
              </Typography>
            </Box>
            <Box textAlign="center">
              <Typography variant="caption" color="text.secondary">借方合计</Typography>
              <Typography variant="h6" fontWeight="bold" color="error">
                {file.debitTotal?.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) || 0}
              </Typography>
            </Box>
            <Box textAlign="center">
              <Typography variant="caption" color="text.secondary">贷方合计</Typography>
              <Typography variant="h6" fontWeight="bold" color="success">
                {file.creditTotal?.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) || 0}
              </Typography>
            </Box>
            <Box textAlign="center">
              <Typography variant="caption" color="text.secondary">期末余额</Typography>
              <Typography variant="h6" fontWeight="bold" color={getBalanceColor(file.closingBalance || 0)}>
                {file.closingBalance?.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) || 0}
              </Typography>
            </Box>
            <Box textAlign="center">
              <Typography variant="caption" color="text.secondary">记录数</Typography>
              <Typography variant="h6" fontWeight="bold">
                {file.recordCount || 0}
              </Typography>
            </Box>
          </Stack>
        </Card>
      )}

      {/* 筛选面板 */}
      <Collapse in={showFilters}>
        <Card sx={{ mb: 2, p: 2 }}>
          <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
            筛选条件
          </Typography>
          <Stack spacing={2}>
            <Stack direction="row" spacing={2}>
              <TextField
                label="开始日期"
                type="date"
                size="small"
                value={filters.startDate}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ flex: 1 }}
              />
              <TextField
                label="结束日期"
                type="date"
                size="small"
                value={filters.endDate}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ flex: 1 }}
              />
              <FormControl size="small" sx={{ flex: 1 }}>
                <InputLabel>交易类型</InputLabel>
                <Select
                  value={filters.transactionType}
                  onChange={(e) => handleFilterChange('transactionType', e.target.value)}
                  label="交易类型"
                >
                  <MenuItem value="">全部</MenuItem>
                  <MenuItem value="消费">消费</MenuItem>
                  <MenuItem value="退款">退款</MenuItem>
                  <MenuItem value="转账">转账</MenuItem>
                </Select>
              </FormControl>
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                label="最小金额"
                type="number"
                size="small"
                value={filters.minAmount || ''}
                onChange={(e) => handleFilterChange('minAmount', e.target.value ? parseFloat(e.target.value) : undefined)}
                sx={{ flex: 1 }}
              />
              <TextField
                label="最大金额"
                type="number"
                size="small"
                value={filters.maxAmount || ''}
                onChange={(e) => handleFilterChange('maxAmount', e.target.value ? parseFloat(e.target.value) : undefined)}
                sx={{ flex: 1 }}
              />
              <TextField
                label="搜索"
                size="small"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                sx={{ flex: 2 }}
                InputProps={{
                  startAdornment: <SearchIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
              />
            </Stack>
            <Stack direction="row" spacing={2}>
              <FormControl size="small" sx={{ flex: 1 }}>
                <InputLabel>排序字段</InputLabel>
                <Select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  label="排序字段"
                >
                  <MenuItem value="booking_date">记账日期</MenuItem>
                  <MenuItem value="amount">金额</MenuItem>
                  <MenuItem value="balance">余额</MenuItem>
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ flex: 1 }}>
                <InputLabel>排序方式</InputLabel>
                <Select
                  value={filters.sortOrder}
                  onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                  label="排序方式"
                >
                  <MenuItem value="desc">降序</MenuItem>
                  <MenuItem value="asc">升序</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          </Stack>
        </Card>
      </Collapse>

      {/* 交易记录表格 */}
      <Paper sx={{ width: '100%', overflow: 'hidden' }}>
        <TableContainer sx={{ maxHeight: 'calc(100vh - 400px)' }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>序号</TableCell>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>记账日期</TableCell>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>凭证类型</TableCell>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>摘要</TableCell>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>借方金额</TableCell>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>贷方金额</TableCell>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>余额</TableCell>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>对方户名</TableCell>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>备注</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ p: 4 }}>
                    <Typography color="text.secondary">加载中...</Typography>
                  </TableCell>
                </TableRow>
              ) : transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ p: 4 }}>
                    <Typography color="text.secondary">
                      {filters.search || filters.startDate || filters.endDate || filters.transactionType
                        ? '未找到匹配的交易记录'
                        : '暂无交易记录'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((transaction) => (
                  <TableRow
                    key={transaction.id}
                    hover
                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                  >
                    <TableCell>{transaction.sequenceNo}</TableCell>
                    <TableCell>{formatDate(transaction.bookingDate)}</TableCell>
                    <TableCell>
                      <Chip
                        label={transaction.voucherType || '-'}
                        size="small"
                        variant="outlined"
                        sx={{ minWidth: 60 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          whiteSpace: 'normal',
                          wordWrap: 'break-word',
                        }}
                      >
                        {transaction.details || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>{formatAmount(transaction.debitAmount, 'debit')}</TableCell>
                    <TableCell>{formatAmount(transaction.creditAmount, 'credit')}</TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        fontWeight="bold"
                        color={getBalanceColor(transaction.balance)}
                      >
                        {transaction.balance.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          whiteSpace: 'normal',
                          wordWrap: 'break-word',
                        }}
                      >
                        {transaction.companyName || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          whiteSpace: 'normal',
                          wordWrap: 'break-word',
                          display: 'block',
                        }}
                      >
                        {transaction.notes || '-'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[10, 20, 50, 100]}
          component="div"
          count={total}
          rowsPerPage={filters.pageSize || 50}
          page={(filters.page || 1) - 1}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
          labelRowsPerPage="每页行数"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} 共 ${count} 条`}
        />
      </Paper>

      {/* 统计信息 */}
      <Box sx={{ mt: 2 }}>
        <Card sx={{ p: 2 }}>
          <Stack direction="row" spacing={3} flexWrap="wrap">
            <Box>
              <Typography variant="caption" color="text.secondary">当前显示</Typography>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ ml: 1, display: 'inline' }}>
                {transactions.length}
              </Typography>
              <Typography variant="caption" color="text.secondary"> 条记录</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">总记录数</Typography>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ ml: 1, display: 'inline' }}>
                {total}
              </Typography>
            </Box>
            {file && (
              <>
                <Box>
                  <Typography variant="caption" color="text.secondary">借方合计</Typography>
                  <Typography variant="subtitle1" fontWeight="bold" color="error" sx={{ ml: 1, display: 'inline' }}>
                    {file.debitTotal?.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) || 0}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">贷方合计</Typography>
                  <Typography variant="subtitle1" fontWeight="bold" color="success" sx={{ ml: 1, display: 'inline' }}>
                    {file.creditTotal?.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) || 0}
                  </Typography>
                </Box>
              </>
            )}
          </Stack>
        </Card>
      </Box>
    </Box>
  );
};

export default TransactionList;