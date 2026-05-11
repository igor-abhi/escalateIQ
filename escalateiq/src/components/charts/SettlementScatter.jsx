import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis } from 'recharts'
import { mockCases } from '../../data/mockCases'

const data = mockCases.map(c => ({
  name: c.customer.name,
  claimAmount: c.claimAmount,
  settlementGap: Math.round(((c.claimAmount - c.settlementOffered) / c.claimAmount) * 100),
  riskScore: c.riskScore,
  riskLevel: c.riskLevel,
}))

const riskColors = { CRITICAL: "#FF4444", HIGH: "#F97316", MEDIUM: "#F59E0B", LOW: "#8B5CF6" }

export default function SettlementScatter() {
  return (
    <div className="bg-brand-card border border-brand-border rounded-xl p-5">
      <h3 className="text-brand-text font-semibold mb-1">Settlement Intelligence</h3>
      <p className="text-xs text-brand-muted mb-4">Claim amount vs settlement gap — colored by risk level</p>
      <ResponsiveContainer width="100%" height={280}>
        <ScatterChart>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis
            dataKey="claimAmount"
            type="number"
            tick={{ fill: "var(--color-muted)", fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => v >= 100000 ? `${(v / 100000).toFixed(0)}L` : `${(v / 1000).toFixed(0)}K`}
            name="Claim Amount"
          />
          <YAxis
            dataKey="settlementGap"
            tick={{ fill: "var(--color-muted)", fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            name="Settlement Gap %"
            unit="%"
          />
          <ZAxis dataKey="riskScore" range={[40, 300]} />
          <Tooltip
            contentStyle={{ background: "var(--color-bg)", border: "1px solid var(--color-border)", borderRadius: 8, color: "var(--color-text)", fontSize: 12 }}
            formatter={(value, name) => {
              if (name === "Claim Amount") return typeof value === 'number' && value >= 100000 ? `₹${(value / 100000).toFixed(1)}L` : `${value}`
              return value
            }}
          />
          {["LOW", "MEDIUM", "HIGH", "CRITICAL"].map(level => (
            <Scatter
              key={level}
              name={level}
              data={data.filter(d => d.riskLevel === level)}
              fill={riskColors[level]}
            />
          ))}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  )
}
