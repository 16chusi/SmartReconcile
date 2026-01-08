import React, { useState, useMemo } from 'react';
import {
  Box, Paper, Typography, Button, Stack,
  TextField, MenuItem, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, TableSortLabel, TablePagination,
  Tooltip, IconButton
} from '@mui/material';
import { ArrowBack as ArrowBackIcon, HelpOutline as HelpOutlineIcon } from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import html2canvas from 'html2canvas';
import { reportService, CompanyComparison as CompanyComparisonType } from '../services/reportService';
import { useHelp } from '../contexts/HelpContext';

interface CompanyComparisonProps {
  onBack?: () => void;
}

export const CompanyComparison: React.FC<CompanyComparisonProps> = ({ onBack }) => {
  const { openHelp } = useHelp();
  const [year, setYear] = useState('2025');
  const [month, setMonth] = useState('11');
  const [data, setData] = useState<CompanyComparisonType[]>([]);
  const [loading, setLoading] = useState(false);
  const [orderBy, setOrderBy] = useState<keyof CompanyComparisonType>('prepaid_amount');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  
  // 分页状态
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // 获取公司缴费消费对比数据
  const fetchCompanyComparison = async () => {
    setLoading(true);
    try {
      const result = await reportService.getCompanyComparison(year, month);
      const dataArray = Array.isArray(result) ? result : [];
      setData(dataArray);
      setPage(0); // 重置到第一页
    } catch (error) {
      console.error('获取公司缴费消费对比失败:', error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  // 导出图片
  const exportToImage = async (elementId: string, filename: string) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        backgroundColor: '#ffffff',
        scale: 2
      });
      const link = document.createElement('a');
      link.download = `${filename}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } catch (error) {
      console.error('导出图片失败:', error);
    }
  };

  // 排序处理
  const handleSort = (property: keyof CompanyComparisonType) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  // 分页处理
  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // 排序后的数据
  const sortedData = useMemo(() => {
    return (data || []).slice().sort((a, b) => {
      if (a[orderBy] < b[orderBy]) return order === 'asc' ? -1 : 1;
      if (a[orderBy] > b[orderBy]) return order === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, orderBy, order]);

  // 当前页数据
  const pageData = useMemo(() => {
    return sortedData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [sortedData, page, rowsPerPage]);

  // 图表数据（仅显示前10家公司）
  const chartData = sortedData.slice(0, 10).map(item => ({
    name: item.company_name,
    缴费: item.prepaid_amount,
    消费: item.consumption_amount,
    余额: item.balance
  }));

  return (
    <Box sx={{ p: 3 }}>
      {/* 标题和返回按钮 */}
      <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          {onBack && (
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={onBack}
            >
              返回
            </Button>
          )}
          <Typography variant="h4" fontWeight="bold">
            公司缴费消费对比
          </Typography>
        </Stack>
        <Tooltip title="查看帮助">
          <IconButton onClick={() => openHelp('reports')} color="primary" size="small">
            <HelpOutlineIcon />
          </IconButton>
        </Tooltip>
      </Stack>

      {/* 控制面板 */}
      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
          <TextField
            label="年份"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            size="small"
            sx={{ width: 100 }}
          />
          <TextField
            label="月份"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            size="small"
            sx={{ width: 100 }}
            select
          >
            {Array.from({ length: 12 }, (_, i) => (
              <MenuItem key={i+1} value={(i+1).toString().padStart(2, '0')}>
                {(i+1).toString().padStart(2, '0')}
              </MenuItem>
            ))}
          </TextField>
          <Button
            variant="contained"
            onClick={fetchCompanyComparison}
            disabled={loading}
          >
            {loading ? '查询中...' : '查询'}
          </Button>
        </Stack>
      </Paper>

      {/* 数据展示 */}
      {data.length > 0 && (
        <>
          {/* 统计概览 */}
          <Paper variant="outlined" sx={{ p: 3, mb: 3, bgcolor: '#f5f5f5' }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              统计概览
            </Typography>
            <Stack direction="row" spacing={4} flexWrap="wrap">
              <Box>
                <Typography variant="caption" color="text.secondary">总缴费公司数</Typography>
                <Typography variant="h5" color="success.main" fontWeight="bold">
                  {data.filter(d => d.prepaid_amount > 0).length} 家
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">总消费公司数</Typography>
                <Typography variant="h5" color="error.main" fontWeight="bold">
                  {data.filter(d => d.consumption_amount > 0).length} 家
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">欠费公司数</Typography>
                <Typography variant="h5" color="error" fontWeight="bold">
                  {data.filter(d => d.is_negative).length} 家
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">代缴公司数</Typography>
                <Typography variant="h5" color="info.main" fontWeight="bold">
                  {data.filter(d => d.is_agency).length} 家
                </Typography>
              </Box>
            </Stack>
          </Paper>

          {/* 图表区域 */}
          <Paper variant="outlined" id="company-comparison-chart" sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              缴费/消费对比（前10家公司）
            </Typography>
            <Box sx={{ height: 400 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <RechartsTooltip />
                  <Legend />
                  <Bar dataKey="缴费" fill="#4caf50" />
                  <Bar dataKey="消费" fill="#f44336" />
                  <Bar dataKey="余额" fill="#2196f3" />
                </BarChart>
              </ResponsiveContainer>
            </Box>
            <Button
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={() => exportToImage('company-comparison-chart', '公司缴费消费对比')}
            >
              导出图片
            </Button>
          </Paper>

          {/* 详细表格 */}
          <Paper variant="outlined" id="company-comparison-table" sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              详细数据
            </Typography>
            <TableContainer sx={{ maxHeight: 600 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ bgcolor: 'background.paper' }}>
                      <TableSortLabel
                        active={orderBy === 'company_name'}
                        direction={orderBy === 'company_name' ? order : 'asc'}
                        onClick={() => handleSort('company_name')}
                      >
                        公司名称
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="right" sx={{ bgcolor: 'background.paper' }}>
                      <TableSortLabel
                        active={orderBy === 'prepaid_amount'}
                        direction={orderBy === 'prepaid_amount' ? order : 'asc'}
                        onClick={() => handleSort('prepaid_amount')}
                      >
                        缴费金额
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="right" sx={{ bgcolor: 'background.paper' }}>
                      <TableSortLabel
                        active={orderBy === 'prepaid_times'}
                        direction={orderBy === 'prepaid_times' ? order === 'asc' ? 'desc' : 'asc' : 'asc'}
                        onClick={() => handleSort('prepaid_times')}
                      >
                        缴费次数
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="right" sx={{ bgcolor: 'background.paper' }}>
                      <TableSortLabel
                        active={orderBy === 'consumption_amount'}
                        direction={orderBy === 'consumption_amount' ? order : 'asc'}
                        onClick={() => handleSort('consumption_amount')}
                      >
                        消费金额
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="right" sx={{ bgcolor: 'background.paper' }}>
                      <TableSortLabel
                        active={orderBy === 'consumption_times'}
                        direction={orderBy === 'consumption_times' ? order === 'asc' ? 'desc' : 'asc' : 'asc'}
                        onClick={() => handleSort('consumption_times')}
                      >
                        消费次数
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="right" sx={{ bgcolor: 'background.paper' }}>
                      <TableSortLabel
                        active={orderBy === 'balance'}
                        direction={orderBy === 'balance' ? order : 'asc'}
                        onClick={() => handleSort('balance')}
                      >
                        余额
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="center" sx={{ bgcolor: 'background.paper' }}>状态</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pageData.map((row, index) => (
                    <TableRow key={index} hover>
                      <TableCell>{row.company_name}</TableCell>
                      <TableCell align="right" sx={{ color: 'success.main', fontWeight: 'bold' }}>
                        ¥{row.prepaid_amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell align="right">{row.prepaid_times}</TableCell>
                      <TableCell align="right" sx={{ color: 'error.main', fontWeight: 'bold' }}>
                        ¥{row.consumption_amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell align="right">{row.consumption_times}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 'bold', color: row.balance < 0 ? 'error.main' : 'success.main' }}>
                        ¥{row.balance.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center">
                          {row.is_negative && <Chip label="欠费" color="error" size="small" />}
                          {row.is_agency && <Chip label="代缴" color="info" size="small" />}
                          {!row.is_negative && !row.is_agency && row.balance >= 0 && <Chip label="正常" color="success" size="small" />}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[10, 25, 50, 100]}
              component="div"
              count={sortedData.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              labelRowsPerPage="每页行数:"
              labelDisplayedRows={({ from, to, count }) => `${from}-${to} 共 ${count !== -1 ? count : `超过 ${to}`}`}
            />
            <Button
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={() => exportToImage('company-comparison-table', '公司缴费消费对比表')}
            >
              导出图片（当前页）
            </Button>
          </Paper>
        </>
      )}
    </Box>
  );
};
