import { mockCases } from '../data/mockCases'
import RiskTrendChart from '../components/charts/RiskTrendChart'
import CaseTypeDonut from '../components/charts/CaseTypeDonut'
import SettlementScatter from '../components/charts/SettlementScatter'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LineChart, Line } from 'recharts'
import { TrendingUp, Target, CheckCircle, AlertTriangle } from 'lucide-react'
import { motion } from 'framer-motion'
import Breadcrumbs from '../components/Breadcrumbs'

const weeklyData = [
  { week: "W1", critical: 3, high: 4, medium: 5, low: 3 },
  { week: "W2", critical: 4, high: 5, medium: 4, low: 4 },
  { week: "W3", critical: 2, high: 6, medium: 6, low: 3 },
  { week: "W4", critical: 5, high: 4, medium: 3, low: 4 },
  { week: "W5", critical: 3, high: 5, medium: 5, low: 3 },
  { week: "W6", critical: 4, high: 6, medium: 4, low: 4 },
  { week: "W7", critical: 5, high: 5, medium: 5, low: 3 },
  { week: "W8", critical: 5, high: 6, medium: 5, low: 4 },
]

const calibrationData = [
  { bucket: "0-20%", predicted: 10, actual: 8 },
  { bucket: "20-40%", predicted: 30, actual: 25 },
  { bucket: "40-60%", predicted: 50, actual: 48 },
  { bucket: "60-80%", predicted: 70, actual: 72 },
  { bucket: "80-100%", predicted: 90, actual: 88 },
]

const slaDeadlines = [
  { type: "Initial Acknowledgement", required: "24 hours", compliant: 18, warning: 0, breached: 2 },
  { type: "First Response", required: "3 days", compliant: 15, warning: 2, breached: 3 },
  { type: "Claim Decision", required: "30 days", compliant: 12, warning: 3, breached: 5 },
  { type: "Settlement Disbursement", required: "15 days post-approval", compliant: 14, warning: 2, breached: 4 },
  { type: "Grievance Response", required: "15 days", compliant: 16, warning: 1, breached: 3 },
]

export default function Analytics() {
  return (
    <div className="p-5 space-y-6 animate-fade-in">
      <Breadcrumbs items={[{ label: "Dashboard", to: "/dashboard" }, { label: "Analytics" }]} />
      <div className="mb-2">
        <h1 className="text-[22px] font-bold text-brand-text tracking-tight">Analytics</h1>
        <p className="text-[13px] text-brand-muted">Portfolio intelligence and prediction performance</p>
      </div>

      {/* Portfolio Risk Overview */}
      <section>
        <h2 className="text-lg font-semibold text-brand-text mb-4">Portfolio Risk Overview</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RiskTrendChart />

          <div className="card p-5">
            <h3 className="text-brand-text font-semibold mb-1">Cases by Risk Level</h3>
            <p className="text-[11px] text-brand-dimmed mb-4">Weekly distribution — last 8 weeks</p>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                <XAxis dataKey="week" tick={{ fill: "#506585", fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: "#506585", fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "#111113", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, color: "#FAFAF9", fontSize: 12, backdropFilter: 'blur(12px)' }} />
                <Bar dataKey="critical" stackId="a" fill="#ef4444" radius={[0, 0, 0, 0]} />
                <Bar dataKey="high" stackId="a" fill="#f97316" />
                <Bar dataKey="medium" stackId="a" fill="#f59e0b" />
                <Bar dataKey="low" stackId="a" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                <Legend formatter={(value) => <span style={{ color: "#8b9dc3", fontSize: 11, textTransform: "capitalize" }}>{value}</span>} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <CaseTypeDonut />
        </div>
      </section>

      {/* Prediction Performance */}
      <section>
        <h2 className="text-lg font-semibold text-brand-text mb-4">Prediction Performance</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {[
            { label: "Precision", value: "84%", icon: Target, color: "text-brand-teal" },
            { label: "Recall", value: "79%", icon: CheckCircle, color: "text-brand-amber" },
            { label: "F1 Score", value: "81%", icon: TrendingUp, color: "text-brand-orange" },
          ].map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="card p-5"
            >
              <div className="flex items-center gap-2 mb-2">
                <m.icon size={16} className={m.color} />
                <span className="text-sm text-brand-muted">{m.label}</span>
              </div>
              <div className="font-mono text-3xl font-bold text-brand-text">{m.value}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-5">
            <h3 className="text-brand-text font-semibold mb-1">Calibration</h3>
            <p className="text-[11px] text-brand-dimmed mb-4">Predicted probability vs actual escalation rate</p>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={calibrationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                <XAxis dataKey="bucket" tick={{ fill: "#506585", fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: "#506585", fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "#111113", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, color: "#FAFAF9", fontSize: 12 }} />
                <Bar dataKey="predicted" fill="#8B5CF6" radius={[4, 4, 0, 0]} name="Predicted" />
                <Bar dataKey="actual" fill="#f97316" radius={[4, 4, 0, 0]} name="Actual" />
                <Legend formatter={(value) => <span style={{ color: "#8b9dc3", fontSize: 11 }}>{value}</span>} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-5 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(139,92,246,0.08)' }}>
                <TrendingUp size={28} className="text-brand-teal" />
              </div>
              <p className="text-brand-text font-semibold text-lg mb-1">₹2.8 Cr Saved</p>
              <p className="text-sm text-brand-muted max-w-xs">
                AI intervention prevented an estimated ₹2.8 Cr in legal costs this month across 12 cases
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SLA Compliance */}
      <section>
        <h2 className="text-lg font-semibold text-brand-text mb-4">SLA Compliance Dashboard</h2>
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr className="border-b border-brand-border">
                  <th className="px-4 py-3 text-left text-xs text-brand-muted font-medium">Deadline Type</th>
                  <th className="px-4 py-3 text-left text-xs text-brand-muted font-medium">Required By</th>
                  <th className="px-4 py-3 text-center text-xs text-brand-teal font-medium">Compliant</th>
                  <th className="px-4 py-3 text-center text-xs text-brand-amber font-medium">Warning</th>
                  <th className="px-4 py-3 text-center text-xs text-brand-red font-medium">Breached</th>
                </tr>
              </thead>
              <tbody>
                {slaDeadlines.map((d, i) => (
                  <tr key={i} className="border-b border-brand-border/50">
                    <td className="px-4 py-3 text-brand-text font-medium">{d.type}</td>
                    <td className="px-4 py-3 text-brand-muted">{d.required}</td>
                    <td className="px-4 py-3 text-center font-mono text-brand-teal">{d.compliant}</td>
                    <td className="px-4 py-3 text-center font-mono text-brand-amber">{d.warning}</td>
                    <td className="px-4 py-3 text-center font-mono text-brand-red">{d.breached}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-brand-border flex items-center gap-4 text-sm">
            <span className="text-brand-teal">Compliant: 12</span>
            <span className="text-brand-amber">Warning: 3</span>
            <span className="text-brand-red">Breached: 5</span>
          </div>
        </div>
      </section>

      {/* Settlement Intelligence */}
      <section>
        <h2 className="text-lg font-semibold text-brand-text mb-4">Settlement Intelligence</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SettlementScatter />
          <div className="card p-5 flex flex-col justify-center">
            <div className="bg-brand-teal/5 border border-brand-teal/20 rounded-lg p-4 mb-4">
              <p className="text-sm text-brand-text font-semibold mb-1">Optimal Settlement Range</p>
              <p className="text-xs text-brand-muted">Cases settled at 70–80% of claim amount achieve 89% resolution rate without escalation.</p>
            </div>
            <div className="bg-brand-red/5 border border-brand-red/20 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle size={14} className="text-brand-red" />
                <p className="text-sm text-brand-red font-semibold">23 cases outside optimal range</p>
              </div>
              <p className="text-xs text-brand-muted">Currently active cases with settlement offers below the optimal 70% threshold, increasing escalation risk.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
