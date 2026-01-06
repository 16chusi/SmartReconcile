import React, { useState, useEffect, useRef } from 'react';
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
  Collapse,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DownloadIcon from '@mui/icons-material/Download';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { services } from '../services/factory';
import { StatementFile, BankTransaction } from '../types';
import { ExportStatementFile } from '../wailsjs/go/main/App';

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
  const [headerExpanded, setHeaderExpanded] = useState(false);
  const [summaryExpanded, setSummaryExpanded] = useState(false);

  // 使用 ref 来跟踪 PDF 是否已经加载过
  const pdfLoadedRef = useRef(false);
  // 使用 ref 来存储 PDF URL，以便在 cleanup 中访问最新值
  const pdfUrlRef = useRef<string | null>(null);

  useEffect(() => {
    loadFileData();

    // 清理对象 URL
    return () => {
      if (pdfUrlRef.current) {
        URL.revokeObjectURL(pdfUrlRef.current);
        pdfUrlRef.current = null;
      }
    };
  }, [fileId]);

  // 专门用于PDF预览的useEffect，只在切换到PDF标签时触发一次
  useEffect(() => {
    console.log('useEffect triggered:', { tabValue, hasFile: !!file, pdfLoaded: pdfLoadedRef.current });
    if (tabValue === 1 && file && !pdfLoadedRef.current) {
      console.log('Triggering loadPdf...');
      pdfLoadedRef.current = true; // 标记为已加载，防止重复调用
      loadPdf();
    }
  }, [tabValue, file]); // 只依赖 tabValue 和 file

  const loadFileData = async () => {
    setLoading(true);
    setError(null);
    // 重置 PDF 加载状态
    pdfLoadedRef.current = false;
    // 清理之前的 PDF URL
    if (pdfUrlRef.current) {
      URL.revokeObjectURL(pdfUrlRef.current);
      pdfUrlRef.current = null;
    }
    setPdfUrl(null);
    try {
      console.log('[loadFileData] 开始加载文件详情，fileId:', fileId);
      // 加载文件详情
      const fileData = await services.statementFile.getFileById(fileId);
      console.log('[loadFileData] 文件数据:', fileData);
      setFile(fileData);

      // 加载全部交易记录，按记账日期排序
      const result = await services.statementFile.getTransactions(fileId, {
        page: 1,
        pageSize: 999999, // 加载全部数据
        sortBy: 'booking_date',
        sortOrder: 'asc', // 按记账日期从小到大排序
      });
      console.log('[loadFileData] 交易记录数:', result.transactions.length);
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
  };

  const loadPdf = async () => {
    // 如果正在加载，直接返回
    if (pdfLoading) return;

    setPdfLoading(true);
    setError(null);

    // 直接设置 URL，让 <embed> 标签处理
    // 这个 URL 会被 Wails 的 PDFMiddleware 拦截并返回 PDF 内容
    const pdfUrl = `/api/pdf/${fileId}`;
    console.log('=== PDF 预览 URL:', pdfUrl);

    // 清理旧的 blob URL
    if (pdfUrlRef.current && pdfUrlRef.current.startsWith('blob:')) {
      URL.revokeObjectURL(pdfUrlRef.current);
    }

    // 直接设置 URL
    pdfUrlRef.current = pdfUrl;
    setPdfUrl(pdfUrl);

    setPdfLoading(false);
  };

  const handleDownloadOriginal = async () => {
    if (!file) {
      alert('请先选择文件');
      return;
    }

    try {
      console.log('=== 开始导出 PDF 文件 ===');
      console.log('fileId:', fileId);
      console.log('file:', file);

      // 使用 Wails 的 SaveFileDialog
      console.log('调用 ExportStatementFile...');
      const savePath = await ExportStatementFile(fileId);

      if (savePath) {
        console.log('✅ 文件保存成功:', savePath);
        alert(`文件已保存到:\n${savePath}`);
      } else {
        console.log('⚠️ 用户取消了保存');
        // 用户取消，不显示错误
      }

    } catch (err) {
      console.error('导出失败:', err);
      const errorMsg = err instanceof Error ? err.message : String(err);
      alert(`导出失败: ${errorMsg}\n\n提示: 请确保应用已启动且文件存在`);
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
          {/* 表头信息 - 可折叠 */}
          <Card variant="outlined">
            <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
              <Button
                fullWidth
                onClick={() => setHeaderExpanded(!headerExpanded)}
                endIcon={headerExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                sx={{
                  justifyContent: 'space-between',
                  textAlign: 'left',
                  px: 2,
                  py: 1.5,
                  fontWeight: 'bold',
                  color: 'primary.main',
                  '&:hover': { bgcolor: 'action.hover' }
                }}
              >
                表头信息
              </Button>
              <Collapse in={headerExpanded}>
                <Box sx={{ p: 2 }}>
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
                </Box>
              </Collapse>
            </CardContent>
          </Card>

          {/* 表尾汇总 - 可折叠 */}
          <Card variant="outlined">
            <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
              <Button
                fullWidth
                onClick={() => setSummaryExpanded(!summaryExpanded)}
                endIcon={summaryExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                sx={{
                  justifyContent: 'space-between',
                  textAlign: 'left',
                  px: 2,
                  py: 1.5,
                  fontWeight: 'bold',
                  color: 'primary.main',
                  '&:hover': { bgcolor: 'action.hover' }
                }}
              >
                表尾汇总
              </Button>
              <Collapse in={summaryExpanded}>
                <Box sx={{ p: 2 }}>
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
                </Box>
              </Collapse>
            </CardContent>
          </Card>
        </Stack>

        {/* 交易记录表格 */}
        <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 'bold' }}>
          交易明细 ({transactions.length} 条记录)
        </Typography>
        <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: '600px' }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.100' }}>
                <TableCell sx={{ minWidth: 50 }}>序号</TableCell>
                <TableCell sx={{ minWidth: 80 }}>记账日</TableCell>
                <TableCell sx={{ minWidth: 80 }}>起息日</TableCell>
                <TableCell sx={{ minWidth: 80 }}>交易类型</TableCell>
                <TableCell sx={{ minWidth: 120 }}>凭证号/摘要</TableCell>
                <TableCell sx={{ minWidth: 100 }}>参考号</TableCell>
                <TableCell sx={{ minWidth: 100 }}>备注</TableCell>
                <TableCell align="right" sx={{ minWidth: 100 }}>借方</TableCell>
                <TableCell align="right" sx={{ minWidth: 100 }}>贷方</TableCell>
                <TableCell align="right" sx={{ minWidth: 100 }}>余额</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} align="center" sx={{ p: 3 }}>
                    <Typography color="text.secondary">暂无交易记录</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((tx, index) => (
                  <TableRow key={tx.id} hover>
                    <TableCell>{tx.sequenceNo || index + 1}</TableCell>
                    <TableCell>{tx.bookingDate}</TableCell>
                    <TableCell>{tx.valueDate}</TableCell>
                    <TableCell>{tx.transactionType || '-'}</TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          whiteSpace: 'normal',
                          wordWrap: 'break-word'
                        }}
                      >
                        {tx.voucherNo ? `${tx.voucherNo}` : ''}{tx.details ? ` / ${tx.details}` : ''}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          whiteSpace: 'normal',
                          wordWrap: 'break-word'
                        }}
                      >
                        {tx.referenceNo || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          whiteSpace: 'normal',
                          wordWrap: 'break-word'
                        }}
                      >
                        {tx.notes || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell align="right" sx={{ color: tx.debitAmount > 0 ? 'error.main' : 'inherit' }}>
                      {tx.debitAmount > 0 ? formatCurrency(tx.debitAmount) : '-'}
                    </TableCell>
                    <TableCell align="right" sx={{ color: tx.creditAmount > 0 ? 'success.main' : 'inherit' }}>
                      {tx.creditAmount > 0 ? formatCurrency(tx.creditAmount) : '-'}
                    </TableCell>
                    <TableCell align="right">{formatCurrency(tx.balance)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>

      {/* Tab 2: PDF 预览 */}
      <TabPanel value={tabValue} index={1}>

        {/* 如果成功加载，显示预览区域 */}
        {pdfUrl && (
          <Card variant="outlined">
            <CardContent>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                PDF 预览区域:
              </Typography>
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
                <embed
                  src={pdfUrl}
                  type="application/pdf"
                  width="100%"
                  height="100%"
                  style={{ border: "none", display: "block" }}
                  title="PDF Preview"
                  onLoad={() => console.log('PDF预览加载成功')}
                  onError={(e) => {
                    console.error('PDF预览加载失败:', e);
                    alert('PDF预览失败，请使用下载或在新窗口打开方式');
                  }}
                />
              </Box>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                调试信息: URL={pdfUrl?.substring(0, 30)}... (长度: {pdfUrl?.length || 0})
              </Typography>
            </CardContent>
          </Card>
        )}

        {/* 错误显示 */}
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </TabPanel>
    </Box>
  );
};
