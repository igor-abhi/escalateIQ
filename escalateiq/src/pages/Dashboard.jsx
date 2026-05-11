import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { mockCases, getKPIs } from '../data/mockCases'
import { formatCurrency, getScoreColor } from '../utils/riskCalc'
import RiskBadge from '../components/RiskBadge'
import { ArrowUpRight, ArrowDownRight, AlertTriangle, Clock, TrendingUp, Activity, Download, ChevronLeft, ChevronRight, Zap, Shield } from 'lucide-react'

function AnimatedNumber({ target }) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    let current = 0
    const step = () => {
      current += (target - current) * 0.08
      if (Math.abs(target - current) < 0.5) { setValue(target); return }
      setValue(Math.round(current))
      requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [target])
  return <span>{value}</span>
}

function RiskScoreBar({ score }) {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const timer = setTimeout(() => setWidth(score), 100)
    return () => clearTimeout(timer)
  }, [score])

  return (
    <div className="flex items-center gap-2.5 w-full">
      <div className="flex-1 h-[5px] rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)' }}>
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${width}%`, background: `linear-gradient(90deg, ${getScoreColor(score)}, ${getScoreColor(score)}88)` }}
        />
      </div>
      <span className="font-mono text-[11px] w-7 text-right font-semibold" style={{ color: getScoreColor(score) }}>{score}</span>
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const kpis = getKPIs()
  const [filter, setFilter] = useState("ALL")
  const [sortField, setSortField] = useState("riskScore")
  const [sortDir, setSortDir] = useState("desc")
  const [page, setPage] = useState(1)
  const perPage = 10

  const filteredCases = useMemo(() => {
    let cases = [...mockCases]
    if (filter === "SLA_BREACHED") cases = cases.filter(c => c.slaStatus === "BREACHED")
    else if (filter !== "ALL") cases = cases.filter(c => c.riskLevel === filter)
    cases.sort((a, b) => {
      const av = a[sortField], bv = b[sortField]
      if (typeof av === 'number') return sortDir === "desc" ? bv - av : av - bv
      return sortDir === "desc" ? String(bv).localeCompare(String(av)) : String(av).localeCompare(String(bv))
    })
    return cases
  }, [filter, sortField, sortDir])

  const totalPages = Math.ceil(filteredCases.length / perPage)
  const pagedCases = filteredCases.slice((page - 1) * perPage, page * perPage)

  const exportCSV = () => {
    const header = "Case ID,Customer,Risk Level,Risk Score,Claim Type,Claim Amount,Currency,Settlement Offered,Days Elapsed,SLA Status,Stage,Jurisdiction"
    const rows = filteredCases.map(c =>
      `"${c.id}","${c.customer.name}","${c.riskLevel}",${c.riskScore},"${c.claimType}",${c.claimAmount},"${c.currency}",${c.settlementOffered},${c.daysElapsed},"${c.slaStatus}",${c.stage},"${c.jurisdiction}"`
    )
    const csv = [header, ...rows].join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `escalateiq-cases-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const filters = [
    { key: "ALL", label: "All Cases", count: mockCases.length },
    { key: "CRITICAL", label: "Critical", count: mockCases.filter(c => c.riskLevel === "CRITICAL").length },
    { key: "HIGH", label: "High", count: mockCases.filter(c => c.riskLevel === "HIGH").length },
    { key: "MEDIUM", label: "Medium", count: mockCases.filter(c => c.riskLevel === "MEDIUM").length },
    { key: "LOW", label: "Low", count: mockCases.filter(c => c.riskLevel === "LOW").length },
    { key: "SLA_BREACHED", label: "SLA Breach", count: mockCases.filter(c => c.slaStatus === "BREACHED").length },
  ]

  const handleSort = (field) => {
    if (sortField === field) setSortDir(d => d === "desc" ? "asc" : "desc")
    else { setSortField(field); setSortDir("desc") }
  }

  const priorityCases = mockCases
    .filter(c => c.riskLevel === "CRITICAL" || c.riskLevel === "HIGH")
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 3)

  const activities = [
    { time: "2m", text: "Risk score updated: INS-2026-00847 → 82", icon: AlertTriangle, color: "#ef4444" },
    { time: "15m", text: "Customer message: INS-2026-01124 — frustrated", icon: Activity, color: "#8B5CF6" },
    { time: "32m", text: "SLA breach: INS-2026-US-0589 overdue 15d", icon: Clock, color: "#ef4444" },
    { time: "1h", text: "Settlement generated: INS-2026-00983", icon: TrendingUp, color: "#8B5CF6" },
    { time: "1.5h", text: "Case INS-2026-01892 → Stage 5 Ombudsman", icon: AlertTriangle, color: "#ef4444" },
    { time: "2h", text: "AI analysis: INS-2026-UK-0089 — 87% risk", icon: Zap, color: "#3B82F6" },
    { time: "3h", text: "New case assigned → Bhaskar Taneja", icon: Shield, color: "#8B5CF6" },
    { time: "4h", text: "Daily risk report — 5 critical flagged", icon: AlertTriangle, color: "#F59E0B" },
  ]

  const kpiCards = [
    { label: "Active Cases", value: kpis.totalActive, icon: Activity, trend: "+3", up: true, accent: "#FAFAF9" },
    { label: "Critical", value: kpis.critical, icon: AlertTriangle, trend: "+2", up: true, accent: "#ef4444" },
    { label: "SLA Breached", value: kpis.slaBreach, icon: Clock, trend: "+1", up: true, accent: "#ef4444" },
    { label: "Resolved Today", value: 3, icon: TrendingUp, trend: "+3", up: true, accent: "#22c55e" },
    { label: "Avg Risk", value: kpis.avgRiskScore, icon: Activity, trend: "-2", up: false, accent: "#8B5CF6" },
  ]

  return (
    <div className="p-6 space-y-6">

      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-[26px] font-bold text-[#FAFAF9] tracking-[-0.03em]">Command Center</h1>
          <p className="text-[13px] text-[#52525B] mt-1 tracking-[-0.01em]">Real-time dispute intelligence</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 text-[12px] font-medium px-3.5 py-2 rounded-xl transition-all duration-200 text-[#A1A1AA] hover:text-[#FAFAF9]"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <Download size={13} /> Export
          </button>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium"
            style={{ background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.12)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" style={{ boxShadow: '0 0 6px rgba(34,197,94,0.6)', animation: 'violetPulse 2s ease-in-out infinite' }} />
            <span className="text-emerald-400">System Active</span>
          </div>
        </div>
      </div>

      {/* KPI Row — Cinematic cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {kpiCards.map((kpi, i) => (
          <div
            key={i}
            className="relative rounded-2xl p-4 transition-all duration-300 group overflow-hidden"
            style={{
              background: '#111113',
              border: '1px solid rgba(255,255,255,0.04)',
            }}
          >
            {/* Subtle top accent line */}
            <div className="absolute top-0 left-4 right-4 h-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{ background: `linear-gradient(90deg, transparent, ${kpi.accent}40, transparent)` }} />

            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase tracking-[0.08em] text-[#52525B] font-semibold">{kpi.label}</span>
              <kpi.icon size={13} style={{ color: kpi.accent }} strokeWidth={1.5} className="opacity-40" />
            </div>
            <div className="flex items-end gap-2">
              <span className="font-mono text-[32px] font-bold leading-none tracking-[-0.02em]" style={{ color: kpi.accent }}>
                <AnimatedNumber target={kpi.value} />
              </span>
              <span className={`text-[11px] flex items-center gap-0.5 mb-1 font-medium ${kpi.accent === '#ef4444' && kpi.up ? 'text-red-400' : kpi.accent === '#22c55e' ? 'text-emerald-400' : 'text-[#52525B]'}`}>
                {kpi.up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                {kpi.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">

        {/* Main Table Section */}
        <div className="lg:col-span-3 space-y-4">

          {/* Filter Tabs */}
          <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
            {filters.map(f => (
              <button
                key={f.key}
                onClick={() => { setFilter(f.key); setPage(1) }}
                className={`px-3.5 py-2 rounded-lg text-[12px] font-medium transition-all duration-200 ${
                  filter === f.key ? "text-[#8B5CF6]" : "text-[#52525B] hover:text-[#A1A1AA]"
                }`}
                style={filter === f.key ? {
                  background: 'rgba(139,92,246,0.08)',
                } : {}}
              >
                {f.label}
                <span className="ml-1.5 text-[10px] opacity-50">{f.count}</span>
              </button>
            ))}
          </div>

          {/* Table */}
          <div className="rounded-2xl overflow-hidden" style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    {[
                      { key: "riskLevel", label: "Risk" },
                      { key: "id", label: "Case ID" },
                      { key: "customer", label: "Customer" },
                      { key: "claimType", label: "Type" },
                      { key: "claimAmount", label: "Amount" },
                      { key: "daysElapsed", label: "Days" },
                      { key: "slaStatus", label: "SLA" },
                      { key: "riskScore", label: "Score" },
                      { key: null, label: "" },
                    ].map(col => (
                      <th
                        key={col.label || 'actions'}
                        onClick={() => col.key && handleSort(col.key)}
                        className={`px-4 py-3 text-left text-[10px] uppercase tracking-[0.08em] font-semibold ${col.key ? "cursor-pointer select-none" : ""}`}
                        style={{ color: '#52525B' }}
                      >
                        <span className="flex items-center gap-1">
                          {col.label}
                          {sortField === col.key && <span className="text-[#8B5CF6]">{sortDir === "desc" ? "↓" : "↑"}</span>}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pagedCases.map((c, idx) => (
                    <tr
                      key={c.id}
                      onClick={() => navigate(`/case/${c.id}`)}
                      className="cursor-pointer transition-all duration-150 group/row"
                      style={{
                        borderBottom: '1px solid rgba(255,255,255,0.03)',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td className="px-4 py-3.5"><RiskBadge level={c.riskLevel} /></td>
                      <td className="px-4 py-3.5 font-mono text-[11px] text-[#52525B]">{c.id}</td>
                      <td className="px-4 py-3.5 text-[13px] text-[#FAFAF9] font-medium">{c.customer.name}</td>
                      <td className="px-4 py-3.5 text-[12px] text-[#52525B] max-w-[160px] truncate">{c.claimType}</td>
                      <td className="px-4 py-3.5 font-mono text-[12px] text-[#A1A1AA]">{formatCurrency(c.claimAmount, c.currency)}</td>
                      <td className="px-4 py-3.5 text-[12px] text-[#52525B] font-mono">{c.daysElapsed}d</td>
                      <td className="px-4 py-3.5">
                        <span className={`text-[11px] font-bold tracking-wide ${c.slaStatus === "BREACHED" ? "text-red-400" : c.slaStatus === "WARNING" ? "text-amber-400" : "text-emerald-400"}`}>
                          {c.slaStatus === "BREACHED" ? `+${c.slaOverdueDays}d` : c.slaStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 w-32"><RiskScoreBar score={c.riskScore} /></td>
                      <td className="px-4 py-3.5">
                        <span className="text-[11px] text-[#52525B] group-hover/row:text-[#8B5CF6] transition-colors font-medium">
                          View →
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-1">
              <p className="text-[11px] text-[#52525B] font-mono">
                {(page - 1) * perPage + 1}–{Math.min(page * perPage, filteredCases.length)} of {filteredCases.length}
              </p>
              <div className="flex gap-1">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="w-8 h-8 flex items-center justify-center text-[#52525B] hover:text-[#FAFAF9] disabled:opacity-20 rounded-lg transition-colors"
                  style={{ border: '1px solid rgba(255,255,255,0.06)' }}
                >
                  <ChevronLeft size={14} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className="w-8 h-8 flex items-center justify-center text-[12px] rounded-lg transition-all font-mono"
                    style={page === i + 1 ? {
                      background: 'rgba(139,92,246,0.1)',
                      border: '1px solid rgba(139,92,246,0.2)',
                      color: '#8B5CF6',
                    } : {
                      border: '1px solid rgba(255,255,255,0.06)',
                      color: '#52525B',
                    }}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="w-8 h-8 flex items-center justify-center text-[#52525B] hover:text-[#FAFAF9] disabled:opacity-20 rounded-lg transition-colors"
                  style={{ border: '1px solid rgba(255,255,255,0.06)' }}
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel */}
        <div className="space-y-4">

          {/* Priority Cases — Cinematic */}
          <div className="rounded-2xl p-5" style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="flex items-center gap-2 mb-5">
              <span className="w-2 h-2 rounded-full bg-red-500" style={{ boxShadow: '0 0 10px rgba(239,68,68,0.6)', animation: 'violetPulse 2s ease-in-out infinite' }} />
              <h3 className="text-[12px] text-[#FAFAF9] font-semibold uppercase tracking-[0.06em]">Action Required</h3>
            </div>
            <div className="space-y-3">
              {priorityCases.map(c => (
                <div
                  key={c.id}
                  onClick={() => navigate(`/case/${c.id}`)}
                  className="p-3.5 rounded-xl cursor-pointer transition-all duration-200 group/card"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(139,92,246,0.15)'; e.currentTarget.style.background = 'rgba(139,92,246,0.03)' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.04)'; e.currentTarget.style.background = 'rgba(255,255,255,0.02)' }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[10px] text-[#52525B] tracking-wide">{c.id}</span>
                    <span className="font-mono text-[14px] font-bold" style={{ color: getScoreColor(c.riskScore) }}>{c.riskScore}</span>
                  </div>
                  <div className="text-[13px] text-[#FAFAF9] font-medium">{c.customer.name}</div>
                  <div className="text-[11px] text-[#52525B] mt-1">{c.claimType} · {c.daysElapsed}d</div>
                  <div className="mt-3 pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                    <span className="text-[11px] text-[#52525B] group-hover/card:text-[#8B5CF6] transition-colors font-medium">
                      Analyse →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Feed */}
          <div className="rounded-2xl p-5" style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.04)' }}>
            <h3 className="text-[12px] text-[#FAFAF9] font-semibold uppercase tracking-[0.06em] mb-4">Live Feed</h3>
            <div className="space-y-4">
              {activities.map((a, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background: `${a.color}10`, border: `1px solid ${a.color}20` }}>
                    <a.icon size={11} style={{ color: a.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] text-[#A1A1AA] leading-relaxed">{a.text}</p>
                    <span className="text-[10px] text-[#52525B] font-mono">{a.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
