import React, { useState } from 'react';
import {
  Box, Paper, Typography, Button, Stack,
  ToggleButton, ToggleButtonGroup,
  TextField, MenuItem, Tooltip, IconButton
} from '@mui/material';
import { ArrowBack as ArrowBackIcon, HelpOutline as HelpOutlineIcon } from '@mui/icons-material';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Legend, PieChart, Pie, Cell,
  ResponsiveContainer, Tooltip as RechartsTooltip
} from 'recharts';
import html2canvas from 'html2canvas';
import { reportService, FinancialSummary as FinancialSummaryType, TrendData } from '../services/reportService';
import { AppRoute } from '../types';
import { useHelp } from '../contexts/HelpContext';

interface FinancialSummaryProps {
  onBack?: () => void;
}

export const FinancialSummary: React.FC<FinancialSummaryProps> = ({ onBack }) => {
  const { openHelp } = useHelp();
  const [reportType, setReportType] = useState<'monthly' | 'quarterly' | 'yearly' | 'custom'>('monthly');
  const [year, setYear] = useState('2025');
  const [month, setMonth] = useState('11');
  const [quarter, setQuarter] = useState('Q4');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [data, setData] = useState<FinancialSummaryType | null>(null);
  const [trendData, setTrendData] = useState<TrendData[]>([]);
  const [loading, setLoading] = useState(false);

  // 获取报表数据
  const fetchReport = async () => {
    setLoading(true);
    try {
      const req = {
        year,
        month,
        quarter,
        start_date: startDate,
        end_date: endDate,
        report_type: reportType
      };

      const result = await reportService.getFinancialSummary(req);
      setData(result);

      // 如果是年度，获取趋势数据
      if (reportType === 'yearly') {
        const trendResult = await reportService.getYearlyTrendData(year);
        setTrendData(trendResult);
      } else {
        setTrendData([]);
      }
    } catch (error) {
      console.error('获取报表失败:', error);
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

  // 图表数据
  const chartData = data ? [
    { name: '收入', value: data.total_income, fill: '#4caf50' },
    { name: '支出', value: data.total_expense, fill: '#f44336' },
    { name: '净余额', value: data.net_balance, fill: '#2196f3' }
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
            财务汇总报表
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
          {/* 报表类型 */}
          <ToggleButtonGroup
            value={reportType}
            exclusive
            onChange={(e, v) => v && setReportType(v)}
            size="small"
          >
            <ToggleButton value="monthly">月度</ToggleButton>
            <ToggleButton value="quarterly">季度</ToggleButton>
            <ToggleButton value="yearly">年度</ToggleButton>
            <ToggleButton value="custom">自定义</ToggleButton>
          </ToggleButtonGroup>

          {/* 参数输入 */}
          {reportType === 'monthly' && (
            <>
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
            </>
          )}

          {reportType === 'quarterly' && (
            <>
              <TextField
                label="年份"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                size="small"
              />
              <TextField
                label="季度"
                value={quarter}
                onChange={(e) => setQuarter(e.target.value)}
                size="small"
                select
              >
                <MenuItem value="Q1">Q1</MenuItem>
                <MenuItem value="Q2">Q2</MenuItem>
                <MenuItem value="Q3">Q3</MenuItem>
                <MenuItem value="Q4">Q4</MenuItem>
              </TextField>
            </>
          )}

          {reportType === 'yearly' && (
            <TextField
              label="年份"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              size="small"
            />
          )}

          {reportType === 'custom' && (
            <>
              <TextField
                label="开始日期"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                size="small"
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="结束日期"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                size="small"
                InputLabelProps={{ shrink: true }}
              />
            </>
          )}

          <Button
            variant="contained"
            onClick={fetchReport}
            disabled={loading}
          >
            {loading ? '生成中...' : '生成报表'}
          </Button>
        </Stack>
      </Paper>

      {/* 统计概览 */}
      {data && (
        <Paper variant="outlined" id="summary-card" sx={{ p: 3, mb: 3, bgcolor: '#f5f5f5' }}>
          <Typography variant="h6" gutterBottom fontWeight="bold">
            统计概览
          </Typography>
          <Stack direction="row" spacing={4} flexWrap="wrap">
            <Box>
              <Typography variant="caption" color="text.secondary">总收入</Typography>
              <Typography variant="h5" color="success.main" fontWeight="bold">
                ¥{data.total_income.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">总支出</Typography>
              <Typography variant="h5" color="error.main" fontWeight="bold">
                ¥{data.total_expense.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">净余额</Typography>
              <Typography variant="h5" color="primary" fontWeight="bold">
                ¥{data.net_balance.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">公司数</Typography>
              <Typography variant="h5" fontWeight="bold">
                {data.company_count} 家
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">交易数</Typography>
              <Typography variant="h5" fontWeight="bold">
                {data.transaction_count} 笔
              </Typography>
            </Box>
          </Stack>
          <Button
            variant="outlined"
            sx={{ mt: 2 }}
            onClick={() => exportToImage('summary-card', '财务汇总概览')}
          >
            导出图片
          </Button>
        </Paper>
      )}

      {/* 图表区域 */}
      {data && (
        <>
          {/* 缴费/消费对比图 */}
          <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              缴费/消费对比
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <RechartsTooltip />
                  <Bar dataKey="value" />
                </BarChart>
              </ResponsiveContainer>
            </Box>
            <Button
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={() => exportToImage('summary-card', '缴费消费对比')}
            >
              导出图片
            </Button>
          </Paper>

          {/* 年度趋势图（仅年度报表显示） */}
          {reportType === 'yearly' && trendData.length > 0 && (
            <Paper variant="outlined" sx={{ p: 3, mb: 3 }} id="trend-chart">
              <Typography variant="h6" gutterBottom>
                年度趋势（月度）
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <RechartsTooltip />
                    <Legend />
                    <Line type="monotone" dataKey="prepaid" stroke="#4caf50" name="缴费" />
                    <Line type="monotone" dataKey="consumption" stroke="#f44336" name="消费" />
                    <Line type="monotone" dataKey="balance" stroke="#2196f3" name="余额" />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
              <Button
                variant="outlined"
                sx={{ mt: 2 }}
                onClick={() => exportToImage('trend-chart', '年度趋势')}
              >
                导出图片
              </Button>
            </Paper>
          )}

          {/* 饼图 */}
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              收支占比
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {chartData.map((entry, index) => (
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
              onClick={() => exportToImage('pie-chart', '收支占比')}
            >
              导出图片
            </Button>
          </Paper>
        </>
      )}
    </Box>
  );
};
