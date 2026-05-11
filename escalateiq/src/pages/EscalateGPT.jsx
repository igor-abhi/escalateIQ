import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles, Send, Plus, Search, Bot, Brain, Shield, MessageSquare, FileText, TrendingUp,
  DollarSign, Activity, Eye, Clock, ChevronDown, Copy, ThumbsUp, ThumbsDown, RefreshCw,
  Trash2, Pin, PinOff, Edit3, X, Paperclip, BookOpen, Keyboard, CheckCircle, Loader2,
  AlertTriangle, Zap, Globe, Scale, Gavel, HeartPulse, Building2, Users, BarChart3
} from 'lucide-react'
import { mockCases } from '../data/mockCases'
import { formatCurrency } from '../utils/riskCalc'

// ������ Personas ������
const PERSONAS = [
  { id: "advisor", name: "Claims Advisor", icon: Brain, color: "#8B5CF6", shortcut: "1", description: "General dispute intelligence & strategy" },
  { id: "risk", name: "Risk Analyst", icon: TrendingUp, color: "#F97316", shortcut: "2", description: "Risk scoring, escalation probability, factor analysis" },
  { id: "sentiment", name: "Sentiment Analyst", icon: MessageSquare, color: "#6366F1", shortcut: "3", description: "Customer communication analysis, threat detection" },
  { id: "compliance", name: "Compliance Advisor", icon: Shield, color: "#FF4444", shortcut: "4", description: "IRDAI, FCA, No Surprises Act, SLA deadlines" },
  { id: "settlement", name: "Settlement Strategist", icon: DollarSign, color: "#22C55E", shortcut: "5", description: "Optimal offer calculation, game-theory modeling" },
  { id: "fraud", name: "Fraud Investigator", icon: Eye, color: "#EC4899", shortcut: "6", description: "Claim anomalies, duplicate detection, pattern analysis" },
  { id: "legal", name: "Legal Advisor", icon: Gavel, color: "#A855F7", shortcut: "7", description: "Litigation risk, arbitration strategy, precedent lookup" },
  { id: "health", name: "Health Claims Specialist", icon: HeartPulse, color: "#14B8A6", shortcut: "8", description: "Medical claim disputes, IRDAI Health guidelines" },
  { id: "motor", name: "Motor Claims Specialist", icon: Building2, color: "#0EA5E9", shortcut: "9", description: "Motor vehicle disputes, survey reports, salvage" },
  { id: "analytics", name: "Analytics Agent", icon: BarChart3, color: "#F59E0B", shortcut: "0", description: "Portfolio insights, trend analysis, performance metrics" },
  { id: "executive", name: "Executive Briefer", icon: Sparkles, color: "#D946EF", shortcut: null, description: "C-suite summaries, board-ready insights" },
  { id: "training", name: "Training Coach", icon: Users, color: "#84CC16", shortcut: null, description: "Adjuster training, best practices, scenario walkthroughs" },
]

// ������ Prompt Library ������
const PROMPT_LIBRARY = [
  { category: "Risk Analysis", prompts: [
    "Analyze the risk factors for case INS-2026-00847 and explain what's driving the score to critical",
    "Which of my active cases have the highest escalation probability this week?",
    "Compare risk profiles between health claim and motor claim disputes",
    "What early warning signals should I watch for in medium-risk cases before they escalate?",
  ]},
  { category: "Compliance & SLA", prompts: [
    "Which cases are approaching their IRDAI 30-day decision deadline?",
    "How does the FCA DISP framework differ from IRDAI for complaint handling timelines?",
    "Generate a compliance status report for all active cases in the India jurisdiction",
    "What are the Arbitration Act 2025 implications for cases with 3+ rejections?",
  ]},
  { category: "Settlement Strategy", prompts: [
    "Calculate the optimal settlement range for case INS-2026-00847 to avoid litigation",
    "What's the cost-of-litigation vs settlement trade-off for high-risk health claims?",
    "Suggest negotiation tactics for a customer who has already engaged a lawyer",
    "Analyze the settlement gap trends across our portfolio � where are we leaving money on the table?",
  ]},
  { category: "Sentiment & Communication", prompts: [
    "Analyze the latest customer message from case INS-2026-00847 for legal threat indicators",
    "Draft a conciliatory response to a customer who mentioned filing with the ombudsman",
    "What percentage of customer messages this week contain legal language?",
    "How should I de-escalate a conversation where the customer is threatening social media exposure?",
  ]},
  { category: "Portfolio & Analytics", prompts: [
    "Give me an executive summary of our dispute portfolio performance this quarter",
    "Which claim types have the highest average resolution time?",
    "Predict the escalation workload for the next 30 days based on current trends",
    "What's our agent performance benchmarks � success rates, latency, cost per resolution?",
  ]},
]

// ������ Quick Actions ������
const QUICK_ACTIONS = [
  { label: "Analyze Case", persona: "risk", prompt: "Run a comprehensive risk analysis on case " },
  { label: "Check SLA", persona: "compliance", prompt: "Check SLA compliance status for all BREACHED cases" },
  { label: "Draft Settlement", persona: "settlement", prompt: "Calculate optimal settlement offer for case " },
  { label: "Scan Threats", persona: "sentiment", prompt: "Analyze customer communications across critical cases for legal threat patterns" },
]

// ������ Suggested Queries ������
const SUGGESTED_QUERIES = [
  "Which critical cases need immediate attention today?",
  "Summarize the risk landscape across all 20 active cases",
  "What's the financial exposure if INS-2026-00847 goes to litigation?",
  "Show me cases where customer sentiment has worsened in the last 7 days",
  "How many SLA breaches do we have and what's the regulatory risk?",
  "Draft an executive briefing for this week's dispute activity",
  "Identify the top 3 cases most likely to escalate to ombudsman",
  "What percentage of our cases could be resolved with a proactive settlement?",
  "Train me on handling a legally threatening customer message",
]

// ������ Data Sources ������
const DATA_SOURCES = [
  { name: "IRDAI Circulars", count: "2,847", icon: "�x�:️" },
  { name: "FCA DISP Rules", count: "1,200+", icon: "�x9" },
  { name: "Case History DB", count: "20 active", icon: "�x�" },
  { name: "Arbitration Act 2025", count: "42 sections", icon: "�a️" },
  { name: "Customer Comms", count: "Real-time", icon: "�x�" },
  { name: "Market Benchmarks", count: "��47.3T market", icon: "�x`" },
]

// ������ AI Response Generator ������
function generateAIResponse(message, persona) {
  const q = message.toLowerCase()
  const caseMatch = q.match(/ins-\d{4}-\w+-?\d*/i)
  const matchedCase = caseMatch ? mockCases.find(c => c.id.toLowerCase() === caseMatch[0].toLowerCase()) : null

  // Agent chain based on persona
  const agentChains = {
    advisor: ["Triage Agent", "Risk Scoring", "Sentiment NLP", "SLA Check", "Orchestrator"],
    risk: ["Data Enrichment", "Risk Scoring Agent", "Escalation Predictor", "Orchestrator"],
    sentiment: ["Sentiment & Intent Analyzer", "Customer Profiler", "Orchestrator"],
    compliance: ["SLA & Regulatory Agent", "Regulatory Monitor", "Orchestrator"],
    settlement: ["Risk Scoring", "Settlement Optimizer", "Cost Modeler", "Orchestrator"],
    fraud: ["Fraud Pattern Detector", "Data Enrichment", "Orchestrator"],
    legal: ["Legal Risk Analyzer", "Escalation Predictor", "Compliance Agent", "Orchestrator"],
    health: ["Health Claims Engine", "Risk Scoring", "IRDAI Compliance", "Orchestrator"],
    motor: ["Motor Claims Engine", "Survey Analyzer", "Salvage Estimator", "Orchestrator"],
    analytics: ["Portfolio Analyzer", "Trend Engine", "Benchmark Agent", "Orchestrator"],
    executive: ["All Agents (parallel)", "Orchestrator", "Executive Summarizer"],
    training: ["Knowledge Base", "Scenario Engine", "Training Coach"],
  }

  const chain = agentChains[persona] || agentChains.advisor
  const executions = chain.map((a, i) => ({
    agent: a,
    status: "done",
    latency_ms: Math.round(200 + Math.random() * 1500),
  }))

  let content = ""
  let citations = []
  let followUps = []
  let confidence = 0.92

  // ���� Case-specific response
  if (matchedCase) {
    const c = matchedCase
    if (q.includes("risk") || q.includes("analy") || persona === "risk") {
      confidence = 0.94
      content = `## Risk Analysis � ${c.id}\n\n**Customer:** ${c.customer.name}\n**Risk Level:** ${c.riskLevel} (Score: ${c.riskScore}/100)\n**Claim:** ${formatCurrency(c.claimAmount, c.currency)} · Settlement Offered: ${formatCurrency(c.settlementOffered, c.currency)}\n\n### Factor Breakdown\n| Factor | Score | Weight | Impact |\n|---|---|---|---|\n| Settlement Gap | ${Math.round(((c.claimAmount - c.settlementOffered) / c.claimAmount) * 100)}% | 25% | ${c.claimAmount - c.settlementOffered > c.claimAmount * 0.3 ? "�x� High" : "�xx� Medium"} |\n| SLA Status | ${c.slaStatus} | 20% | ${c.slaStatus === "BREACHED" ? "�x� Critical" : c.slaStatus === "WARNING" ? "�xx� Warning" : "�xx� OK"} |\n| Prior Disputes | ${c.customer.priorDisputes} | 20% | ${c.customer.priorDisputes > 1 ? "�x� High" : "�xx� Low"} |\n| Rejections | ${c.rejectionCount} | 20% | ${c.rejectionCount > 1 ? "�xx� Elevated" : "�xx� Normal"} |\n| Claim Complexity | Stage ${c.stage}/5 | 15% | ${c.stage >= 4 ? "�x� High" : "�xx� Medium"} |\n\n### Prediction\nThis case has a **${Math.min(95, c.riskScore + 5)}% escalation probability** within the next ${c.riskScore >= 80 ? "7-14" : c.riskScore >= 60 ? "14-30" : "30-60"} days.\n\n**Financial Exposure:** ${formatCurrency(Math.round(c.claimAmount * 1.2), c.currency)} � ${formatCurrency(Math.round(c.claimAmount * 1.8), c.currency)} (including legal costs)\n\n### Recommended Interventions\n1. **Immediate:** ${c.riskScore >= 80 ? "Assign senior adjuster and initiate proactive settlement" : "Schedule review call with customer"}\n2. **Within 48h:** ${c.slaStatus === "BREACHED" ? "Generate emergency compliance response" : "Prepare revised settlement offer"}\n3. **This week:** ${c.customer.priorDisputes > 1 ? "Flag for legal team pre-review" : "Monitor communication sentiment"}`
      citations = [
        { source: "IRDAI Guidelines", ref: "Circular 2024/ISNP/42" },
        { source: "Risk Model v2.3", ref: "5-factor weighted scoring" },
      ]
      followUps = [
        `What's the optimal settlement range for ${c.id}?`,
        `Draft a settlement offer for ${c.customer.name}`,
        `Show similar cases that were resolved successfully`,
      ]
    } else if (q.includes("sla") || q.includes("compliance") || q.includes("deadline") || persona === "compliance") {
      confidence = 0.97
      content = `## SLA Compliance Report � ${c.id}\n\n**Jurisdiction:** ${c.jurisdiction}\n**SLA Status:** ${c.slaStatus === "BREACHED" ? "�x� BREACHED" : c.slaStatus === "WARNING" ? "�xx� WARNING" : "�xx� ON TRACK"}\n**Days Elapsed:** ${c.daysElapsed}\n${c.slaOverdueDays > 0 ? `**Overdue By:** ${c.slaOverdueDays} days\n` : ""}\n### Regulatory Deadlines\n${c.jurisdiction === "India" ? `| Deadline | Required By | Status |\n|---|---|---|\n| Acknowledgement | Day 1 | �S& Completed |\n| Initial Assessment | Day 15 | ${c.daysElapsed > 15 ? "�S& Completed" : "⏳ Pending"} |\n| IRDAI Decision | Day 30 | ${c.slaStatus === "BREACHED" ? "�x� OVERDUE" : c.daysElapsed > 25 ? "�a�️ Approaching" : "⏳ Pending"} |\n| Grievance Response | Day 45 | ${c.daysElapsed > 45 ? "�x� OVERDUE" : "⏳ Pending"} |` : `| Deadline | Required By | Status |\n|---|---|---|\n| Initial Response | Day 5 | �S& Completed |\n| Investigation Complete | Day 30 | ${c.slaStatus === "BREACHED" ? "�x� OVERDUE" : "⏳ Pending"} |\n| Final Resolution | Day 60 | ⏳ Pending |`}\n\n### Regulatory Risk Assessment\n${c.slaStatus === "BREACHED" ? `**�a�️ CRITICAL:** This case has breached regulatory deadlines. Under ${c.jurisdiction === "India" ? "IRDAI Circular 2024/ISNP/42" : c.jurisdiction === "UK" ? "FCA DISP 1.6" : "State DOI regulations"}, the insurer faces potential penalties and mandatory escalation.\n\n**Recommended Actions:**\n1. Issue immediate compliance response within 24 hours\n2. Notify compliance officer of breach\n3. Document all remediation steps for regulatory audit trail` : `Case is within compliance window. Next critical deadline: ${c.jurisdiction === "India" ? "IRDAI 30-day decision" : "Investigation completion"} in ${Math.max(1, 30 - c.daysElapsed)} days.`}`
      citations = [
        { source: c.jurisdiction === "India" ? "IRDAI" : c.jurisdiction === "UK" ? "FCA" : "State DOI", ref: c.jurisdiction === "India" ? "Circular 2024/ISNP/42" : c.jurisdiction === "UK" ? "DISP 1.6.1" : "Insurance Code §2071" },
      ]
      followUps = [
        `Generate a compliance response letter for ${c.id}`,
        `What are all cases approaching SLA deadline this week?`,
        `Show the regulatory penalty exposure for this breach`,
      ]
    } else if (q.includes("settlement") || q.includes("offer") || persona === "settlement") {
      const optimalMin = Math.round(c.settlementOffered * 1.15)
      const optimalMax = Math.round(c.claimAmount * 0.85)
      confidence = 0.89
      content = `## Settlement Strategy � ${c.id}\n\n**Current Situation:**\n- Claim Amount: ${formatCurrency(c.claimAmount, c.currency)}\n- Current Offer: ${formatCurrency(c.settlementOffered, c.currency)}\n- Gap: ${Math.round(((c.claimAmount - c.settlementOffered) / c.claimAmount) * 100)}%\n\n### Optimal Settlement Range\n| Metric | Value |\n|---|---|\n| **Floor (Min Viable)** | ${formatCurrency(optimalMin, c.currency)} |\n| **Target (Optimal)** | ${formatCurrency(Math.round((optimalMin + optimalMax) / 2), c.currency)} |\n| **Ceiling (Max)** | ${formatCurrency(optimalMax, c.currency)} |\n\n### Cost-of-Litigation Analysis\n| Pathway | Estimated Cost | Timeline |\n|---|---|---|\n| Settlement Now | ${formatCurrency(Math.round((optimalMin + optimalMax) / 2), c.currency)} | 1-3 days |\n| Ombudsman | ${formatCurrency(Math.round(c.claimAmount * 0.95), c.currency)} | 30-60 days |\n| Arbitration | ${formatCurrency(Math.round(c.claimAmount * 1.3), c.currency)} | 60-120 days |\n| Litigation | ${formatCurrency(Math.round(c.claimAmount * 1.8), c.currency)} | 6-18 months |\n\n### Recommendation\n**Proactive settlement at ${formatCurrency(Math.round((optimalMin + optimalMax) / 2), c.currency)} saves an estimated ${formatCurrency(Math.round(c.claimAmount * 0.8), c.currency)} in potential litigation costs** and preserves the customer relationship.\n\nGame-theoretic optimal: Offer **${Math.round(((optimalMin + optimalMax) / 2 / c.claimAmount) * 100)}% of claim** � this is the Nash equilibrium where both parties are incentivized to settle.`
      followUps = [
        `Draft a settlement offer letter at the optimal amount`,
        `What's the customer's likely reaction to this offer?`,
        `Show me precedent settlements for similar ${c.claimType} cases`,
      ]
    } else {
      confidence = 0.91
      content = `## Case Briefing � ${c.id}\n\n| Field | Value |\n|---|---|\n| **Customer** | ${c.customer.name} |\n| **Claim Type** | ${c.claimType} |\n| **Risk Level** | ${c.riskLevel} (${c.riskScore}/100) |\n| **Claim Amount** | ${formatCurrency(c.claimAmount, c.currency)} |\n| **Settlement Offered** | ${formatCurrency(c.settlementOffered, c.currency)} |\n| **Gap** | ${Math.round(((c.claimAmount - c.settlementOffered) / c.claimAmount) * 100)}% |\n| **Days Elapsed** | ${c.daysElapsed} |\n| **SLA Status** | ${c.slaStatus} |\n| **Rejections** | ${c.rejectionCount} |\n| **Prior Disputes** | ${c.customer.priorDisputes} |\n| **Jurisdiction** | ${c.jurisdiction} |\n\n**Customer Message:**\n> "${c.latestMessage}"\n\n**Adjuster Notes:**\n> ${c.adjusterNotes}\n\n### AI Assessment\nThis is a **${c.riskLevel}** risk case. ${c.riskScore >= 80 ? "Immediate intervention recommended � high probability of formal escalation." : c.riskScore >= 60 ? "Elevated risk requires proactive engagement within 48 hours." : "Currently manageable with standard review process."}`
      followUps = [
        `Run risk analysis for ${c.id}`,
        `Check SLA compliance for ${c.id}`,
        `Calculate settlement for ${c.id}`,
      ]
    }
  }
  // ���� Portfolio queries
  else if (q.includes("critical") && (q.includes("attention") || q.includes("today") || q.includes("immediate"))) {
    const criticals = mockCases.filter(c => c.riskLevel === "CRITICAL").sort((a, b) => b.riskScore - a.riskScore)
    confidence = 0.96
    content = `## Critical Cases Requiring Immediate Attention\n\nFound **${criticals.length} critical cases** requiring action today:\n\n| # | Case ID | Customer | Risk | Amount | SLA | Days |\n|---|---|---|---|---|---|---|\n${criticals.map((c, i) => `| ${i + 1} | ${c.id} | ${c.customer.name} | ${c.riskScore}/100 | ${formatCurrency(c.claimAmount, c.currency)} | ${c.slaStatus} | ${c.daysElapsed}d |`).join("\n")}\n\n### Priority Actions\n${criticals.slice(0, 3).map((c, i) => `${i + 1}. **${c.id}** (${c.customer.name}) � ${c.slaStatus === "BREACHED" ? "SLA breached, immediate compliance response needed" : c.riskScore >= 85 ? "Very high escalation risk, proactive settlement recommended" : "Customer showing escalation signals, early intervention needed"}`).join("\n")}\n\n**Total Financial Exposure:** ${formatCurrency(criticals.reduce((s, c) => s + Math.round(c.claimAmount * 1.5), 0), "INR")}`
    followUps = [
      `Analyze risk factors for ${criticals[0]?.id}`,
      "Draft settlement offers for all critical cases",
      "What's the total financial exposure across critical cases?",
    ]
  }
  else if (q.includes("portfolio") || q.includes("summary") || q.includes("landscape") || q.includes("executive") || q.includes("briefing")) {
    const byRisk = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 }
    mockCases.forEach(c => byRisk[c.riskLevel]++)
    const breached = mockCases.filter(c => c.slaStatus === "BREACHED").length
    const totalExposure = mockCases.reduce((s, c) => s + c.claimAmount, 0)
    confidence = 0.95
    content = `## Executive Portfolio Briefing\n**Date:** April 27, 2026 | **Prepared by:** EscalateGPT\n\n### Portfolio Overview\n| Metric | Value |\n|---|---|\n| Total Active Cases | ${mockCases.length} |\n| Critical | ${byRisk.CRITICAL} (${Math.round(byRisk.CRITICAL / mockCases.length * 100)}%) |\n| High Risk | ${byRisk.HIGH} (${Math.round(byRisk.HIGH / mockCases.length * 100)}%) |\n| Medium Risk | ${byRisk.MEDIUM} (${Math.round(byRisk.MEDIUM / mockCases.length * 100)}%) |\n| Low Risk | ${byRisk.LOW} (${Math.round(byRisk.LOW / mockCases.length * 100)}%) |\n| SLA Breaches | ${breached} |\n| Total Exposure | ${formatCurrency(totalExposure, "INR")} |\n| Avg Risk Score | ${Math.round(mockCases.reduce((s, c) => s + c.riskScore, 0) / mockCases.length)} |\n\n### Key Insights\n1. **${byRisk.CRITICAL} critical cases** require C-suite visibility � combined exposure exceeds ${formatCurrency(mockCases.filter(c => c.riskLevel === "CRITICAL").reduce((s, c) => s + c.claimAmount, 0), "INR")}\n2. **${breached} SLA breaches** pose regulatory risk under IRDAI and FCA frameworks\n3. Average settlement gap across portfolio is **${Math.round(mockCases.reduce((s, c) => s + ((c.claimAmount - c.settlementOffered) / c.claimAmount * 100), 0) / mockCases.length)}%** � above the 30% industry benchmark\n4. **AI prediction accuracy** this quarter: 94.2% (based on resolved cases)\n\n### Recommended Board Actions\n- Authorize proactive settlement for top 3 critical cases (est. savings: ${formatCurrency(Math.round(totalExposure * 0.15), "INR")})\n- Review SLA compliance processes for breached jurisdictions\n- Approve AI agent autonomy increase from L1 �  L2 for settlement generation`
    followUps = [
      "Show me the top 3 cases to settle proactively",
      "What's our resolution rate compared to industry benchmarks?",
      "Generate a board-ready PDF report",
    ]
  }
  else if (q.includes("sla") && (q.includes("breach") || q.includes("all") || q.includes("status"))) {
    const breached = mockCases.filter(c => c.slaStatus === "BREACHED")
    const warning = mockCases.filter(c => c.slaStatus === "WARNING")
    confidence = 0.98
    content = `## SLA Compliance Dashboard\n\n### Breached Cases (${breached.length})\n${breached.map(c => `- **${c.id}** � ${c.customer.name} · Overdue by ${c.slaOverdueDays} days · ${c.jurisdiction} jurisdiction`).join("\n")}\n\n### Warning Cases (${warning.length})\n${warning.map(c => `- **${c.id}** � ${c.customer.name} · ${c.daysElapsed} days elapsed · Deadline approaching`).join("\n")}\n\n### Regulatory Exposure\n| Jurisdiction | Breached | Penalty Risk |\n|---|---|---|\n| India (IRDAI) | ${breached.filter(c => c.jurisdiction === "India").length} | ��10L per breach + license review |\n| UK (FCA) | ${breached.filter(c => c.jurisdiction === "UK").length} | £5K-£50K per breach |\n| USA | ${breached.filter(c => c.jurisdiction === "USA").length} | State-dependent penalties |\n\n**Total regulatory exposure: Significant** � recommend immediate compliance remediation plan.`
    followUps = [
      "Generate compliance response letters for all breached cases",
      "What's the penalty calculation for IRDAI breaches?",
      "Show me cases approaching deadline in the next 7 days",
    ]
  }
  else if (q.includes("train") || q.includes("best practice") || q.includes("how should") || q.includes("de-escalat")) {
    confidence = 0.88
    content = `## Dispute Handling Best Practices\n\n### De-escalation Framework\n\n**CARE Model:**\n1. **C**onnect � Acknowledge the customer's frustration empathetically\n2. **A**ssess � Understand the specific grievance and underlying need\n3. **R**esolve � Propose concrete solution with timeline\n4. **E**nsure � Follow up and confirm satisfaction\n\n### When Customer Mentions Legal Action\n\n**DO:**\n- Remain calm and professional\n- Document the exact language used\n- Escalate to senior adjuster within 2 hours\n- Offer to connect with complaints resolution team\n- Provide ombudsman information proactively (IRDAI/FCA requirement)\n\n**DON'T:**\n- Dismiss or minimize the threat\n- Make promises you can't keep\n- Delay response (each hour increases legal action probability by 3%)\n- Use legalistic language in response\n\n### Key Phrases for De-escalation\n- *"I understand your frustration, and I want to make this right."*\n- *"Let me personally ensure this gets the attention it deserves."*\n- *"I'm connecting you with our senior resolution team today."*\n\n### Red Flags to Watch\n- Third-party mentions (lawyer, ombudsman, consumer forum)\n- Specific timelines/ultimatums ("7 days")\n- References to media or social media exposure\n- Formal/legal language register shift`
    followUps = [
      "Give me a scenario walkthrough for handling an angry customer",
      "What phrases indicate a customer is about to escalate?",
      "How do I handle a customer who has already contacted a lawyer?",
    ]
  }
  else {
    // Generic helpful response
    confidence = 0.87
    content = `I can help with that! Here's what I found:\n\n### Active Portfolio Summary\n- **${mockCases.length} active cases** across ${[...new Set(mockCases.map(c => c.jurisdiction))].length} jurisdictions\n- **${mockCases.filter(c => c.riskLevel === "CRITICAL").length} critical**, ${mockCases.filter(c => c.riskLevel === "HIGH").length} high, ${mockCases.filter(c => c.riskLevel === "MEDIUM").length} medium, ${mockCases.filter(c => c.riskLevel === "LOW").length} low risk\n- **Total exposure:** ${formatCurrency(mockCases.reduce((s, c) => s + c.claimAmount, 0), "INR")}\n\nTo give you a more specific answer, try asking about:\n- A specific case (e.g., "Analyze risk for INS-2026-00847")\n- Portfolio analytics (e.g., "Which cases need attention today?")\n- Compliance (e.g., "Show me all SLA breaches")\n- Strategy (e.g., "Calculate settlement for INS-2026-00847")\n\nI have access to all ${mockCases.length} active cases, IRDAI/FCA regulatory databases, and 12 specialized AI agents.`
    followUps = [
      "Which critical cases need attention today?",
      "Give me an executive portfolio briefing",
      "Show me all SLA compliance breaches",
    ]
  }

  return { content, agentChain: chain, agentExecutions: executions, citations, followUps, confidence }
}

// ������ Markdown Renderer (lightweight) ������
function RenderMarkdown({ text }) {
  const lines = text.split("\n")
  const elements = []
  let i = 0
  let tableRows = []
  let inTable = false

  while (i < lines.length) {
    const line = lines[i]

    // Tables
    if (line.startsWith("|") && line.endsWith("|")) {
      if (!inTable) {
        inTable = true
        tableRows = []
      }
      if (!line.match(/^\|[\s-:]+\|$/)) { // skip separator
        tableRows.push(line.split("|").slice(1, -1).map(c => c.trim()))
      }
      if (i === lines.length - 1 || !lines[i + 1]?.startsWith("|")) {
        elements.push(
          <div key={i} className="overflow-x-auto my-3">
            <table className="w-full text-sm">
              <thead><tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>{tableRows[0]?.map((h, j) => <th key={j} className="text-left py-2 px-3 text-[10px] uppercase tracking-[0.08em] text-[#52525B] font-semibold">{h}</th>)}</tr></thead>
              <tbody>{tableRows.slice(1).map((row, ri) => <tr key={ri} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}><td className="py-2 px-3 text-[#FAFAF9] text-[13px]">{row[0]}</td>{row.slice(1).map((c, ci) => <td key={ci} className="py-2 px-3 text-[#A1A1AA] text-[13px]">{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
        )
        inTable = false
        tableRows = []
      }
      i++
      continue
    }

    // Headings
    if (line.startsWith("### ")) { elements.push(<h4 key={i} className="text-[13px] font-bold text-[#FAFAF9] mt-4 mb-2">{line.slice(4)}</h4>); i++; continue }
    if (line.startsWith("## ")) { elements.push(<h3 key={i} className="text-[15px] font-bold text-[#FAFAF9] mt-3 mb-2">{line.slice(3)}</h3>); i++; continue }

    // Blockquotes
    if (line.startsWith("> ")) {
      elements.push(<blockquote key={i} className="border-l-2 border-[#8B5CF6]/30 pl-3 py-1 my-2 text-[13px] text-[#A1A1AA] italic">{line.slice(2)}</blockquote>)
      i++; continue
    }

    // List items
    if (line.match(/^\d+\.\s/)) {
      elements.push(<p key={i} className="text-[13px] text-[#FAFAF9] leading-relaxed pl-2 my-1">{formatInline(line)}</p>)
      i++; continue
    }
    if (line.startsWith("- ")) {
      elements.push(<p key={i} className="text-[13px] text-[#FAFAF9] leading-relaxed pl-2 my-1">⬢ {formatInline(line.slice(2))}</p>)
      i++; continue
    }

    // Paragraphs
    if (line.trim()) {
      elements.push(<p key={i} className="text-[13px] text-[#FAFAF9] leading-relaxed my-1.5">{formatInline(line)}</p>)
    } else {
      elements.push(<div key={i} className="h-1" />)
    }
    i++
  }

  return <div>{elements}</div>
}

function formatInline(text) {
  // Bold, italic, code
  const parts = []
  let remaining = text
  let key = 0
  const regex = /\*\*(.+?)\*\*|`(.+?)`|\*(.+?)\*/g
  let lastIdx = 0
  let match
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) parts.push(<span key={key++}>{text.slice(lastIdx, match.index)}</span>)
    if (match[1]) parts.push(<strong key={key++} className="text-[#FAFAF9] font-semibold">{match[1]}</strong>)
    else if (match[2]) parts.push(<code key={key++} className="text-[#8B5CF6] bg-[rgba(139,92,246,0.08)] px-1 rounded text-[12px]">{match[2]}</code>)
    else if (match[3]) parts.push(<em key={key++} className="text-[#A1A1AA]">{match[3]}</em>)
    lastIdx = match.index + match[0].length
  }
  if (lastIdx < text.length) parts.push(<span key={key++}>{text.slice(lastIdx)}</span>)
  return parts.length ? parts : text
}

// ������ Main Component ������
export default function EscalateGPT() {
  const [conversations, setConversations] = useState([{ id: 1, title: "New conversation", messages: [], pinned: false, createdAt: new Date() }])
  const [activeConvId, setActiveConvId] = useState(1)
  const [input, setInput] = useState("")
  const [persona, setPersona] = useState(PERSONAS[0])
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamPhase, setStreamPhase] = useState("")
  const [showPersonas, setShowPersonas] = useState(false)
  const [showPromptLib, setShowPromptLib] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [convSearch, setConvSearch] = useState("")
  const [editingConvId, setEditingConvId] = useState(null)
  const [editTitle, setEditTitle] = useState("")
  const inputRef = useRef(null)
  const messagesEndRef = useRef(null)

  const activeConv = conversations.find(c => c.id === activeConvId)
  const messages = activeConv?.messages || []

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [])

  useEffect(() => { scrollToBottom() }, [messages.length, scrollToBottom])

  useEffect(() => {
    const handler = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return
      if (e.altKey && e.key >= "0" && e.key <= "9") {
        e.preventDefault()
        const p = PERSONAS.find(p => p.shortcut === e.key)
        if (p) setPersona(p)
      }
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "L") { e.preventDefault(); setShowPromptLib(prev => !prev) }
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "S") { e.preventDefault(); setSidebarOpen(prev => !prev) }
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [])

  const newConversation = () => {
    const id = Date.now()
    setConversations(prev => [{ id, title: "New conversation", messages: [], pinned: false, createdAt: new Date() }, ...prev])
    setActiveConvId(id)
  }

  const deleteConversation = (id) => {
    setConversations(prev => prev.filter(c => c.id !== id))
    if (activeConvId === id) {
      const remaining = conversations.filter(c => c.id !== id)
      setActiveConvId(remaining[0]?.id || null)
    }
  }

  const togglePin = (id) => {
    setConversations(prev => prev.map(c => c.id === id ? { ...c, pinned: !c.pinned } : c))
  }

  const renameConversation = (id, title) => {
    setConversations(prev => prev.map(c => c.id === id ? { ...c, title } : c))
    setEditingConvId(null)
  }

  const sendMessage = async (text) => {
    if (!text.trim() || isStreaming) return
    const userMsg = { role: "user", content: text, timestamp: new Date() }
    setConversations(prev => prev.map(c =>
      c.id === activeConvId
        ? { ...c, messages: [...c.messages, userMsg], title: c.messages.length === 0 ? text.slice(0, 50) : c.title }
        : c
    ))
    setInput("")
    setIsStreaming(true)
    setStreamPhase("planning")
    await new Promise(r => setTimeout(r, 600))
    setStreamPhase("executing")
    const response = generateAIResponse(text, persona.id)
    await new Promise(r => setTimeout(r, 800))
    setStreamPhase("generating")
    await new Promise(r => setTimeout(r, 500))
    const assistantMsg = {
      role: "assistant", content: response.content, agentChain: response.agentChain,
      agentExecutions: response.agentExecutions, citations: response.citations,
      followUps: response.followUps, confidence: response.confidence,
      persona: persona.id, timestamp: new Date(),
    }
    setConversations(prev => prev.map(c => {
      if (c.id !== activeConvId) return c
      const last = c.messages[c.messages.length - 1]
      if (last?.role === "assistant" && last.content === response.content) return c
      return { ...c, messages: [...c.messages, assistantMsg] }
    }))
    setIsStreaming(false)
    setStreamPhase("")
  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input) }
  }

  const copyMessage = (content) => { navigator.clipboard.writeText(content) }

  const filteredConversations = conversations
    .filter(c => !convSearch || c.title.toLowerCase().includes(convSearch.toLowerCase()))
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.createdAt - a.createdAt)

  const PersonaIcon = persona.icon

  return (
    <div className="flex h-[calc(100vh-56px)] overflow-hidden">

      {/* ���� Sidebar � Conversation History ���� */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="flex flex-col shrink-0 overflow-hidden"
            style={{ background: '#09090B', borderRight: '1px solid rgba(255,255,255,0.04)' }}
          >
            <div className="p-3 space-y-2.5">
              <button onClick={newConversation}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[13px] font-semibold text-white transition-all hover:scale-[1.01] active:scale-[0.99]"
                style={{ background: 'linear-gradient(135deg, #8B5CF6, #7C3AED)', boxShadow: '0 2px 12px rgba(139,92,246,0.2)' }}>
                <Plus size={14} strokeWidth={2.5} /> New Chat
              </button>
              <div className="relative">
                <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#52525B]" />
                <input value={convSearch} onChange={e => setConvSearch(e.target.value)} placeholder="Search chats..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl text-[12px] text-[#FAFAF9] placeholder:text-[#52525B] outline-none transition-all"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }} />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-0.5">
              {filteredConversations.map(conv => (
                <div key={conv.id} onClick={() => setActiveConvId(conv.id)}
                  className={`group flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer text-[13px] transition-all duration-150 ${
                    conv.id === activeConvId ? "text-[#8B5CF6]" : "text-[#A1A1AA] hover:text-[#FAFAF9]"
                  }`}
                  style={conv.id === activeConvId ? { background: 'rgba(139,92,246,0.06)' } : {}}>
                  {conv.pinned && <Pin size={10} className="text-[#8B5CF6] shrink-0" />}
                  {editingConvId === conv.id ? (
                    <input autoFocus value={editTitle} onChange={e => setEditTitle(e.target.value)}
                      onBlur={() => renameConversation(conv.id, editTitle)}
                      onKeyDown={e => e.key === "Enter" && renameConversation(conv.id, editTitle)}
                      className="flex-1 bg-transparent text-[13px] outline-none" style={{ borderBottom: '1px solid rgba(139,92,246,0.3)' }}
                      onClick={e => e.stopPropagation()} />
                  ) : (
                    <span className="flex-1 truncate">{conv.title}</span>
                  )}
                  <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                    <button onClick={e => { e.stopPropagation(); setEditingConvId(conv.id); setEditTitle(conv.title) }} className="p-1 hover:text-[#FAFAF9] rounded"><Edit3 size={10} /></button>
                    <button onClick={e => { e.stopPropagation(); togglePin(conv.id) }} className="p-1 hover:text-[#FAFAF9] rounded">{conv.pinned ? <PinOff size={10} /> : <Pin size={10} />}</button>
                    {conversations.length > 1 && <button onClick={e => { e.stopPropagation(); deleteConversation(conv.id) }} className="p-1 hover:text-red-400 rounded"><Trash2 size={10} /></button>}
                  </div>
                </div>
              ))}
            </div>

            {/* Sidebar footer */}
            <div className="p-3 text-[10px] text-[#52525B] space-y-1.5" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6]" style={{ boxShadow: '0 0 6px rgba(139,92,246,0.5)', animation: 'violetPulse 2s ease-in-out infinite' }} />
                <span>EscalateGPT · 12 agents active</span>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowShortcuts(true)} className="hover:text-[#A1A1AA] flex items-center gap-1"><Keyboard size={9} /> Shortcuts</button>
                <button onClick={() => setShowPromptLib(true)} className="hover:text-[#A1A1AA] flex items-center gap-1"><BookOpen size={9} /> Prompts</button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ���� Main Chat Area ���� */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Chat Header Bar */}
        <div className="flex items-center justify-between px-5 py-3 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-[#52525B] hover:text-[#FAFAF9] p-1.5 rounded-lg transition-colors hover:bg-[rgba(255,255,255,0.03)]">
              <MessageSquare size={16} />
            </button>

            {/* Persona Selector */}
            <div className="relative">
              <button onClick={() => setShowPersonas(!showPersonas)}
                className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-[13px] font-medium transition-all duration-200"
                style={{ color: persona.color, background: `${persona.color}08`, border: `1px solid ${persona.color}18` }}>
                <PersonaIcon size={14} />
                <span>{persona.name}</span>
                <ChevronDown size={11} className="opacity-50" />
              </button>

              <AnimatePresence>
                {showPersonas && (
                  <motion.div initial={{ opacity: 0, y: -4, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 mt-2 w-80 rounded-2xl z-50 py-2 max-h-[420px] overflow-y-auto"
                    style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 24px 80px rgba(0,0,0,0.5)' }}
                    onClick={e => e.stopPropagation()}>
                    <div className="px-3 pb-2 mb-1" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <span className="text-[10px] uppercase tracking-[0.1em] text-[#52525B] font-semibold">Select Persona</span>
                    </div>
                    {PERSONAS.map(p => {
                      const PIcon = p.icon
                      return (
                        <button key={p.id} onClick={() => { setPersona(p); setShowPersonas(false) }}
                          className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left transition-all duration-150 ${persona.id === p.id ? "" : "hover:bg-[rgba(255,255,255,0.02)]"}`}
                          style={persona.id === p.id ? { background: `${p.color}08` } : {}}>
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${p.color}12`, border: `1px solid ${p.color}20` }}>
                            <PIcon size={14} style={{ color: p.color }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[13px] text-[#FAFAF9] font-medium">{p.name}</div>
                            <div className="text-[11px] text-[#52525B] truncate">{p.description}</div>
                          </div>
                          {p.shortcut && <kbd className="text-[9px] text-[#52525B] font-mono px-1.5 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>Alt+{p.shortcut}</kbd>}
                        </button>
                      )
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-[11px] text-[#52525B]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" style={{ boxShadow: '0 0 6px rgba(34,197,94,0.5)' }} />
              <span>12 agents</span>
            </div>
            <button onClick={() => setShowPromptLib(true)} className="p-2 text-[#52525B] hover:text-[#FAFAF9] rounded-xl transition-colors hover:bg-[rgba(255,255,255,0.03)]" title="Prompt Library">
              <BookOpen size={15} />
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            /* ���� Welcome Screen ���� */
            <div className="flex items-center justify-center min-h-full p-8">
              <div className="max-w-2xl w-full text-center">
                {/* Hero icon */}
                <div className="relative w-20 h-20 rounded-3xl mx-auto mb-8 flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.12), rgba(124,58,237,0.06))', border: '1px solid rgba(139,92,246,0.2)', boxShadow: '0 0 60px rgba(139,92,246,0.12), 0 0 120px rgba(139,92,246,0.04)' }}>
                  <Sparkles size={32} className="text-[#8B5CF6]" />
                  <div className="absolute inset-0 rounded-3xl" style={{ background: 'radial-gradient(circle at 50% 50%, rgba(139,92,246,0.08), transparent 70%)', animation: 'violetPulse 3s ease-in-out infinite' }} />
                </div>

                <h1 className="text-[36px] font-extrabold text-[#FAFAF9] tracking-[-0.04em] mb-3">
                  Escalate<span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(135deg, #8B5CF6, #A78BFA, #7C3AED)' }}>GPT</span>
                </h1>
                <p className="text-[15px] text-[#A1A1AA] mb-10 max-w-lg mx-auto leading-relaxed">
                  AI-powered dispute intelligence with 12 specialized agents, regulatory databases, and real-time case analysis.
                </p>

                {/* Quick Actions � pill buttons */}
                <div className="flex gap-2.5 justify-center mb-10 flex-wrap">
                  {QUICK_ACTIONS.map(action => {
                    const aPersona = PERSONAS.find(p => p.id === action.persona)
                    const Icon = aPersona?.icon || Sparkles
                    return (
                      <button key={action.label}
                        onClick={() => { setPersona(aPersona || PERSONAS[0]); setInput(action.prompt); inputRef.current?.focus() }}
                        className="group flex items-center gap-2 px-5 py-2.5 rounded-xl text-[12px] font-medium transition-all duration-300 hover:scale-[1.03]"
                        style={{ background: 'rgba(139,92,246,0.04)', border: '1px solid rgba(139,92,246,0.12)', color: '#A1A1AA' }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(139,92,246,0.10)'; e.currentTarget.style.borderColor = 'rgba(139,92,246,0.25)'; e.currentTarget.style.color = '#FAFAF9'; e.currentTarget.style.boxShadow = '0 0 20px rgba(139,92,246,0.08)' }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(139,92,246,0.04)'; e.currentTarget.style.borderColor = 'rgba(139,92,246,0.12)'; e.currentTarget.style.color = '#A1A1AA'; e.currentTarget.style.boxShadow = 'none' }}>
                        <Icon size={13} className="text-[#8B5CF6] opacity-60 group-hover:opacity-100 transition-opacity" />
                        {action.label}
                      </button>
                    )
                  })}
                </div>

                {/* Suggested Queries Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left mb-10">
                  {SUGGESTED_QUERIES.map((q, i) => (
                    <button key={i} onClick={() => sendMessage(q)}
                      className="group relative px-4 py-4 rounded-2xl text-[12px] text-[#71717A] hover:text-[#FAFAF9] leading-snug transition-all duration-300 text-left overflow-hidden"
                      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(139,92,246,0.18)'; e.currentTarget.style.background = 'rgba(139,92,246,0.04)'; e.currentTarget.style.boxShadow = '0 0 24px rgba(139,92,246,0.06)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.04)'; e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)' }}>
                      <span className="absolute top-3 right-3 text-[9px] font-mono text-[#3F3F46] group-hover:text-[#8B5CF6]/50 transition-colors">{String(i + 1).padStart(2, '0')}</span>
                      {q}
                    </button>
                  ))}
                </div>

                {/* Data Sources */}
                <div className="flex items-center justify-center gap-1 flex-wrap">
                  {DATA_SOURCES.map((ds, i) => (
                    <span key={ds.name} className="text-[10px] text-[#3F3F46] flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-mono transition-colors hover:text-[#52525B]"
                      style={{ background: 'rgba(255,255,255,0.015)' }}>
                      <span className="opacity-60">{ds.icon}</span> {ds.name}
                      <span className="text-[#2A2A2E]">{ds.count}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* ���� Conversation Messages ���� */
            <div className="max-w-3xl mx-auto px-5 py-8 space-y-8">
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-3.5 ${msg.role === "user" ? "justify-end" : ""}`}>
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center mt-1"
                      style={{ background: `${(PERSONAS.find(p => p.id === msg.persona) || persona).color}10`, border: `1px solid ${(PERSONAS.find(p => p.id === msg.persona) || persona).color}20` }}>
                      <Sparkles size={13} style={{ color: (PERSONAS.find(p => p.id === msg.persona) || persona).color }} />
                    </div>
                  )}

                  <div className={`max-w-[85%] ${msg.role === "user" ? "order-1" : ""}`}>
                    {msg.role === "user" ? (
                      <div className="rounded-2xl rounded-tr-md px-5 py-3.5"
                        style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.12)' }}>
                        <p className="text-[14px] text-[#FAFAF9] leading-relaxed">{msg.content}</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {/* Agent Chain */}
                        {msg.agentChain && (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {msg.agentChain.map((agent, j) => {
                              const exec = msg.agentExecutions?.find(e => e.agent === agent)
                              return (
                                <span key={j} className="inline-flex items-center gap-1 px-2 py-[3px] rounded-lg text-[10px] font-medium"
                                  style={{
                                    background: exec?.status === "done" ? "rgba(34,197,94,0.06)" : "rgba(255,255,255,0.02)",
                                    color: exec?.status === "done" ? "#22c55e" : "#52525B",
                                    border: `1px solid ${exec?.status === "done" ? "rgba(34,197,94,0.12)" : "rgba(255,255,255,0.04)"}`
                                  }}>
                                  {exec?.status === "done" ? <CheckCircle size={8} /> : <Loader2 size={8} className="animate-spin" />}
                                  {agent}
                                  {exec?.latency_ms && <span className="text-[#3F3F46] ml-0.5">{(exec.latency_ms/1000).toFixed(1)}s</span>}
                                </span>
                              )
                            })}
                          </div>
                        )}

                        {/* Response Content */}
                        <div className="rounded-2xl rounded-tl-md px-5 py-4"
                          style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.04)' }}>
                          <RenderMarkdown text={msg.content} />

                          {msg.citations?.length > 0 && (
                            <div className="mt-4 pt-3 flex gap-2 flex-wrap" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                              {msg.citations.map((c, ci) => (
                                <span key={ci} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-mono"
                                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', color: '#52525B' }}>
                                  <Scale size={9} className="text-[#8B5CF6] opacity-50" /> {c.source} &mdash; {c.ref}
                                </span>
                              ))}
                            </div>
                          )}

                          {msg.confidence && (
                            <div className="mt-3 flex items-center gap-2 text-[11px] text-[#52525B]">
                              <CheckCircle size={10} className="text-[#8B5CF6]" />
                              {Math.round(msg.confidence * 100)}% confident
                            </div>
                          )}
                        </div>

                        {/* Follow-ups */}
                        {msg.followUps?.length > 0 && (
                          <div className="flex gap-2 flex-wrap">
                            {msg.followUps.map((f, fi) => (
                              <button key={fi} onClick={() => sendMessage(f)}
                                className="px-3 py-1.5 rounded-xl text-[11px] text-[#52525B] hover:text-[#A1A1AA] transition-all duration-200"
                                style={{ border: '1px solid rgba(255,255,255,0.04)' }}
                                onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(139,92,246,0.15)'}
                                onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.04)'}>
                                {f}
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Action bar */}
                        <div className="flex items-center gap-0.5">
                          <button onClick={() => copyMessage(msg.content)} className="p-1.5 text-[#3F3F46] hover:text-[#A1A1AA] rounded-lg transition-colors" title="Copy"><Copy size={12} /></button>
                          <button className="p-1.5 text-[#3F3F46] hover:text-[#A1A1AA] rounded-lg transition-colors" title="Like"><ThumbsUp size={12} /></button>
                          <button className="p-1.5 text-[#3F3F46] hover:text-[#A1A1AA] rounded-lg transition-colors" title="Dislike"><ThumbsDown size={12} /></button>
                          <button onClick={() => sendMessage(messages[i - 1]?.content || "")} className="p-1.5 text-[#3F3F46] hover:text-[#A1A1AA] rounded-lg transition-colors" title="Regenerate"><RefreshCw size={12} /></button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Streaming */}
              {isStreaming && (
                <div className="flex gap-3.5">
                  <div className="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center mt-1"
                    style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.15)' }}>
                    <Sparkles size={13} className="text-[#8B5CF6] animate-pulse" />
                  </div>
                  <div className="rounded-2xl rounded-tl-md px-5 py-4" style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.04)' }}>
                    <div className="flex items-center gap-2.5 text-[13px] text-[#A1A1AA]">
                      <Loader2 size={14} className="animate-spin text-[#8B5CF6]" />
                      {streamPhase === "planning" && "Planning agent chain..."}
                      {streamPhase === "executing" && "Executing agents..."}
                      {streamPhase === "generating" && "Generating response..."}
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* ���� Input Area ���� */}
        <div className="p-4 shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
          <div className="max-w-3xl mx-auto">
            <div className="relative rounded-2xl transition-all duration-200"
              style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)' }}
              onFocus={e => e.currentTarget.style.borderColor = 'rgba(139,92,246,0.2)'}
              onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'}>
              <textarea ref={inputRef} value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown}
                placeholder={`Ask ${persona.name}...`} rows={1}
                className="w-full resize-none bg-transparent text-[14px] text-[#FAFAF9] px-5 py-3.5 pr-24 outline-none placeholder:text-[#52525B] max-h-36"
                style={{ minHeight: 48 }} />
              <div className="absolute right-2 bottom-2 flex items-center gap-1">
                <button onClick={() => setShowPromptLib(true)} className="p-2 text-[#52525B] hover:text-[#A1A1AA] rounded-lg transition-colors">
                  <BookOpen size={15} />
                </button>
                <button onClick={() => sendMessage(input)} disabled={!input.trim() || isStreaming}
                  className="p-2.5 rounded-xl text-white disabled:opacity-20 transition-all hover:scale-[1.05] active:scale-[0.95]"
                  style={{ background: 'linear-gradient(135deg, #8B5CF6, #7C3AED)' }}>
                  <Send size={14} />
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between mt-2 px-1 text-[10px] text-[#3F3F46]">
              <span>Shift+Enter for new line · <button onClick={() => setShowShortcuts(true)} className="underline hover:text-[#52525B]">Shortcuts</button></span>
              <span className="font-mono">{persona.name} · 12 agents</span>
            </div>
          </div>
        </div>
      </div>

      {/* ���� Prompt Library Modal ���� */}
      <AnimatePresence>
        {showPromptLib && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center" onClick={() => setShowPromptLib(false)}>
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.96, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              className="relative max-w-2xl w-full mx-4 max-h-[70vh] overflow-y-auto rounded-2xl"
              style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 32px 80px rgba(0,0,0,0.6)' }}
              onClick={e => e.stopPropagation()}>
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-[18px] font-bold text-[#FAFAF9] tracking-[-0.02em]">Prompt Library</h3>
                    <p className="text-[12px] text-[#52525B] mt-0.5">{PROMPT_LIBRARY.reduce((s, c) => s + c.prompts.length, 0)} prompts across {PROMPT_LIBRARY.length} categories</p>
                  </div>
                  <button onClick={() => setShowPromptLib(false)} className="text-[#52525B] hover:text-[#FAFAF9] p-1 rounded-lg transition-colors"><X size={18} /></button>
                </div>
                <div className="space-y-6">
                  {PROMPT_LIBRARY.map(cat => (
                    <div key={cat.category}>
                      <h4 className="text-[11px] uppercase tracking-[0.08em] text-[#52525B] font-semibold mb-2.5">{cat.category}</h4>
                      <div className="space-y-1">
                        {cat.prompts.map((prompt, i) => (
                          <button key={i}
                            onClick={() => { setInput(prompt); setShowPromptLib(false); inputRef.current?.focus() }}
                            className="w-full text-left px-4 py-3 rounded-xl text-[13px] text-[#A1A1AA] hover:text-[#FAFAF9] transition-all duration-150"
                            style={{ border: '1px solid transparent' }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(139,92,246,0.04)'; e.currentTarget.style.borderColor = 'rgba(139,92,246,0.08)' }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent' }}>
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ���� Keyboard Shortcuts Modal ���� */}
      <AnimatePresence>
        {showShortcuts && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center" onClick={() => setShowShortcuts(false)}>
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
              className="relative max-w-sm w-full mx-4 rounded-2xl"
              style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 32px 80px rgba(0,0,0,0.6)' }}
              onClick={e => e.stopPropagation()}>
              <div className="p-6">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-[16px] font-bold text-[#FAFAF9]">Shortcuts</h3>
                  <button onClick={() => setShowShortcuts(false)} className="text-[#52525B] hover:text-[#FAFAF9]"><X size={18} /></button>
                </div>
                <div className="space-y-2">
                  {[
                    ["Enter", "Send message"], ["Shift+Enter", "New line"], ["Ctrl+Shift+S", "Toggle sidebar"],
                    ["Ctrl+Shift+L", "Prompt library"], ["Alt+1-9", "Switch persona"], ["Ctrl+K", "Command palette"], ["Esc", "Close dialogs"],
                  ].map(([key, desc]) => (
                    <div key={key} className="flex items-center justify-between py-2">
                      <span className="text-[13px] text-[#A1A1AA]">{desc}</span>
                      <kbd className="px-2 py-0.5 rounded-lg text-[11px] font-mono text-[#A1A1AA]"
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>{key}</kbd>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
