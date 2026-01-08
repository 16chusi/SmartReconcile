import React, { useState } from 'react';
import {
  Box, Paper, Typography, Button, Stack,
  TextField, GridLegacy as Grid, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Tooltip, IconButton
} from '@mui/material';
import { ArrowBack as ArrowBackIcon, HelpOutline as HelpOutlineIcon } from '@mui/icons-material';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Legend, ResponsiveContainer, PieChart, Pie, Cell, Tooltip as RechartsTooltip
} from 'recharts';
import html2canvas from 'html2canvas';
import { reportService, TrendData } from '../services/reportService';
import { useHelp } from '../contexts/HelpContext';

interface YearlyTrendProps {
  onBack?: () => void;
}

export const YearlyTrend: React.FC<YearlyTrendProps> = ({ onBack }) => {
  const { openHelp } = useHelp();
  const [year, setYear] = useState('2025');
  const [data, setData] = useState<TrendData[]>([]);
  const [loading, setLoading] = useState(false);

  // 获取年度趋势数据
  const fetchYearlyTrend = async () => {
    setLoading(true);
    try {
      const result = await reportService.getYearlyTrendData(year);
      // 确保result是数组
      const dataArray = Array.isArray(result) ? result : [];
      setData(dataArray);
    } catch (error) {
      console.error('获取年度趋势数据失败:', error);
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

  // 计算年度汇总
  const yearlySummary = {
    totalPrepaid: (data || []).reduce((sum, item) => sum + item.prepaid, 0),
    totalConsumption: (data || []).reduce((sum, item) => sum + item.consumption, 0),
    totalBalance: (data || []).reduce((sum, item) => sum + item.balance, 0)
  };

  // 饼图数据（收支占比）
  const pieData = yearlySummary.totalPrepaid > 0 || yearlySummary.totalConsumption > 0 ? [
    { name: '缴费', value: yearlySummary.totalPrepaid, fill: '#4caf50' },
    { name: '消费', value: yearlySummary.totalConsumption, fill: '#f44336' }
  ] : [];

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
            年度趋势图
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
            onClick={fetchYearlyTrend}
            disabled={loading}
          >
            {loading ? '生成中...' : '生成趋势图'}
          </Button>
        </Stack>
      </Paper>

      {/* 数据展示 */}
      {data.length > 0 && (
        <>
          {/* 年度汇总 */}
          <Paper variant="outlined" sx={{ p: 3, mb: 3, bgcolor: '#f5f5f5' }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              {year}年度汇总
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <Box>
                  <Typography variant="caption" color="text.secondary">总缴费</Typography>
                  <Typography variant="h5" color="success.main" fontWeight="bold">
                    ¥{yearlySummary.totalPrepaid.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Box>
                  <Typography variant="caption" color="text.secondary">总消费</Typography>
                  <Typography variant="h5" color="error.main" fontWeight="bold">
                    ¥{yearlySummary.totalConsumption.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Box>
                  <Typography variant="caption" color="text.secondary">净余额</Typography>
                  <Typography variant="h5" color="primary" fontWeight="bold">
                    ¥{yearlySummary.totalBalance.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>

          {/* 月度趋势折线图 */}
          <Paper variant="outlined" id="yearly-trend-line" sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              月度趋势（折线图）
            </Typography>
            <Box sx={{ height: 350 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <RechartsTooltip />
                  <Legend />
                  <Line isAnimationActive={false} type="monotone" dataKey="prepaid" stroke="#4caf50" name="缴费" strokeWidth={2} />
                  <Line isAnimationActive={false} type="monotone" dataKey="consumption" stroke="#f44336" name="消费" strokeWidth={2} />
                  <Line isAnimationActive={false} type="monotone" dataKey="balance" stroke="#2196f3" name="余额" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </Box>
            <Button
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={() => exportToImage('yearly-trend-line', '年度趋势折线图')}
            >
              导出图片
            </Button>
          </Paper>

          {/* 月度趋势柱状图 */}
          <Paper variant="outlined" id="yearly-trend-bar" sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              月度趋势（柱状图）
            </Typography>
            <Box sx={{ height: 350 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <RechartsTooltip />
                  <Legend />
                  <Bar isAnimationActive={false} dataKey="prepaid" fill="#4caf50" name="缴费" />
                  <Bar isAnimationActive={false} dataKey="consumption" fill="#f44336" name="消费" />
                  <Bar isAnimationActive={false} dataKey="balance" fill="#2196f3" name="余额" />
                </BarChart>
              </ResponsiveContainer>
            </Box>
            <Button
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={() => exportToImage('yearly-trend-bar', '年度趋势柱状图')}
            >
              导出图片
            </Button>
          </Paper>

          {/* 收支占比饼图 */}
          <Paper variant="outlined" id="yearly-trend-pie" sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              年度收支占比
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    isAnimationActive={false}
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </Box>
            <Button
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={() => exportToImage('yearly-trend-pie', '年度收支占比')}
            >
              导出图片
            </Button>
          </Paper>

          {/* 详细数据表格 */}
          <Paper variant="outlined" id="yearly-trend-table" sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              详细数据
            </Typography>
            <Box sx={{ overflowX: 'auto' }}>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>月份</TableCell>
                      <TableCell align="right">缴费金额</TableCell>
                      <TableCell align="right">消费金额</TableCell>
                      <TableCell align="right">余额</TableCell>
                      <TableCell align="right">收支比</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.map((row, index) => {
                      const ratio = row.consumption > 0
                        ? (row.prepaid / row.consumption).toFixed(2)
                        : '∞';
                      return (
                        <TableRow key={index} hover>
                          <TableCell>{row.month}月</TableCell>
                          <TableCell align="right" sx={{ color: 'success.main' }}>
                            ¥{row.prepaid.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell align="right" sx={{ color: 'error.main' }}>
                            ¥{row.consumption.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 'bold', color: row.balance < 0 ? 'error.main' : 'success.main' }}>
                            ¥{row.balance.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell align="right">{ratio}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
            <Button
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={() => exportToImage('yearly-trend-table', '年度趋势数据表')}
            >
              导出图片
            </Button>
          </Paper>
        </>
      )}
    </Box>
  );
};
