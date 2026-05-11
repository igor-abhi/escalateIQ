import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bot, Brain, Shield, FileText, MessageSquare, Activity, Search, AlertTriangle,
  CheckCircle, Clock, TrendingUp, Zap, Eye, ChevronDown, ChevronRight,
  BarChart3, DollarSign, ArrowRight, RefreshCw, XCircle, Cpu, Network, Layers,
  Globe, Database
} from 'lucide-react'
import Breadcrumbs from '../components/Breadcrumbs'

// ������ Agent Definitions ������
const AGENTS = [
  { id: "supervisor", name: "Supervisor Orchestrator", layer: "Orchestration", autonomy: "L0 � Advisory", icon: Brain, color: "#8B5CF6",
    description: "Central coordinator that decomposes incoming dispute cases into sub-tasks, delegates to specialist agents, aggregates results, and generates the final escalation prediction.",
    capabilities: ["Multi-agent task decomposition", "Parallel agent execution", "Result synthesis & conflict resolution", "Confidence calibration", "Human-in-the-loop escalation"],
    tasksProcessed: 847200, successRate: 99.97, avgLatency: 2.4, status: "active", trend: [65,70,68,75,82,88,92,95,89,93,98,100] },
  { id: "risk-scoring", name: "Risk Scoring Agent", layer: "Analysis", autonomy: "L2 � Guarded", icon: TrendingUp, color: "#F97316",
    description: "Computes composite escalation risk using 5-factor weighted model: claim gap (25%), SLA status (20%), prior disputes (20%), rejection count (20%), claim type complexity (15%).",
    capabilities: ["5-factor weighted risk calculation", "Dynamic threshold adjustment", "Historical baseline comparison", "Confidence interval estimation", "Risk trajectory forecasting"],
    tasksProcessed: 423600, successRate: 99.4, avgLatency: 0.8, status: "active", trend: [55,58,62,65,70,72,75,78,82,85,88,92] },
  { id: "sentiment", name: "Sentiment & Intent Analyzer", layer: "Analysis", autonomy: "L2 � Guarded", icon: MessageSquare, color: "#6366F1",
    description: "Performs deep NLP analysis on customer communications to detect legal threats, ultimatums, emotional escalation patterns, and third-party involvement signals.",
    capabilities: ["Legal threat phrase detection", "Emotional intensity scoring", "Ultimatum & deadline extraction", "Third-party involvement detection", "Language register classification"],
    tasksProcessed: 412800, successRate: 98.7, avgLatency: 1.1, status: "active", trend: [50,52,55,58,60,63,67,70,74,78,82,86] },
  { id: "sla-compliance", name: "SLA & Regulatory Agent", layer: "Compliance", autonomy: "L1 � Draft", icon: Shield, color: "#FF4444",
    description: "Monitors jurisdiction-specific SLA deadlines (IRDAI, FCA, No Surprises Act), calculates breach risk, and triggers regulatory compliance alerts.",
    capabilities: ["Multi-jurisdiction SLA tracking", "IRDAI deadline monitoring", "FCA DISP compliance checks", "Arbitration Act 2025 alignment", "Automatic breach escalation"],
    tasksProcessed: 389400, successRate: 99.9, avgLatency: 0.5, status: "active", trend: [80,82,84,86,87,89,90,91,93,95,97,99] },
  { id: "doc-generator", name: "Document Generator", layer: "Operations", autonomy: "L3 � Autonomous", icon: FileText, color: "#F59E0B",
    description: "Generates jurisdiction-compliant settlement offers, apology letters, final decisions, and pre-litigation notices with appropriate regulatory language.",
    capabilities: ["Settlement offer drafting", "Multi-tone letter generation", "IRDAI compliance language injection", "Arbitration clause formatting", "PDF/DOCX export"],
    tasksProcessed: 156700, successRate: 99.8, avgLatency: 1.6, status: "active", trend: [20,25,30,35,40,48,55,62,70,78,85,92] },
  { id: "fraud-detector", name: "Fraud Pattern Detector", layer: "Intelligence", autonomy: "L1 � Draft", icon: Eye, color: "#EC4899",
    description: "Scans claim patterns for anomalies including duplicate filings, suspicious timing, inflated amounts, and coordinated complaint networks.",
    capabilities: ["Duplicate claim detection", "Amount inflation analysis", "Timing pattern recognition", "Network graph anomaly detection", "Historical fraud baseline comparison"],
    tasksProcessed: 234500, successRate: 99.6, avgLatency: 1.3, status: "active", trend: [30,33,38,42,48,52,58,64,70,76,82,88] },
  { id: "customer-profiler", name: "Customer Profile Agent", layer: "Intelligence", autonomy: "L2 � Guarded", icon: Activity, color: "#8B5CF6",
    description: "Builds comprehensive customer risk profiles from prior disputes, claim history, communication patterns, and social media signals.",
    capabilities: ["Multi-channel history aggregation", "Behavior pattern analysis", "Dispute propensity scoring", "Loyalty & retention risk scoring", "Profile enrichment from CRM"],
    tasksProcessed: 198300, successRate: 98.9, avgLatency: 0.9, status: "active", trend: [40,44,48,52,56,60,64,68,72,76,80,84] },
  { id: "settlement-optimizer", name: "Settlement Optimizer", layer: "Operations", autonomy: "L2 � Guarded", icon: DollarSign, color: "#22C55E",
    description: "Calculates optimal settlement ranges using game-theoretic models, minimizing total cost of resolution while maximizing customer retention probability.",
    capabilities: ["Game-theoretic optimal range", "Cost-of-litigation modeling", "Customer lifetime value integration", "Precedent database lookup", "Multi-party negotiation modeling"],
    tasksProcessed: 98400, successRate: 97.8, avgLatency: 1.8, status: "active", trend: [15,20,28,35,42,50,55,62,68,74,80,86] },
  { id: "escalation-predictor", name: "Escalation Path Predictor", layer: "Analysis", autonomy: "L2 � Guarded", icon: TrendingUp, color: "#0EA5E9",
    description: "Forecasts the most likely escalation pathway (internal �  ombudsman �  arbitration �  litigation) with stage-by-stage probability and timeline estimation.",
    capabilities: ["Multi-stage path forecasting", "Timeline estimation per stage", "Financial exposure per pathway", "Intervention impact simulation", "Real-time trajectory updates"],
    tasksProcessed: 267800, successRate: 99.1, avgLatency: 1.4, status: "active", trend: [35,40,45,50,55,60,65,70,75,80,85,90] },
  { id: "regulatory-monitor", name: "Regulatory Change Monitor", layer: "Compliance", autonomy: "L0 � Advisory", icon: Globe, color: "#14B8A6",
    description: "Continuously monitors IRDAI circulars, FCA updates, and legislative changes that affect dispute handling procedures and deadlines.",
    capabilities: ["IRDAI circular monitoring", "FCA DISP updates tracking", "Legislative change alerts", "Impact assessment on active cases", "Compliance playbook updates"],
    tasksProcessed: 45600, successRate: 100, avgLatency: 0.3, status: "active", trend: [80,82,84,86,88,90,92,94,96,97,98,99] },
  { id: "data-enrichment", name: "Data Enrichment Agent", layer: "Intake", autonomy: "L3 � Autonomous", icon: Database, color: "#A855F7",
    description: "Ingests raw case data and enriches it with missing fields from CRM, policy databases, historical claims, and external data sources.",
    capabilities: ["Auto-field completion from CRM", "Policy document extraction", "Historical claim linkage", "External data source enrichment", "Data quality scoring"],
    tasksProcessed: 512000, successRate: 99.5, avgLatency: 0.6, status: "active", trend: [60,64,68,72,76,78,80,82,84,86,88,90] },
  { id: "triage-router", name: "Triage & Routing Agent", layer: "Intake", autonomy: "L3 � Autonomous", icon: Network, color: "#F472B6",
    description: "Performs initial case triage based on claim type, amount, jurisdiction, and urgency � routes to appropriate adjuster and specialist queues.",
    capabilities: ["Claim type classification", "Urgency scoring", "Adjuster workload balancing", "Specialty queue routing", "SLA-aware prioritization"],
    tasksProcessed: 478200, successRate: 99.3, avgLatency: 0.4, status: "active", trend: [65,68,71,74,77,80,83,86,88,90,92,94] },
]

const LAYERS = ["Orchestration", "Intake", "Analysis", "Compliance", "Intelligence", "Operations"]
const AUTONOMY_LEVELS = ["L0 � Advisory", "L1 � Draft", "L2 � Guarded", "L3 � Autonomous"]

const ORCHESTRATION_LOG = [
  { time: "14:02:31", from: "Supervisor", to: "Triage & Routing Agent", task: "New case intake: INS-2026-00847", status: "done", latency: "0.4s" },
  { time: "14:02:32", from: "Triage & Routing Agent", to: "Data Enrichment Agent", task: "Enrich fields from CRM + policy DB", status: "done", latency: "0.6s" },
  { time: "14:02:33", from: "Supervisor", to: "Risk Scoring Agent", task: "Compute 5-factor risk score", status: "done", latency: "0.8s" },
  { time: "14:02:33", from: "Supervisor", to: "Sentiment & Intent Analyzer", task: "Analyze customer communication", status: "done", latency: "1.1s" },
  { time: "14:02:33", from: "Supervisor", to: "SLA & Regulatory Agent", task: "Check IRDAI compliance deadlines", status: "done", latency: "0.5s" },
  { time: "14:02:34", from: "Supervisor", to: "Customer Profile Agent", task: "Build dispute propensity profile", status: "done", latency: "0.9s" },
  { time: "14:02:34", from: "Supervisor", to: "Fraud Pattern Detector", task: "Scan for claim anomalies", status: "done", latency: "1.3s" },
  { time: "14:02:35", from: "Supervisor", to: "Escalation Path Predictor", task: "Forecast escalation pathway", status: "done", latency: "1.4s" },
  { time: "14:02:36", from: "Supervisor", to: "Settlement Optimizer", task: "Calculate optimal offer range", status: "done", latency: "1.8s" },
  { time: "14:02:38", from: "Supervisor", to: "Orchestrator", task: "Synthesize �  final prediction: 82% escalation risk", status: "done", latency: "2.4s" },
  { time: "14:02:38", from: "Orchestrator", to: "Bhaskar Taneja", task: "�a� CRITICAL � Human review required", status: "escalated", latency: "�" },
]

const ESCALATION_HISTORY = [
  { id: 1, time: "Apr 27, 13:45", agent: "Risk Scoring Agent", target: "Supervisor", reason: "Confidence below 70% on INS-2026-01124", severity: "HIGH", resolution: "Re-run with enriched data �  89% confidence" },
  { id: 2, time: "Apr 27, 11:20", agent: "Sentiment Analyzer", target: "Bhaskar Taneja", reason: "Aggressive legal language detected � potential media escalation", severity: "CRITICAL", resolution: "Senior adjuster assigned within 15 minutes" },
  { id: 3, time: "Apr 26, 16:30", agent: "SLA Compliance Agent", target: "Supervisor", reason: "IRDAI 30-day deadline breach on INS-2026-00983", severity: "CRITICAL", resolution: "Emergency settlement offer auto-generated" },
  { id: 4, time: "Apr 26, 14:15", agent: "Fraud Detector", target: "Supervisor", reason: "Duplicate claim pattern flagged for INS-2026-UK-0234", severity: "MEDIUM", resolution: "Manual review confirmed � false positive" },
  { id: 5, time: "Apr 25, 09:00", agent: "Settlement Optimizer", target: "Supervisor", reason: "Optimal range exceeds policy max for INS-2026-US-0589", severity: "HIGH", resolution: "Escalated to legal team for approval" },
  { id: 6, time: "Apr 24, 17:45", agent: "Regulatory Monitor", target: "All Agents", reason: "IRDAI Circular 2026/15 � new turnaround time rules effective May 1", severity: "MEDIUM", resolution: "SLA thresholds auto-updated across all jurisdictions" },
]

function Sparkline({ data, color, width = 80, height = 24 }) {
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1
  const points = data.map((v, i) => `${(i / (data.length - 1)) * width},${height - ((v - min) / range) * height}`).join(" ")
  return (
    <svg width={width} height={height} className="inline-block">
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function MetricCard({ label, value, suffix, icon: Icon, color, delay = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: delay * 0.08 }}
      className="relative rounded-2xl p-4 group overflow-hidden transition-all duration-300"
      style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.04)' }}>
      <div className="absolute top-0 left-4 right-4 h-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ background: `linear-gradient(90deg, transparent, ${color}40, transparent)` }} />
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] uppercase tracking-[0.08em] text-[#52525B] font-semibold">{label}</span>
        <Icon size={13} style={{ color }} strokeWidth={1.5} className="opacity-40" />
      </div>
      <div className="text-[28px] font-bold font-mono tracking-[-0.02em]" style={{ color }}>{value}<span className="text-[13px] text-[#52525B] ml-1 font-medium">{suffix}</span></div>
    </motion.div>
  )
}

function AgentDetailModal({ agent, onClose }) {
  const [tab, setTab] = useState("overview")
  if (!agent) return null
  const Icon = agent.icon
  const tabs = ["overview", "capabilities", "delegation"]

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center" onClick={onClose}>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.96, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="relative max-w-lg w-full mx-4 overflow-hidden rounded-2xl"
        style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 32px 80px rgba(0,0,0,0.6)' }}
        onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex items-center gap-3.5 mb-5">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: `${agent.color}10`, border: `1px solid ${agent.color}20` }}>
              <Icon size={20} style={{ color: agent.color }} />
            </div>
            <div className="flex-1">
              <h3 className="text-[17px] font-bold text-[#FAFAF9] tracking-[-0.02em]">{agent.name}</h3>
              <p className="text-[12px] text-[#52525B]">{agent.layer} · {agent.autonomy}</p>
            </div>
            <button onClick={onClose} className="text-[#52525B] hover:text-[#FAFAF9] p-1 rounded-lg transition-colors">
              <XCircle size={20} />
            </button>
          </div>

          <div className="flex gap-1 mb-5 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
            {tabs.map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-3.5 py-2 rounded-lg text-[12px] font-medium transition-all duration-200 ${tab === t ? "text-[#8B5CF6]" : "text-[#52525B] hover:text-[#A1A1AA]"}`}
                style={tab === t ? { background: 'rgba(139,92,246,0.08)' } : {}}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          {tab === "overview" && (
            <div className="space-y-4">
              <p className="text-[13px] text-[#A1A1AA] leading-relaxed">{agent.description}</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Tasks Processed", value: `${(agent.tasksProcessed / 1000).toFixed(1)}K`, color: '#FAFAF9' },
                  { label: "Success Rate", value: `${agent.successRate}%`, color: agent.successRate >= 99 ? "#8B5CF6" : agent.successRate >= 98 ? "#F59E0B" : "#FF4444" },
                  { label: "Avg Latency", value: `${agent.avgLatency}s`, color: '#FAFAF9' },
                  { label: "Status", value: "Active", color: '#22c55e', dot: true },
                ].map(m => (
                  <div key={m.label} className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                    <span className="text-[10px] uppercase tracking-[0.06em] text-[#52525B] block mb-1.5">{m.label}</span>
                    <span className="font-mono font-bold text-[14px] flex items-center gap-1.5" style={{ color: m.color }}>
                      {m.dot && <span className="w-2 h-2 rounded-full bg-emerald-400" style={{ boxShadow: '0 0 6px rgba(34,197,94,0.5)' }} />}
                      {m.value}
                    </span>
                  </div>
                ))}
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-[0.06em] text-[#52525B] block mb-2">12-Month Activity</span>
                <Sparkline data={agent.trend} color={agent.color} width={380} height={40} />
              </div>
            </div>
          )}

          {tab === "capabilities" && (
            <ul className="space-y-2.5">
              {agent.capabilities.map((c, i) => (
                <li key={i} className="flex items-start gap-2.5 text-[13px] text-[#FAFAF9]">
                  <CheckCircle size={13} className="text-[#8B5CF6] mt-0.5 shrink-0" />
                  {c}
                </li>
              ))}
            </ul>
          )}

          {tab === "delegation" && (
            <div className="space-y-3">
              {[
                { label: "Receives tasks from", value: agent.layer === "Orchestration" ? "Incoming cases (API / manual)" : "Supervisor Orchestrator" },
                { label: "Escalates to", value: agent.autonomy.includes("L0") ? "Human adjuster (always)" : agent.autonomy.includes("L1") ? "Supervisor for review" : agent.autonomy.includes("L2") ? "Supervisor if confidence < 80%" : "Supervisor only on failure" },
                { label: "Autonomy Level", value: agent.autonomy, desc: agent.autonomy.includes("L0") ? "Advisory only � always requires human approval." : agent.autonomy.includes("L1") ? "Drafts outputs that require human review before execution." : agent.autonomy.includes("L2") ? "Executes with guardrails � escalates low-confidence results." : "Fully autonomous � executes without human intervention." },
              ].map(item => (
                <div key={item.label} className="rounded-xl p-3.5" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <span className="text-[11px] text-[#52525B] block mb-1">{item.label}</span>
                  <span className="text-[13px] text-[#FAFAF9] font-medium">{item.value}</span>
                  {item.desc && <p className="text-[11px] text-[#52525B] mt-1">{item.desc}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

export default function AgentConsole() {
  const [view, setView] = useState("network")
  const [selectedAgent, setSelectedAgent] = useState(null)
  const [layerFilter, setLayerFilter] = useState("All")
  const [searchQ, setSearchQ] = useState("")

  const filteredAgents = useMemo(() => {
    return AGENTS.filter(a => {
      if (layerFilter !== "All" && a.layer !== layerFilter) return false
      if (searchQ && !a.name.toLowerCase().includes(searchQ.toLowerCase())) return false
      return true
    })
  }, [layerFilter, searchQ])

  const totalTasks = AGENTS.reduce((s, a) => s + a.tasksProcessed, 0)
  const avgSuccess = (AGENTS.reduce((s, a) => s + a.successRate, 0) / AGENTS.length).toFixed(1)

  return (
    <div className="p-6 space-y-6">
      <Breadcrumbs items={[{ label: "Dashboard", to: "/dashboard" }, { label: "Agent Console" }]} />

      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.15)' }}>
            <Bot size={20} className="text-[#8B5CF6]" />
          </div>
          <div>
            <h1 className="text-[26px] font-bold text-[#FAFAF9] tracking-[-0.03em]">Agent Console</h1>
            <p className="text-[13px] text-[#52525B] tracking-[-0.01em]">{AGENTS.length} agents · 6 layers · 4 autonomy levels</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium"
          style={{ background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.12)' }}>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" style={{ boxShadow: '0 0 6px rgba(34,197,94,0.6)' }} />
          <span className="text-emerald-400">{AGENTS.length} agents live</span>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <MetricCard label="Active Agents" value={AGENTS.length} suffix="" icon={Bot} color="#8B5CF6" delay={0} />
        <MetricCard label="Tasks Processed" value={`${(totalTasks / 1000000).toFixed(1)}M`} suffix="" icon={Zap} color="#6366F1" delay={1} />
        <MetricCard label="Avg Success" value={avgSuccess} suffix="%" icon={CheckCircle} color="#22C55E" delay={2} />
        <MetricCard label="Escalations (7d)" value={ESCALATION_HISTORY.length} suffix="" icon={AlertTriangle} color="#F59E0B" delay={3} />
        <MetricCard label="Uptime" value="99.99" suffix="%" icon={Activity} color="#8B5CF6" delay={4} />
      </div>

      {/* View Tabs */}
      <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
        {[
          { key: "network", label: "Agent Network" },
          { key: "orchestration", label: "Orchestration Log" },
          { key: "escalations", label: "Escalation History" },
          { key: "costs", label: "Cost Analytics" },
        ].map(v => (
          <button key={v.key} onClick={() => setView(v.key)}
            className={`px-4 py-2.5 rounded-lg text-[12px] font-medium transition-all duration-200 ${
              view === v.key ? "text-[#8B5CF6]" : "text-[#52525B] hover:text-[#A1A1AA]"
            }`}
            style={view === v.key ? { background: 'rgba(139,92,246,0.08)' } : {}}>
            {v.label}
          </button>
        ))}
      </div>

      {/* ���� AGENT NETWORK VIEW ���� */}
      {view === "network" && (
        <div className="space-y-5">
          {/* Search & Layer Filters */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#52525B]" />
              <input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Search agents..."
                className="pl-9 pr-3 py-2.5 rounded-xl text-[13px] text-[#FAFAF9] placeholder:text-[#52525B] outline-none w-56 transition-all"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }} />
            </div>
            <div className="flex gap-1 p-0.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
              {["All", ...LAYERS].map(l => (
                <button key={l} onClick={() => setLayerFilter(l)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all duration-200 ${
                    layerFilter === l ? "text-[#8B5CF6]" : "text-[#52525B] hover:text-[#A1A1AA]"
                  }`}
                  style={layerFilter === l ? { background: 'rgba(139,92,246,0.08)' } : {}}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Autonomy Distribution */}
          <div className="grid grid-cols-4 gap-3">
            {AUTONOMY_LEVELS.map((level, i) => {
              const count = AGENTS.filter(a => a.autonomy === level).length
              const colors = ["#8B5CF6", "#6366F1", "#F59E0B", "#22C55E"]
              return (
                <div key={level} className="rounded-2xl p-3.5" style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-[#52525B] font-semibold uppercase tracking-[0.06em]">{level}</span>
                    <span className="font-mono text-[18px] font-bold" style={{ color: colors[i] }}>{count}</span>
                  </div>
                  <div className="h-[3px] rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(count / AGENTS.length) * 100}%`, background: colors[i] }} />
                  </div>
                </div>
              )
            })}
          </div>

          {/* Agent Table */}
          <div className="rounded-2xl overflow-hidden" style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.04)' }}>
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  {["Agent", "Layer", "Autonomy", "Tasks", "Success", "Activity", "Status"].map(h => (
                    <th key={h} className="text-left py-3.5 px-4 text-[10px] uppercase tracking-[0.08em] text-[#52525B] font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredAgents.map((agent, idx) => {
                  const Icon = agent.icon
                  return (
                    <tr key={agent.id} onClick={() => setSelectedAgent(agent)}
                      className="cursor-pointer transition-all duration-150 group/row"
                      style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${agent.color}10`, border: `1px solid ${agent.color}15` }}>
                            <Icon size={13} style={{ color: agent.color }} />
                          </div>
                          <span className="text-[13px] text-[#FAFAF9] font-medium">{agent.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[12px] text-[#52525B]">{agent.layer}</td>
                      <td className="py-3.5 px-4">
                        <span className="text-[10px] px-2 py-[3px] rounded-lg font-medium" style={{
                          color: agent.autonomy.includes("L3") ? "#22C55E" : agent.autonomy.includes("L2") ? "#F59E0B" : agent.autonomy.includes("L1") ? "#6366F1" : "#8B5CF6",
                          background: agent.autonomy.includes("L3") ? "rgba(34,197,94,0.06)" : agent.autonomy.includes("L2") ? "rgba(245,158,11,0.06)" : agent.autonomy.includes("L1") ? "rgba(99,102,241,0.06)" : "rgba(139,92,246,0.06)",
                          border: `1px solid ${agent.autonomy.includes("L3") ? "rgba(34,197,94,0.12)" : agent.autonomy.includes("L2") ? "rgba(245,158,11,0.12)" : agent.autonomy.includes("L1") ? "rgba(99,102,241,0.12)" : "rgba(139,92,246,0.12)"}`
                        }}>
                          {agent.autonomy.split(" � ")[0]}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#52525B]">{(agent.tasksProcessed / 1000).toFixed(1)}K</td>
                      <td className="py-3.5 px-4">
                        <span className="font-mono text-[11px] font-bold" style={{ color: agent.successRate >= 99 ? "#8B5CF6" : agent.successRate >= 98 ? "#F59E0B" : "#FF4444" }}>
                          {agent.successRate}%
                        </span>
                      </td>
                      <td className="py-3.5 px-4"><Sparkline data={agent.trend} color={agent.color} /></td>
                      <td className="py-3.5 px-4">
                        <span className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" style={{ boxShadow: '0 0 6px rgba(34,197,94,0.5)' }} /> Active
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ���� ORCHESTRATION LOG VIEW ���� */}
      {view === "orchestration" && (
        <div className="space-y-5">
          <div className="rounded-2xl p-6" style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.04)' }}>
            <h3 className="text-[15px] text-[#FAFAF9] font-semibold mb-1 tracking-[-0.01em]">Live Orchestration � Case INS-2026-00847</h3>
            <p className="text-[12px] text-[#52525B] mb-6">Real-time agent delegation chain for the latest critical case</p>
            <div className="space-y-0">
              {ORCHESTRATION_LOG.map((log, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                  className="flex items-center gap-3 py-3" style={{ borderBottom: i < ORCHESTRATION_LOG.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none' }}>
                  <span className="font-mono text-[11px] text-[#3F3F46] w-16 shrink-0">{log.time}</span>
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="text-[12px] font-medium text-[#8B5CF6] whitespace-nowrap">{log.from}</span>
                    <ArrowRight size={11} className="text-[#3F3F46] shrink-0" />
                    <span className="text-[12px] font-medium text-[#FAFAF9] whitespace-nowrap">{log.to}</span>
                  </div>
                  <span className="text-[12px] text-[#52525B] truncate max-w-[280px]">{log.task}</span>
                  <span className={`text-[10px] font-mono px-2 py-[3px] rounded-lg ${
                    log.status === "done" ? "text-emerald-400" : log.status === "escalated" ? "text-red-400" : "text-amber-400"
                  }`} style={{
                    background: log.status === "done" ? "rgba(34,197,94,0.06)" : log.status === "escalated" ? "rgba(239,68,68,0.06)" : "rgba(245,158,11,0.06)",
                    border: `1px solid ${log.status === "done" ? "rgba(34,197,94,0.12)" : log.status === "escalated" ? "rgba(239,68,68,0.12)" : "rgba(245,158,11,0.12)"}`
                  }}>
                    {log.status === "done" ? "�S" : log.status === "escalated" ? "�a�" : "�"} {log.latency}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Pipeline */}
          <div className="rounded-2xl p-6" style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.04)' }}>
            <h3 className="text-[14px] text-[#FAFAF9] font-semibold mb-5">Processing Pipeline</h3>
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {["Intake", "Enrichment", "Risk Score", "Sentiment", "SLA Check", "Fraud Scan", "Path Predict", "Settlement", "Orchestrate", "Human Review"].map((step, i) => (
                <div key={i} className="flex items-center gap-2 shrink-0">
                  <div className="px-3.5 py-2 rounded-xl text-[11px] font-medium text-[#A1A1AA] whitespace-nowrap"
                    style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                    {step}
                  </div>
                  {i < 9 && <ChevronRight size={12} className="text-[#3F3F46]" />}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ���� ESCALATION HISTORY VIEW ���� */}
      {view === "escalations" && (
        <div className="space-y-3">
          {ESCALATION_HISTORY.map((esc, i) => (
            <motion.div key={esc.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="rounded-2xl p-5" style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.04)' }}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <span className={`text-[10px] font-bold uppercase tracking-[0.06em] px-2 py-[3px] rounded-lg ${
                    esc.severity === "CRITICAL" ? "text-red-400" : esc.severity === "HIGH" ? "text-orange-400" : "text-amber-400"
                  }`} style={{
                    background: esc.severity === "CRITICAL" ? "rgba(239,68,68,0.06)" : esc.severity === "HIGH" ? "rgba(249,115,22,0.06)" : "rgba(245,158,11,0.06)",
                    border: `1px solid ${esc.severity === "CRITICAL" ? "rgba(239,68,68,0.12)" : esc.severity === "HIGH" ? "rgba(249,115,22,0.12)" : "rgba(245,158,11,0.12)"}`
                  }}>
                    {esc.severity}
                  </span>
                  <span className="text-[11px] text-[#3F3F46] font-mono">{esc.time}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 mb-2.5 text-[13px]">
                <span className="text-[#8B5CF6] font-medium">{esc.agent}</span>
                <ArrowRight size={11} className="text-[#3F3F46]" />
                <span className="text-[#FAFAF9] font-medium">{esc.target}</span>
              </div>
              <p className="text-[13px] text-[#A1A1AA] mb-3 leading-relaxed">{esc.reason}</p>
              <div className="flex items-center gap-2">
                <CheckCircle size={12} className="text-[#8B5CF6]" />
                <span className="text-[12px] text-[#52525B]">{esc.resolution}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* ���� COST ANALYTICS VIEW ���� */}
      {view === "costs" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: "Monthly AI Cost", value: "$4,847", sub: `Across ${AGENTS.length} agents`, color: "#8B5CF6" },
              { label: "Human Equivalent", value: "$287,000", sub: "8 FTE adjusters + 2 legal", color: "#FAFAF9" },
              { label: "Savings Rate", value: "98.3%", sub: "$282,153/mo saved", color: "#22c55e" },
            ].map(c => (
              <div key={c.label} className="rounded-2xl p-5" style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.04)' }}>
                <span className="text-[10px] text-[#52525B] uppercase tracking-[0.08em] font-semibold block mb-3">{c.label}</span>
                <span className="text-[32px] font-bold font-mono tracking-[-0.02em]" style={{ color: c.color }}>{c.value}</span>
                <span className="text-[12px] text-[#52525B] block mt-1">{c.sub}</span>
              </div>
            ))}
          </div>

          <div className="rounded-2xl p-6" style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.04)' }}>
            <h3 className="text-[14px] text-[#FAFAF9] font-semibold mb-5">Cost per Agent Layer</h3>
            <div className="space-y-4">
              {[
                { layer: "Orchestration", cost: 820, tasks: 847200 },
                { layer: "Intake", cost: 580, tasks: 990200 },
                { layer: "Analysis", cost: 1240, tasks: 1103800 },
                { layer: "Compliance", cost: 690, tasks: 435000 },
                { layer: "Intelligence", cost: 780, tasks: 432800 },
                { layer: "Operations", cost: 737, tasks: 255100 },
              ].map(l => (
                <div key={l.layer} className="flex items-center gap-4">
                  <span className="text-[13px] text-[#A1A1AA] w-28">{l.layer}</span>
                  <div className="flex-1 h-[5px] rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(l.cost / 1240) * 100}%`, background: 'linear-gradient(90deg, #8B5CF6, #7C3AED88)' }} />
                  </div>
                  <span className="font-mono text-[11px] text-[#A1A1AA] w-14 text-right">${l.cost}</span>
                  <span className="font-mono text-[11px] text-[#3F3F46] w-20 text-right">${(l.cost / (l.tasks / 1000)).toFixed(3)}/task</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {selectedAgent && <AgentDetailModal agent={selectedAgent} onClose={() => setSelectedAgent(null)} />}
      </AnimatePresence>
    </div>
  )
}
