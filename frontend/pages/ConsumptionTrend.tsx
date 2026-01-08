import React, { useState } from 'react';
import {
  Box, Paper, Typography, Button, Stack,
  TextField, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, Select, MenuItem, FormControl, InputLabel, TablePagination, Alert,
  Tooltip, IconButton
} from '@mui/material';
import { ArrowBack as ArrowBackIcon, HelpOutline as HelpOutlineIcon } from '@mui/icons-material';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer, BarChart, Bar, Tooltip as RechartsTooltip
} from 'recharts';
import html2canvas from 'html2canvas';
import { reportService, CompanyConsumptionTrend } from '../services/reportService';
import { useHelp } from '../contexts/HelpContext';

interface ConsumptionTrendProps {
  onBack?: () => void;
}

export const ConsumptionTrend: React.FC<ConsumptionTrendProps> = ({ onBack }) => {
  const { openHelp } = useHelp();
  const [year, setYear] = useState('2025');
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [data, setData] = useState<CompanyConsumptionTrend[]>([]);
  const [loading, setLoading] = useState(false);

  // 分页状态
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // 获取公司消费次数趋势数据
  const fetchConsumptionTrend = async () => {
    setLoading(true);
    try {
      const result = await reportService.getCompanyConsumptionTrend(year);
      // 确保result是数组
      const dataArray = Array.isArray(result) ? result : [];
      setData(dataArray);
      // 默认选中前5家公司
      if (dataArray.length > 0 && selectedCompanies.length === 0) {
        setSelectedCompanies(dataArray.slice(0, 5).map(item => item.company_name));
      }
      setPage(0); // 重置到第一页
    } catch (error) {
      console.error('获取公司消费次数趋势失败:', error);
      setData([]); // 出错时设置为空数组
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

  // 切换公司选择
  const toggleCompany = (companyName: string) => {
    setSelectedCompanies(prev =>
      prev.includes(companyName)
        ? prev.filter(c => c !== companyName)
        : [...prev, companyName]
    );
  };

  // 分页处理
  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // 选中公司的数据
  const selectedData = (data || []).filter(item => selectedCompanies.includes(item.company_name));

  // 限制图表显示的公司数量（前10个）
  const chartDisplayData = selectedData.slice(0, 10);
  const isChartTruncated = selectedData.length > 10;

  // 当前页数据
  const pageData = selectedData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  // 转换为图表数据格式
  const chartData = Array.from({ length: 12 }, (_, i) => {
    const month = (i + 1).toString().padStart(2, '0');
    const dataPoint: any = { month };
    chartDisplayData.forEach(item => {
      dataPoint[item.company_name] = item.monthly_data[month] || 0;
    });
    return dataPoint;
  });

  // 计算每个公司的总计
  const companyTotals = (data || []).map(item => ({
    company_name: item.company_name,
    total: item.total
  })).sort((a, b) => b.total - a.total);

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
            公司消费次数走势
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
            sx={{ width: 120 }}
          />
          <Button
            variant="contained"
            onClick={fetchConsumptionTrend}
            disabled={loading}
          >
            {loading ? '生成中...' : '生成趋势'}
          </Button>
          {data.length > 0 && (
            <Typography variant="body2" color="text.secondary">
              已选择 {selectedCompanies.length} / {data.length} 家公司
            </Typography>
          )}
        </Stack>
      </Paper>

      {/* 数据展示 */}
      {data.length > 0 && (
        <>
          {/* 公司选择 */}
          <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom fontWeight="bold">
              选择公司（多选）
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {data.map(item => (
                <Chip
                  key={item.company_name}
                  label={`${item.company_name} (${item.total}次)`}
                  clickable
                  color={selectedCompanies.includes(item.company_name) ? 'primary' : 'default'}
                  onClick={() => toggleCompany(item.company_name)}
                  sx={{ mb: 1 }}
                />
              ))}
            </Stack>
          </Paper>

          {/* 消费次数排行榜 */}
          <Paper variant="outlined" sx={{ p: 3, mb: 3, bgcolor: '#f5f5f5' }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              消费次数排行榜（前10）
            </Typography>
            <Stack direction="row" spacing={2} flexWrap="wrap">
              {companyTotals.slice(0, 10).map((item, index) => (
                <Box key={item.company_name} sx={{ minWidth: 150 }}>
                  <Typography variant="caption" color="text.secondary">
                    {index + 1}. {item.company_name}
                  </Typography>
                  <Typography variant="h6" color="primary" fontWeight="bold">
                    {item.total} 次
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Paper>

          {isChartTruncated && (
            <Alert severity="warning" sx={{ mb: 3 }}>
              已选择 {selectedData.length} 家公司，为保证性能，图表仅展示前 10 家公司的数据。详细数据请查看下方表格。
            </Alert>
          )}

          {/* 折线图 */}
          {selectedCompanies.length > 0 && (
            <Paper variant="outlined" id="consumption-trend-line" sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                消费次数走势（折线图）
              </Typography>
              <Box sx={{ height: 400 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis allowDecimals={false} />
                    <RechartsTooltip />
                    <Legend />
                    {chartDisplayData.map((item, index) => {
                      const colors = ['#2196f3', '#4caf50', '#ff9800', '#f44336', '#9c27b0', '#00bcd4', '#795548', '#e91e63', '#3f51b5', '#009688'];
                      return (
                        <Line
                          key={item.company_name}
                          type="monotone"
                          dataKey={item.company_name}
                          stroke={colors[index % colors.length]}
                          strokeWidth={2}
                          name={item.company_name}
                        />
                      );
                    })}
                  </LineChart>
                </ResponsiveContainer>
              </Box>
              <Button
                variant="outlined"
                sx={{ mt: 2 }}
                onClick={() => exportToImage('consumption-trend-line', '消费次数走势')}
              >
                导出图片
              </Button>
            </Paper>
          )}

          {/* 柱状图 */}
          {selectedCompanies.length > 0 && (
            <Paper variant="outlined" id="consumption-trend-bar" sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                消费次数走势（柱状图）
              </Typography>
              <Box sx={{ height: 400 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis allowDecimals={false} />
                    <RechartsTooltip />
                    <Legend />
                    {chartDisplayData.map((item, index) => {
                      const colors = ['#2196f3', '#4caf50', '#ff9800', '#f44336', '#9c27b0', '#00bcd4', '#795548', '#e91e63', '#3f51b5', '#009688'];
                      return (
                        <Bar
                          key={item.company_name}
                          dataKey={item.company_name}
                          fill={colors[index % colors.length]}
                          name={item.company_name}
                        />
                      );
                    })}
                  </BarChart>
                </ResponsiveContainer>
              </Box>
              <Button
                variant="outlined"
                sx={{ mt: 2 }}
                onClick={() => exportToImage('consumption-trend-bar', '消费次数柱状图')}
              >
                导出图片
              </Button>
            </Paper>
          )}

          {/* 详细数据表格 */}
          <Paper variant="outlined" id="consumption-trend-table" sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              详细数据
            </Typography>
            <TableContainer sx={{ maxHeight: 600 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ bgcolor: 'background.paper' }}>公司名称</TableCell>
                    {Array.from({ length: 12 }, (_, i) => (
                      <TableCell key={i} align="center" sx={{ bgcolor: 'background.paper' }}>
                        {(i + 1).toString().padStart(2, '0')}月
                      </TableCell>
                    ))}
                    <TableCell align="right" sx={{ fontWeight: 'bold', bgcolor: 'background.paper' }}>总计</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pageData.map((row, index) => (
                    <TableRow key={index} hover>
                      <TableCell>{row.company_name}</TableCell>
                      {Array.from({ length: 12 }, (_, i) => {
                        const month = (i + 1).toString().padStart(2, '0');
                        const value = row.monthly_data[month] || 0;
                        return (
                          <TableCell key={i} align="center">
                            {value > 0 ? (
                              <Typography sx={{ fontWeight: value > 10 ? 'bold' : 'normal', color: value > 10 ? 'primary' : 'text.primary' }}>
                                {value}
                              </Typography>
                            ) : '-'}
                          </TableCell>
                        );
                      })}
                      <TableCell align="right">
                        <Chip label={row.total} color="primary" size="small" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[10, 25, 50, 100]}
              component="div"
              count={selectedData.length}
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
              onClick={() => exportToImage('consumption-trend-table', '消费次数数据表')}
            >
              导出图片（当前页）
            </Button>
          </Paper>
        </>
      )}
    </Box>
  );
};
