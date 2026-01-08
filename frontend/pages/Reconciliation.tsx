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
  Button,
  TextField,
  Stack,
  Chip,
  Drawer,
  TablePagination,
  CircularProgress,
  Alert,
  AlertTitle,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import {
  Assessment as AssessmentIcon,
  History as HistoryIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { services } from '../services/factory';
import { ReconciliationResult, ReconciliationSnapshot } from '../types';
import { ShowMessageDialog } from '../wailsjs/go/main/App';
import { useHelp } from '../contexts/HelpContext';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

// 工具函数：格式化金额
const formatAmount = (amount: number | undefined): string => {
  if (amount === undefined || amount === null) return '0.00';
  return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

// 工具函数：格式化日期
const formatDate = (dateStr: string | undefined): string => {
  if (!dateStr) return '';
  // YYYYMMDD -> YYYY-MM-DD
  if (dateStr.length === 8) {
    return `${dateStr.slice(0, 4)}-${dateStr.slice(4, 6)}-${dateStr.slice(6, 8)}`;
  }
  return dateStr;
};

/**
 * 对账管理页面
 */
const ReconciliationPage: React.FC = () => {
  // 使用 YYYY-MM 格式的 month 变量
  const currentDate = new Date();
  const defaultMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
  const [month, setMonth] = useState<string>(defaultMonth);
  const [results, setResults] = useState<ReconciliationResult[]>([]);
  const [history, setHistory] = useState<ReconciliationSnapshot[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [historyLoading, setHistoryLoading] = useState<boolean>(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState<boolean>(false);
  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const { openHelp } = useHelp();

  // 获取当前月份的对账结果
  const fetchReconciliation = useCallback(async () => {
    if (!month) {
      await ShowMessageDialog('参数错误', '请选择年月', 'warning');
      return;
    }

    // 从 YYYY-MM 格式解析出年份和月份
    const [year, monthNum] = month.split('-');

    setLoading(true);
    try {
      const data = await services.reconciliation.performReconciliation(year, monthNum);
      setResults(data);

      // 检查是否有负余额
      const hasNegative = data.some(item => item.is_negative);
      if (hasNegative) {
        // 显示警告，但不重复警告（通过状态管理）
        // 实际告警已在后端处理并存入数据库
      }
    } catch (error: any) {
      await ShowMessageDialog('对账失败', error.message || '执行对账时发生错误', 'error');
    } finally {
      setLoading(false);
    }
  }, [month]);

  // 获取对账历史
  const fetchHistory = useCallback(async () => {
    if (!month) {
      return;
    }

    // 从 YYYY-MM 格式解析出年份和月份
    const [year, monthNum] = month.split('-');

    setHistoryLoading(true);
    try {
      const data = await services.reconciliation.getHistory(year, monthNum);
      // Group by year-month and aggregate
      const aggregatedMap = new Map<string, ReconciliationSnapshot>();

      data.forEach(item => {
        const key = `${item.year}-${item.month}`;
        if (!aggregatedMap.has(key)) {
          aggregatedMap.set(key, {
            id: item.id,
            user_id: item.user_id,
            year: item.year,
            month: item.month,
            company: item.company, // Keep first company
            prepaid_balance: 0,
            prepaid_times: 0,
            consumption_amount: 0,
            consumption_times: 0,
            final_balance: 0,
            is_negative: false,
            is_agency: false,
            snapshot_time: item.snapshot_time,
            alert_created: item.alert_created,
            created_at: item.created_at,
            updated_at: item.updated_at,
            // Add aggregated fields for display
            date: `${item.year}${item.month}`,
            total_companies: 0,
            total_prepaid: 0,
            total_consumption: 0,
            negative_companies: 0,
          } as any);
        }

        const agg = aggregatedMap.get(key)!;
        agg.prepaid_balance += item.prepaid_balance;
        agg.prepaid_times += item.prepaid_times;
        agg.consumption_amount += item.consumption_amount;
        agg.consumption_times += item.consumption_times;
        agg.final_balance += item.final_balance;
        agg.total_companies = (agg.total_companies || 0) + 1;
        agg.total_prepaid = (agg.total_prepaid || 0) + item.prepaid_balance;
        agg.total_consumption = (agg.total_consumption || 0) + item.consumption_amount;
        if (item.is_negative) {
          agg.negative_companies = (agg.negative_companies || 0) + 1;
        }
      });

      // Convert map to array for display
      const aggregated = Array.from(aggregatedMap.values());
      setHistory(aggregated);
    } catch (error: any) {
      console.error('获取历史失败:', error);
    } finally {
      setHistoryLoading(false);
    }
  }, [month]);

  // 当抽屉打开时自动刷新历史
  useEffect(() => {
    if (historyDrawerOpen) {
      fetchHistory();
    }
  }, [month, historyDrawerOpen, fetchHistory]);

  // 计算汇总统计
  const summary = React.useMemo(() => {
    const totalCompanies = results.length;
    const negativeBalance = results.filter(r => r.is_negative).length;
    const totalPrepaid = results.reduce((sum, r) => sum + r.prepaid_balance, 0);
    const totalConsumption = results.reduce((sum, r) => sum + r.consumption_amount, 0);
    const totalAgency = results.filter(r => r.is_agency).length;

    return {
      totalCompanies,
      negativeBalance,
      totalPrepaid,
      totalConsumption,
      totalAgency,
    };
  }, [results]);

  // 分页处理
  const handleChangePage = (_: any, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // 获取显示的数据（分页）
  const displayedResults = React.useMemo(() => {
    return results.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [results, page, rowsPerPage]);

  // 渲染状态芯片
  const renderStatusChip = (result: ReconciliationResult) => {
    if (result.is_negative) {
      return <Chip icon={<WarningIcon />} label="欠费" color="error" size="small" />;
    }
    if (result.prepaid_balance >= result.consumption_amount) {
      return <Chip icon={<CheckCircleIcon />} label="正常" color="success" size="small" />;
    }
    return <Chip icon={<WarningIcon />} label="临界" color="warning" size="small" />;
  };

  // 渲染余额（带颜色）
  const renderBalance = (balance: number, isNegative: boolean) => {
    const style = isNegative ? { color: 'error.main', fontWeight: 'bold' } : { color: 'success.main' };
    return (
      <Typography variant="body2" sx={style}>
        {formatAmount(balance)}
      </Typography>
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* 标题区域 */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', mb: 0 }}>
          对账管理
        </Typography>
        <Tooltip title="查看帮助">
          <IconButton onClick={() => openHelp('reconciliation')} color="primary">
            <HelpOutlineIcon />
          </IconButton>
        </Tooltip>
      </Stack>

      {/* 控制面板 */}
      <Card variant="outlined" sx={{ p: 2, mb: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={2} alignItems="center">
            <TextField
              label="年月"
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              size="small"
              sx={{ width: 180 }}
              InputLabelProps={{ shrink: true }}
              inputProps={{ min: "2020-01", max: "2030-12" }}
            />
            <Button
              variant="contained"
              startIcon={<AssessmentIcon />}
              onClick={fetchReconciliation}
              disabled={loading}
              sx={{ height: 40 }}
            >
              {loading ? <CircularProgress size={20} sx={{ mr: 1 }} /> : null}
              执行对账
            </Button>
            <Button
              variant="outlined"
              startIcon={<HistoryIcon />}
              onClick={() => setHistoryDrawerOpen(true)}
              sx={{ height: 40 }}
            >
              查看历史
            </Button>
          </Stack>
        </Stack>
      </Card>

      {/* 汇总统计 */}
      {results.length > 0 && (
        <Card variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#f5f5f5' }}>
          <Stack direction="row" spacing={3} alignItems="center">
            <Box>
              <Typography variant="caption" color="text.secondary">公司总数</Typography>
              <Typography variant="h6" fontWeight="bold">{summary.totalCompanies}</Typography>
            </Box>
            <Divider orientation="vertical" flexItem />
            <Box>
              <Typography variant="caption" color="text.secondary">欠费公司</Typography>
              <Typography variant="h6" fontWeight="bold" color="error.main">{summary.negativeBalance}</Typography>
            </Box>
            <Divider orientation="vertical" flexItem />
            <Box>
              <Typography variant="caption" color="text.secondary">代缴公司</Typography>
              <Typography variant="h6" fontWeight="bold" color="info.main">{summary.totalAgency}</Typography>
            </Box>
            <Divider orientation="vertical" flexItem />
            <Box>
              <Typography variant="caption" color="text.secondary">总预缴费</Typography>
              <Typography variant="h6" fontWeight="bold">{formatAmount(summary.totalPrepaid)}</Typography>
            </Box>
            <Divider orientation="vertical" flexItem />
            <Box>
              <Typography variant="caption" color="text.secondary">总消费额</Typography>
              <Typography variant="h6" fontWeight="bold">{formatAmount(summary.totalConsumption)}</Typography>
            </Box>
          </Stack>
        </Card>
      )}

      {/* 历史记录抽屉 */}
      <Drawer
        anchor="right"
        open={historyDrawerOpen}
        onClose={() => setHistoryDrawerOpen(false)}
        PaperProps={{ sx: { width: 800, p: 3 } }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            对账历史记录 ({month})
          </Typography>
          <IconButton onClick={() => setHistoryDrawerOpen(false)} size="small">
            <CloseIcon />
          </IconButton>
        </Box>

        {historyLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
            <CircularProgress />
          </Box>
        ) : history.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
            <Typography variant="h6">暂无历史记录</Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              请先执行对账，系统会自动保存历史快照
            </Typography>
          </Box>
        ) : (
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                  <TableCell>对账时间</TableCell>
                  <TableCell>消费公司数</TableCell>
                  <TableCell>欠费公司数</TableCell>
                  <TableCell>总预缴费</TableCell>
                  <TableCell>总消费额</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {history.map((snapshot, index) => (
                  <TableRow key={index} hover>
                    <TableCell>{formatDate(snapshot.date)}</TableCell>
                    <TableCell>{snapshot.total_companies}</TableCell>
                    <TableCell>
                      <Typography
                        color={snapshot.negative_companies && snapshot.negative_companies > 0 ? 'error' : 'inherit'}
                        fontWeight={snapshot.negative_companies && snapshot.negative_companies > 0 ? 'bold' : 'normal'}
                      >
                        {snapshot.negative_companies}
                      </Typography>
                    </TableCell>
                    <TableCell>{formatAmount(snapshot.total_prepaid)}</TableCell>
                    <TableCell>{formatAmount(snapshot.total_consumption)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Drawer>

      {/* 对账结果表格 */}
      {results.length > 0 && (
        <Card variant="outlined" sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
            对账结果 ({results.length}家公司)
          </Typography>
          <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 600 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                  <TableCell sx={{ bgcolor: '#f5f5f5' }}>序号</TableCell>
                  <TableCell sx={{ bgcolor: '#f5f5f5' }}>消费公司</TableCell>
                  <TableCell sx={{ bgcolor: '#f5f5f5' }}>预缴费余额</TableCell>
                  <TableCell sx={{ bgcolor: '#f5f5f5' }}>本月消费</TableCell>
                  <TableCell sx={{ bgcolor: '#f5f5f5' }}>最终余额</TableCell>
                  <TableCell sx={{ bgcolor: '#f5f5f5' }}>缴费次数</TableCell>
                  <TableCell sx={{ bgcolor: '#f5f5f5' }}>消费次数</TableCell>
                  <TableCell sx={{ bgcolor: '#f5f5f5' }}>状态</TableCell>
                  <TableCell sx={{ bgcolor: '#f5f5f5' }}>备注</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {displayedResults.map((result, index) => (
                  <TableRow
                    key={index}
                    sx={{
                      bgcolor: result.is_negative ? '#fff5f5' : 'inherit',
                      '&:hover': { bgcolor: result.is_negative ? '#ffebee' : '#f5f5f5' }
                    }}
                  >
                    <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="body2" fontWeight="bold">
                          {result.company}
                        </Typography>
                        {result.is_agency && (
                          <Chip label="代缴" size="small" color="info" variant="outlined" />
                        )}
                      </Stack>
                    </TableCell>
                    <TableCell>{formatAmount(result.prepaid_balance)}</TableCell>
                    <TableCell>{formatAmount(result.consumption_amount)}</TableCell>
                    <TableCell>{renderBalance(result.final_balance, result.is_negative)}</TableCell>
                    <TableCell>{result.prepaid_times}</TableCell>
                    <TableCell>{result.consumption_times}</TableCell>
                    <TableCell>{renderStatusChip(result)}</TableCell>
                    <TableCell>
                      {result.is_negative ? '预缴费不足以抵扣本月消费' :
                       result.prepaid_balance === 0 ? '无预缴费记录' : '正常'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={results.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="每页行数:"
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} 共 ${count} 条`}
          />
        </Card>
      )}

      {/* 空状态提示 */}
      {results.length === 0 && !loading && (
        <Card variant="outlined" sx={{ p: 6, textAlign: 'center', mt: 3 }}>
          <AssessmentIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            暂无对账数据
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            请选择年月，然后点击"执行对账"按钮开始对账
          </Typography>
          <Alert severity="info" sx={{ textAlign: 'left' }}>
            <AlertTitle>对账说明</AlertTitle>
            - 系统将根据所选月份的消费数据和预缴费记录进行对账<br />
            - 欠费公司（余额为负）会自动触发告警并显示在系统通知中<br />
            - 支持代缴场景：缴费公司与消费公司不一致时，按消费公司统计<br />
            - 每次对账结果会自动保存为历史快照，便于追溯
          </Alert>
        </Card>
      )}
    </Box>
  );
};

export default ReconciliationPage;
