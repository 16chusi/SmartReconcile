# SmartReconcile 开发规范与最佳实践

> **文档版本**: v1.0
> **最后更新**: 2026-01-08
> **状态**: ✅ 已生效

本文档总结了 SmartReconcile 项目在开发过程中积累的性能优化经验和 UI/UX 规范。所有新功能的开发和旧功能的重构都应遵循本规范。

---

## 🚀 1. 性能优化规范

### 1.1 表格渲染 (Data Tables)

在处理大量数据（超过 50 条记录）的表格时，**必须**遵循以下规范以保证渲染性能：

*   **强制分页**: 所有数据列表必须实现分页。
    *   优先使用前端分页（`Array.slice`）处理中等规模数据（< 1000条）。
    *   超大数据量使用后端分页。
    *   使用 MUI 的 `<TablePagination>` 组件。
*   **虚拟滚动/内部滚动**:
    *   避免让整个页面随表格滚动。
    *   使用 `TableContainer` 包裹表格，并设置固定的 `maxHeight` (推荐 `calc(100vh - Xpx)` 或固定值如 `600`)。
    *   为 `<Table>` 组件添加 `stickyHeader` 属性，实现表头固定。
*   **汉化**: 分页组件必须本地化。
    ```tsx
    <TablePagination
      labelRowsPerPage="每页行数:"
      labelDisplayedRows={({ from, to, count }) => `${from}-${to} 共 ${count !== -1 ? count : `超过 ${to}`}`}
      // ...
    />
    ```

### 1.2 UI 容器 (Cards & Papers)

大量使用带阴影（Shadow/Elevation）的组件是导致页面滚动卡顿的主要原因之一。

*   **去阴影化**: 在列表页、复杂布局页中，`Card` 和 `Paper` 组件**必须**使用 `variant="outlined"`。
    ```tsx
    // ✅ 推荐
    <Card variant="outlined">...</Card>
    <Paper variant="outlined">...</Paper>

    // ❌ 避免（除非是悬浮层或极少量使用的卡片）
    <Card elevation={3}>...</Card>
    ```
*   **边框**: 使用 `variant="outlined"` 会自带 1px 灰色边框，保持了视觉层级且性能更好。

### 1.3 图表性能 (Recharts)

*   **禁用动画**: 在仪表盘或包含多个图表的页面，**必须**禁用图表动画以降低 CPU 占用。
    ```tsx
    <Line isAnimationActive={false} ... />
    <Bar isAnimationActive={false} ... />
    <Pie isAnimationActive={false} ... />
    ```
*   **数据量限制**:
    *   对于柱状图 (Bar) 和折线图 (Line)，如果 X 轴数据点超过 20 个，SVG 渲染压力会急剧增加。
    *   **规范**: 默认只展示前 10-15 条数据（Top N），或者对数据进行聚合。
    *   如果数据被截断，应在 UI 上显示警告提示（Alert）。

---

## 🎨 2. 交互设计规范 (UI/UX)

### 2.1 弹窗与抽屉 (Dialog vs Drawer)

*   **侧边抽屉 (Drawer)**:
    *   **适用场景**: 复杂的表单编辑、详情查看、文件上传、历史记录查看。
    *   **位置**: 统一使用 `anchor="right"`。
    *   **交互**: 必须包含关闭按钮；对于长内容，抽屉内部应支持滚动。
*   **模态弹窗 (Dialog)**:
    *   **适用场景**: 简单的确认操作（删除确认）、简短的信息提示、关键警告。
    *   **规范**: 破坏性操作（如删除）必须使用 Dialog 进行二次确认。

### 2.2 搜索与过滤

*   **防抖 (Debounce)**: 所有文本输入类的搜索框**必须**实现防抖（建议 300ms - 500ms），避免频繁触发后端请求或大量计算。
    ```tsx
    useEffect(() => {
      const timer = setTimeout(() => {
        loadData();
      }, 500);
      return () => clearTimeout(timer);
    }, [searchQuery]);
    ```
*   **回车搜索**: 支持在输入框按 `Enter` 键触发搜索。

### 2.3 加载状态

*   **反馈**: 任何异步操作（加载数据、提交表单）都必须有视觉反馈。
    *   **按钮**: 使用 `disabled={loading}` 并更改文案（如 "保存中..."）。
    *   **表格**: 数据加载时显示 `loading` 占位行或遮罩。
    *   **全屏**: 只有初始化加载才使用全屏 Loading。

---

## 💻 3. 代码风格与最佳实践

### 3.1 前端 (React/TypeScript)

*   **组件拆分**: 页面组件如果超过 300 行，应考虑拆分为子组件（如 `components/SummaryTable.tsx`, `components/DetailDrawer.tsx`）。
*   **Memoization**:
    *   对于传递给子组件的回调函数，使用 `useCallback`。
    *   对于复杂的计算结果（如数据聚合、排序），使用 `useMemo`。
    *   对于纯展示型的子组件，使用 `React.memo` 包裹，避免父组件 state 变化导致的不必要重渲染。
*   **类型安全**: 严禁使用 `any`，必须定义完整的 Interface。后端返回的数据类型应在 `frontend/types.ts` 中定义。

### 3.2 后端 (Go/Wails)

*   **Handler 模式**: Wails 绑定的方法应尽量薄，逻辑下沉到 `internal/services` 层。
*   **数据库事务**: 涉及多表更新的操作（如：保存对账结果同时更新快照和告警）必须使用事务。
*   **错误处理**: 后端错误应返回清晰的错误信息，前端通过 `ShowMessageDialog` 或 Toast 展示给用户。

---

## 🛠️ 4. 常用代码片段

### 4.1 高性能表格模板

```tsx
<Paper variant="outlined" sx={{ width: '100%', overflow: 'hidden' }}>
  <TableContainer sx={{ maxHeight: 600 }}>
    <Table stickyHeader size="small">
      <TableHead>
        <TableRow>
          <TableCell>列1</TableCell>
          {/* ... */}
        </TableRow>
      </TableHead>
      <TableBody>
        {paginatedData.map(row => (
           // ...
        ))}
      </TableBody>
    </Table>
  </TableContainer>
  <TablePagination
    rowsPerPageOptions={[10, 25, 50]}
    component="div"
    count={data.length}
    rowsPerPage={rowsPerPage}
    page={page}
    onPageChange={handleChangePage}
    onRowsPerPageChange={handleChangeRowsPerPage}
    labelRowsPerPage="每页行数:"
    labelDisplayedRows={({ from, to, count }) => `${from}-${to} 共 ${count !== -1 ? count : `超过 ${to}`}`}
  />
</Paper>
```

### 4.2 高性能图表模板

```tsx
<ResponsiveContainer width="100%" height="100%">
  <LineChart data={data}>
    <Line
      isAnimationActive={false} // 关键：关闭动画
      type="monotone"
      dataKey="value"
      stroke="#8884d8"
      dot={false} // 数据量大时关闭圆点
    />
  </LineChart>
</ResponsiveContainer>
```
