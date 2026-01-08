import React from 'react';
import { Box, GridLegacy as Grid, Paper, Typography, Card, CardContent, CardActionArea, Stack, IconButton, Tooltip } from '@mui/material';
import {
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
  ShowChart as ShowChartIcon,
  Assessment as AssessmentIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { AppRoute } from '../types';
import { useHelp } from '../contexts/HelpContext';

interface ReportDashboardProps {
  onNavigate: (route: AppRoute, data?: any) => void;
}

interface ReportCard {
  title: string;
  description: string;
  icon: React.ReactNode;
  subRoute: string;
  color: string;
}

export const ReportDashboard: React.FC<ReportDashboardProps> = ({ onNavigate }) => {
  const { openHelp } = useHelp();

  const reportCards: ReportCard[] = [
    {
      title: '财务汇总报表',
      description: '月度/季度/年度财务总览，领导汇报专用',
      icon: <AssessmentIcon sx={{ fontSize: 40, color: '#4caf50' }} />,
      subRoute: 'financial-summary',
      color: '#e8f5e9'
    },
    {
      title: '公司缴费消费对比',
      description: '按消费公司汇总，显示缴费、消费、余额',
      icon: <BarChartIcon sx={{ fontSize: 40, color: '#2196f3' }} />,
      subRoute: 'company-comparison',
      color: '#e3f2fd'
    },
    {
      title: '欠费明细表',
      description: '余额 < 0 的公司明细，欠费原因分析',
      icon: <WarningIcon sx={{ fontSize: 40, color: '#f44336' }} />,
      subRoute: 'overdue-details',
      color: '#ffebee'
    },
    {
      title: '年度趋势图',
      description: '缴费/消费走势、公司占比、余额变化',
      icon: <ShowChartIcon sx={{ fontSize: 40, color: '#ff9800' }} />,
      subRoute: 'yearly-trend',
      color: '#fff3e0'
    },
    {
      title: '公司消费次数走势',
      description: '各公司月度消费频次分析',
      icon: <PieChartIcon sx={{ fontSize: 40, color: '#9c27b0' }} />,
      subRoute: 'consumption-trend',
      color: '#f3e5f5'
    }
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom fontWeight="bold" sx={{ mb: 0 }}>
            报表管理
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            支持可视化图表导出，无需导出Excel，直接用于领导汇报
          </Typography>
        </Box>
        <Tooltip title="查看帮助">
          <IconButton onClick={() => openHelp('reports')} color="primary">
            <HelpOutlineIcon />
          </IconButton>
        </Tooltip>
      </Stack>

      <Grid container spacing={3}>
        {reportCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Paper
              elevation={3}
              sx={{
                bgcolor: card.color,
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)'
                }
              }}
            >
              <CardActionArea onClick={() => onNavigate(AppRoute.REPORTS, { subRoute: card.subRoute })}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    {card.icon}
                    <Typography variant="h6" sx={{ ml: 2 }} fontWeight="bold">
                      {card.title}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {card.description}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* 使用说明 */}
      <Paper sx={{ p: 3, mt: 3, bgcolor: '#f5f5f5' }}>
        <Typography variant="h6" gutterBottom fontWeight="bold">
          💡 使用说明
        </Typography>
        <Typography variant="body2" paragraph>
          1. <strong>财务汇总报表</strong>: 用于领导汇报，支持月度/季度/年度/自定义范围，图表可导出图片
        </Typography>
        <Typography variant="body2" paragraph>
          2. <strong>公司缴费消费对比</strong>: 按消费公司汇总，代缴自动归到消费公司，避免缴费为0的情况
        </Typography>
        <Typography variant="body2" paragraph>
          3. <strong>欠费明细表</strong>: 列出所有欠费公司，显示欠费原因（无预缴/消费超支/代缴未补）
        </Typography>
        <Typography variant="body2" paragraph>
          4. <strong>年度趋势图</strong>: 展示全年走势，支持导出图片用于PPT汇报
        </Typography>
        <Typography variant="body2">
          5. <strong>公司消费次数走势</strong>: 分析各公司消费频次，支持多公司对比
        </Typography>
      </Paper>
    </Box>
  );
};
