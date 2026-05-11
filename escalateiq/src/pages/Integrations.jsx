import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight, ArrowLeft, Database, Cloud, FileText, Shield, Globe, Server,
  ArrowDown, ArrowUp, CheckCircle, AlertTriangle, Zap, Lock, RefreshCw,
  Send, Download, BarChart3, Brain, Users, Clock, Layers
} from 'lucide-react'
import Breadcrumbs from '../components/Breadcrumbs'

const upstreamSources = [
  {
    id: "claims-tpa",
    name: "Claims / TPA System",
    icon: FileText,
    protocol: "REST API / SFTP",
    frequency: "Real-time + Batch (daily)",
    dataFields: ["Claim ID", "Claim Type", "Claim Amount", "Settlement Offered", "Rejection Count", "Filing Date", "Policy Details"],
    status: "connected",
    description: "Primary claims management system. Ingests new disputes, claim amounts, settlement history, and rejection counts.",
    volume: "~2,000 cases/day",
  },
  {
    id: "crm",
    name: "CRM / Customer 360",
    icon: Users,
    protocol: "REST API",
    frequency: "Real-time webhook",
    dataFields: ["Customer Name", "Contact Info", "Prior Disputes", "Customer Segment", "Lifetime Value", "Communication History"],
    status: "connected",
    description: "Customer relationship data including dispute history, prior escalations, segment classification, and communication preferences.",
    volume: "~500 updates/day",
  },
  {
    id: "email-comms",
    name: "Email / Communication Gateway",
    icon: Send,
    protocol: "IMAP / Exchange API",
    frequency: "Real-time polling (30s)",
    dataFields: ["Customer Messages", "Adjuster Replies", "Attachments", "Timestamps", "Thread Context"],
    status: "connected",
    description: "All customer-facing communications — emails, written complaints, call transcripts. Fed into Sentiment & Intent Analyser.",
    volume: "~3,500 messages/day",
  },
  {
    id: "document-mgmt",
    name: "Document Management System",
    icon: Database,
    protocol: "REST API / S3",
    frequency: "On-demand + Batch",
    dataFields: ["Claim Forms (PDF)", "Medical Reports", "Policy Documents", "Legal Notices", "Investigation Reports"],
    status: "connected",
    description: "Structured and unstructured documents including claim forms, medical records, and policy terms for AI document understanding.",
    volume: "~800 docs/day",
  },
  {
    id: "regulatory",
    name: "IRDAI / FCA Regulatory Feed",
    icon: Shield,
    protocol: "Scheduled API Pull",
    frequency: "Daily sync",
    dataFields: ["SLA Deadlines", "Compliance Rules", "Circular Updates", "Regulatory Alerts", "Jurisdiction Mappings"],
    status: "connected",
    description: "Regulatory deadline calendar and compliance rules. Powers the SLA Breach Checker tool with jurisdiction-specific requirements.",
    volume: "~50 rule updates/week",
  },
  {
    id: "historical",
    name: "Historical Case Database",
    icon: Layers,
    protocol: "Vector DB (FAISS/Pinecone)",
    frequency: "Nightly vectorisation",
    dataFields: ["Past Dispute Outcomes", "Settlement Amounts", "Escalation Paths", "Intervention Success Rates", "Case Similarity Vectors"],
    status: "connected",
    description: "10,000+ historical dispute cases vectorised for RAG-powered Similar Case Finder. Enables pattern matching and outcome prediction.",
    volume: "10,247 cases indexed",
  },
]

const downstreamTargets = [
  {
    id: "adjuster-dashboard",
    name: "Adjuster Dashboard (EscalateIQ UI)",
    icon: BarChart3,
    protocol: "WebSocket / REST",
    frequency: "Real-time",
    dataFlows: ["Risk Scores", "Escalation Predictions", "Intervention Recommendations", "Sentiment Analysis", "SLA Alerts"],
    status: "active",
    description: "Primary interface. Adjusters receive AI predictions, review recommendations, and take action — all with full explainability.",
  },
  {
    id: "case-mgmt",
    name: "Case Management System",
    icon: FileText,
    protocol: "REST API Webhook",
    frequency: "On action trigger",
    dataFlows: ["Risk Score Updates", "Priority Escalation Flags", "Auto-Assignment Triggers", "Adjuster Notes (AI-generated)"],
    status: "active",
    description: "Pushes risk scores and priority flags back to the core case management system. Enables auto-routing of critical cases to senior adjusters.",
  },
  {
    id: "correspondence",
    name: "Correspondence Engine",
    icon: Send,
    protocol: "REST API",
    frequency: "On-demand generation",
    dataFlows: ["Settlement Offer Letters", "Apology Letters", "Final Decision Notices", "Pre-Litigation Warnings"],
    status: "active",
    description: "AI-generated correspondence with jurisdiction-specific compliance language (IRDAI, FCA, No Surprises Act). Human-approved before sending.",
  },
  {
    id: "legal-team",
    name: "Legal Team Alert System",
    icon: AlertTriangle,
    protocol: "Email / Slack / Teams",
    frequency: "Real-time critical alerts",
    dataFlows: ["Legal Threat Detections", "Ombudsman Referral Predictions", "Court Filing Risk Alerts", "Pre-Litigation Timelines"],
    status: "active",
    description: "Immediate alerts to legal counsel when AI detects legal threat language, ombudsman referral patterns, or imminent court filings.",
  },
  {
    id: "bi-analytics",
    name: "BI / Analytics Platform",
    icon: BarChart3,
    protocol: "REST API / Data Lake (S3)",
    frequency: "Hourly batch + Real-time KPIs",
    dataFlows: ["Portfolio Risk Trends", "Prediction Accuracy Metrics", "SLA Compliance Reports", "Cost Savings Estimates"],
    status: "active",
    description: "Feeds aggregated intelligence into enterprise BI tools (Tableau, Power BI) for executive dashboards and board-level reporting.",
  },
  {
    id: "audit-log",
    name: "Compliance & Audit Trail",
    icon: Lock,
    protocol: "Append-only Log / SIEM",
    frequency: "Every AI decision logged",
    dataFlows: ["All AI Predictions with Reasoning", "Human Override Decisions", "Feedback Loop Data", "IRDAI Audit Records"],
    status: "active",
    description: "Immutable audit trail of every AI prediction, human decision, and override. Fully IRDAI and SOC 2 compliant. Exportable for regulatory audits.",
  },
]

const aiPipeline = [
  { step: 1, name: "Case Intake & NLP Parsing", icon: FileText, color: "#8B5CF6" },
  { step: 2, name: "Risk Scoring Agent", icon: Shield, color: "#ef4444" },
  { step: 3, name: "Sentiment & Intent Analyser", icon: Brain, color: "#f97316" },
  { step: 4, name: "SLA & Regulatory Checker", icon: Clock, color: "#f59e0b" },
  { step: 5, name: "Similar Case Finder (RAG)", icon: Database, color: "#8b5cf6" },
  { step: 6, name: "Orchestrator Agent", icon: Zap, color: "#8B5CF6" },
  { step: 7, name: "Human-in-the-Loop Review", icon: Users, color: "#38bdf8" },
]

export default function Integrations() {
  const [activeUpstream, setActiveUpstream] = useState(null)
  const [activeDownstream, setActiveDownstream] = useState(null)

  return (
    <div className="p-5 animate-fade-in space-y-8">
      {/* Header */}
      <Breadcrumbs items={[{ label: "Dashboard", to: "/dashboard" }, { label: "Integrations" }]} />
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Globe size={18} className="text-brand-teal" />
          <h1 className="text-[22px] font-bold text-brand-text tracking-tight">Data Integrations</h1>
        </div>
        <p className="text-[13px] text-brand-muted max-w-3xl">
          EscalateIQ connects to your insurance ecosystem via upstream data sources and pushes intelligence to downstream systems.
          All integrations are API-first, SOC 2 compliant, and support real-time and batch modes.
        </p>
      </div>

      {/* Architecture Overview — Visual Pipeline */}
      <section>
        <h2 className="text-[16px] font-semibold text-brand-text mb-4">AI Processing Pipeline</h2>
        <div className="card p-5 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-[900px]">
            {aiPipeline.map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex items-center gap-2 flex-1"
              >
                <div className="flex flex-col items-center text-center flex-1">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-2"
                    style={{ background: `${step.color}15`, border: `1px solid ${step.color}30` }}>
                    <step.icon size={18} style={{ color: step.color }} />
                  </div>
                  <span className="text-[11px] text-brand-text font-medium leading-tight">{step.name}</span>
                  <span className="text-[10px] text-brand-dimmed mt-0.5">Step {step.step}</span>
                </div>
                {i < aiPipeline.length - 1 && (
                  <ArrowRight size={14} className="text-brand-dimmed flex-shrink-0 mt-[-16px]" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Upstream Sources */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <ArrowDown size={16} className="text-brand-teal" />
          <h2 className="text-[16px] font-semibold text-brand-text">Upstream Data Sources</h2>
          <span className="text-[11px] text-brand-teal px-2 py-0.5 rounded-full" style={{ background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.12)' }}>
            {upstreamSources.length} connected
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {upstreamSources.map((src, i) => (
            <motion.div
              key={src.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="card card-interactive p-4 cursor-pointer"
              onClick={() => setActiveUpstream(activeUpstream === src.id ? null : src.id)}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(139,92,246,0.08)' }}>
                  <src.icon size={18} className="text-brand-teal" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-[13px] text-brand-text font-semibold">{src.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="inline-flex items-center gap-1 text-[10px] text-brand-teal">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-teal animate-live-pulse" />
                      {src.status}
                    </span>
                    <span className="text-[10px] text-brand-dimmed">{src.protocol}</span>
                  </div>
                </div>
              </div>

              <p className="text-[12px] text-brand-muted leading-relaxed mb-3">{src.description}</p>

              <div className="flex items-center justify-between text-[11px] text-brand-dimmed">
                <span>{src.frequency}</span>
                <span className="font-mono">{src.volume}</span>
              </div>

              {activeUpstream === src.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  className="mt-3 pt-3"
                  style={{ borderTop: '1px solid var(--color-border)' }}
                >
                  <p className="text-[11px] text-brand-dimmed mb-2">Data Fields Ingested:</p>
                  <div className="flex flex-wrap gap-1">
                    {src.dataFields.map(f => (
                      <span key={f} className="text-[10px] px-2 py-0.5 rounded-full text-brand-muted"
                        style={{ background: 'var(--color-surface-secondary)', border: '1px solid var(--color-border)' }}>
                        {f}
                      </span>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* Central AI Engine */}
      <div className="flex items-center justify-center py-4">
        <div className="flex items-center gap-3">
          <div className="h-px w-16 bg-brand-teal/30" />
          <div className="card card-glow px-6 py-3 flex items-center gap-3">
            <Brain size={20} className="text-brand-teal" />
            <div>
              <div className="text-[13px] text-brand-text font-semibold">EscalateIQ Agentic AI Engine</div>
              <div className="text-[11px] text-brand-dimmed">4 Tools · Orchestrator · Human-in-the-Loop</div>
            </div>
          </div>
          <div className="h-px w-16 bg-brand-teal/30" />
        </div>
      </div>

      {/* Downstream Targets */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <ArrowUp size={16} className="text-brand-teal" />
          <h2 className="text-[16px] font-semibold text-brand-text">Downstream Outputs</h2>
          <span className="text-[11px] text-brand-teal px-2 py-0.5 rounded-full" style={{ background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.12)' }}>
            {downstreamTargets.length} active
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {downstreamTargets.map((tgt, i) => (
            <motion.div
              key={tgt.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="card card-interactive p-4 cursor-pointer"
              onClick={() => setActiveDownstream(activeDownstream === tgt.id ? null : tgt.id)}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(139,92,246,0.08)' }}>
                  <tgt.icon size={18} className="text-brand-teal" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-[13px] text-brand-text font-semibold">{tgt.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="inline-flex items-center gap-1 text-[10px] text-brand-teal">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-teal animate-live-pulse" />
                      {tgt.status}
                    </span>
                    <span className="text-[10px] text-brand-dimmed">{tgt.protocol}</span>
                  </div>
                </div>
              </div>

              <p className="text-[12px] text-brand-muted leading-relaxed mb-3">{tgt.description}</p>

              <div className="text-[11px] text-brand-dimmed">{tgt.frequency}</div>

              {activeDownstream === tgt.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  className="mt-3 pt-3"
                  style={{ borderTop: '1px solid var(--color-border)' }}
                >
                  <p className="text-[11px] text-brand-dimmed mb-2">Data Outputs:</p>
                  <div className="flex flex-wrap gap-1">
                    {tgt.dataFlows.map(f => (
                      <span key={f} className="text-[10px] px-2 py-0.5 rounded-full text-brand-muted"
                        style={{ background: 'var(--color-surface-secondary)', border: '1px solid var(--color-border)' }}>
                        {f}
                      </span>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* Integration Stats */}
      <section>
        <h2 className="text-[16px] font-semibold text-brand-text mb-4">Integration Health</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Uptime", value: "99.97%", color: "text-brand-teal" },
            { label: "Avg Latency", value: "142ms", color: "text-brand-teal" },
            { label: "Events / Day", value: "12,400+", color: "text-brand-text" },
            { label: "Failed Syncs (30d)", value: "0", color: "text-brand-teal" },
          ].map((stat, i) => (
            <div key={i} className="card p-4 text-center">
              <div className={`font-mono text-[24px] font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-[11px] text-brand-dimmed mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
