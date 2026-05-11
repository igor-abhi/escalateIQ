import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts'

const generateTrendData = () => {
  const data = []
  for (let i = 30; i >= 1; i--) {
    data.push({
      day: `Apr ${30 - i + 1}`,
      avgRisk: Math.round(40 + Math.random() * 25 + (i < 10 ? 10 : 0)),
      critical: Math.round(2 + Math.random() * 4),
    })
  }
  return data
}

const data = generateTrendData()

export default function RiskTrendChart() {
  return (
    <div className="bg-brand-card border border-brand-border rounded-xl p-5">
      <h3 className="text-brand-text font-semibold mb-1">Portfolio Risk Trend</h3>
      <p className="text-xs text-brand-muted mb-4">Average risk score — last 30 days</p>
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis dataKey="day" tick={{ fill: "var(--color-muted)", fontSize: 10 }} tickLine={false} axisLine={false} interval={4} />
          <YAxis tick={{ fill: "var(--color-muted)", fontSize: 10 }} tickLine={false} axisLine={false} domain={[0, 100]} />
          <Tooltip
            contentStyle={{ background: "var(--color-bg)", border: "1px solid var(--color-border)", borderRadius: 8, color: "var(--color-text)", fontSize: 12 }}
          />
          <Area type="monotone" dataKey="avgRisk" stroke="#8B5CF6" fill="url(#riskGrad)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
