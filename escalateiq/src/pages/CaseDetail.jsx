import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getCaseById } from '../data/mockCases'
import { callClaude, SYSTEM_PROMPTS } from '../hooks/useClaude'
import { formatCurrency, formatCurrencyFull, getScoreColor, getRiskColor, formatDate, getSettlementGap } from '../utils/riskCalc'
import RiskBadge from '../components/RiskBadge'
import LoadingSequence from '../components/LoadingSequence'
import { motion } from 'framer-motion'
import { ArrowLeft, Play, ChevronDown, ChevronUp, FileText, RefreshCw, AlertTriangle, Clock, Shield, Send, Download } from 'lucide-react'
import Breadcrumbs from '../components/Breadcrumbs'

function RiskFactorBar({ label, score, weight, reason }) {
  const [width, setWidth] = useState(0)
  useEffect(() => { const t = setTimeout(() => setWidth(score), 200); return () => clearTimeout(t) }, [score])
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm text-brand-text">{label}</span>
        <span className="text-xs text-brand-muted">Weight: {weight}%</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2.5 bg-brand-border rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${width}%`, backgroundColor: getScoreColor(score) }} />
        </div>
        <span className="font-mono text-sm font-bold w-8 text-right" style={{ color: getScoreColor(score) }}>{score}</span>
      </div>
      <p className="text-xs text-brand-muted mt-1">{reason}</p>
    </div>
  )
}

function SentimentHighlight({ message, spans }) {
  if (!spans || spans.length === 0) return <p className="text-brand-text">{message}</p>
  let result = message
  const parts = []
  let lastIdx = 0

  const sortedSpans = [...spans].sort((a, b) => message.indexOf(a.text) - message.indexOf(b.text))

  for (const span of sortedSpans) {
    const idx = result.indexOf(span.text, lastIdx)
    if (idx === -1) continue
    if (idx > lastIdx) parts.push({ text: result.substring(lastIdx, idx), type: null })
    parts.push({ text: span.text, type: span.type, riskPoints: span.riskPoints })
    lastIdx = idx + span.text.length
  }
  if (lastIdx < result.length) parts.push({ text: result.substring(lastIdx), type: null })

  const typeStyles = {
    LEGAL_THREAT: "bg-red-500/20 border-b border-red-400",
    ULTIMATUM: "bg-orange-500/20 border-b border-orange-400",
    FRUSTRATION: "bg-amber-500/20 border-b border-amber-400",
  }

  return (
    <p className="text-brand-text leading-relaxed">
      {parts.map((p, i) =>
        p.type ? (
          <span key={i} className={`${typeStyles[p.type] || ""} px-0.5 rounded relative group cursor-help`}>
            {p.text}
            <span className="absolute -top-6 left-0 hidden group-hover:block bg-brand-card border border-brand-border rounded px-2 py-0.5 text-[10px] text-brand-muted whitespace-nowrap z-10">
              {p.type} · +{p.riskPoints} pts
            </span>
          </span>
        ) : (
          <span key={i}>{p.text}</span>
        )
      )}
    </p>
  )
}

function CollapsibleSection({ title, icon: Icon, defaultOpen = false, children, accentColor }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="card overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-brand-elevated/30 transition-colors"
      >
        {Icon && <Icon size={15} className={accentColor || "text-brand-teal"} />}
        <span className="text-brand-text font-semibold text-[13px] flex-1 text-left">{title}</span>
        {open ? <ChevronUp size={14} className="text-brand-dimmed" /> : <ChevronDown size={14} className="text-brand-dimmed" />}
      </button>
      {open && <div className="px-5 pb-5" style={{ borderTop: '1px solid var(--color-border)' }}>{children}</div>}
    </div>
  )
}

export default function CaseDetail({ autoRun = false, demoBanner = null, overrideCaseId = null }) {
  const { id: paramId } = useParams()
  const navigate = useNavigate()
  const id = overrideCaseId || paramId
  const caseData = getCaseById(id)

  const [analysisState, setAnalysisState] = useState("idle") // idle | loading | running | done | error
  const [loadingSteps, setLoadingSteps] = useState([])
  const [riskResult, setRiskResult] = useState(null)
  const [sentimentResult, setSentimentResult] = useState(null)
  const [slaResult, setSlaResult] = useState(null)
  const [orchestratorResult, setOrchestratorResult] = useState(null)
  const [orchestratorStream, setOrchestratorStream] = useState("")
  const [error, setError] = useState(null)
  const [showDocGen, setShowDocGen] = useState(false)
  const [caseStatus, setCaseStatus] = useState(() => {
    if (!caseData) return "New"
    if (caseData.stage >= 4) return "Escalated"
    if (caseData.stage >= 3) return "Under Review"
    if (caseData.stage >= 2) return "In Progress"
    return "New"
  })

  const buildUserPrompt = useCallback((c) => {
    return `Case ID: ${c.id}
Customer: ${c.customer.name}
Claim Type: ${c.claimType}
Claim Amount: ${c.claimAmount} ${c.currency}
Settlement Offered: ${c.settlementOffered} ${c.currency}
Settlement Gap: ${getSettlementGap(c.claimAmount, c.settlementOffered)}%
Rejection Count: ${c.rejectionCount}
Days Elapsed: ${c.daysElapsed}
SLA Status: ${c.slaStatus} (Overdue: ${c.slaOverdueDays} days)
Current Stage: ${c.stage}/5
Jurisdiction: ${c.jurisdiction}
Prior Disputes: ${c.customer.priorDisputes}
Customer Message: "${c.latestMessage}"
Adjuster Notes: "${c.adjusterNotes}"`
  }, [])

  const runAnalysis = useCallback(async () => {
    if (!caseData) return
    setAnalysisState("loading")
    setError(null)
    setRiskResult(null)
    setSentimentResult(null)
    setSlaResult(null)
    setOrchestratorResult(null)
    setOrchestratorStream("")

    const userPrompt = buildUserPrompt(caseData)

    const steps = [
      { title: "Running Risk Scoring Agent...", duration: 700 },
      { title: "Analysing Sentiment & Intent...", duration: 700 },
      { title: "Checking SLA & Regulatory Compliance...", duration: 700 },
      { title: "Synthesising with Orchestrator...", duration: 700 },
      { title: "Generating Final Prediction...", duration: 500 },
    ]
    setLoadingSteps(steps)

    try {
      setAnalysisState("running")

      // Tool 1: Risk Scoring
      const riskRaw = await callClaude({ systemPrompt: SYSTEM_PROMPTS.riskScoring, userPrompt })
      let risk
      try { risk = JSON.parse(riskRaw) } catch { risk = { overallScore: caseData.riskScore, riskLevel: caseData.riskLevel, factors: {} } }
      setRiskResult(risk)

      // Tool 2: Sentiment
      const sentRaw = await callClaude({ systemPrompt: SYSTEM_PROMPTS.sentiment, userPrompt })
      let sent
      try { sent = JSON.parse(sentRaw) } catch { sent = { sentimentLabel: "FRUSTRATED", legalThreatDetected: false, urgencyScore: 5, emotionalIntensity: 5, languageRegister: "FORMAL", thirdPartyMentioned: false, riskContribution: 50, keyPhrases: [], highlightedSpans: [] } }
      setSentimentResult(sent)

      // Tool 3: SLA Check
      const slaRaw = await callClaude({ systemPrompt: SYSTEM_PROMPTS.slaCheck, userPrompt })
      let sla
      try { sla = JSON.parse(slaRaw) } catch { sla = { jurisdiction: caseData.jurisdiction, deadlines: [], overallComplianceStatus: caseData.slaStatus, riskContribution: 50, urgentAction: "Review case" } }
      setSlaResult(sla)

      // Tool 4: Orchestrator (streaming)
      const orchestratorPrompt = `${userPrompt}

Risk Scoring Result: ${JSON.stringify(risk)}
Sentiment Result: ${JSON.stringify(sent)}
SLA Check Result: ${JSON.stringify(sla)}
Similar Cases: 3 similar cases found with 85-94% match rate, 2 of which escalated to legal action.`

      const finalText = await callClaude({
        systemPrompt: SYSTEM_PROMPTS.orchestrator,
        userPrompt: orchestratorPrompt,
        stream: true,
        onChunk: (text) => setOrchestratorStream(text)
      })

      let orch
      try {
        const cleaned = finalText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim()
        orch = JSON.parse(cleaned)
      } catch {
        orch = { escalationProbability: risk.overallScore || 75, timelineDays: 14, timelineRange: "7-21 days", confidenceLevel: "MEDIUM", projectedStage: "Legal Notice", financialExposureMin: caseData.claimAmount * 0.8, financialExposureMax: caseData.claimAmount * 1.5, currency: caseData.currency, interventions: [{ rank: 1, priority: "IMMEDIATE", title: "Revise Settlement Offer", description: "Increase offer to within 20% of claim amount", expectedImpactReduction: 30, actionLabel: "Generate Offer" }], reasoningParagraph: "Based on the analysis, this case shows significant escalation risk." }
      }
      setOrchestratorResult(orch)
      setAnalysisState("done")
    } catch (err) {
      setError(err.message)
      setAnalysisState("error")
    }
  }, [caseData, buildUserPrompt])

  useEffect(() => {
    if (autoRun && caseData && analysisState === "idle") {
      const timer = setTimeout(runAnalysis, 1500)
      return () => clearTimeout(timer)
    }
  }, [autoRun, caseData, analysisState, runAnalysis])

  if (!caseData) {
    return (
      <div className="p-6 text-center">
        <p className="text-brand-muted">Case not found.</p>
        <button onClick={() => navigate("/dashboard")} className="mt-4 text-brand-teal hover:underline">
          ← Back to Dashboard
        </button>
      </div>
    )
  }

  const c = caseData
  const gap = getSettlementGap(c.claimAmount, c.settlementOffered)

  return (
    <div className="p-5 animate-fade-in">
      {demoBanner && (
        <div className="mb-4 rounded-xl px-5 py-3 flex items-center gap-3" style={{ background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.15)' }}>
          <span className="text-brand-teal text-[12px] font-bold tracking-wider">DEMO MODE</span>
          <span className="text-[13px] text-brand-muted">{demoBanner}</span>
        </div>
      )}

      {/* Sticky Header */}
      <Breadcrumbs items={[
        { label: "Dashboard", to: "/dashboard" },
        { label: "Cases", to: "/dashboard" },
        { label: c.id },
      ]} />
      <div className="flex items-center gap-4 mb-5 flex-wrap">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-brand-muted hover:text-brand-text text-[13px] transition-colors">
          <ArrowLeft size={15} /> Cases
        </button>
        <span className="font-mono text-[12px] text-brand-dimmed">{c.id}</span>
        <span className="text-[13px] text-brand-muted">{c.claimType}</span>
        <RiskBadge level={c.riskLevel} size="md" />
        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => setShowDocGen(true)} className="btn btn-outline text-[12px] flex items-center gap-2">
            <FileText size={13} /> Generate Letter
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* LEFT — Analysis Engine (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          {/* Case File */}
          <CollapsibleSection title="Case File" icon={FileText} defaultOpen={true}>
            <div className="pt-4 space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div><span className="text-brand-muted text-xs block">Customer</span><span className="text-brand-text font-medium">{c.customer.name}</span></div>
                <div><span className="text-brand-muted text-xs block">Claim Amount</span><span className="text-brand-text font-medium">{formatCurrencyFull(c.claimAmount, c.currency)}</span></div>
                <div><span className="text-brand-muted text-xs block">Settlement</span><span className="text-brand-text font-medium">{formatCurrencyFull(c.settlementOffered, c.currency)}</span></div>
                <div><span className="text-brand-muted text-xs block">Gap</span><span className="text-brand-red font-bold">{gap}%</span></div>
                <div><span className="text-brand-muted text-xs block">Rejections</span><span className="text-brand-text font-medium">{c.rejectionCount}</span></div>
                <div><span className="text-brand-muted text-xs block">Days Elapsed</span><span className="text-brand-text font-medium">{c.daysElapsed}</span></div>
                <div><span className="text-brand-muted text-xs block">Stage</span><span className="text-brand-text font-medium">{c.stage}/5</span></div>
                <div><span className="text-brand-muted text-xs block">Jurisdiction</span><span className="text-brand-text font-medium">{c.jurisdiction}</span></div>
              </div>
              <div className="border-l-2 border-brand-teal/30 pl-4 bg-brand-card2 rounded-r-lg py-3 pr-3">
                <p className="text-xs text-brand-muted mb-1">Customer Message</p>
                <p className="text-sm text-brand-text italic">"{c.latestMessage}"</p>
              </div>
              <div className="border-l-2 border-brand-border pl-4">
                <p className="text-xs text-brand-muted mb-1">Adjuster Notes</p>
                <p className="text-sm text-brand-muted italic">{c.adjusterNotes}</p>
              </div>
            </div>
          </CollapsibleSection>

          {/* Run Analysis Button */}
          {analysisState === "idle" && (
            <button
              onClick={runAnalysis}
              className="w-full btn btn-primary py-4 text-[15px] font-semibold glow-primary"
            >
              <Play size={18} /> Run Full AI Analysis
            </button>
          )}

          {analysisState === "error" && (
            <div className="bg-brand-red/10 border border-brand-red/30 rounded-xl p-5 text-center">
              <AlertTriangle size={24} className="text-brand-red mx-auto mb-2" />
              <p className="text-brand-red text-sm mb-3">{error}</p>
              <button onClick={runAnalysis} className="flex items-center gap-2 mx-auto text-sm text-brand-text hover:text-brand-teal">
                <RefreshCw size={14} /> Retry Analysis
              </button>
            </div>
          )}

          {(analysisState === "loading" || analysisState === "running") && !riskResult && (
            <LoadingSequence steps={loadingSteps} />
          )}

          {/* Tool 1: Risk Score */}
          {riskResult && (
            <CollapsibleSection title="Risk Scoring Agent" icon={Shield} defaultOpen={true} accentColor="text-brand-red">
              <div className="pt-4">
                {riskResult.factors && Object.entries(riskResult.factors).map(([key, f]) => (
                  <RiskFactorBar key={key} label={key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())} score={f.score} weight={f.weight} reason={f.reason} />
                ))}
                <div className="mt-4 pt-4 border-t border-brand-border flex items-center justify-between">
                  <span className="text-brand-text font-semibold">Composite Risk Score</span>
                  <span className="font-mono text-3xl font-bold" style={{ color: getScoreColor(riskResult.overallScore) }}>
                    {riskResult.overallScore}
                  </span>
                </div>
              </div>
            </CollapsibleSection>
          )}

          {/* Tool 2: Sentiment */}
          {sentimentResult && (
            <CollapsibleSection title="Sentiment & Intent Analysis" icon={AlertTriangle} defaultOpen={true} accentColor="text-brand-orange">
              <div className="pt-4 space-y-4">
                <div className="border-l-2 border-brand-orange/30 pl-4 bg-brand-card2 rounded-r-lg py-3 pr-3">
                  <SentimentHighlight message={c.latestMessage} spans={sentimentResult.highlightedSpans} />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                  <div className="bg-brand-card2 rounded-lg p-3">
                    <span className="text-[10px] uppercase text-brand-muted tracking-wider block mb-1">Sentiment</span>
                    <span className={`font-semibold ${sentimentResult.sentimentLabel === "LEGAL_THREAT" ? "text-brand-red" : sentimentResult.sentimentLabel === "ADVERSARIAL" ? "text-brand-orange" : sentimentResult.sentimentLabel === "FRUSTRATED" ? "text-brand-amber" : "text-brand-teal"}`}>
                      {sentimentResult.sentimentLabel}
                    </span>
                  </div>
                  <div className="bg-brand-card2 rounded-lg p-3">
                    <span className="text-[10px] uppercase text-brand-muted tracking-wider block mb-1">Legal Threat</span>
                    <span className={sentimentResult.legalThreatDetected ? "text-brand-red font-bold" : "text-brand-teal"}>{sentimentResult.legalThreatDetected ? "DETECTED" : "None"}</span>
                  </div>
                  <div className="bg-brand-card2 rounded-lg p-3">
                    <span className="text-[10px] uppercase text-brand-muted tracking-wider block mb-1">Urgency</span>
                    <span className="text-brand-text font-mono font-bold">{sentimentResult.urgencyScore}/10</span>
                  </div>
                  <div className="bg-brand-card2 rounded-lg p-3">
                    <span className="text-[10px] uppercase text-brand-muted tracking-wider block mb-1">Intensity</span>
                    <span className="text-brand-text font-mono font-bold">{sentimentResult.emotionalIntensity}/10</span>
                  </div>
                  <div className="bg-brand-card2 rounded-lg p-3">
                    <span className="text-[10px] uppercase text-brand-muted tracking-wider block mb-1">Register</span>
                    <span className="text-brand-text">{sentimentResult.languageRegister}</span>
                  </div>
                  <div className="bg-brand-card2 rounded-lg p-3">
                    <span className="text-[10px] uppercase text-brand-muted tracking-wider block mb-1">Third Party</span>
                    <span className={sentimentResult.thirdPartyMentioned ? "text-brand-orange font-bold" : "text-brand-muted"}>{sentimentResult.thirdPartyType || "None"}</span>
                  </div>
                </div>
                {sentimentResult.keyPhrases && sentimentResult.keyPhrases.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {sentimentResult.keyPhrases.map((kp, i) => (
                      <span key={i} className="text-xs bg-brand-card2 border border-brand-border rounded-full px-3 py-1 text-brand-muted">"{kp}"</span>
                    ))}
                  </div>
                )}
              </div>
            </CollapsibleSection>
          )}

          {/* Tool 3: SLA */}
          {slaResult && (
            <CollapsibleSection title="SLA & Regulatory Compliance" icon={Clock} defaultOpen={true} accentColor="text-brand-amber">
              <div className="pt-4 space-y-4">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-xs text-brand-muted">Jurisdiction:</span>
                  <span className="text-sm text-brand-text font-semibold">{slaResult.jurisdiction}</span>
                  <span className={`ml-auto text-xs font-bold px-2 py-0.5 rounded ${
                    slaResult.overallComplianceStatus === "COMPLIANT" ? "badge-low" :
                    slaResult.overallComplianceStatus === "WARNING" ? "badge-medium" : "badge-critical"
                  }`}>{slaResult.overallComplianceStatus}</span>
                </div>

                {/* Timeline */}
                {slaResult.deadlines && slaResult.deadlines.length > 0 && (
                  <div className="overflow-x-auto">
                    <div className="flex items-center gap-1 min-w-[500px] py-4">
                      {slaResult.deadlines.map((d, i) => (
                        <div key={i} className="flex items-center gap-1 flex-1">
                          <div className="flex flex-col items-center">
                            <div className={`w-4 h-4 rounded-full border-2 ${d.breached ? "border-brand-red bg-brand-red/30" : "border-brand-teal bg-brand-teal/30"}`} />
                            <div className="w-0.5 h-8 bg-brand-border" />
                            <div className={`text-[10px] max-w-[100px] text-center ${d.breached ? "text-brand-red" : "text-brand-muted"}`}>
                              {d.name}
                              <br />
                              <span className="font-mono">{d.requiredBy}</span>
                              {d.breached && <span className="block text-brand-red font-bold">+{d.overdueDays}d</span>}
                            </div>
                          </div>
                          {i < slaResult.deadlines.length - 1 && <div className="flex-1 h-0.5 bg-brand-border" />}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {slaResult.urgentAction && (
                  <div className="bg-brand-red/10 border border-brand-red/30 rounded-lg p-3">
                    <p className="text-sm text-brand-red font-semibold">Urgent: {slaResult.urgentAction}</p>
                  </div>
                )}
              </div>
            </CollapsibleSection>
          )}

          {/* Orchestrator Stream */}
          {(analysisState === "running" && orchestratorStream && !orchestratorResult) && (
            <div className="bg-brand-card border border-brand-teal/30 rounded-xl p-5 glow-teal">
              <h3 className="text-brand-teal font-semibold mb-3 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-brand-teal animate-pulse" />
                Orchestrator Synthesising...
              </h3>
              <pre className="text-xs text-brand-muted font-mono whitespace-pre-wrap max-h-48 overflow-y-auto">{orchestratorStream}</pre>
            </div>
          )}

          {/* Final Prediction */}
          {orchestratorResult && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-brand-card border-2 border-brand-teal/40 rounded-xl overflow-hidden glow-teal"
            >
              <div className="p-6">
                <h3 className="text-brand-teal font-bold text-lg mb-4">Escalation Prediction</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center">
                    <div className="font-mono text-4xl font-bold" style={{ color: getScoreColor(orchestratorResult.escalationProbability) }}>
                      {orchestratorResult.escalationProbability}%
                    </div>
                    <div className="text-xs text-brand-muted mt-1">Escalation Probability</div>
                  </div>
                  <div className="text-center">
                    <div className="font-mono text-2xl font-bold text-brand-text">{orchestratorResult.timelineRange}</div>
                    <div className="text-xs text-brand-muted mt-1">Timeline</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-brand-text">{orchestratorResult.confidenceLevel}</div>
                    <div className="text-xs text-brand-muted mt-1">Confidence</div>
                  </div>
                  <div className="text-center">
                    <div className="font-mono text-lg font-bold text-brand-text">
                      {formatCurrency(orchestratorResult.financialExposureMin, orchestratorResult.currency)} – {formatCurrency(orchestratorResult.financialExposureMax, orchestratorResult.currency)}
                    </div>
                    <div className="text-xs text-brand-muted mt-1">Financial Exposure</div>
                  </div>
                </div>

                {/* Interventions */}
                <h4 className="text-brand-text font-semibold mb-3">Recommended Interventions</h4>
                <div className="space-y-3 mb-6">
                  {orchestratorResult.interventions?.map((iv, i) => (
                    <div key={i} className={`flex items-start gap-3 p-4 rounded-lg border ${
                      iv.priority === "IMMEDIATE" ? "bg-brand-red/5 border-brand-red/30" :
                      iv.priority === "URGENT" ? "bg-brand-orange/5 border-brand-orange/30" :
                      "bg-brand-card2 border-brand-border"
                    }`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                        iv.priority === "IMMEDIATE" ? "bg-brand-red/20 text-brand-red" :
                        iv.priority === "URGENT" ? "bg-brand-orange/20 text-brand-orange" :
                        "bg-brand-teal/20 text-brand-teal"
                      }`}>{iv.rank}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-brand-text font-semibold text-sm">{iv.title}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                            iv.priority === "IMMEDIATE" ? "badge-critical" : iv.priority === "URGENT" ? "badge-high" : "badge-low"
                          }`}>{iv.priority}</span>
                        </div>
                        <p className="text-sm text-brand-muted">{iv.description}</p>
                        <p className="text-xs text-brand-teal mt-1">Expected risk reduction: -{iv.expectedImpactReduction}%</p>
                      </div>
                      <button
                        onClick={() => {
                          if (iv.actionLabel === 'Generate Offer' || iv.title?.includes('Settlement')) {
                            navigate(`/generate/${c.id}`)
                          } else if (iv.title?.includes('Senior Adjuster') || iv.title?.includes('Assign')) {
                            alert(`Action queued: ${iv.title} for case ${c.id}. Senior adjuster pool notified.`)
                          } else if (iv.title?.includes('Legal')) {
                            alert(`Legal team pre-alerted for case ${c.id}. Escalation timeline shared.`)
                          } else {
                            alert(`Action initiated: ${iv.title} for case ${c.id}`)
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-teal/10 text-brand-teal hover:bg-brand-teal/20 transition-colors flex-shrink-0"
                      >
                        {iv.actionLabel || "Take Action"}
                      </button>
                    </div>
                  ))}
                </div>

                {/* Reasoning */}
                {orchestratorResult.reasoningParagraph && (
                  <details className="group">
                    <summary className="text-sm text-brand-teal cursor-pointer hover:underline">Why did AI predict this?</summary>
                    <p className="mt-3 text-sm text-brand-muted leading-relaxed bg-brand-card2 rounded-lg p-4">
                      {orchestratorResult.reasoningParagraph}
                    </p>
                  </details>
                )}
              </div>
            </motion.div>
          )}
        </div>

        {/* RIGHT — Context Panel (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          {/* Case Status Workflow */}
          <div className="card p-4">
            <h4 className="text-xs text-brand-muted font-semibold uppercase tracking-wider mb-3">Case Status</h4>
            <div className="flex items-center gap-1 mb-3">
              {["New", "In Progress", "Under Review", "Escalated", "Resolved", "Closed"].map((s, i) => (
                <div key={s} className="flex items-center">
                  <div className={`w-2.5 h-2.5 rounded-full ${
                    s === caseStatus ? "bg-brand-teal shadow-[0_0_6px_rgba(139,92,246,0.5)]" :
                    ["New", "In Progress", "Under Review", "Escalated", "Resolved", "Closed"].indexOf(s) < ["New", "In Progress", "Under Review", "Escalated", "Resolved", "Closed"].indexOf(caseStatus) ? "bg-brand-teal/40" : "bg-brand-border"
                  }`} />
                  {i < 5 && <div className={`w-3 h-px ${
                    ["New", "In Progress", "Under Review", "Escalated", "Resolved", "Closed"].indexOf(s) < ["New", "In Progress", "Under Review", "Escalated", "Resolved", "Closed"].indexOf(caseStatus) ? "bg-brand-teal/40" : "bg-brand-border"
                  }`} />}
                </div>
              ))}
            </div>
            <select
              value={caseStatus}
              onChange={(e) => setCaseStatus(e.target.value)}
              className="w-full text-sm rounded-lg px-3 py-2 bg-brand-card2 border border-brand-border text-brand-text focus:border-brand-teal/50 focus:outline-none transition-colors"
            >
              {["New", "In Progress", "Under Review", "Escalated", "Resolved", "Closed"].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Quick Stats */}
          <div className="card card-glow p-5 sticky top-[72px]">
            <div className="text-center mb-4">
              <div className="font-mono text-5xl font-bold" style={{ color: getScoreColor(c.riskScore) }}>{c.riskScore}</div>
              <div className="text-sm text-brand-muted mt-1">Current Risk Score</div>
              <RiskBadge level={c.riskLevel} size="md" />
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm mb-4">
              <div className="bg-brand-card2 rounded-lg p-3">
                <span className="text-[10px] uppercase text-brand-muted block mb-1">Days Elapsed</span>
                <span className="text-brand-text font-mono font-bold">{c.daysElapsed}</span>
              </div>
              <div className="bg-brand-card2 rounded-lg p-3">
                <span className="text-[10px] uppercase text-brand-muted block mb-1">Claim Amount</span>
                <span className="text-brand-text font-mono font-bold">{formatCurrency(c.claimAmount, c.currency)}</span>
              </div>
              <div className="bg-brand-card2 rounded-lg p-3">
                <span className="text-[10px] uppercase text-brand-muted block mb-1">Settlement Gap</span>
                <span className="text-brand-red font-mono font-bold">{gap}%</span>
              </div>
              <div className="bg-brand-card2 rounded-lg p-3">
                <span className="text-[10px] uppercase text-brand-muted block mb-1">SLA Status</span>
                <span className={`font-bold ${c.slaStatus === "BREACHED" ? "text-brand-red" : c.slaStatus === "WARNING" ? "text-brand-amber" : "text-brand-teal"}`}>
                  {c.slaStatus}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <button
                onClick={() => setShowDocGen(true)}
                className="w-full btn btn-primary py-2.5 text-[13px]"
              >
                <Send size={13} /> Generate Settlement Offer
              </button>
              <button className="w-full btn btn-outline py-2.5 text-[13px]">
                <FileText size={13} /> Assign Senior Adjuster
              </button>
              <button className="w-full btn btn-danger py-2.5 text-[13px]">
                <AlertTriangle size={13} /> Escalate to Legal
              </button>
            </div>

            {/* Timeline */}
            <div className="mt-6 pt-4 border-t border-brand-border">
              <h4 className="text-sm text-brand-text font-semibold mb-3">Case Timeline</h4>
              <div className="space-y-3">
                {[
                  { date: formatDate(c.createdAt), event: "Case created", status: "done" },
                  { date: `Day ${Math.min(c.daysElapsed, 15)}`, event: "Initial review completed", status: "done" },
                  ...(c.rejectionCount > 0 ? [{ date: `Day ${Math.min(c.daysElapsed, 20)}`, event: `Rejection #1 sent`, status: "done" }] : []),
                  ...(c.rejectionCount > 1 ? [{ date: `Day ${Math.min(c.daysElapsed, 30)}`, event: `Rejection #2 sent`, status: "done" }] : []),
                  ...(c.slaStatus === "BREACHED" ? [{ date: `Day 30`, event: "SLA deadline breached", status: "breach" }] : []),
                  { date: "Today", event: "Current status", status: "current" },
                ].map((t, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className={`w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0 ${
                      t.status === "breach" ? "bg-brand-red" : t.status === "current" ? "bg-brand-teal animate-pulse" : "bg-brand-border"
                    }`} />
                    <div>
                      <span className="text-xs text-brand-muted">{t.date}</span>
                      <p className={`text-sm ${t.status === "breach" ? "text-brand-red" : "text-brand-text"}`}>{t.event}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Document Generator Modal */}
      {showDocGen && (
        <DocumentGeneratorModal caseData={c} onClose={() => setShowDocGen(false)} />
      )}
    </div>
  )
}

function DocumentGeneratorModal({ caseData, onClose }) {
  const [letterType, setLetterType] = useState("settlement")
  const [tone, setTone] = useState("Formal")
  const [includeIRDAI, setIncludeIRDAI] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [letter, setLetter] = useState("")
  const [error, setError] = useState(null)

  const letterTypes = [
    { id: "settlement", label: "Settlement Offer Letter" },
    { id: "apology", label: "Apology & Acknowledgement" },
    { id: "final", label: "Final Decision Notice" },
    { id: "prelitigation", label: "Pre-Litigation Warning" },
  ]

  const generate = async () => {
    setGenerating(true)
    setLetter("")
    setError(null)

    const prompt = `Generate a ${letterTypes.find(t => t.id === letterType)?.label} for:
Customer: ${caseData.customer.name}
Case ID: ${caseData.id}
Claim Type: ${caseData.claimType}
Claim Amount: ${caseData.claimAmount} ${caseData.currency}
Settlement Offered: ${caseData.settlementOffered} ${caseData.currency}
Jurisdiction: ${caseData.jurisdiction}
Tone: ${tone}
${includeIRDAI && caseData.jurisdiction === "India" ? "Include IRDAI compliance language." : ""}
${caseData.jurisdiction === "UK" ? "Include Arbitration Act 2025 reference." : ""}
${caseData.jurisdiction === "USA" ? "Include No Surprises Act reference where applicable." : ""}`

    try {
      await callClaude({
        systemPrompt: SYSTEM_PROMPTS.documentGenerator,
        userPrompt: prompt,
        stream: true,
        onChunk: (text) => setLetter(text)
      })
      setGenerating(false)
    } catch (err) {
      setError(err.message)
      setGenerating(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(letter)
  }

  const downloadTxt = () => {
    const blob = new Blob([letter], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${caseData.id}-letter.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="fixed inset-0 bg-black/60" style={{ backdropFilter: 'blur(16px)' }} />
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto card" onClick={e => e.stopPropagation()} style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
        <div className="sticky top-0 px-6 py-4 flex items-center justify-between" style={{ background: 'var(--color-bg)', borderBottom: '1px solid var(--color-border)' }}>
          <h2 className="text-brand-text font-semibold text-[15px]">Generate Correspondence · {caseData.id}</h2>
          <button onClick={onClose} className="text-brand-dimmed hover:text-brand-text text-lg transition-colors">✕</button>
        </div>

        <div className="p-6 space-y-5">
          {/* Letter Type */}
          <div>
            <label className="text-sm text-brand-muted mb-2 block">Letter Type</label>
            <div className="grid grid-cols-2 gap-2">
              {letterTypes.map(t => (
                <button
                  key={t.id}
                  onClick={() => setLetterType(t.id)}
                  className={`p-3 rounded-lg border text-sm text-left transition-colors ${
                    letterType === t.id ? "border-brand-teal bg-brand-teal/10 text-brand-teal" : "border-brand-border text-brand-muted hover:border-brand-teal/30"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tone */}
          <div>
            <label className="text-sm text-brand-muted mb-2 block">Tone</label>
            <div className="flex gap-2">
              {["Firm", "Conciliatory", "Formal"].map(t => (
                <button
                  key={t}
                  onClick={() => setTone(t)}
                  className={`px-4 py-2 rounded-lg border text-sm transition-colors ${
                    tone === t ? "border-brand-teal bg-brand-teal/10 text-brand-teal" : "border-brand-border text-brand-muted hover:border-brand-teal/30"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* IRDAI toggle */}
          {caseData.jurisdiction === "India" && (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIncludeIRDAI(!includeIRDAI)}
                className={`w-10 h-6 rounded-full transition-colors ${includeIRDAI ? "bg-brand-teal" : "bg-brand-border"} relative`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${includeIRDAI ? "left-5" : "left-1"}`} />
              </button>
              <span className="text-sm text-brand-muted">Include IRDAI compliance language</span>
            </div>
          )}

          <button
            onClick={generate}
            disabled={generating}
            className="w-full btn btn-primary py-3 text-[14px] font-semibold disabled:opacity-50"
          >
            {generating ? "Generating..." : "Generate Letter →"}
          </button>

          {error && <p className="text-brand-red text-sm">{error}</p>}

          {/* Letter Preview */}
          {letter && (
            <div className="card p-6">
              <pre className="whitespace-pre-wrap text-[13px] text-brand-text font-sans leading-relaxed">{letter}</pre>
              <div className="flex items-center gap-3 mt-4 pt-4" style={{ borderTop: '1px solid var(--color-border)' }}>
                <button onClick={copyToClipboard} className="btn btn-primary text-[12px]">Copy</button>
                <button onClick={downloadTxt} className="btn btn-outline text-[12px] flex items-center gap-2">
                  <Download size={13} /> Download .txt
                </button>
                <button onClick={() => { setLetter(""); setGenerating(false) }} className="btn btn-ghost text-[12px]">Start Over</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
