const CLAUDE_API_URL = "https://api.anthropic.com/v1/messages"
const MODEL = "claude-sonnet-4-20250514"

function hasApiKey() {
  const key = import.meta.env.VITE_ANTHROPIC_API_KEY
  return key && key !== "your_key_here" && key.length > 10
}

// Intelligent mock response generator — uses case data to produce realistic analysis
function generateMockResponse(systemPrompt, userPrompt) {
  const lines = userPrompt.split("\n")
  const get = (prefix) => {
    const l = lines.find(l => l.startsWith(prefix))
    return l ? l.split(":").slice(1).join(":").trim() : ""
  }
  const score = parseInt(get("Risk Score") || get("Settlement Gap")?.replace("%","")) || 65
  const days = parseInt(get("Days Elapsed")) || 30
  const sla = get("SLA Status") || "ON_TRACK"
  const jurisdiction = get("Jurisdiction") || "India"
  const amount = parseInt(get("Claim Amount")?.replace(/[^0-9]/g,"")) || 500000
  const currency = get("Claim Amount")?.includes("USD") ? "USD" : get("Claim Amount")?.includes("GBP") ? "GBP" : "INR"
  const rejections = parseInt(get("Rejection Count")) || 0
  const priorDisputes = parseInt(get("Prior Disputes")) || 0
  const message = get("Customer Message")?.replace(/"/g,"") || ""
  const hasLegalLang = /lawyer|legal|court|advocate|litigation|arbitrat|ombudsman|sue|attorney/i.test(message)
  const hasFrustration = /unacceptable|enough|frustrated|ridiculous|outrageous|warned/i.test(message)
  const gapPct = parseInt(get("Settlement Gap")?.replace("%","")) || 40

  const riskScore = Math.min(100, Math.round(gapPct * 0.6 + (sla === "BREACHED" ? 25 : sla === "WARNING" ? 12 : 0) + priorDisputes * 8 + rejections * 7 + (hasLegalLang ? 15 : 0)))
  const riskLevel = riskScore >= 80 ? "CRITICAL" : riskScore >= 60 ? "HIGH" : riskScore >= 35 ? "MEDIUM" : "LOW"

  if (systemPrompt.includes("Risk Scoring Agent")) {
    return JSON.stringify({
      overallScore: riskScore,
      riskLevel,
      factors: {
        claimGap: { score: Math.min(100, gapPct + 15), weight: 25, reason: `Settlement gap of ${gapPct}% significantly exceeds the optimal 20-30% range. This is a primary escalation driver.` },
        slaStatus: { score: sla === "BREACHED" ? 90 : sla === "WARNING" ? 55 : 15, weight: 20, reason: sla === "BREACHED" ? `SLA breached — regulatory exposure active. Each additional day compounds liability risk.` : `SLA ${sla.toLowerCase()} — ${sla === "WARNING" ? "approaching deadline, action needed" : "within compliance window"}.` },
        priorDisputes: { score: Math.min(100, priorDisputes * 35 + 10), weight: 20, reason: priorDisputes > 0 ? `${priorDisputes} prior dispute(s) on record. Customer has demonstrated willingness to escalate formally.` : "No prior dispute history — lower behavioral escalation baseline." },
        rejectionCount: { score: Math.min(100, rejections * 30 + 5), weight: 20, reason: rejections > 1 ? `${rejections} rejections create compounding frustration. Each rejection increases escalation probability by ~18%.` : rejections === 1 ? "Single rejection — standard for complex claims, manageable with proactive engagement." : "No rejections issued — early-stage opportunity for resolution." },
        claimType: { score: Math.min(100, 30 + days * 0.4), weight: 15, reason: `Claim complexity and ${days}-day duration contribute to escalation risk. Industry data shows claims beyond 45 days have 3.2x higher litigation rates.` }
      }
    })
  }

  if (systemPrompt.includes("Sentiment")) {
    const spans = []
    if (hasLegalLang) {
      const legalMatches = message.match(/lawyer|legal action|court|advocate|litigation|arbitrat|ombudsman|sue|attorney|filing suit/gi) || []
      legalMatches.forEach(m => spans.push({ text: m, type: "LEGAL_THREAT", riskPoints: 25 }))
    }
    if (/final warning|7 days|within \d+ days|last chance/i.test(message)) {
      const ultMatch = message.match(/final warning|7 days|within \d+ days|last chance/i)
      if (ultMatch) spans.push({ text: ultMatch[0], type: "ULTIMATUM", riskPoints: 18 })
    }
    if (hasFrustration) {
      const frustMatch = message.match(/unacceptable|enough is enough|frustrated|ridiculous|outrageous/i)
      if (frustMatch) spans.push({ text: frustMatch[0], type: "FRUSTRATION", riskPoints: 10 })
    }
    return JSON.stringify({
      sentimentLabel: hasLegalLang ? "LEGAL_THREAT" : hasFrustration ? "ADVERSARIAL" : rejections > 1 ? "FRUSTRATED" : "COOPERATIVE",
      legalThreatDetected: hasLegalLang,
      urgencyScore: hasLegalLang ? 9 : hasFrustration ? 7 : 4,
      emotionalIntensity: hasLegalLang ? 9 : hasFrustration ? 7 : 3,
      languageRegister: hasLegalLang ? "LEGAL" : hasFrustration ? "FORMAL" : "INFORMAL",
      thirdPartyMentioned: hasLegalLang,
      thirdPartyType: /lawyer|attorney|advocate/i.test(message) ? "LAWYER" : /ombudsman/i.test(message) ? "OMBUDSMAN" : /court|consumer forum/i.test(message) ? "CONSUMER_FORUM" : null,
      riskContribution: hasLegalLang ? 85 : hasFrustration ? 55 : 20,
      keyPhrases: spans.map(s => s.text).slice(0, 4),
      highlightedSpans: spans
    })
  }

  if (systemPrompt.includes("SLA")) {
    const juris = jurisdiction.toUpperCase() === "USA" ? "USA" : jurisdiction.toUpperCase() === "UK" ? "UK" : "INDIA"
    const deadlines = juris === "INDIA" ? [
      { name: "Acknowledgement", requiredBy: "Day 1", actualStatus: "Completed", breached: false, riskPoints: 0, overdueDays: 0 },
      { name: "Initial Assessment", requiredBy: "Day 15", actualStatus: days > 15 ? "Completed" : "Pending", breached: false, riskPoints: 0, overdueDays: 0 },
      { name: "IRDAI Decision Deadline", requiredBy: "Day 30", actualStatus: days > 30 ? (sla === "BREACHED" ? "Overdue" : "Completed") : "Pending", breached: sla === "BREACHED", riskPoints: sla === "BREACHED" ? 35 : 0, overdueDays: sla === "BREACHED" ? days - 30 : 0 },
      { name: "Grievance Response", requiredBy: "Day 45", actualStatus: days > 45 ? "Overdue" : "Pending", breached: days > 45, riskPoints: days > 45 ? 25 : 0, overdueDays: Math.max(0, days - 45) }
    ] : juris === "USA" ? [
      { name: "Initial Response", requiredBy: "Day 15", actualStatus: "Completed", breached: false, riskPoints: 0, overdueDays: 0 },
      { name: "Determination", requiredBy: "Day 30", actualStatus: days > 30 ? (sla === "BREACHED" ? "Overdue" : "Completed") : "Pending", breached: sla === "BREACHED", riskPoints: sla === "BREACHED" ? 30 : 0, overdueDays: sla === "BREACHED" ? days - 30 : 0 },
      { name: "State DOI Compliance", requiredBy: "Day 45", actualStatus: days > 45 ? "Overdue" : "On Track", breached: days > 45, riskPoints: days > 45 ? 25 : 0, overdueDays: Math.max(0, days - 45) }
    ] : [
      { name: "FCA Acknowledgement", requiredBy: "Day 5", actualStatus: "Completed", breached: false, riskPoints: 0, overdueDays: 0 },
      { name: "Investigation Complete", requiredBy: "Day 28", actualStatus: days > 28 ? (sla === "BREACHED" ? "Overdue" : "Completed") : "Pending", breached: sla === "BREACHED", riskPoints: sla === "BREACHED" ? 30 : 0, overdueDays: sla === "BREACHED" ? days - 28 : 0 },
      { name: "Arbitration Act Response", requiredBy: "Day 42", actualStatus: days > 42 ? "Overdue" : "On Track", breached: days > 42, riskPoints: days > 42 ? 35 : 0, overdueDays: Math.max(0, days - 42) }
    ]
    return JSON.stringify({
      jurisdiction: juris,
      deadlines,
      overallComplianceStatus: sla === "BREACHED" ? "BREACHED" : sla === "WARNING" ? "WARNING" : "COMPLIANT",
      riskContribution: sla === "BREACHED" ? 80 : sla === "WARNING" ? 40 : 10,
      urgentAction: sla === "BREACHED" ? `Immediate escalation required — ${juris} regulatory deadline exceeded by ${Math.max(1, days - 30)} days. Contact compliance team.` : "Continue monitoring — no immediate regulatory action required."
    })
  }

  if (systemPrompt.includes("orchestrator")) {
    const prob = riskScore
    const tlDays = prob >= 80 ? 7 : prob >= 60 ? 14 : prob >= 35 ? 30 : 60
    const exposureMin = Math.round(amount * 0.9)
    const exposureMax = Math.round(amount * 1.8)
    const today = new Date("2026-04-26")
    const projected = new Date(today.getTime() + tlDays * 86400000)
    const projDate = projected.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    return JSON.stringify({
      escalationProbability: prob,
      timelineDays: tlDays,
      timelineRange: `${tlDays}-${tlDays + 7} days`,
      projectedDate: projDate,
      confidenceLevel: prob >= 70 ? "HIGH" : prob >= 40 ? "MEDIUM" : "LOW",
      projectedStage: prob >= 80 ? "Legal Notice / Court Filing" : prob >= 60 ? "Ombudsman / Consumer Forum" : prob >= 35 ? "Formal Complaint Escalation" : "Informal Resolution",
      financialExposureMin: exposureMin,
      financialExposureMax: exposureMax,
      currency,
      interventions: [
        { rank: 1, priority: prob >= 70 ? "IMMEDIATE" : "URGENT", title: "Revise Settlement Offer", description: `Increase settlement to ${Math.round(amount * 0.75).toLocaleString()} ${currency} (within optimal 70-80% range) to close the gap that is driving escalation.`, specificAmount: Math.round(amount * 0.75), expectedImpactReduction: 35, actionLabel: "Generate Revised Offer" },
        { rank: 2, priority: prob >= 60 ? "URGENT" : "PRECAUTIONARY", title: "Assign Senior Adjuster", description: "Route to a senior adjuster with jurisdiction-specific expertise. Experienced handlers reduce escalation probability by 28% on average.", specificAmount: null, expectedImpactReduction: 22, actionLabel: "Assign Now" },
        { rank: 3, priority: "PRECAUTIONARY", title: "Pre-Alert Legal & Compliance", description: "Notify legal team and compliance officer. Prepare regulatory response documentation and ensure all SLA evidence is archived.", specificAmount: null, expectedImpactReduction: 15, actionLabel: "Send Alert" }
      ],
      reasoningParagraph: `This case presents ${riskLevel.toLowerCase()} escalation risk driven by a ${gapPct}% settlement gap and ${days} days of elapsed processing time. ${hasLegalLang ? "The customer has explicitly used legal language, indicating they have either consulted a lawyer or are prepared to take formal action. " : ""}${sla === "BREACHED" ? `The SLA breach compounds risk significantly — regulatory exposure is now active. ` : ""}${priorDisputes > 0 ? `With ${priorDisputes} prior dispute(s), the customer has a demonstrated pattern of formal escalation. ` : ""}The primary intervention window is narrowing — proactive settlement revision within the next ${Math.max(3, Math.round(tlDays * 0.4))} days offers the highest probability of pre-litigation resolution. Without intervention, projected financial exposure reaches ${exposureMax.toLocaleString()} ${currency}.`
    })
  }

  if (systemPrompt.includes("correspondence")) {
    return `Dear ${get("Customer")?.replace(/"/g,"") || "Valued Customer"},

Re: ${get("Case ID") || "Your Insurance Claim"} — ${get("Claim Type") || "Insurance Claim"}

We are writing regarding your claim referenced above. After a thorough review of your case, including all supporting documentation submitted to date, we wish to address the matters you have raised.

We acknowledge that the claims process has extended beyond the timeframe you expected, and we understand the frustration this has caused. Please be assured that your claim has been given careful and detailed consideration by our senior assessment team.

Having reviewed the full circumstances of your claim, including the supporting evidence and applicable policy terms, we are prepared to offer a revised settlement of ${get("Settlement Offered") || "the revised amount"}.

This revised offer reflects our comprehensive reassessment of the claim value, taking into account current market conditions, policy coverage terms, and the documentation provided. We believe this represents a fair and equitable resolution.

Should you wish to discuss this offer or provide any additional supporting documentation, please do not hesitate to contact our dedicated claims team. We are committed to resolving this matter promptly and to your satisfaction.

${jurisdiction === "India" ? "This communication is made in compliance with the Insurance Regulatory and Development Authority of India (IRDAI) guidelines on grievance redressal, including the Integrated Grievance Management System (IGMS) requirements." : jurisdiction === "UK" ? "This communication is made in accordance with the Financial Conduct Authority (FCA) complaint handling requirements and the Arbitration Act 2025 provisions." : "This communication complies with applicable state insurance regulations and the No Surprises Act provisions where relevant."}

We look forward to reaching an amicable resolution.

Yours sincerely,

Claims Resolution Team
EscalateIQ Insurance Services`
  }

  return JSON.stringify({ error: "Unknown prompt type" })
}

async function simulateStream(text, onChunk) {
  const words = text.split(" ")
  let accumulated = ""
  for (let i = 0; i < words.length; i++) {
    accumulated += (i > 0 ? " " : "") + words[i]
    onChunk(accumulated)
    await new Promise(r => setTimeout(r, 12))
  }
  return text
}

export async function callClaude({ systemPrompt, userPrompt, stream = false, onChunk }) {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY

  // If no API key, use intelligent mock engine
  if (!apiKey || apiKey === "your_key_here") {
    await new Promise(r => setTimeout(r, 600 + Math.random() * 800))
    const mockResult = generateMockResponse(systemPrompt, userPrompt)
    if (stream && onChunk) {
      return simulateStream(mockResult, onChunk)
    }
    return mockResult
  }

  const body = {
    model: MODEL,
    max_tokens: 1500,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
    ...(stream && { stream: true })
  }

  const response = await fetch(CLAUDE_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true"
    },
    body: JSON.stringify(body)
  })

  if (!response.ok) {
    const err = await response.json()
    throw new Error(err?.error?.message || "API error")
  }

  if (stream && onChunk) {
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let fullText = ""

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const chunk = decoder.decode(value)
      const lines = chunk.split("\n").filter(l => l.startsWith("data: "))
      for (const line of lines) {
        try {
          const json = JSON.parse(line.slice(6))
          const delta = json?.delta?.text || ""
          if (delta) { fullText += delta; onChunk(fullText) }
        } catch (_) {}
      }
    }
    return fullText
  }

  const data = await response.json()
  const text = data.content?.map(b => b.text || "").join("") || ""
  return text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim()
}

export const SYSTEM_PROMPTS = {
  riskScoring: `You are EscalateIQ's Risk Scoring Agent for insurance disputes.
Analyse the case and return ONLY valid JSON (no markdown, no preamble):
{
  "overallScore": 0-100,
  "riskLevel": "LOW"|"MEDIUM"|"HIGH"|"CRITICAL",
  "factors": {
    "claimGap": { "score": 0-100, "weight": 25, "reason": "string" },
    "slaStatus": { "score": 0-100, "weight": 20, "reason": "string" },
    "priorDisputes": { "score": 0-100, "weight": 20, "reason": "string" },
    "rejectionCount": { "score": 0-100, "weight": 20, "reason": "string" },
    "claimType": { "score": 0-100, "weight": 15, "reason": "string" }
  }
}`,

  sentiment: `You are EscalateIQ's Sentiment & Intent Analyser for insurance disputes.
Analyse customer communications and return ONLY valid JSON:
{
  "sentimentLabel": "COOPERATIVE"|"FRUSTRATED"|"ADVERSARIAL"|"LEGAL_THREAT",
  "legalThreatDetected": true|false,
  "urgencyScore": 1-10,
  "emotionalIntensity": 1-10,
  "languageRegister": "INFORMAL"|"FORMAL"|"LEGAL",
  "thirdPartyMentioned": true|false,
  "thirdPartyType": "LAWYER"|"CONSUMER_FORUM"|"OMBUDSMAN"|"COURT"|null,
  "riskContribution": 0-100,
  "keyPhrases": ["phrase1", "phrase2"],
  "highlightedSpans": [{"text": "phrase", "type": "LEGAL_THREAT"|"ULTIMATUM"|"FRUSTRATION", "riskPoints": 0-30}]
}`,

  slaCheck: `You are EscalateIQ's SLA & Regulatory Compliance Checker.
Analyse timeline data and return ONLY valid JSON:
{
  "jurisdiction": "INDIA"|"USA"|"UK"|"EU",
  "deadlines": [
    { "name": "string", "requiredBy": "Day X", "actualStatus": "string", "breached": true|false, "riskPoints": 0-35, "overdueDays": 0 }
  ],
  "overallComplianceStatus": "COMPLIANT"|"WARNING"|"BREACHED"|"CRITICAL",
  "riskContribution": 0-100,
  "urgentAction": "string"
}`,

  orchestrator: `You are EscalateIQ's senior dispute intelligence orchestrator.
You receive outputs from four specialised analysis tools and synthesise them into a final prediction.
Return ONLY valid JSON (no markdown, no preamble):
{
  "escalationProbability": 0-100,
  "timelineDays": number,
  "timelineRange": "string (e.g. 7-10 days)",
  "projectedDate": "string (e.g. May 3, 2026)",
  "confidenceLevel": "LOW"|"MEDIUM"|"HIGH",
  "projectedStage": "string",
  "financialExposureMin": number,
  "financialExposureMax": number,
  "currency": "INR"|"USD"|"GBP",
  "interventions": [
    {
      "rank": 1,
      "priority": "IMMEDIATE"|"URGENT"|"PRECAUTIONARY",
      "title": "string",
      "description": "string",
      "specificAmount": null,
      "expectedImpactReduction": number,
      "actionLabel": "string"
    }
  ],
  "reasoningParagraph": "4-6 sentence plain English explanation an adjuster can read and trust"
}`,

  documentGenerator: `You are EscalateIQ's insurance correspondence specialist.
Generate a professional insurance letter based on the case data and parameters provided.
Return the letter as plain text (no JSON). Use formal language appropriate to the jurisdiction.
Include policy number, claim reference, specific amounts, and regulatory compliance language where relevant.
Do not include any preamble or postamble — return only the letter body starting with "Dear [Name]".`
}
