import React from 'react';
import { AppRoute } from '../types';

export interface HelpTopic {
  title: string;
  content: React.ReactNode;
}

export const HELP_CONTENT: Record<string, HelpTopic> = {
  [AppRoute.DASHBOARD]: {
    title: '工作台使用指南',
    content: (
      <div className="space-y-4 text-gray-600">
        <p>工作台是您登录系统后看到的第一个页面，为您提供系统运行状态的全局概览。</p>
        
        <h3 className="font-bold text-gray-800 mt-4 mb-2">主要功能区域</h3>
        <ul className="list-disc pl-5 space-y-2">
           <li><strong>关键指标卡片：</strong>顶部展示了本月总收入、处理单据数量、待对账公司数及年度累计数据，点击卡片可快速跳转相关报表。</li>
           <li><strong>收支趋势图：</strong>直观展示年度各月份的收入与支出对比柱状图，鼠标悬停可查看具体金额。</li>
           <li><strong>待处理预警：</strong>右下角列表实时显示系统检测到的对账异常或长时间未处理的单据，建议优先处理带红点的消息。</li>
        </ul>
      </div>
    )
  },
  [AppRoute.STATEMENTS]: {
    title: '对账管理操作帮助',
    content: (
      <div className="space-y-4 text-gray-600">
        <p>对账管理是核心功能模块，用于按公司、按月份聚合展示财务流水。</p>
        
        <h3 className="font-bold text-gray-800 mt-4 mb-2">如何导入对账单？</h3>
        <ol className="list-decimal pl-5 space-y-2">
           <li>点击右上角的 <strong>“+ 导入票据”</strong> 按钮。</li>
           <li>在弹出的抽屉中上传 PDF 或图片格式的银行对账单。</li>
           <li>等待 AI 自动解析，确认解析结果无误后点击“确认入库”。</li>
        </ol>

        <h3 className="font-bold text-gray-800 mt-4 mb-2">如何查看明细？</h3>
        <p>点击列表中的<strong>公司名称</strong>或操作列的<strong>眼睛图标</strong>，可以打开侧边栏查看该公司的年度详细交易流水。</p>
      </div>
    )
  },
  [AppRoute.FILES]: {
    title: '单据管理说明',
    content: (
      <div className="space-y-4 text-gray-600">
        <p>此处管理所有上传的原始文件记录。</p>
        <ul className="list-disc pl-5 space-y-2">
           <li><strong>状态监控：</strong>您可以查看文件的解析状态（解析中/已完成/失败）。</li>
           <li><strong>源文件回溯：</strong>系统保留所有上传记录，便于日后审计核对。</li>
           <li><strong>重新解析：</strong>如果发现解析数据有误，可以删除后重新上传。</li>
        </ul>
      </div>
    )
  },
  [AppRoute.TRANSACTIONS]: {
    title: '预收停车费 (原交易明细)',
    content: (
      <div className="space-y-4 text-gray-600">
        <p>此处展示所有解析自银行对账单的资金流入记录，即客户的<strong>预缴停车费</strong>。</p>
        <h3 className="font-bold text-gray-800 mt-4 mb-2">筛选技巧</h3>
        <ul className="list-disc pl-5 space-y-2">
           <li><strong>时间范围：</strong>指定具体的起止日期。</li>
           <li><strong>来源追溯：</strong>点击列表中的“来源文件”链接，可直接查看该笔充值记录对应的原始银行回单。</li>
           <li><strong>搜索：</strong>支持搜索付款方户名或备注。</li>
        </ul>
      </div>
    )
  },
  [AppRoute.BILLING]: {
    title: '实扣停车费 (原收费管理)',
    content: (
      <div className="space-y-4 text-gray-600">
        <p>用于记录和追踪各企业实际发生的停车消费扣费情况。</p>
        <ul className="list-disc pl-5 space-y-2">
           <li><strong>手动录入：</strong>点击“新增记录”，支持快速录入非系统的线下扣费或调整。</li>
           <li><strong>批量导入：</strong>支持上传 Excel 格式的消费明细表。</li>
           <li><strong>数据对比：</strong>结合“预收停车费”模块，可在“报表管理”中查看各企业的账户余额。</li>
        </ul>
      </div>
    )
  },
  [AppRoute.COMPANIES]: {
    title: '公司档案管理',
    content: (
      <div className="space-y-4 text-gray-600">
        <p>维护合作方企业的基础信息库。</p>
        <p>系统在解析对账单时，会自动匹配此处建立的公司档案；若匹配不到，会提示创建新公司。</p>
        <p>建议完善<strong>纳税人识别号</strong>和<strong>联系人</strong>信息，以便生成报表时使用。</p>
      </div>
    )
  },
  [AppRoute.REPORTS]: {
    title: '报表管理',
    content: (
      <div className="space-y-4 text-gray-600">
        <p>月度财务报表生成中心。</p>
        <h3 className="font-bold text-gray-800 mt-4 mb-2">报表逻辑</h3>
        <ul className="list-disc pl-5 space-y-2">
           <li><strong>预缴费用：</strong>汇总自银行对账单中的贷方（收入）金额。</li>
           <li><strong>消费金额：</strong>汇总自实扣停车费模块的记录。</li>
           <li><strong>余额计算：</strong>期初余额 + 本期预缴 - 本期消费 = 期末余额。</li>
        </ul>
        <p className="mt-2 text-sm text-gray-500">支持一键导出 Excel 格式报表以便存档。</p>
      </div>
    )
  },
  [AppRoute.SETTINGS]: {
    title: '系统设置指南',
    content: (
      <div className="space-y-4 text-gray-600">
        <ul className="list-disc pl-5 space-y-2">
           <li><strong>AI 模型配置：</strong>这是系统智能化的核心。请确保填入正确的 API Key (如 OpenAI/Gemini)，建议使用具备视觉能力的 GPT-4o 模型以获得最佳 PDF 解析效果。</li>
           <li><strong>安全中心：</strong>修改管理员密码，或查看当前数据安全状态。</li>
           <li><strong>数据管理：</strong>定期导出数据备份，以防本地浏览器缓存被意外清除。</li>
        </ul>
      </div>
    )
  },
  'index': {
    title: '帮助中心',
    content: null
  }
};