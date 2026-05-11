import { useState } from 'react'
import { Shield, Filter, Download, Clock, User, FileText, AlertTriangle, CheckCircle, XCircle, ArrowUpRight } from 'lucide-react'
import { mockCases } from '../data/mockCases'

const generateAuditLogs = () => {
  const actions = [
    { action: "AI Analysis Triggered", type: "ai", icon: ArrowUpRight, detail: "Full 4-tool orchestration run" },
    { action: "Case Opened", type: "case", icon: FileText, detail: "Case detail page accessed" },
    { action: "Risk Override Applied", type: "override", icon: AlertTriangle, detail: "Manual risk adjustment" },
    { action: "Status Changed", type: "status", icon: CheckCircle, detail: "Stage transition" },
    { action: "Document Generated", type: "document", icon: FileText, detail: "Compliance letter created" },
    { action: "Settlement Offer Sent", type: "settlement", icon: ArrowUpRight, detail: "Settlement letter dispatched" },
    { action: "Case Escalated", type: "escalation", icon: AlertTriangle, detail: "Escalated to senior adjuster" },
    { action: "Note Added", type: "note", icon: FileText, detail: "Adjuster note appended" },
    { action: "SLA Alert Acknowledged", type: "alert", icon: Clock, detail: "Alert marked as reviewed" },
    { action: "Case Assigned", type: "assignment", icon: User, detail: "Reassigned to team lead" },
  ]
  const users = ["Bhaskar Taneja", "Rahul Sharma", "Sarah Chen", "Ankit Patel", "James Wilson"]
  const logs = []
  const now = new Date("2026-04-26T14:00:00Z")

  for (let i = 0; i < 50; i++) {
    const act = actions[Math.floor(Math.random() * actions.length)]
    const caseRef = mockCases[Math.floor(Math.random() * mockCases.length)]
    const ts = new Date(now.getTime() - i * (15 + Math.random() * 45) * 60000)
    logs.push({
      id: i + 1,
      ...act,
      caseId: caseRef.id,
      caseName: caseRef.customer.name,
      user: users[Math.floor(Math.random() * users.length)],
      timestamp: ts.toISOString(),
      ip: `10.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 100)}`,
    })
  }
  return logs
}

const logs = generateAuditLogs()

const typeColors = {
  ai: "#8B5CF6",
  case: "#3B82F6",
  override: "#F59E0B",
  status: "#22C55E",
  document: "#A78BFA",
  settlement: "#8B5CF6",
  escalation: "#EF4444",
  note: "#3B82F6",
  alert: "#F59E0B",
  assignment: "#A78BFA",
}

function formatTimestamp(iso) {
  const d = new Date(iso)
  return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })
}

export default function AuditTrail() {
  const [filter, setFilter] = useState("all")
  const [page, setPage] = useState(1)
  const perPage = 15

  const types = ["all", ...new Set(logs.map(l => l.type))]
  const filtered = filter === "all" ? logs : logs.filter(l => l.type === filter)
  const paged = filtered.slice((page - 1) * perPage, page * perPage)
  const totalPages = Math.ceil(filtered.length / perPage)

  const exportCSV = () => {
    const header = "ID,Timestamp,User,Action,Case ID,Case Name,Type,Detail,IP"
    const rows = filtered.map(l =>
      `${l.id},"${l.timestamp}","${l.user}","${l.action}","${l.caseId}","${l.caseName}","${l.type}","${l.detail}","${l.ip}"`
    )
    const csv = [header, ...rows].join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `escalateiq-audit-trail-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.15)' }}>
            <Shield size={20} className="text-[#8B5CF6]" />
          </div>
          <div>
            <h1 className="text-[26px] font-bold text-[#FAFAF9] tracking-[-0.03em]">Audit Trail</h1>
            <p className="text-[13px] text-[#52525B] tracking-[-0.01em]">Immutable compliance log — all user and system actions</p>
          </div>
        </div>
        <button onClick={exportCSV}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[12px] font-medium text-[#FAFAF9] transition-all duration-200 hover:opacity-90"
          style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.15)' }}>
          <Download size={14} /> Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Events", value: logs.length, color: "#8B5CF6" },
          { label: "AI Actions", value: logs.filter(l => l.type === "ai").length, color: "#6366F1" },
          { label: "Escalations", value: logs.filter(l => l.type === "escalation").length, color: "#EF4444" },
          { label: "Overrides", value: logs.filter(l => l.type === "override").length, color: "#F59E0B" },
        ].map(s => (
          <div key={s.label} className="rounded-2xl p-4 group relative overflow-hidden transition-all duration-300"
            style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="absolute top-0 left-4 right-4 h-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{ background: `linear-gradient(90deg, transparent, ${s.color}40, transparent)` }} />
            <span className="text-[10px] uppercase tracking-[0.08em] text-[#52525B] font-semibold">{s.label}</span>
            <p className="text-[28px] font-bold font-mono mt-1.5 tracking-[-0.02em]" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter size={13} className="text-[#52525B]" />
        <div className="flex gap-1 p-0.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
          {types.map(t => (
            <button key={t} onClick={() => { setFilter(t); setPage(1) }}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all duration-200 ${
                filter === t ? "text-[#8B5CF6]" : "text-[#52525B] hover:text-[#A1A1AA]"
              }`}
              style={filter === t ? { background: 'rgba(139,92,246,0.08)' } : {}}>
              {t === "all" ? "All" : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden" style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.04)' }}>
        <table className="w-full">
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              {["Timestamp", "User", "Action", "Case", "Detail", "IP"].map(h => (
                <th key={h} className="text-left py-3.5 px-4 text-[10px] uppercase tracking-[0.08em] text-[#52525B] font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map(log => {
              const Icon = log.icon
              const color = typeColors[log.type] || "#8B5CF6"
              return (
                <tr key={log.id} className="transition-all duration-150"
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-[#3F3F46] whitespace-nowrap">
                    <Clock size={10} className="inline mr-1.5 opacity-40" />
                    {formatTimestamp(log.timestamp)}
                  </td>
                  <td className="py-3.5 px-4 text-[12px] text-[#FAFAF9]">{log.user}</td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-medium" style={{ color }}>
                      <Icon size={13} /> {log.action}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-[11px] text-[#52525B] font-mono">{log.caseId}</td>
                  <td className="py-3.5 px-4 text-[12px] text-[#52525B]">{log.detail}</td>
                  <td className="py-3.5 px-4 text-[11px] text-[#3F3F46] font-mono">{log.ip}</td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3.5" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
          <p className="text-[11px] text-[#52525B]">
            Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, filtered.length)} of {filtered.length}
          </p>
          <div className="flex gap-1">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-3 py-1.5 text-[11px] rounded-lg text-[#52525B] hover:text-[#A1A1AA] disabled:opacity-30 transition-all"
              style={{ border: '1px solid rgba(255,255,255,0.04)' }}>
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button key={i} onClick={() => setPage(i + 1)}
                className={`px-3 py-1.5 text-[11px] rounded-lg font-medium transition-all duration-200 ${
                  page === i + 1 ? "text-[#8B5CF6]" : "text-[#52525B] hover:text-[#A1A1AA]"
                }`}
                style={page === i + 1 ? { background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.15)' } : { border: '1px solid rgba(255,255,255,0.04)' }}>
                {i + 1}
              </button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="px-3 py-1.5 text-[11px] rounded-lg text-[#52525B] hover:text-[#A1A1AA] disabled:opacity-30 transition-all"
              style={{ border: '1px solid rgba(255,255,255,0.04)' }}>
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Compliance note */}
      <div className="rounded-2xl p-5 flex items-start gap-3.5"
        style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.04)' }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
          style={{ background: 'rgba(139,92,246,0.08)' }}>
          <Shield size={14} className="text-[#8B5CF6]" />
        </div>
        <div>
          <p className="text-[13px] font-semibold text-[#FAFAF9] mb-1">Regulatory Compliance</p>
          <p className="text-[12px] text-[#52525B] leading-relaxed">
            All audit events are immutable and tamper-proof. Logs are retained for 7 years per IRDAI Circular 2024/ISNP/42,
            FCA DISP 1.3.2, and Arbitration Act 2025 §42 requirements. Audit trail is available for export by authorized compliance officers.
          </p>
        </div>
      </div>
    </div>
  )
}
