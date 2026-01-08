import React from 'react';
import { AppRoute } from '../types';

export interface HelpTopic {
  title: string;
  description?: string;
  content: React.ReactNode;
}

export const HELP_CONTENT: Record<string, HelpTopic> = {
  [AppRoute.DASHBOARD]: {
    title: '工作台 - 首页仪表板',
    description: '工作台是系统的首页，提供关键业务指标概览、趋势分析、预警处理和快速操作入口。',
    content: (
      <div className="space-y-6 text-gray-600">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
          <p className="font-bold text-blue-800 mb-2">💡 页面概览</p>
          <p>工作台是您进入系统后看到的第一个页面，集中展示所有关键业务数据，帮助您快速了解系统运行状态。</p>
        </div>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">📊 核心功能区域</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>关键指标卡片：</strong>顶部4个卡片实时显示本月总收入、本月处理单据、待对账公司数量、年度累计停车费。每个卡片显示趋势百分比，绿色向上箭头表示增长，红色向下箭头表示下降。</li>
            <li><strong>月度收支趋势图：</strong>展示最近6个月的收入和支出对比柱状图，鼠标悬停可查看具体月份的详细数据。</li>
            <li><strong>收支占比饼图：</strong>直观展示收入与支出的比例关系，帮助快速了解资金流向。</li>
            <li><strong>预警处理面板：</strong>显示待处理的系统预警，支持点击查看详情并标记已解决。已解决的预警会移至历史记录区。</li>
            <li><strong>快速操作区：</strong>提供常用功能的快捷入口，包括文件上传、对账管理、报表查看、公司管理等。</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">📈 指标详解</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-3 rounded border">
              <strong className="text-green-600">本月总收入</strong>
              <p className="text-sm mt-1">统计当月所有预收停车费收入，包含代缴金额</p>
            </div>
            <div className="bg-white p-3 rounded border">
              <strong className="text-blue-600">本月处理单据</strong>
              <p className="text-sm mt-1">当月已处理的银行对账单文件数量</p>
            </div>
            <div className="bg-white p-3 rounded border">
              <strong className="text-orange-600">待对账公司</strong>
              <p className="text-sm mt-1">当前月份尚未完成对账的公司数量</p>
            </div>
            <div className="bg-white p-3 rounded border">
              <strong className="text-purple-600">年度累计停车费</strong>
              <p className="text-sm mt-1">本年度截至当前的收入累计金额</p>
            </div>
          </div>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">⚠️ 预警处理流程</h3>
          <ol className="list-decimal pl-6 space-y-2">
            <li>在预警面板查看待处理预警列表，重点关注红色（错误）和橙色（警告）预警</li>
            <li>点击预警卡片查看详细信息，了解问题原因</li>
            <li>根据预警提示进行相应处理（如补录数据、重新对账等）</li>
            <li>确认问题解决后点击"标记已解决"按钮</li>
            <li>可通过右上角"刷新数据"按钮更新预警状态</li>
          </ol>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">⚡ 快速操作指南</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>上传文件：</strong>快速跳转到文件管理页面上传银行对账单</li>
            <li><strong>对账管理：</strong>进入对账模块进行月度对账操作</li>
            <li><strong>报表查看：</strong>跳转到报表管理生成和查看各类财务报表</li>
            <li><strong>公司管理：</strong>管理公司基础信息</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">💡 使用技巧</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>工作台数据会自动刷新，最后更新时间显示在标题下方</li>
            <li>所有图表数据均为实时计算，确保数据准确性</li>
            <li>建议每天登录后首先查看工作台，了解系统状态</li>
            <li>预警未处理可能影响后续对账操作，建议及时处理</li>
            <li>点击统计卡片可快速跳转到对应的详细报表页面</li>
          </ul>
        </section>

        <section className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
          <p className="font-bold text-yellow-800 mb-2">⚠️ 注意事项</p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>重要预警（红色）建议立即处理，避免影响业务</li>
            <li>预警处理后无法撤销，请谨慎操作</li>
            <li>数据刷新可能需要几秒钟，请耐心等待</li>
          </ul>
        </section>
      </div>
    )
  },
  [AppRoute.FILES]: {
    title: '文件管理 - 银行对账单处理',
    description: '文件管理模块用于上传、解析和管理银行对账单文件，是整个对账流程的起点。',
    content: (
      <div className="space-y-6 text-gray-600">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
          <p className="font-bold text-blue-800 mb-2">💡 页面概览</p>
          <p>所有银行对账单文件的统一管理入口，支持上传、解析、查看和管理功能。</p>
        </div>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">📁 文件上传流程</h3>
          <ol className="list-decimal pl-6 space-y-2">
            <li>点击"上传文件"按钮选择银行对账单（支持Excel、CSV格式）</li>
            <li>系统自动验证文件格式和完整性</li>
            <li>上传成功后进入解析队列</li>
            <li>系统自动解析文件内容并提取交易记录</li>
            <li>解析完成后可在文件列表中查看详情</li>
            <li>支持批量上传多个文件</li>
          </ol>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">📋 文件状态说明</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white p-3 rounded border">
              <strong className="text-gray-600">待处理</strong>
              <p className="text-sm mt-1">文件已上传但尚未开始解析</p>
            </div>
            <div className="bg-blue-100 p-3 rounded border">
              <strong className="text-blue-700">处理中</strong>
              <p className="text-sm mt-1">系统正在解析文件内容</p>
            </div>
            <div className="bg-green-100 p-3 rounded border">
              <strong className="text-green-700">已完成</strong>
              <p className="text-sm mt-1">文件解析成功，可进行对账操作</p>
            </div>
            <div className="bg-red-100 p-3 rounded border">
              <strong className="text-red-700">错误</strong>
              <p className="text-sm mt-1">文件解析失败，需要重新上传</p>
            </div>
          </div>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">🔍 文件详情查看</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>基本信息：</strong>文件名、上传时间、文件大小、解析状态</li>
            <li><strong>表头信息：</strong>账号、户名、银行、币种、期间、期初余额等</li>
            <li><strong>表尾汇总：</strong>借方合计、贷方合计、期末余额、记录数</li>
            <li><strong>交易明细：</strong>所有解析出的银行交易记录，支持筛选和搜索</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">💡 使用技巧</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>建议上传标准银行对账单格式，包含完整的表头和表尾信息</li>
            <li>文件大小建议不超过10MB，大文件可能需要较长时间解析</li>
            <li>上传前请确保文件数据准确，避免重复上传</li>
            <li>系统会自动识别重复文件并提示</li>
            <li>重点关注借方合计与贷方合计是否平衡</li>
            <li>期末余额应与表尾显示的余额一致</li>
          </ul>
        </section>

        <section className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
          <p className="font-bold text-yellow-800 mb-2">⚠️ 注意事项</p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>上传过程中请勿关闭浏览器或刷新页面</li>
            <li>解析失败的文件会显示错误原因，请根据提示修正后重新上传</li>
            <li>敏感数据请确保在安全环境中上传</li>
            <li>已完成的文件可在详情页查看解析结果</li>
            <li>错误文件支持查看错误详情和重新上传</li>
          </ul>
        </section>
      </div>
    )
  },
  [AppRoute.TRANSACTIONS]: {
    title: '预收停车费 - 缴费记录管理',
    description: '管理所有公司的预收停车费缴费记录，支持查询、统计和消费关联。',
    content: (
      <div className="space-y-6 text-gray-600">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
          <p className="font-bold text-blue-800 mb-2">💡 页面概览</p>
          <p>管理银行对账单中的贷方记录（收入），即各公司的预收停车费缴费记录。</p>
        </div>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">💰 数据来源与原理</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>预收停车费数据来源于银行对账单中的贷方记录（收入）</li>
            <li>系统自动筛选金额大于0的记录作为预收停车费</li>
            <li>每条记录包含：日期、公司名称、金额、交易详情、参考号</li>
            <li>支持手动关联消费公司，建立缴费-消费关系</li>
            <li>代缴记录应关联到实际消费公司</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">🔍 查询与筛选</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>按日期范围查询：</strong>支持月度、季度、年度、自定义范围</li>
            <li><strong>按公司查询：</strong>输入公司名称或选择已配置公司</li>
            <li><strong>组合查询：</strong>日期+公司组合筛选</li>
            <li><strong>模糊搜索：</strong>支持按交易详情、参考号模糊搜索</li>
            <li><strong>精确匹配：</strong>支持精确金额查询</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">🔗 消费关联操作</h3>
          <ol className="list-decimal pl-6 space-y-2">
            <li>在列表中找到需要关联的缴费记录，点击进入详情页面</li>
            <li>查看同一天同一公司的借方记录（消费）</li>
            <li>选择对应的消费记录进行关联</li>
            <li>添加备注信息（可选）</li>
            <li>保存关联关系</li>
          </ol>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">📊 汇总统计</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>系统自动计算查询结果的汇总数据</li>
            <li>显示总金额、总笔数、平均金额</li>
            <li>支持按公司分组统计</li>
            <li>可查看月度汇总趋势</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">💡 使用技巧</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>系统会自动识别可能的预收停车费记录</li>
            <li>建议定期检查未关联的缴费记录</li>
            <li>代缴记录应正确关联到实际消费公司</li>
            <li>常用查询可保存为快捷筛选</li>
            <li>查询结果支持分页显示</li>
          </ul>
        </section>

        <section className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
          <p className="font-bold text-yellow-800 mb-2">⚠️ 注意事项</p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>请确保关联的消费记录准确，错误关联会影响对账结果</li>
            <li>解除关联后需要重新进行对账操作</li>
            <li>关联关系可随时修改或解除</li>
            <li>支持批量关联同一公司的多笔缴费</li>
          </ul>
        </section>
      </div>
    )
  },
  [AppRoute.BILLING]: {
    title: '实扣停车费 - 消费记录管理',
    description: '管理公司的实际停车费消费记录，支持录入、编辑和月度汇总。',
    content: (
      <div className="space-y-6 text-gray-600">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
          <p className="font-bold text-blue-800 mb-2">💡 页面概览</p>
          <p>管理各公司的实际停车费消费记录，用于与预收记录进行对账。</p>
        </div>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">📝 数据录入方式</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>手动录入：</strong>按公司、月份录入消费次数和金额</li>
            <li><strong>批量导入：</strong>支持Excel批量导入消费数据</li>
            <li><strong>系统计算：</strong>根据预收-消费自动计算余额</li>
            <li><strong>月度汇总：</strong>按月份统计各公司消费情况</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">📋 消费记录管理</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>查看：</strong>按月份、公司查看消费记录</li>
            <li><strong>编辑：</strong>修改消费次数和金额</li>
            <li><strong>删除：</strong>删除错误的消费记录</li>
            <li><strong>汇总：</strong>查看月度、年度汇总数据</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">📈 报表与分析</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>月度消费报表：</strong>显示各公司每月消费情况</li>
            <li><strong>年度趋势分析：</strong>展示消费变化趋势</li>
            <li><strong>公司对比分析：</strong>比较不同公司消费情况</li>
            <li><strong>异常检测：</strong>识别消费异常的公司</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">💡 使用技巧</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>建议每月初统一录入上月消费数据</li>
            <li>录入前请核对预收记录确保数据准确</li>
            <li>支持多次录入同一月份数据，系统会自动累加</li>
            <li>定期查看消费趋势，发现异常及时处理</li>
            <li>可导出报表用于财务分析</li>
          </ul>
        </section>

        <section className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
          <p className="font-bold text-yellow-800 mb-2">⚠️ 注意事项</p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>消费记录修改后会影响对账结果</li>
            <li>建议保留修改记录以便追溯</li>
            <li>删除操作不可恢复，请谨慎操作</li>
            <li>消费数据可与预收数据对比分析</li>
          </ul>
        </section>
      </div>
    )
  },
  [AppRoute.RECONCILIATION]: {
    title: '对账管理 - 预收消费平衡核对',
    description: '核心功能模块，用于核对各公司的预收停车费与实际消费，识别欠费情况。',
    content: (
      <div className="space-y-6 text-gray-600">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
          <p className="font-bold text-blue-800 mb-2">💡 页面概览</p>
          <p>对账管理是系统的核心功能，用于核对各公司的预收余额与实际消费，识别欠费情况并生成预警。</p>
        </div>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">⚖️ 对账原理</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>预收余额 = 累计缴费 - 累计消费</strong></li>
            <li>系统自动计算每个公司的实时余额</li>
            <li><strong>负数余额表示欠费</strong>，需要催缴</li>
            <li><strong>代缴记录</strong>会正确计入消费公司的余额</li>
            <li>对账结果会生成系统预警</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">🔄 对账操作流程</h3>
          <ol className="list-decimal pl-6 space-y-2">
            <li>选择对账月份（如2024年1月）</li>
            <li>点击"开始对账"按钮</li>
            <li>系统自动计算各公司余额</li>
            <li>查看对账结果：正常、欠费、代缴</li>
            <li>对欠费公司生成催缴预警</li>
            <li>保存对账快照作为历史记录</li>
          </ol>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">📊 对账结果详解</h3>
          <div className="grid grid-cols-1 gap-3">
            <div className="bg-white p-3 rounded border">
              <strong className="text-green-600">正常状态</strong>
              <p className="text-sm mt-1">余额为正数，表示预收大于消费，资金充足</p>
            </div>
            <div className="bg-red-50 p-3 rounded border">
              <strong className="text-red-600">欠费状态</strong>
              <p className="text-sm mt-1">余额为负数，表示消费大于预收，需要催缴</p>
            </div>
            <div className="bg-blue-50 p-3 rounded border">
              <strong className="text-blue-600">代缴状态</strong>
              <p className="text-sm mt-1">A公司为B公司缴费，金额计入B公司消费余额</p>
            </div>
          </div>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">💰 欠费处理</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>系统自动识别欠费公司（余额为负）</li>
            <li>生成欠费明细：欠费金额、原因分析</li>
            <li>支持导出欠费清单用于催缴</li>
            <li>欠费记录会同步到预警系统</li>
            <li>缴费后自动更新余额</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">🔄 代缴处理</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>代缴是指A公司为B公司缴费的情况</li>
            <li>系统会自动识别代缴记录</li>
            <li>代缴金额计入B公司的消费余额</li>
            <li>支持手动调整代缴关系</li>
            <li>代缴记录在报表中单独标识</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">💡 使用技巧</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>建议每月末进行一次完整对账</li>
            <li>对账前确保所有缴费和消费数据已录入</li>
            <li>系统支持历史对账记录查询</li>
            <li>对账过程可能需要几秒到几分钟</li>
            <li>对账结果可导出为报表</li>
            <li>支持按公司筛选查看详细信息</li>
            <li>重点关注大额欠费，优先处理</li>
          </ul>
        </section>

        <section className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
          <p className="font-bold text-yellow-800 mb-2">⚠️ 注意事项</p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>对账前请确认所有数据已录入完整</li>
            <li>对账结果会生成系统预警</li>
            <li>历史对账记录不可修改</li>
            <li>代缴关系需要在预收记录中正确关联</li>
            <li>定期检查代缴记录确保准确性</li>
          </ul>
        </section>
      </div>
    )
  },
  [AppRoute.REPORTS]: {
    title: '报表管理 - 财务统计与分析',
    description: '提供多维度的财务报表和数据分析，支持领导汇报和决策支持。',
    content: (
      <div className="space-y-6 text-gray-600">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
          <p className="font-bold text-blue-800 mb-2">💡 页面概览</p>
          <p>报表管理提供多种类型的财务统计报表，支持按时间范围、公司维度进行数据分析。</p>
        </div>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">📊 报表类型</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>财务汇总表：</strong>按时间范围统计总收入、总支出、净余额</li>
            <li><strong>公司缴费消费对比表：</strong>各公司缴费与消费对比分析</li>
            <li><strong>欠费明细表：</strong>详细列出所有欠费公司情况</li>
            <li><strong>年度趋势图：</strong>全年缴费消费变化趋势</li>
            <li><strong>消费次数走势：</strong>公司消费频率分析</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">📅 时间范围选择</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>月度报表：</strong>选择具体月份，如2024年1月</li>
            <li><strong>季度报表：</strong>选择季度，如2024年Q1</li>
            <li><strong>年度报表：</strong>选择年份，如2024年</li>
            <li><strong>自定义范围：</strong>任意起止日期范围</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">📈 财务汇总表</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>统计指定时间范围内的财务数据</li>
            <li>显示总收入、总支出、净余额</li>
            <li>显示公司数量和交易笔数</li>
            <li>支持按月、季度、年度查看</li>
            <li>可导出为图片用于汇报</li>
          </ul>
          <div className="bg-gray-50 p-3 rounded border mt-2 text-sm">
            <strong>使用场景：</strong>领导汇报首选此报表，重点关注净余额变化趋势，可与历史同期对比分析
          </div>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">🏢 公司缴费消费对比表</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>显示各公司缴费金额和次数</li>
            <li>显示各公司消费金额和次数</li>
            <li>计算余额（缴费-消费）</li>
            <li>标识欠费公司和代缴公司</li>
            <li>支持按余额排序</li>
          </ul>
          <div className="bg-gray-50 p-3 rounded border mt-2 text-sm">
            <strong>使用场景：</strong>用于分析各公司资金状况，重点关注余额异常的公司，代缴记录会单独标识
          </div>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">⚠️ 欠费明细表</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>列出所有欠费公司详细信息</li>
            <li>显示欠费金额和欠费原因</li>
            <li>显示最后消费日期</li>
            <li>支持导出用于催缴</li>
            <li>可按欠费金额排序</li>
          </ul>
          <div className="bg-gray-50 p-3 rounded border mt-2 text-sm">
            <strong>使用场景：</strong>定期查看并及时催缴，重点关注大额欠费，可导出Excel用于发送催缴通知
          </div>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">📉 年度趋势图</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>展示全年12个月的缴费和消费趋势</li>
            <li>支持多公司对比分析</li>
            <li>识别季节性变化规律</li>
            <li>可导出趋势图用于汇报</li>
          </ul>
          <div className="bg-gray-50 p-3 rounded border mt-2 text-sm">
            <strong>使用场景：</strong>用于年度经营分析，发现业务高峰期，支持与往年同期对比
          </div>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">🔄 消费次数走势</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>统计各公司每月消费次数</li>
            <li>分析消费频率变化</li>
            <li>识别活跃客户</li>
            <li>支持多公司对比</li>
          </ul>
          <div className="bg-gray-50 p-3 rounded border mt-2 text-sm">
            <strong>使用场景：</strong>用于客户活跃度分析，发现消费规律，支持制定营销策略
          </div>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">💡 使用技巧</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>报表支持月度、季度、年度、自定义时间范围</li>
            <li>所有报表支持图片导出用于汇报</li>
            <li>建议定期生成报表进行分析</li>
            <li>重点关注净余额变化趋势</li>
            <li>可与历史同期对比分析</li>
            <li>使用筛选功能查看特定公司数据</li>
          </ul>
        </section>

        <section className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
          <p className="font-bold text-yellow-800 mb-2">⚠️ 注意事项</p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>生成报表前请确保相关数据已录入完整</li>
            <li>图片导出功能支持高清图表，适合汇报使用</li>
            <li>数据量较大时生成可能需要几秒钟</li>
            <li>建议保存常用报表模板以便快速生成</li>
          </ul>
        </section>
      </div>
    )
  },
  [AppRoute.COMPANIES]: {
    title: '公司管理 - 基础数据维护',
    description: '管理系统中的公司基础信息，是预收、消费、对账等业务的基础。',
    content: (
      <div className="space-y-6 text-gray-600">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
          <p className="font-bold text-blue-800 mb-2">💡 页面概览</p>
          <p>公司管理是系统的基础数据模块，维护所有合作公司的基本信息，是其他业务功能的数据基础。</p>
        </div>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">🏢 公司信息维护</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>新增公司：</strong>填写公司名称、简称、税号、联系人等信息</li>
            <li><strong>编辑公司：</strong>修改公司基本信息</li>
            <li><strong>删除公司：</strong>删除不再使用的公司（需无关联数据）</li>
            <li><strong>查询公司：</strong>按名称、简称、税号搜索</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">📋 公司信息字段说明</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white p-3 rounded border">
              <strong>公司名称</strong>
              <p className="text-sm mt-1">完整公司名称（必填）</p>
            </div>
            <div className="bg-white p-3 rounded border">
              <strong>简称</strong>
              <p className="text-sm mt-1">用于快速识别的简短名称</p>
            </div>
            <div className="bg-white p-3 rounded border">
              <strong>税号</strong>
              <p className="text-sm mt-1">纳税人识别号</p>
            </div>
            <div className="bg-white p-3 rounded border">
              <strong>联系人</strong>
              <p className="text-sm mt-1">业务负责人姓名</p>
            </div>
            <div className="bg-white p-3 rounded border">
              <strong>电话</strong>
              <p className="text-sm mt-1">联系电话</p>
            </div>
            <div className="bg-white p-3 rounded border">
              <strong>地址</strong>
              <p className="text-sm mt-1">公司注册地址</p>
            </div>
          </div>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">🔗 数据关联说明</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>公司信息与预收记录关联</li>
            <li>公司信息与消费记录关联</li>
            <li>公司信息与对账结果关联</li>
            <li>公司信息与报表统计关联</li>
            <li>系统在解析对账单时会自动匹配公司档案</li>
            <li>若匹配不到，会提示创建新公司</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">💡 使用技巧</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>公司名称建议使用完整正式名称</li>
            <li>简称用于列表显示和快速识别</li>
            <li>税号用于财务核对和合规性</li>
            <li>联系人信息有助于业务沟通</li>
            <li>建议完整填写所有信息</li>
            <li>保持公司信息稳定，避免频繁修改</li>
          </ul>
        </section>

        <section className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
          <p className="font-bold text-yellow-800 mb-2">⚠️ 注意事项</p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>已有业务数据的公司不能删除</li>
            <li>公司名称修改后需要同步更新相关记录</li>
            <li>删除公司前请先解除所有关联</li>
            <li>建议定期检查和维护公司信息</li>
          </ul>
        </section>
      </div>
    )
  },
  [AppRoute.SETTINGS]: {
    title: '系统设置 - 应用配置管理',
    description: '配置系统运行参数，包括AI模型、界面设置、安全配置等。',
    content: (
      <div className="space-y-6 text-gray-600">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
          <p className="font-bold text-blue-800 mb-2">💡 页面概览</p>
          <p>系统设置用于配置应用的各种参数，影响系统的运行方式和用户体验。</p>
        </div>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">🤖 AI模型配置</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>支持模型：</strong>OpenAI、Gemini、Claude、Azure、自定义</li>
            <li><strong>配置项：</strong>API密钥、基础URL、模型名称、温度参数、最大令牌数</li>
            <li><strong>测试功能：</strong>可测试模型连接状态</li>
            <li><strong>默认设置：</strong>可设置默认使用的AI模型</li>
          </ul>
          <div className="bg-gray-50 p-3 rounded border mt-2 text-sm">
            <strong>使用场景：</strong>AI模型用于智能识别交易记录中的公司名称，建议配置多个备用模型
          </div>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">🎨 界面设置</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>主题切换：</strong>浅色/深色模式</li>
            <li><strong>语言设置：</strong>简体中文/English</li>
            <li><strong>表格页码：</strong>设置每页显示条数</li>
            <li><strong>动画效果：</strong>开启/关闭界面动画</li>
            <li><strong>欢迎页面：</strong>是否显示启动欢迎</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">🔒 安全配置</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>密码设置：</strong>设置/修改登录密码</li>
            <li><strong>会话超时：</strong>设置自动退出时间（建议30分钟）</li>
            <li><strong>数据加密：</strong>开启/关闭数据加密</li>
            <li><strong>会话管理：</strong>查看当前登录状态</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">📤 导出配置</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>默认格式：</strong>Excel/CSV</li>
            <li><strong>导出路径：</strong>设置默认保存位置</li>
            <li><strong>表头设置：</strong>是否包含表头信息</li>
            <li><strong>批量导出：</strong>设置导出文件命名规则</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">📝 日志配置</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>日志级别：</strong>Debug/Info/Warn/Error</li>
            <li><strong>日志路径：</strong>日志文件保存位置</li>
            <li><strong>日志大小：</strong>单个日志文件最大容量</li>
            <li><strong>备份数量：</strong>保留的历史日志数量</li>
            <li><strong>保留天数：</strong>自动清理过期日志</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-2 text-lg">💡 使用技巧</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>开发环境建议使用Debug级别，生产环境建议使用Info级别</li>
            <li>定期清理日志释放磁盘空间</li>
            <li>日志用于问题排查和审计</li>
            <li>建议设置强密码并定期更换</li>
            <li>开启数据加密保护敏感信息</li>
            <li>深色模式适合夜间使用</li>
            <li>关闭动画可提升运行速度</li>
            <li>API密钥请妥善保管</li>
          </ul>
        </section>

        <section className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
          <p className="font-bold text-red-800 mb-2">🚨 安全警告</p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>API密钥泄露可能导致费用损失，请勿分享配置文件</li>
            <li>建议定期更换API密钥</li>
            <li>忘记密码需要重置系统</li>
            <li>数据加密可能影响性能</li>
            <li>备份文件请妥善保管</li>
          </ul>
        </section>
      </div>
    )
  },
  'index': {
    title: '帮助中心 - 欢迎使用',
    description: '智能对账系统帮助中心，提供各功能模块的详细使用说明和操作指南。',
    content: (
      <div className="space-y-6 text-gray-600">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500 p-6 rounded-lg">
          <h2 className="text-2xl font-bold text-blue-800 mb-2">👋 欢迎使用智能对账系统</h2>
          <p className="text-gray-700">本帮助中心为您提供详细的使用指南，帮助您快速掌握系统各项功能。</p>
        </div>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-3 text-lg">🎯 快速开始</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded border hover:shadow-md transition-shadow cursor-pointer">
              <div className="font-bold text-blue-600 mb-2">📊 工作台</div>
              <p className="text-sm text-gray-600 mb-2">查看系统概览、关键指标和待处理预警</p>
              <div className="text-xs text-gray-400">首页仪表板</div>
            </div>
            <div className="bg-white p-4 rounded border hover:shadow-md transition-shadow cursor-pointer">
              <div className="font-bold text-blue-600 mb-2">📁 文件管理</div>
              <p className="text-sm text-gray-600 mb-2">上传和管理银行对账单文件</p>
              <div className="text-xs text-gray-400">数据录入起点</div>
            </div>
            <div className="bg-white p-4 rounded border hover:shadow-md transition-shadow cursor-pointer">
              <div className="font-bold text-blue-600 mb-2">⚖️ 对账管理</div>
              <p className="text-sm text-gray-600 mb-2">核对预收与消费，识别欠费情况</p>
              <div className="text-xs text-gray-400">核心功能</div>
            </div>
            <div className="bg-white p-4 rounded border hover:shadow-md transition-shadow cursor-pointer">
              <div className="font-bold text-blue-600 mb-2">📈 报表管理</div>
              <p className="text-sm text-gray-600 mb-2">生成财务报表，支持领导汇报</p>
              <div className="text-xs text-gray-400">数据分析</div>
            </div>
          </div>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-3 text-lg">🔄 标准工作流程</h3>
          <ol className="list-decimal pl-6 space-y-2 bg-white p-4 rounded border">
            <li><strong>上传文件：</strong>在文件管理页面上传银行对账单</li>
            <li><strong>解析文件：</strong>等待系统自动解析，查看解析结果</li>
            <li><strong>维护公司：</strong>在公司管理中确保公司信息完整</li>
            <li><strong>关联数据：</strong>在预收停车费中关联缴费与消费</li>
            <li><strong>录入消费：</strong>在实扣停车费中录入实际消费数据</li>
            <li><strong>执行对账：</strong>在对账管理中进行月度对账</li>
            <li><strong>生成报表：</strong>在报表管理中生成各类报表</li>
          </ol>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-3 text-lg">💡 使用提示</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>点击页面右上角的"❓"按钮可查看当前页面的详细帮助</li>
            <li>所有页面都提供快捷键支持，按 Ctrl+H 打开帮助中心</li>
            <li>重要操作前请仔细核对数据，部分操作不可撤销</li>
            <li>建议定期备份数据，确保数据安全</li>
            <li>遇到问题时可查看日志或联系技术支持</li>
          </ul>
        </section>

        <section className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
          <p className="font-bold text-yellow-800 mb-2">⚠️ 重要提醒</p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>首次使用请先配置AI模型，确保解析功能正常</li>
            <li>建议按标准工作流程操作，避免数据混乱</li>
            <li>对账前请确保所有相关数据已录入完整</li>
            <li>报表数据基于现有数据生成，请确保数据准确性</li>
            <li>系统支持历史记录查询，可随时追溯</li>
          </ul>
        </section>

        <section>
          <h3 className="font-bold text-gray-800 mt-4 mb-3 text-lg">📚 详细帮助</h3>
          <p className="text-gray-600">请在左侧选择需要了解的功能模块，查看详细的使用说明和操作指南。</p>
        </section>
      </div>
    )
  }
};

// 快速帮助提示（用于工具提示）
export const QUICK_TIPS: Record<string, string> = {
  dashboard: '工作台显示关键业务指标，点击预警可查看详情，使用快速操作可快速跳转',
  files: '上传银行对账单，系统自动解析，完成后可查看交易明细',
  transactions: '管理预收停车费记录，支持查询、关联消费公司',
  billing: '录入和管理实际停车费消费记录',
  reconciliation: '核对预收与消费余额，识别欠费情况',
  reports: '生成多维度财务报表，支持图片导出',
  companies: '维护公司基础信息，是业务数据的基础',
  settings: '配置AI模型、界面、安全等系统参数',
  common: '查看通用操作指南和使用技巧'
};

// 帮助主题列表（用于帮助抽屉导航）
export const HELP_TOPICS: Array<{ key: string; title: string; icon: string; route?: string }> = [
  { key: 'dashboard', title: '工作台', icon: '📊', route: AppRoute.DASHBOARD },
  { key: 'files', title: '文件管理', icon: '📁', route: AppRoute.FILES },
  { key: 'transactions', title: '预收停车费', icon: '💰', route: AppRoute.TRANSACTIONS },
  { key: 'billing', title: '实扣停车费', icon: '💳', route: AppRoute.BILLING },
  { key: 'reconciliation', title: '对账管理', icon: '⚖️', route: AppRoute.RECONCILIATION },
  { key: 'reports', title: '报表管理', icon: '📈', route: AppRoute.REPORTS },
  { key: 'companies', title: '公司管理', icon: '🏢', route: AppRoute.COMPANIES },
  { key: 'settings', title: '系统设置', icon: '⚙️', route: AppRoute.SETTINGS },
  { key: 'index', title: '帮助中心', icon: '📖' }
];