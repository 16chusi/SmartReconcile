import React, { useState } from 'react';
import {
  Box, Paper, Typography, Button, Stack,
  TextField, MenuItem, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, Alert, TablePagination,
  Tooltip, IconButton
} from '@mui/material';
import { ArrowBack as ArrowBackIcon, HelpOutline as HelpOutlineIcon } from '@mui/icons-material';
import html2canvas from 'html2canvas';
import { reportService, OverdueDetail } from '../services/reportService';
import { useHelp } from '../contexts/HelpContext';

interface OverdueDetailsProps {
  onBack?: () => void;
}

export const OverdueDetails: React.FC<OverdueDetailsProps> = ({ onBack }) => {
  const { openHelp } = useHelp();
  const [year, setYear] = useState('2025');
  const [month, setMonth] = useState('11');
  const [data, setData] = useState<OverdueDetail[]>([]);
  const [loading, setLoading] = useState(false);

  // 分页状态
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // 获取欠费明细数据
  const fetchOverdueDetails = async () => {
    setLoading(true);
    try {
      const result = await reportService.getOverdueDetails(year, month);
      const dataArray = Array.isArray(result) ? result : [];
      setData(dataArray);
      setPage(0); // 重置到第一页
    } catch (error) {
      console.error('获取欠费明细失败:', error);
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

  // 分页处理
  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // 计算当前页数据
  const pageData = data.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  // 计算总欠费金额
  const totalOverdue = (data || []).reduce((sum, item) => sum + Math.abs(item.overdue_amount), 0);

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
            欠费明细表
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
            onClick={fetchOverdueDetails}
            disabled={loading}
            color="error"
          >
            {loading ? '查询中...' : '查询欠费'}
          </Button>
        </Stack>
      </Paper>

      {/* 数据展示 */}
      {data.length > 0 ? (
        <>
          {/* 欠费概览 */}
          <Paper variant="outlined" sx={{ p: 3, mb: 3, bgcolor: '#ffebee' }}>
            <Typography variant="h6" gutterBottom fontWeight="bold" color="error">
              欠费概览
            </Typography>
            <Stack direction="row" spacing={4} flexWrap="wrap">
              <Box>
                <Typography variant="caption" color="text.secondary">欠费公司总数</Typography>
                <Typography variant="h5" color="error" fontWeight="bold">
                  {data.length} 家
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">总欠费金额</Typography>
                <Typography variant="h5" color="error" fontWeight="bold">
                  ¥{totalOverdue.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">平均欠费</Typography>
                <Typography variant="h5" color="error" fontWeight="bold">
                  ¥{(totalOverdue / data.length).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                </Typography>
              </Box>
            </Stack>
            <Alert severity="warning" sx={{ mt: 2 }}>
              欠费原因分析：无预缴 / 消费超支 / 代缴未补
            </Alert>
          </Paper>

          {/* 详细表格 */}
          <Paper variant="outlined" id="overdue-details-table" sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              欠费明细列表
            </Typography>
            <TableContainer sx={{ maxHeight: 600 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ bgcolor: 'background.paper' }}>公司名称</TableCell>
                    <TableCell align="right" sx={{ bgcolor: 'background.paper' }}>缴费金额</TableCell>
                    <TableCell align="right" sx={{ bgcolor: 'background.paper' }}>消费金额</TableCell>
                    <TableCell align="right" sx={{ bgcolor: 'background.paper' }}>欠费金额</TableCell>
                    <TableCell sx={{ bgcolor: 'background.paper' }}>欠费原因</TableCell>
                    <TableCell sx={{ bgcolor: 'background.paper' }}>最后消费日期</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pageData.map((row, index) => (
                    <TableRow key={index} hover sx={{ bgcolor: '#fff5f5' }}>
                      <TableCell>
                        <Typography fontWeight="bold" color="error">
                          {row.company_name}
                        </Typography>
                      </TableCell>
                      <TableCell align="right" sx={{ color: 'success.main' }}>
                        ¥{row.prepaid_amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell align="right" sx={{ color: 'error.main' }}>
                        ¥{row.consumption_amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell align="right">
                        <Typography fontWeight="bold" color="error">
                          ¥{Math.abs(row.overdue_amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={row.reason}
                          color="warning"
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{row.last_consumption}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[10, 25, 50, 100]}
              component="div"
              count={data.length}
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
              onClick={() => exportToImage('overdue-details-table', '欠费明细表')}
            >
              导出图片（当前页）
            </Button>
          </Paper>
        </>
      ) : (
        data.length === 0 && !loading && (
          <Paper variant="outlined" sx={{ p: 6, textAlign: 'center', bgcolor: '#f5f5f5' }}>
            <Typography variant="h6" color="text.secondary">
              暂无欠费数据
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              请输入年份和月份查询欠费明细
            </Typography>
          </Paper>
        )
      )}
    </Box>
  );
};
