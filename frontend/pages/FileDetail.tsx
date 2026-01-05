import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  Stack,
  Alert,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DownloadIcon from '@mui/icons-material/Download';
import { services } from '../services/factory';
import { StatementFile, BankTransaction } from '../types';

interface FileDetailProps {
  fileId: number;
  onBack: () => void;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

export const FileDetail: React.FC<FileDetailProps> = ({ fileId, onBack }) => {
  const [file, setFile] = useState<StatementFile | null>(null);
  const [transactions, setTransactions] = useState<BankTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  useEffect(() => {
    loadFileData();

    // 清理对象 URL
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [fileId]);

  const loadFileData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 加载文件详情
      const fileData = await services.statementFile.getFileById(fileId);
      setFile(fileData);

      // 加载交易记录（前100条，避免性能问题）
      const result = await services.statementFile.getTransactions(fileId, {
        page: 1,
        pageSize: 100,
      });
      setTransactions(result.transactions);
    } catch (err) {
      setError(`加载数据失败: ${err}`);
      console.error('加载文件详情失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = async (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);

    // 当切换到 PDF 预览标签时，加载 PDF
    if (newValue === 1 && !pdfUrl && file) {
      await loadPdf();
    }
  };

  const loadPdf = async () => {
    setPdfLoading(true);
    try {
      const pdfData = await services.statementFile.getFileContent(fileId);
      // 创建 Blob 对象
      const blob = new Blob([pdfData], { type: 'application/pdf' });
      // 创建 URL
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
    } catch (err) {
      setError(`加载 PDF 失败: ${err}`);
      console.error('加载 PDF 失败:', err);
    } finally {
      setPdfLoading(false);
    }
  };

  const handleDownloadOriginal = async () => {
    if (!file) return;
    try {
      // 这里需要后端提供下载接口，暂时模拟
      alert('下载功能需要后端实现文件流下载');
    } catch (err) {
      console.error('下载失败:', err);
    }
  };

  const formatCurrency = (amount?: number) => {
    return amount?.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00';
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN');
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>加载中...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={onBack}>
          返回
        </Button>
      </Box>
    );
  }

  if (!file) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning" sx={{ mb: 2 }}>
          未找到文件信息
        </Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={onBack}>
          返回
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <IconButton onClick={onBack} size="small">
            <ArrowBackIcon />
          </IconButton>
          <Box>
            <Typography variant="h6" fontWeight="bold">
              单据详情
            </Typography>
            <Typography variant="caption" color="text.secondary">
              文件ID: {fileId}
            </Typography>
          </Box>
        </Stack>
        <Stack direction="row" spacing={1}>
          <Tooltip title="下载原始文件">
            <IconButton color="primary" onClick={handleDownloadOriginal}>
              <DownloadIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      {/* 文件基本信息卡片 */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack spacing={2}>
            <Stack direction="row" spacing={2} flexWrap="wrap">
              <Box sx={{ flex: 1, minWidth: 200 }}>
                <Typography variant="caption" color="text.secondary">原始文件名</Typography>
                <Typography variant="body1" fontWeight="medium">{file.originalName}</Typography>
              </Box>
              <Box sx={{ flex: 1, minWidth: 200 }}>
                <Typography variant="caption" color="text.secondary">MD5指纹</Typography>
                <Typography variant="body1" fontFamily="monospace" fontSize="0.85rem">{file.md5}</Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={2} flexWrap="wrap">
              <Box>
                <Typography variant="caption" color="text.secondary">文件大小</Typography>
                <Typography variant="body1">{(file.fileSize / 1024).toFixed(2)} KB</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">状态</Typography>
                <Box sx={{ mt: 0.5 }}>
                  <Chip
                    label={file.status === 'completed' ? '已完成' : file.status === 'processing' ? '处理中' : file.status === 'error' ? '错误' : '待处理'}
                    color={file.status === 'completed' ? 'success' : file.status === 'processing' ? 'warning' : file.status === 'error' ? 'error' : 'info'}
                    size="small"
                  />
                </Box>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">创建时间</Typography>
                <Typography variant="body1">{formatDate(file.createdAt)}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">更新时间</Typography>
                <Typography variant="body1">{formatDate(file.updatedAt)}</Typography>
              </Box>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="文件详情标签页">
          <Tab label="解析数据" {...a11yProps(0)} />
          <Tab label="PDF 预览" {...a11yProps(1)} />
        </Tabs>
      </Box>

      {/* Tab 1: 原始解析数据 */}
      <TabPanel value={tabValue} index={0}>
        <Stack spacing={2} sx={{ mb: 3 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="subtitle2" color="primary" gutterBottom>
                表头信息
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="caption" color="text.secondary">账户名称</Typography>
                  <Typography variant="body2">{file.accountName || '-'}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="caption" color="text.secondary">账号</Typography>
                  <Typography variant="body2">{file.accountNo || '-'}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="caption" color="text.secondary">银行</Typography>
                  <Typography variant="body2">{file.bankName || '-'}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="caption" color="text.secondary">币种</Typography>
                  <Typography variant="body2">{file.currency || '-'}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="caption" color="text.secondary">账户类型</Typography>
                  <Typography variant="body2">{file.accountType || '-'}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="caption" color="text.secondary">期初余额</Typography>
                  <Typography variant="body2">{formatCurrency(file.openingBalance)}</Typography>
                </Stack>
              </Stack>
            </CardContent>
          </Card>

          <Card variant="outlined">
            <CardContent>
              <Typography variant="subtitle2" color="primary" gutterBottom>
                表尾汇总
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="caption" color="text.secondary">对账期间</Typography>
                  <Typography variant="body2">{file.reconciliationPeriod || '-'}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="caption" color="text.secondary">期间开始</Typography>
                  <Typography variant="body2">{file.periodStart || '-'}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="caption" color="text.secondary">期间结束</Typography>
                  <Typography variant="body2">{file.periodEnd || '-'}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="caption" color="text.secondary">借方合计</Typography>
                  <Typography variant="body2" color="error.main">{formatCurrency(file.debitTotal)}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="caption" color="text.secondary">贷方合计</Typography>
                  <Typography variant="body2" color="success.main">{formatCurrency(file.creditTotal)}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="caption" color="text.secondary">期末余额</Typography>
                  <Typography variant="body2">{formatCurrency(file.closingBalance)}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="caption" color="text.secondary">记录笔数</Typography>
                  <Typography variant="body2">{file.recordCount || 0}</Typography>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Stack>

        {/* 交易记录表格 */}
        <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 'bold' }}>
          交易明细 ({transactions.length} 条记录)
        </Typography>
        <TableContainer component={Paper} variant="outlined">
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.100' }}>
                <TableCell>序号</TableCell>
                <TableCell>记账日</TableCell>
                <TableCell>起息日</TableCell>
                <TableCell>摘要</TableCell>
                <TableCell align="right">借方</TableCell>
                <TableCell align="right">贷方</TableCell>
                <TableCell align="right">余额</TableCell>
                <TableCell>凭证号</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ p: 3 }}>
                    <Typography color="text.secondary">暂无交易记录</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((tx, index) => (
                  <TableRow key={tx.id} hover>
                    <TableCell>{tx.sequenceNo || index + 1}</TableCell>
                    <TableCell>{tx.bookingDate}</TableCell>
                    <TableCell>{tx.valueDate}</TableCell>
                    <TableCell>
                      <Tooltip title={tx.details}>
                        <Typography
                          variant="body2"
                          sx={{
                            maxWidth: 200,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {tx.details}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell align="right" sx={{ color: tx.debitAmount > 0 ? 'error.main' : 'inherit' }}>
                      {tx.debitAmount > 0 ? formatCurrency(tx.debitAmount) : '-'}
                    </TableCell>
                    <TableCell align="right" sx={{ color: tx.creditAmount > 0 ? 'success.main' : 'inherit' }}>
                      {tx.creditAmount > 0 ? formatCurrency(tx.creditAmount) : '-'}
                    </TableCell>
                    <TableCell align="right">{formatCurrency(tx.balance)}</TableCell>
                    <TableCell>{tx.voucherNo}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        {transactions.length >= 100 && (
          <Alert severity="info" sx={{ mt: 1 }}>
            仅显示前 100 条记录，共 {file.recordCount || 0} 条
          </Alert>
        )}
      </TabPanel>

      {/* Tab 2: PDF 预览 */}
      <TabPanel value={tabValue} index={1}>
        {pdfLoading && (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography>正在加载 PDF...</Typography>
          </Box>
        )}

        {!pdfLoading && pdfUrl && (
          <Card variant="outlined">
            <CardContent>
              <Typography variant="subtitle2" color="primary" gutterBottom>
                PDF 预览
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Box
                sx={{
                  width: '100%',
                  height: '70vh',
                  border: '1px solid #ddd',
                  borderRadius: 1,
                  overflow: 'hidden',
                  bgcolor: 'grey.100'
                }}
              >
                <iframe
                  src={pdfUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 'none' }}
                  title="PDF Preview"
                />
              </Box>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                提示: 如果 PDF 无法显示，请确保系统已安装 PDF 阅读器插件
              </Typography>
            </CardContent>
          </Card>
        )}

        {!pdfLoading && !pdfUrl && (
          <Alert severity="warning">
            无法加载 PDF 文件
          </Alert>
        )}
      </TabPanel>
    </Box>
  );
};
