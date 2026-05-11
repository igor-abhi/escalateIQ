export const demoScenarios = [
  {
    id: "demo-1",
    title: "The Ticking Time Bomb",
    subtitle: "Health · India · Legal Threat Received",
    description: "Health claim for ₹8.5L, SLA breached by 22 days, lawyer explicitly mentioned, 52 days elapsed. Classic high-risk pattern.",
    expectedOutcome: "CRITICAL · 82% probability · Escalation within 7 days",
    expectedRiskLevel: "CRITICAL",
    demonstrates: ["All 4 AI tools", "Legal threat detection", "SLA breach compounding", "Full orchestration"],
    caseId: "INS-2026-00847",
    badge: "Most Common Pattern"
  },
  {
    id: "demo-2",
    title: "The Silent Escalator",
    subtitle: "Motor · India · No Explicit Threat",
    description: "Motor claim ₹2.2L, customer has gone silent for 12 days after 2nd rejection. No explicit legal language — but behavioural signals are alarming.",
    expectedOutcome: "HIGH · 67% probability · Escalation within 14–21 days",
    expectedRiskLevel: "HIGH",
    demonstrates: ["Silence as risk signal", "Behavioural pattern detection", "Early intervention window"],
    caseId: "INS-2026-01124",
    badge: "Hardest to Detect"
  },
  {
    id: "demo-3",
    title: "The Early Save",
    subtitle: "Property · India · Cooperative Customer",
    description: "Property claim ₹4.5L, Day 18, customer mildly frustrated but still cooperative. The golden window for intervention.",
    expectedOutcome: "MEDIUM · 38% probability · Resolvable before Stage 3",
    expectedRiskLevel: "MEDIUM",
    demonstrates: ["Green path outcome", "Early intervention playbook", "Cost of inaction vs intervention"],
    caseId: "INS-2026-00983",
    badge: "Best ROI Scenario"
  },
  {
    id: "demo-4",
    title: "The Nuclear Verdict Risk",
    subtitle: "Commercial Liability · USA · Litigation Counsel Engaged",
    description: "US commercial liability $450K, litigation counsel formally engaged, 3 rejections, social inflation exposure — the most expensive pattern in the portfolio.",
    expectedOutcome: "CRITICAL · 91% probability · Filing within 5 days",
    expectedRiskLevel: "CRITICAL",
    demonstrates: ["Cross-jurisdiction capability", "US social inflation detection", "Nuclear verdict exposure modelling"],
    caseId: "INS-2026-US-0412",
    badge: "Highest Financial Exposure"
  },
  {
    id: "demo-5",
    title: "The Arbitration Trigger",
    subtitle: "Commercial Property · UK · Arbitration Act 2025",
    description: "UK commercial property £180K, 4 prior disputes, formal Arbitration Act 2025 notice served, 14-day countdown started.",
    expectedOutcome: "CRITICAL · 87% probability · Arbitration within 14 days",
    expectedRiskLevel: "CRITICAL",
    demonstrates: ["UK regulatory compliance", "Arbitration Act 2025 deadline engine", "Repeat-claimant behavioural model"],
    caseId: "INS-2026-UK-0089",
    badge: "Regulatory Complexity"
  }
]
