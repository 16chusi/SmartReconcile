import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  GridLegacy as Grid,
  Card,
  CardContent,
  Chip,
  Button,
  Stack,
  Alert,
  LinearProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  Description as FileTextIcon,
  AttachMoney as DollarSignIcon,
  ShowChart as ActivityIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon,
  CloudUpload as UploadIcon,
  Refresh as RefreshCwIcon,
  BarChart as BarChart3Icon,
  Business as BuildingIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { dashboardService, DashboardSummary, MonthlyTrend, QuickAction } from '../services/dashboardService';
import { AppRoute } from '../types';
import { useAlert } from '../contexts/AlertContext';
import { useHelp } from '../contexts/HelpContext';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

interface NewDashboardProps {
  onNavigate?: (route: AppRoute, data?: any) => void;
}

// 颜色配置
const COLORS = {
  primary: '#ea6f5a',
  secondary: '#e5e5e5',
  success: '#4caf50',
  warning: '#ff9800',
  error: '#f44336',
  info: '#2196f3',
};

// 统计卡片组件
const StatCard: React.FC<{
  title: string;
  value: number;
  icon: React.ElementType;
  trend: number;
  color?: string;
  format?: 'currency' | 'number';
}> = ({ title, value, icon: Icon, trend, color = COLORS.primary, format = 'number' }) => {
  const formattedValue = format === 'currency'
    ? `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : value.toLocaleString('zh-CN');

  const isPositive = trend >= 0;

  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Box>
            <Typography variant="caption" color="text.secondary">
              {title}
            </Typography>
            <Typography variant="h5" fontWeight="bold" color={color} mt={0.5}>
              {formattedValue}
            </Typography>
          </Box>
          <Box sx={{
            p: 1.5,
            borderRadius: 2,
            bgcolor: `${color}15`,
            color: color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Icon fontSize="small" />
          </Box>
        </Stack>
        <Stack direction="row" alignItems="center" spacing={0.5}>
          {isPositive ? (
            <ArrowUpwardIcon fontSize="small" sx={{ color: 'success.main' }} />
          ) : (
            <ArrowDownwardIcon fontSize="small" sx={{ color: 'error.main' }} />
          )}
          <Typography
            variant="body2"
            fontWeight="bold"
            color={isPositive ? 'success.main' : 'error.main'}
          >
            {Math.abs(trend).toFixed(1)}%
          </Typography>
          <Typography variant="caption" color="text.secondary">
            较上月
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
};

// 快速操作按钮组件
const QuickActionButton: React.FC<{
  action: QuickAction;
  onClick: (action: string) => void;
}> = ({ action, onClick }) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Upload': return <UploadIcon />;
      case 'RefreshCw': return <RefreshCwIcon />;
      case 'BarChart3': return <BarChart3Icon />;
      case 'Building': return <BuildingIcon />;
      default: return <UploadIcon />;
    }
  };

  return (
    <Button
      variant="outlined"
      startIcon={getIcon(action.icon)}
      onClick={() => onClick(action.action)}
      sx={{
        textTransform: 'none',
        justifyContent: 'flex-start',
        py: 1.5,
        px: 2,
        borderColor: 'divider',
        color: 'text.primary',
        '&:hover': {
          bgcolor: 'action.hover',
          borderColor: COLORS.primary,
        },
      }}
      fullWidth
    >
      <Box textAlign="left" sx={{ ml: 1 }}>
        <Typography variant="subtitle2" fontWeight="bold">
          {action.title}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {action.description}
        </Typography>
      </Box>
    </Button>
  );
};

export const NewDashboard: React.FC<NewDashboardProps> = ({ onNavigate }) => {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const { alerts } = useAlert();
  const { openHelp } = useHelp();

  // 获取首页数据
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const result = await dashboardService.getDashboardSummary();
      setData(result);
    } catch (error) {
      console.error('获取首页数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // 处理快速操作点击
  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'upload_statement':
        if (onNavigate) onNavigate(AppRoute.FILES);
        break;
      case 'reconciliation':
        if (onNavigate) onNavigate(AppRoute.RECONCILIATION);
        break;
      case 'reports':
        if (onNavigate) onNavigate(AppRoute.REPORTS, { subRoute: 'dashboard' });
        break;
      case 'companies':
        if (onNavigate) onNavigate(AppRoute.COMPANIES);
        break;
      default:
        break;
    }
  };

  // 计算饼图数据（收支占比）
  const getPieData = () => {
    if (!data?.trend_data || data.trend_data.length === 0) return [];

    const totalIncome = data.trend_data.reduce((sum, item) => sum + item.income, 0);
    const totalExpense = data.trend_data.reduce((sum, item) => sum + item.expense, 0);

    return [
      { name: '收入', value: totalIncome, fill: COLORS.success },
      { name: '支出', value: totalExpense, fill: COLORS.error },
    ];
  };

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 3 }}>
        <LinearProgress />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
          正在加载首页数据...
        </Typography>
      </Box>
    );
  }

  if (!data) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          无法加载首页数据，请检查网络连接或刷新页面重试。
        </Alert>
        <Button variant="contained" onClick={fetchDashboardData}>
          重新加载
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* 标题区域 */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            工作台
          </Typography>
          <Typography variant="body2" color="text.secondary">
            最后更新: {new Date().toLocaleString('zh-CN')}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Tooltip title="查看帮助">
            <IconButton onClick={() => openHelp('dashboard')} color="primary">
              <HelpOutlineIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="outlined"
            startIcon={<RefreshCwIcon />}
            onClick={fetchDashboardData}
            disabled={loading}
          >
            刷新数据
          </Button>
        </Stack>
      </Stack>

      {/* 关键指标卡片 */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="本月总收入"
            value={data.stats.monthly_income}
            icon={DollarSignIcon}
            trend={data.stats.income_trend}
            color={COLORS.success}
            format="currency"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="本月处理单据"
            value={data.stats.processed_count}
            icon={FileTextIcon}
            trend={data.stats.processed_trend}
            color={COLORS.info}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="待对账公司"
            value={data.stats.pending_reconcile_count}
            icon={ActivityIcon}
            trend={data.stats.reconcile_trend}
            color={COLORS.warning}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="年度累计停车费"
            value={data.stats.yearly_total}
            icon={TrendingUpIcon}
            trend={data.stats.yearly_trend}
            color={COLORS.primary}
            format="currency"
          />
        </Grid>
      </Grid>

      {/* 图表区域 */}
      <Grid container spacing={2} mb={3}>
        {/* 月度收支趋势图 */}
        <Grid item xs={12} md={8}>
          <Paper variant="outlined" sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" fontWeight="bold" mb={2} sx={{ borderLeft: `4px solid ${COLORS.primary}`, pl: 1 }}>
              月度收支趋势 (最近6个月)
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.trend_data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#888' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#888' }} />
                  <RechartsTooltip
                    cursor={{ fill: '#fff7f5' }}
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #eee' }}
                    isAnimationActive={false}
                  />
                  <Bar isAnimationActive={false} dataKey="income" fill={COLORS.success} radius={[4, 4, 0, 0]} name="收入" />
                  <Bar isAnimationActive={false} dataKey="expense" fill={COLORS.error} radius={[4, 4, 0, 0]} name="支出" />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* 收支占比饼图 */}
        <Grid item xs={12} md={4}>
          <Paper variant="outlined" sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" fontWeight="bold" mb={2} sx={{ borderLeft: `4px solid ${COLORS.primary}`, pl: 1 }}>
              收支占比
            </Typography>
            <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {getPieData().length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={getPieData()}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      isAnimationActive={false}
                    >
                      {getPieData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #eee' }}
                      isAnimationActive={false}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  暂无数据
                </Typography>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* 底部区域：预警处理 + 快速操作 */}
      <Grid container spacing={2}>
        {/* 预警处理 */}
        <Grid item xs={12} md={8}>
          <Paper variant="outlined" sx={{ p: 3, height: '100%' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6" fontWeight="bold" sx={{ borderLeft: `4px solid ${COLORS.warning}`, pl: 1 }}>
                预警处理
              </Typography>
              <Chip
                label={`${data.pending_alerts.length} 待办`}
                color="warning"
                size="small"
                variant="outlined"
              />
            </Stack>

            {data.pending_alerts.length > 0 ? (
              <Stack spacing={1.5} sx={{ maxHeight: 300, overflow: 'auto' }}>
                {data.pending_alerts.map((alert) => (
                  <Paper
                    key={alert.id}
                    variant="outlined"
                    sx={{
                      p: 2,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        bgcolor: 'action.hover',
                        borderColor: COLORS.warning,
                      },
                    }}
                    onClick={() => {
                      // 这里可以添加打开预警详情的逻辑
                      console.log('点击预警:', alert);
                    }}
                  >
                    <Stack direction="row" spacing={2} alignItems="flex-start">
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          mt: 1,
                          bgcolor: alert.type === 'error' ? 'error.main' :
                                  alert.type === 'warning' ? 'warning.main' : 'info.main'
                        }}
                      />
                      <Box flex={1}>
                        <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                          {alert.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {alert.message}
                        </Typography>
                        <Typography variant="caption" color="text.disabled">
                          {alert.created_at ? new Date(alert.created_at).toLocaleString('zh-CN') : ''}
                        </Typography>
                      </Box>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4, color: 'success.main' }}>
                <CheckCircleIcon sx={{ fontSize: 48, mb: 1 }} />
                <Typography variant="body1" fontWeight="bold">
                  所有预警已处理完毕
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* 快速操作 */}
        <Grid item xs={12} md={4}>
          <Paper variant="outlined" sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" fontWeight="bold" mb={2} sx={{ borderLeft: `4px solid ${COLORS.primary}`, pl: 1 }}>
              快速操作
            </Typography>
            <Stack spacing={1.5}>
              {data.quick_actions.map((action, index) => (
                <QuickActionButton
                  key={index}
                  action={action}
                  onClick={handleQuickAction}
                />
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};
