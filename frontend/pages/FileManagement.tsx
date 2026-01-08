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
  IconButton,
  Button,
  Chip,
  TextField,
  InputAdornment,
  Alert,
  Stack,
  Tooltip,
  LinearProgress,
  Drawer,
  TablePagination,
} from '@mui/material';
import {
  Upload as UploadIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  HourglassEmpty as HourglassIcon,
  Error as ErrorIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { services } from '../services/factory';
import { StatementFile } from '../types';
import { AppRoute } from '../types';
import { ShowMessageDialog } from '../wailsjs/go/main/App';
import { useHelp } from '../contexts/HelpContext';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

interface FileManagementProps {
  onNavigate?: (route: AppRoute, data?: any) => void;
}

export const FileManagement: React.FC<FileManagementProps> = ({ onNavigate }) => {
  const [files, setFiles] = useState<StatementFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [uploadDrawerOpen, setUploadDrawerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const { openHelp } = useHelp();

  // 分页状态
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // 加载文件列表
  const loadFiles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await services.statementFile.getFiles(searchQuery, startDate, endDate);
      setFiles(result);
      setPage(0); // 重置到第一页
    } catch (err) {
      setError(`加载文件列表失败: ${err}`);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, startDate, endDate]);

  // 防抖搜索
  useEffect(() => {
    const timer = setTimeout(() => {
      loadFiles();
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery, loadFiles]);

  // 分页处理
  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // 计算当前页数据
  const paginatedFiles = files.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  // 获取状态图标和颜色
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'completed':
        return { icon: <CheckCircleIcon fontSize="small" />, color: 'success' as const, label: '已完成' };
      case 'processing':
        return { icon: <HourglassIcon fontSize="small" />, color: 'warning' as const, label: '处理中' };
      case 'error':
        return { icon: <ErrorIcon fontSize="small" />, color: 'error' as const, label: '错误' };
      case 'pending':
        return { icon: <HourglassIcon fontSize="small" />, color: 'info' as const, label: '待处理' };
      default:
        return { icon: <WarningIcon fontSize="small" />, color: 'default' as const, label: status };
    }
  };

  // 处理文件上传
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 验证文件类型
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('请上传 PDF 文件');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setError(null);

    try {
      // 模拟进度
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) return 90;
          return prev + 10;
        });
      }, 200);

      // 上传文件
      const result = await services.statementFile.uploadFile(file);

      clearInterval(progressInterval);
      setUploadProgress(100);

      setSuccess(`文件上传成功: ${result.originalName}`);
      setUploadDrawerOpen(false);

      // 重置输入
      event.target.value = '';

      // 刷新列表
      setTimeout(() => {
        loadFiles();
        setUploadProgress(0);
        setUploading(false);
      }, 1000);

    } catch (err) {
      setUploading(false);
      setUploadProgress(0);
      setError(`上传失败: ${err}`);
    }
  };

  // 处理删除
  const handleDelete = async (file: StatementFile) => {
    // 使用 Wails 原生对话框确认
    const result = await ShowMessageDialog(
      "确认删除",
      `确定要删除文件 "${file.originalName}" 吗？\n\n注意：此操作将同时删除相关的交易记录，且无法恢复！`,
      "question"
    );

    // 用户点击"确定"才会继续
    // 兼容不同系统的返回值
    const confirmValues = ["确定", "OK", "Yes", "是"];
    const cancelValues = ["取消", "Cancel", "No", "否", ""];

    if (!result || cancelValues.includes(result)) {
      return; // 用户取消
    }

    if (confirmValues.includes(result)) {
      try {
        await services.statementFile.deleteFile(file.id);
        setSuccess(`文件已删除: ${file.originalName}`);
        loadFiles();
      } catch (err) {
        setError(`删除失败: ${err}`);
      }
    }
  };

  // 处理重新解析
  const handleReparse = async (file: StatementFile) => {
    try {
      setLoading(true);
      const result = await services.statementFile.reparseFile(file.id);
      setSuccess(`重新解析成功: ${result.originalName}`);
      loadFiles();
    } catch (err) {
      setError(`重新解析失败: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  // 处理验证
  const handleValidate = async (file: StatementFile) => {
    try {
      setLoading(true);
      const result = await services.statementFile.validateFile(file.id);
      if (result.isValid) {
        setSuccess(`文件验证通过，共 ${result.warnings.length} 个警告`);
      } else {
        setError(`文件验证失败: ${result.errors.join(', ')}`);
      }
    } catch (err) {
      setError(`验证失败: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  // 查看单据详情
  const handleViewDetail = (fileId: number) => {
    if (onNavigate) {
      onNavigate(AppRoute.FILE_DETAIL, { fileId });
    }
  };

  // 截断文本并添加 tooltip
  const TruncatedText = ({ text, maxLength = 20 }: { text: string; maxLength?: number }) => {
    if (!text) return <span>-</span>;
    if (text.length <= maxLength) return <span>{text}</span>;
    return (
      <Tooltip title={text} arrow>
        <span>{text.substring(0, maxLength)}...</span>
      </Tooltip>
    );
  };

  // 格式化文件大小
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // 格式化日期
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN');
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* 错误/成功提示 */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      {/* 标题和操作栏 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" fontWeight="bold">
          银行对账单管理
        </Typography>
        <Stack direction="row" spacing={1}>
          <Tooltip title="查看帮助">
            <IconButton onClick={() => openHelp('files')} color="primary">
              <HelpOutlineIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadFiles}
            disabled={loading}
          >
            刷新
          </Button>
          <Button
            variant="contained"
            startIcon={<UploadIcon />}
            onClick={() => setUploadDrawerOpen(true)}
          >
            上传文件
          </Button>
        </Stack>
      </Box>

      {/* 搜索栏 */}
      <Card variant="outlined" sx={{ mb: 2, p: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            sx={{ flex: 2 }}
            label="文件名"
            placeholder="搜索文件名..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            size="small"
          />
          <TextField
            sx={{ flex: 1 }}
            label="开始日期"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            size="small"
          />
          <TextField
            sx={{ flex: 1 }}
            label="结束日期"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            size="small"
          />
          <Button
            variant="outlined"
            onClick={() => {
              setSearchQuery('');
              setStartDate('');
              setEndDate('');
            }}
            size="small"
          >
            重置
          </Button>
        </Stack>
      </Card>

      {/* 文件列表表格 */}
      <Paper variant="outlined" sx={{ width: '100%', overflow: 'hidden' }}>
        <TableContainer sx={{ maxHeight: 600 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>文件名</TableCell>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>账户信息</TableCell>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>期间</TableCell>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>汇总</TableCell>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>大小</TableCell>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>上传时间</TableCell>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>状态</TableCell>
                <TableCell sx={{ bgcolor: 'grey.100', fontWeight: 'bold' }}>操作</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ p: 4 }}>
                    <CircularProgressWithLabel value={uploadProgress} />
                  </TableCell>
                </TableRow>
              ) : files.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ p: 4 }}>
                    <Typography color="text.secondary">
                      {searchQuery ? '未找到匹配的文件' : '暂无文件，请上传对账单'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedFiles.map((file) => {
                  const statusConfig = getStatusConfig(file.status);
                  return (
                    <TableRow
                      key={file.id}
                      hover
                      sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                    >
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            <TruncatedText text={file.originalName} maxLength={25} />
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            <Tooltip title={file.md5 || ''} arrow>
                              <span>MD5: {file.md5?.substring(0, 8)}...</span>
                            </Tooltip>
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">
                            <TruncatedText text={file.accountName || '-'} maxLength={15} />
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            <TruncatedText text={file.accountNo || '-'} maxLength={18} />
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            <TruncatedText text={file.bankName || '-'} maxLength={18} />
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">
                            {file.periodStart && file.periodEnd
                              ? `${file.periodStart} ~ ${file.periodEnd}`
                              : '-'}
                          </Typography>
                          {file.reconciliationPeriod && (
                            <Typography variant="caption" color="text.secondary">
                              {file.reconciliationPeriod}
                            </Typography>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">
                            记录: {file.recordCount || 0}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            借: {file.debitTotal?.toLocaleString('zh-CN') || 0}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            贷: {file.creditTotal?.toLocaleString('zh-CN') || 0}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{formatFileSize(file.fileSize || 0)}</TableCell>
                      <TableCell>{formatDate(file.createdAt)}</TableCell>
                      <TableCell>
                        <Chip
                          icon={statusConfig.icon}
                          label={statusConfig.label}
                          color={statusConfig.color}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1}>
                          {file.status === 'completed' && (
                            <>
                              <Tooltip title="查看单据详情">
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={() => handleViewDetail(file.id)}
                                >
                                  <VisibilityIcon />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="验证数据">
                                <IconButton
                                  size="small"
                                  color="info"
                                  onClick={() => handleValidate(file)}
                                >
                                  <CheckCircleIcon />
                                </IconButton>
                              </Tooltip>
                            </>
                          )}
                          {file.status === 'error' && (
                            <Tooltip title="重新解析">
                              <IconButton
                                size="small"
                                color="warning"
                                onClick={() => handleReparse(file)}
                              >
                                <RefreshIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title="删除">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDelete(file)}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[10, 25, 50, 100]}
          component="div"
          count={files.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage="每页行数:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} 共 ${count !== -1 ? count : `超过 ${to}`}`}
        />
      </Paper>

      {/* 上传抽屉 */}
      <Drawer
        anchor="right"
        open={uploadDrawerOpen}
        onClose={() => !uploading && setUploadDrawerOpen(false)}
        PaperProps={{ sx: { width: { xs: '100%', sm: 500 }, p: 3 } }}
      >
        <Box>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6" fontWeight="bold">
              上传对账单文件
            </Typography>
            <IconButton onClick={() => setUploadDrawerOpen(false)} disabled={uploading}>
              <CloseIcon />
            </IconButton>
          </Stack>

          <Alert severity="info" sx={{ mb: 3 }}>
            请上传 PDF 格式的银行对账单。系统会自动解析表格数据并进行验证。
          </Alert>

          <Box
            sx={{
              border: '2px dashed #ccc',
              borderRadius: 2,
              p: 4,
              textAlign: 'center',
              cursor: uploading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              ...(uploading ? {} : { '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' } }),
            }}
          >
            <input
              accept="application/pdf"
              style={{ display: 'none' }}
              id="file-upload"
              type="file"
              onChange={handleFileUpload}
              disabled={uploading}
            />
            <label htmlFor="file-upload" style={{ cursor: uploading ? 'not-allowed' : 'pointer', width: '100%' }}>
              <Box sx={{ pointerEvents: 'none' }}>
                <UploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                <Typography variant="body1" gutterBottom>
                  {uploading ? '正在上传...' : '点击或拖拽 PDF 文件到此处'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  支持单个 PDF 文件上传
                </Typography>
              </Box>
            </label>
          </Box>

          {uploading && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="body2" sx={{ mb: 1, textAlign: 'center' }}>
                上传进度: {uploadProgress}%
              </Typography>
              <LinearProgress variant="determinate" value={uploadProgress} />
            </Box>
          )}

          <Box sx={{ mt: 4 }}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => setUploadDrawerOpen(false)}
              disabled={uploading}
            >
              取消
            </Button>
          </Box>
        </Box>
      </Drawer>

    </Box>
  );
};

// 圆形进度条组件
const CircularProgressWithLabel: React.FC<{ value: number }> = ({ value }) => {
  return (
    <Box sx={{ position: 'relative', display: 'inline-flex' }}>
      <Typography variant="caption" color="text.secondary">
        处理中...
      </Typography>
    </Box>
  );
};

export default FileManagement;
