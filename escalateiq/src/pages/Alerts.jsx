import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { mockCases, getCriticalCases } from '../data/mockCases'
import { formatCurrency, getScoreColor } from '../utils/riskCalc'
import RiskBadge from '../components/RiskBadge'
import { AlertTriangle, Clock, TrendingUp, RefreshCw, BellOff, ArrowRight, ChevronDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Breadcrumbs from '../components/Breadcrumbs'

const generateAlerts = () => {
  const critical = mockCases.filter(c => c.riskLevel === "CRITICAL" || c.riskLevel === "HIGH")
  return critical.map((c, i) => {
    let alertType = "legal_threat"
    let headline = ""

    if (c.slaStatus === "BREACHED") {
      alertType = i % 3 === 0 ? "legal_threat" : "sla_breach"
    }
    if (c.riskScore > 80 && c.customer.priorDisputes > 0) {
      alertType = "legal_threat"
    }
    if (c.daysElapsed > 40 && c.rejectionCount >= 2) {
      alertType = "rapid_increase"
    }

    switch (alertType) {
      case "legal_threat":
        headline = `Legal threat detected — ${c.customer.name} has mentioned ${c.customer.priorDisputes > 0 ? "lawyer/consumer forum" : "legal action"} in latest communication`
        break
      case "sla_breach":
        headline = `SLA breached by ${c.slaOverdueDays} days — regulatory deadline exposure for ${c.jurisdiction} jurisdiction`
        break
      case "rapid_increase":
        headline = `Risk score increased rapidly — ${c.rejectionCount} rejections in ${c.daysElapsed} days with escalating language`
        break
    }

    const hoursRemaining = Math.max(2, Math.round((100 - c.riskScore) * 2.4))

    return {
      id: c.id,
      caseData: c,
      alertType,
      headline,
      hoursRemaining,
      triggeredAgo: `${Math.round(Math.random() * 180) + 5} min ago`,
    }
  }).sort((a, b) => b.caseData.riskScore - a.caseData.riskScore)
}

export default function Alerts() {
  const navigate = useNavigate()
  const [alerts, setAlerts] = useState(generateAlerts)
  const [dismissed, setDismissed] = useState([])
  const [filter, setFilter] = useState("all")

  const activeAlerts = alerts.filter(a => !dismissed.includes(a.id))
  const dismissedAlerts = alerts.filter(a => dismissed.includes(a.id))

  const filteredAlerts = activeAlerts.filter(a => {
    if (filter === "all") return true
    if (filter === "legal") return a.alertType === "legal_threat"
    if (filter === "sla") return a.alertType === "sla_breach"
    if (filter === "rapid") return a.alertType === "rapid_increase"
    return true
  })

  const counts = {
    all: activeAlerts.length,
    legal: activeAlerts.filter(a => a.alertType === "legal_threat").length,
    sla: activeAlerts.filter(a => a.alertType === "sla_breach").length,
    rapid: activeAlerts.filter(a => a.alertType === "rapid_increase").length,
  }

  const handleDismiss = (id) => setDismissed(prev => [...prev, id])
  const handleSnooze = (id) => setDismissed(prev => [...prev, id])

  return (
    <div className="p-5 animate-fade-in">
      <Breadcrumbs items={[{ label: "Dashboard", to: "/dashboard" }, { label: "Critical Alerts" }]} />
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-[22px] font-bold text-brand-text tracking-tight">Critical Alerts</h1>
          <p className="text-[13px] text-brand-muted">Real-time monitoring of high-risk dispute signals</p>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-brand-muted rounded-full px-3 py-1.5" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
          <RefreshCw size={11} className="animate-spin text-brand-teal" style={{ animationDuration: "3s" }} />
          Updates every 60s
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-1.5 mb-5 flex-wrap">
        {[
          { key: "all", label: "All", count: counts.all },
          { key: "legal", label: "Legal Threats", count: counts.legal },
          { key: "sla", label: "SLA Breaches", count: counts.sla },
          { key: "rapid", label: "Rapid Risk Increase", count: counts.rapid },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all ${
              filter === f.key
                ? "text-brand-teal"
                : "text-brand-muted hover:text-brand-text"
            }`}
            style={filter === f.key ? {
              background: 'rgba(139,92,246,0.06)',
              boxShadow: 'inset 0 0 0 1px rgba(139,92,246,0.15)',
            } : {
              background: 'var(--color-surface)',
              boxShadow: 'inset 0 0 0 1px var(--color-border)',
            }}
          >
            {f.label} <span className="ml-1 opacity-50">{f.count}</span>
          </button>
        ))}
      </div>

      {/* Alert Cards */}
      <div className="space-y-3">
        <AnimatePresence>
          {filteredAlerts.map((alert) => {
            const c = alert.caseData
            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="card card-interactive p-5 flex items-start gap-4"
              >
                <div className="flex-shrink-0">
                  <RiskBadge level={c.riskLevel} size="md" pulse={true} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs text-brand-muted">{c.id}</span>
                    <span className="text-brand-text font-medium">{c.customer.name}</span>
                  </div>
                  <p className="text-sm text-brand-text mb-2">{alert.headline}</p>
                  <div className="flex items-center gap-4 text-xs text-brand-muted">
                    <span className="flex items-center gap-1"><Clock size={10} /> {alert.triggeredAgo}</span>
                    <span className="flex items-center gap-1 text-brand-red font-semibold">
                      <AlertTriangle size={10} /> {alert.hoursRemaining}h until projected escalation
                    </span>
                  </div>
                </div>

                <div className="flex-shrink-0 text-right">
                  <div className="font-mono text-2xl font-bold mb-2" style={{ color: getScoreColor(c.riskScore) }}>
                    {c.riskScore}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigate(`/case/${c.id}`)}
                      className="btn btn-primary text-[11px] px-3 py-1.5 flex items-center gap-1"
                    >
                      Analyse & Act <ArrowRight size={11} />
                    </button>
                    <button
                      onClick={() => handleSnooze(alert.id)}
                      className="px-3 py-1.5 border border-brand-border text-brand-muted rounded-lg text-xs hover:text-brand-text transition-colors"
                    >
                      Snooze 2hr
                    </button>
                    <button
                      onClick={() => handleDismiss(alert.id)}
                      className="px-2 py-1.5 text-brand-muted rounded-lg text-xs hover:text-brand-text transition-colors"
                    >
                      <BellOff size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Dismissed */}
      {dismissedAlerts.length > 0 && (
        <details className="mt-6">
          <summary className="text-sm text-brand-muted cursor-pointer hover:text-brand-text flex items-center gap-2">
            <ChevronDown size={14} /> Dismissed Today ({dismissedAlerts.length})
          </summary>
          <div className="mt-3 space-y-2">
            {dismissedAlerts.map(a => (
              <div key={a.id} className="bg-brand-card/50 border border-brand-border/50 rounded-lg p-3 flex items-center gap-3 opacity-60">
                <span className="font-mono text-xs text-brand-muted">{a.id}</span>
                <span className="text-sm text-brand-muted">{a.caseData.customer.name}</span>
                <span className="ml-auto text-xs text-brand-muted">Dismissed</span>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  )
}
