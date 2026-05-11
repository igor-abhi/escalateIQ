import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { mockCases } from '../../data/mockCases'

const claimTypes = {}
mockCases.forEach(c => {
  const type = c.claimType.split(" — ")[0].split(" — ")[0].replace(/Commercial |Personal /, "")
  claimTypes[type] = (claimTypes[type] || 0) + 1
})

const data = Object.entries(claimTypes).map(([name, value]) => ({ name, value }))

const COLORS = ["#8B5CF6", "#F59E0B", "#F97316", "#FF4444", "#6366F1", "#EC4899", "#8B5CF6"]

export default function CaseTypeDonut() {
  return (
    <div className="bg-brand-card border border-brand-border rounded-xl p-5">
      <h3 className="text-brand-text font-semibold mb-1">Cases by Type</h3>
      <p className="text-xs text-brand-muted mb-4">Active portfolio distribution</p>
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: "var(--color-bg)", border: "1px solid var(--color-border)", borderRadius: 8, color: "var(--color-text)", fontSize: 12 }}
          />
          <Legend
            formatter={(value) => <span style={{ color: "var(--color-muted)", fontSize: 11 }}>{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
