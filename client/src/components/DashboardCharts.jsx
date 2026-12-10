// DashboardCharts.jsx: keeps the chart library out of the initial app bundle.
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCurrency } from "../utils/helpers";

const colors = ["#4f46e5", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899", "#8b5cf6", "#84cc16", "#64748b"];

export default function DashboardCharts({ month, onMonthChange, analytics, monthLabel }) {
  return <section className="analytics-section" aria-labelledby="analytics-heading">
    <div className="section-heading analytics-heading"><div><p className="eyebrow">YOUR MONEY, AT A GLANCE</p><h2 id="analytics-heading">Analytics</h2></div>
      <label className="month-picker">Choose month<input aria-label="Choose analytics month" type="month" value={month} onChange={(event) => event.target.value && onMonthChange(event.target.value)} /></label>
    </div>
    <div className="insight-grid" aria-label={`Spending insights for ${monthLabel}`}>
      <article className="insight-card"><span>Month-over-month spending</span><strong>{analytics.change === null ? "No previous month to compare" : `${analytics.change > 0 ? "+" : ""}${analytics.change.toFixed(0)}%`}</strong><small>{analytics.change > 0 ? "more than" : analytics.change < 0 ? "less than" : "same as or no spending in"} previous month</small></article>
      <article className="insight-card"><span>Top spending category</span><strong>{analytics.topCategory?.name || "No spending yet"}</strong><small>{analytics.topCategory ? formatCurrency(analytics.topCategory.value) : monthLabel}</small></article>
      <article className="insight-card"><span>Average spend per day</span><strong>{formatCurrency(analytics.averageDaily)}</strong><small>for {monthLabel}</small></article>
    </div>
    <div className="chart-grid">
      <article className="card chart-card"><h3>Spending by category</h3><p className="muted-copy">{monthLabel}</p>
        {analytics.donut.length ? <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><PieChart>
          <Pie data={analytics.donut} dataKey="value" nameKey="name" innerRadius="54%" outerRadius="82%" paddingAngle={3}>
            {analytics.donut.map((item, index) => <Cell key={item.name} fill={colors[index % colors.length]} />)}
          </Pie><Tooltip formatter={(value) => formatCurrency(value)} /><Legend />
        </PieChart></ResponsiveContainer></div> : <p className="empty-state">No expenses recorded in this month.</p>}
      </article>
      <article className="card chart-card"><h3>Income and expenses</h3><p className="muted-copy">Six months ending {monthLabel}</p>
        <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={analytics.totals} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="label" /><YAxis /><Tooltip formatter={(value) => formatCurrency(value)} /><Legend />
          <Bar dataKey="income" name="Income" fill="#16a34a" radius={[5, 5, 0, 0]} /><Bar dataKey="expense" name="Expenses" fill="#dc2626" radius={[5, 5, 0, 0]} />
        </BarChart></ResponsiveContainer></div>
      </article>
      <article className="card chart-card chart-wide"><h3>Balance trend</h3><p className="muted-copy">Running balance across the last six months</p>
        <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={analytics.balances} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
          <defs><linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4f46e5" stopOpacity={0.25} /><stop offset="95%" stopColor="#4f46e5" stopOpacity={0.02} /></linearGradient></defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="label" /><YAxis /><Tooltip formatter={(value) => formatCurrency(value)} />
          <Area type="monotone" dataKey="balance" name="Balance" stroke="#4f46e5" fill="url(#balanceFill)" strokeWidth={3} />
        </AreaChart></ResponsiveContainer></div>
      </article>
    </div>
  </section>;
}
