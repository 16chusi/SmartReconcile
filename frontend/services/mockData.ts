import { MonthlySummary, Company, SystemAlert } from '../types';

// Mock Alerts
export const MOCK_ALERTS: SystemAlert[] = [
  {
    id: 1,
    user_id: 1,
    title: '对账金额不匹配',
    message: '内蒙古华瑞物流有限公司 12月份预缴金额(¥41,060.00) 与 实扣金额(¥41,060.00) 完全一致，但在期末余额计算时发现历史遗留差异 ¥50.00，请人工核查上期结转。',
    type: 'warning',
    status: 'pending',
    source: 'reconciliation',
    company_id: 4,
    reference_id: 1,
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    time: '2小时前'
  },
  {
    id: 2,
    user_id: 1,
    title: 'PDF 解析异常',
    message: '上传的文件 \"2025年12月_工行_未知客户.pdf\" 无法识别表头信息，可能是由于扫描件清晰度不足或格式不兼容。AI 建议：请尝试上传清晰的原版电子 PDF。',
    type: 'error',
    status: 'pending',
    source: 'file_parser',
    reference_id: 2,
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    time: '5小时前'
  },
  {
    id: 3,
    user_id: 1,
    title: '新公司自动创建',
    message: '系统检测到新的付款方 \"乌拉特中旗新星能源\"，已自动建立公司档案。请前往公司管理补充纳税人识别号及联系人信息。',
    type: 'info',
    status: 'pending',
    source: 'company_management',
    reference_id: 3,
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    time: '昨天 14:30'
  },
  {
    id: 4,
    user_id: 1,
    title: '系统维护通知',
    message: '为了提供更好的服务，系统计划于本周日凌晨 02:00 进行短暂的停机维护，预计耗时 30 分钟，请提前做好数据保存。',
    type: 'info',
    status: 'pending',
    source: 'system',
    reference_id: 4,
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    time: '昨天 09:00'
  },
  {
    id: 5,
    user_id: 1,
    title: '大额交易预警',
    message: '内蒙古厚通能源有限公司 发生一笔大额消费扣款 ¥15,249.20，超过设定的单笔监控阈值(¥10,000)，请确认是否为正常业务操作。',
    type: 'warning',
    status: 'resolved',
    source: 'transaction_monitor',
    company_id: 9,
    reference_id: 5,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    resolved_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    time: '3天前'
  }
];

// Mock Companies
export const MOCK_COMPANIES: Company[] = [
  { id: 'c1', name: '乌拉特中旗翔泰物流有限责任公司', shortName: '翔泰物流', contactPerson: '张三', phone: '13800000001', createdAt: '2024-01-01' },
  { id: 'c2', name: '内蒙古品创贸易有限公司', shortName: '品创贸易', contactPerson: '李四', phone: '13800000002', createdAt: '2024-01-15' },
  { id: 'c3', name: '内蒙古盛兆嘉商贸有限公司', contactPerson: '', phone: '', createdAt: '2024-02-01' },
  { id: 'c4', name: '内蒙古华瑞物流有限公司', shortName: '华瑞物流', contactPerson: '王五', phone: '13800000003', createdAt: '2024-01-20' },
  { id: 'c5', name: '内蒙古慧泽实业有限公司', contactPerson: '', phone: '', createdAt: '2024-03-01' },
  { id: 'c6', name: '内蒙古霖桂能源有限公司', contactPerson: '', phone: '', createdAt: '2024-01-01' },
  { id: 'c7', name: '乌拉特中旗兴顺和物流有限公司', shortName: '兴顺和', contactPerson: '赵六', phone: '13800000004', createdAt: '2024-04-10' },
  { id: 'c8', name: '内蒙古额济纳旗庆华马克那林苏海特商贸有限公司', shortName: '庆华马克', contactPerson: '', phone: '', createdAt: '2024-01-05' },
  { id: 'c9', name: '内蒙古厚通能源有限公司', contactPerson: '', phone: '', createdAt: '2024-01-01' },
  { id: 'c10', name: '内蒙古嘉信通达能源有限公司', contactPerson: '', phone: '', createdAt: '2024-05-20' }
];

// Mock Billing Data (Consumption)
export const MOCK_BILLING_DATA: MonthlySummary[] = [
  {
    id: 'b1',
    companyName: '乌拉特中旗翔泰物流有限责任公司',
    year: 2025,
    data: { 1: 50.00, 7: 3354.00, 8: 5205.20, 9: 6272.00, 10: 4812.80, 11: 5441.60 },
    total: 25135.60
  },
  {
    id: 'b2',
    companyName: '内蒙古品创贸易有限公司',
    year: 2025,
    data: { 1: 1108.80, 2: 1870.80, 3: 3866.40, 4: 5171.20, 5: 5117.60, 6: 1034.00, 7: 1552.80, 8: 1773.20, 9: 1792.80, 10: 1248.40, 11: 2351.60 },
    total: 26887.60
  },
  {
    id: 'b3',
    companyName: '内蒙古盛兆嘉商贸有限公司',
    year: 2025,
    data: { 1: 7010.40, 2: 3300.40, 3: 1732.00, 4: 1179.60, 5: 837.20, 6: 36.40, 7: 1484.00, 8: 1612.80, 9: 1871.20, 11: 0.00 },
    total: 19064.00
  },
  {
    id: 'b4',
    companyName: '内蒙古华瑞物流有限公司',
    year: 2025,
    data: { 1: 16646.00, 2: 8595.20, 3: 15778.80, 4: 16550.40, 5: 14875.20, 6: 6951.20, 7: 23600.40, 8: 41345.60, 9: 45300.80, 10: 34113.60, 11: 41060.00 },
    total: 264817.20
  },
  {
    id: 'b5',
    companyName: '内蒙古慧泽实业有限公司',
    year: 2025,
    data: { 1: 1035.20, 2: 128.00, 3: 874.80, 4: 1917.20, 5: 1221.60, 8: 380.00, 11: 450.00 },
    total: 6006.80
  },
  {
    id: 'b6',
    companyName: '内蒙古霖桂能源有限公司',
    year: 2025,
    data: { 1: 666.40, 2: 501.60, 3: 566.40, 4: 854.80, 5: 1516.00, 6: 395.60, 7: 624.80, 8: 400.80, 9: 400.80, 10: 305.20, 11: 590.40 },
    total: 6822.80
  },
  {
    id: 'b7',
    companyName: '乌拉特中旗兴顺和物流有限公司',
    year: 2025,
    data: { 1: 2676.00, 2: 1720.80, 3: 3419.60, 4: 4112.00, 5: 3142.40, 6: 2733.20, 7: 7105.20, 8: 8905.60, 9: 7545.20, 10: 1348.40, 11: 4721.60 },
    total: 47430.00
  },
  {
    id: 'b8',
    companyName: '内蒙古额济纳旗庆华马克那林苏海特商贸有限公司',
    year: 2025,
    data: { 1: 1825.20, 2: 3472.40, 3: 4685.20, 4: 5378.00, 5: 7068.40, 6: 2889.20, 7: 6026.00, 8: 4105.20, 9: 7353.20, 10: 5216.80, 11: 6616.80 },
    total: 54636.40
  },
  {
    id: 'b12',
    companyName: '内蒙古厚通能源有限公司',
    year: 2025,
    data: { 1: 16882.40, 2: 8493.60, 3: 11929.20, 4: 14460.00, 5: 9251.60, 6: 8002.40, 7: 13125.20, 8: 15249.20, 9: 14594.00, 10: 6050.80, 11: 10492.80 },
    total: 128531.20
  }
];
