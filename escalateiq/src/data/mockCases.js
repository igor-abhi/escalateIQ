export const mockCases = [
  // ── CRITICAL RISK (5 cases) ──────────────────────────────────────────────
  {
    id: "INS-2026-00847",
    customer: { name: "Ramesh Gupta", email: "ramesh.gupta@email.com", phone: "+91 98765 43210", priorDisputes: 1 },
    claimType: "Health Insurance — Hospitalisation",
    claimAmount: 850000, currency: "INR",
    settlementOffered: 320000, settlementAccepted: false, rejectionCount: 2,
    daysElapsed: 52, slaStatus: "BREACHED", slaOverdueDays: 22,
    stage: 4, jurisdiction: "India",
    latestMessage: "I have consulted a lawyer and will take this to the consumer court if not resolved in 7 days. This is my final warning.",
    adjusterNotes: "Customer uncooperative. Claim partially valid but documentation incomplete. Prior forum dispute resolved 2023.",
    riskScore: 82, riskLevel: "CRITICAL",
    createdAt: "2026-03-05T09:00:00Z"
  },
  {
    id: "INS-2026-US-0412",
    customer: { name: "Patricia Hernandez", email: "p.hernandez@legalmail.com", phone: "+1 312 555 0174", priorDisputes: 3 },
    claimType: "Commercial General Liability",
    claimAmount: 450000, currency: "USD",
    settlementOffered: 120000, settlementAccepted: false, rejectionCount: 3,
    daysElapsed: 38, slaStatus: "BREACHED", slaOverdueDays: 8,
    stage: 5, jurisdiction: "USA",
    latestMessage: "Our litigation counsel has reviewed the file and will be filing suit this week if we do not receive a conforming settlement offer. This matter will now be handled exclusively through our attorneys.",
    adjusterNotes: "Complex liability claim. Multiple policy exclusions contested. Customer has litigated previous claims with 2 other carriers.",
    riskScore: 91, riskLevel: "CRITICAL",
    createdAt: "2026-03-18T14:30:00Z"
  },
  {
    id: "INS-2026-01892",
    customer: { name: "Kavitha Nair", email: "kavitha.n@gmail.com", phone: "+91 94456 78901", priorDisputes: 2 },
    claimType: "Health Insurance — Critical Illness",
    claimAmount: 1200000, currency: "INR",
    settlementOffered: 480000, settlementAccepted: false, rejectionCount: 2,
    daysElapsed: 67, slaStatus: "BREACHED", slaOverdueDays: 37,
    stage: 5, jurisdiction: "India",
    latestMessage: "I am filing with the insurance ombudsman tomorrow morning. My advocate has already drafted the petition. I expect a call from your senior management today.",
    adjusterNotes: "Cancer claim. Disputed pre-existing condition clause. Customer is a retired government employee with legal awareness.",
    riskScore: 89, riskLevel: "CRITICAL",
    createdAt: "2026-02-18T08:15:00Z"
  },
  {
    id: "INS-2026-UK-0089",
    customer: { name: "Oliver Pemberton", email: "o.pemberton@pemconsulting.co.uk", phone: "+44 20 7946 0891", priorDisputes: 4 },
    claimType: "Commercial Property — Fire Damage",
    claimAmount: 180000, currency: "GBP",
    settlementOffered: 95000, settlementAccepted: false, rejectionCount: 2,
    daysElapsed: 42, slaStatus: "BREACHED", slaOverdueDays: 12,
    stage: 4, jurisdiction: "UK",
    latestMessage: "We are formally notifying you under the Arbitration Act 2025 of our intent to refer this matter to arbitration within 14 days unless a conforming offer is received.",
    adjusterNotes: "Serial claimant. This is his 4th dispute with different insurers in 6 years. Legal language is precise — likely advised by solicitor.",
    riskScore: 87, riskLevel: "CRITICAL",
    createdAt: "2026-03-13T11:00:00Z"
  },
  {
    id: "INS-2026-02341",
    customer: { name: "Suresh Patel", email: "suresh.patel@textilemill.in", phone: "+91 99871 23456", priorDisputes: 0 },
    claimType: "Property Insurance — Flood Damage",
    claimAmount: 680000, currency: "INR",
    settlementOffered: 210000, settlementAccepted: false, rejectionCount: 3,
    daysElapsed: 58, slaStatus: "BREACHED", slaOverdueDays: 28,
    stage: 4, jurisdiction: "India",
    latestMessage: "Three rejections and 58 days — enough is enough. My business has suffered because of your delays. I will take legal action and contact every consumer protection body available.",
    adjusterNotes: "SME business owner. First-time claimant but very determined. Claim gap is 69%. Flood event is verified but assessment disputed.",
    riskScore: 84, riskLevel: "CRITICAL",
    createdAt: "2026-02-27T10:30:00Z"
  },

  // ── HIGH RISK (6 cases) ──────────────────────────────────────────────────
  {
    id: "INS-2026-01124",
    customer: { name: "Anita Sharma", email: "anita.sharma.88@gmail.com", phone: "+91 87654 32109", priorDisputes: 0 },
    claimType: "Motor Insurance — Total Loss Collision",
    claimAmount: 220000, currency: "INR",
    settlementOffered: 140000, settlementAccepted: false, rejectionCount: 2,
    daysElapsed: 28, slaStatus: "ON_TRACK", slaOverdueDays: 0,
    stage: 3, jurisdiction: "India",
    latestMessage: "This is completely unacceptable. My car has been sitting at the garage for a month and you keep offering me less than the market value. I will not accept this and will take action.",
    adjusterNotes: "Customer is frustrated but has not yet taken formal steps. Valuation dispute — customer claims vehicle was modified.",
    riskScore: 67, riskLevel: "HIGH",
    createdAt: "2026-03-28T09:00:00Z"
  },
  {
    id: "INS-2026-01567",
    customer: { name: "Mohammed Rafiq", email: "m.rafiq@rafiqbuilders.com", phone: "+91 98001 67890", priorDisputes: 1 },
    claimType: "Contractor All Risk — Site Damage",
    claimAmount: 950000, currency: "INR",
    settlementOffered: 420000, settlementAccepted: false, rejectionCount: 1,
    daysElapsed: 34, slaStatus: "WARNING", slaOverdueDays: 4,
    stage: 3, jurisdiction: "India",
    latestMessage: "Your surveyor's assessment is completely wrong and we have a counter-report from a certified engineer. If you do not revise the offer within 10 days I will approach the consumer forum.",
    adjusterNotes: "Counter-survey submitted. Technically complex case. Customer has professional support.",
    riskScore: 72, riskLevel: "HIGH",
    createdAt: "2026-03-22T08:30:00Z"
  },
  {
    id: "INS-2026-01733",
    customer: { name: "Priya Venkataraman", email: "priya.venkat@gmail.com", phone: "+91 91234 56789", priorDisputes: 0 },
    claimType: "Health Insurance — Maternity Complication",
    claimAmount: 380000, currency: "INR",
    settlementOffered: 160000, settlementAccepted: false, rejectionCount: 1,
    daysElapsed: 22, slaStatus: "ON_TRACK", slaOverdueDays: 0,
    stage: 2, jurisdiction: "India",
    latestMessage: "I cannot believe you are denying coverage for a high-risk pregnancy. My husband is researching our legal options and we have spoken to a consumer rights group.",
    adjusterNotes: "Sensitive case. Pre-existing condition clause disputed. Customer has mentioned third-party involvement (consumer rights group).",
    riskScore: 69, riskLevel: "HIGH",
    createdAt: "2026-04-04T11:00:00Z"
  },
  {
    id: "INS-2026-US-0589",
    customer: { name: "David Kowalski", email: "d.kowalski@kowalskiprop.com", phone: "+1 773 555 0288", priorDisputes: 1 },
    claimType: "Property Insurance — Hail Damage",
    claimAmount: 85000, currency: "USD",
    settlementOffered: 38000, settlementAccepted: false, rejectionCount: 2,
    daysElapsed: 45, slaStatus: "BREACHED", slaOverdueDays: 15,
    stage: 4, jurisdiction: "USA",
    latestMessage: "I have been in touch with a public adjuster and we believe your estimate is $47,000 short. We are prepared to go to appraisal if necessary.",
    adjusterNotes: "Customer has engaged a public adjuster — standard escalation pattern. State DOI deadline exposure.",
    riskScore: 73, riskLevel: "HIGH",
    createdAt: "2026-03-11T10:00:00Z"
  },
  {
    id: "INS-2026-02018",
    customer: { name: "Lakshmi Sundaram", email: "lsundaram@gmail.com", phone: "+91 98765 11223", priorDisputes: 2 },
    claimType: "Motor Insurance — Third Party Liability",
    claimAmount: 310000, currency: "INR",
    settlementOffered: 195000, settlementAccepted: false, rejectionCount: 2,
    daysElapsed: 41, slaStatus: "BREACHED", slaOverdueDays: 11,
    stage: 3, jurisdiction: "India",
    latestMessage: "I've been patient long enough. Two prior cases with other insurers were resolved through forums and I am not afraid to go that route again.",
    adjusterNotes: "Customer explicitly references prior dispute history. High behavioural escalation risk.",
    riskScore: 75, riskLevel: "HIGH",
    createdAt: "2026-03-15T14:00:00Z"
  },
  {
    id: "INS-2026-02209",
    customer: { name: "Arjun Krishnamurthy", email: "arjun.k@startupventures.in", phone: "+91 99881 44556", priorDisputes: 0 },
    claimType: "Directors & Officers Liability",
    claimAmount: 2500000, currency: "INR",
    settlementOffered: 900000, settlementAccepted: false, rejectionCount: 1,
    daysElapsed: 35, slaStatus: "WARNING", slaOverdueDays: 5,
    stage: 3, jurisdiction: "India",
    latestMessage: "Our board has been advised by our legal counsel that the policy clearly covers this event. We expect a revised offer that reflects the full policy limit within 7 days.",
    adjusterNotes: "High-value D&O claim. Customer has in-house legal counsel engaged. Policy interpretation dispute.",
    riskScore: 71, riskLevel: "HIGH",
    createdAt: "2026-03-20T09:30:00Z"
  },

  // ── MEDIUM RISK (5 cases) ────────────────────────────────────────────────
  {
    id: "INS-2026-00983",
    customer: { name: "James Mitchell", email: "james.mitchell.home@gmail.com", phone: "+91 87001 23456", priorDisputes: 0 },
    claimType: "Property Insurance — Water Damage",
    claimAmount: 450000, currency: "INR",
    settlementOffered: 310000, settlementAccepted: false, rejectionCount: 1,
    daysElapsed: 18, slaStatus: "ON_TRACK", slaOverdueDays: 0,
    stage: 2, jurisdiction: "India",
    latestMessage: "I'm a bit frustrated with how long this is taking but I'm happy to discuss if you can explain the deductions. Can we schedule a call?",
    adjusterNotes: "Cooperative customer. Dispute is about documentation gaps, not bad faith. Early intervention opportunity.",
    riskScore: 38, riskLevel: "MEDIUM",
    createdAt: "2026-04-08T10:00:00Z"
  },
  {
    id: "INS-2026-01345",
    customer: { name: "Meena Iyer", email: "meena.iyer@gmail.com", phone: "+91 94456 78902", priorDisputes: 1 },
    claimType: "Health Insurance — Day Care Procedure",
    claimAmount: 95000, currency: "INR",
    settlementOffered: 60000, settlementAccepted: false, rejectionCount: 1,
    daysElapsed: 14, slaStatus: "ON_TRACK", slaOverdueDays: 0,
    stage: 2, jurisdiction: "India",
    latestMessage: "I don't understand why only 60% is being covered when my policy clearly states full coverage for day care. Please review this again.",
    adjusterNotes: "Policy language ambiguity. Customer confused but not hostile. 1 prior claim resolved amicably.",
    riskScore: 42, riskLevel: "MEDIUM",
    createdAt: "2026-04-12T11:30:00Z"
  },
  {
    id: "INS-2026-01678",
    customer: { name: "Ranjit Singh Bedi", email: "ranjit.bedi@trucking.in", phone: "+91 98123 45678", priorDisputes: 0 },
    claimType: "Commercial Motor — Fleet Damage",
    claimAmount: 560000, currency: "INR",
    settlementOffered: 390000, settlementAccepted: false, rejectionCount: 1,
    daysElapsed: 20, slaStatus: "ON_TRACK", slaOverdueDays: 0,
    stage: 2, jurisdiction: "India",
    latestMessage: "The offer is lower than expected. My mechanic says repairs will cost at least ₹5.2 lakh. I need this resolved soon as the truck is my livelihood.",
    adjusterNotes: "Financial urgency is the primary driver. Customer is dependent on the vehicle for income. No legal language yet.",
    riskScore: 49, riskLevel: "MEDIUM",
    createdAt: "2026-04-06T08:00:00Z"
  },
  {
    id: "INS-2026-US-0701",
    customer: { name: "Sandra Williams", email: "s.williams@gmail.com", phone: "+1 404 555 0312", priorDisputes: 0 },
    claimType: "Homeowners — Wind Damage",
    claimAmount: 32000, currency: "USD",
    settlementOffered: 22000, settlementAccepted: false, rejectionCount: 1,
    daysElapsed: 16, slaStatus: "ON_TRACK", slaOverdueDays: 0,
    stage: 2, jurisdiction: "USA",
    latestMessage: "I feel the estimate doesn't cover everything. My contractor quoted significantly more. I'd like to understand the process for disputing this.",
    adjusterNotes: "Customer is inquiring about dispute process — an early warning signal. No hostile language yet.",
    riskScore: 36, riskLevel: "MEDIUM",
    createdAt: "2026-04-10T13:00:00Z"
  },
  {
    id: "INS-2026-02456",
    customer: { name: "Deepa Rajendran", email: "deepa.rajendran@college.edu", phone: "+91 90001 23456", priorDisputes: 0 },
    claimType: "Personal Accident — Disability Claim",
    claimAmount: 200000, currency: "INR",
    settlementOffered: 130000, settlementAccepted: false, rejectionCount: 1,
    daysElapsed: 25, slaStatus: "ON_TRACK", slaOverdueDays: 0,
    stage: 2, jurisdiction: "India",
    latestMessage: "The amount offered doesn't seem right given the extent of my injury. I've asked my doctor to write a letter supporting the full claim. Will that help?",
    adjusterNotes: "Customer is gathering supporting evidence cooperatively. Proactive communication is a positive sign.",
    riskScore: 41, riskLevel: "MEDIUM",
    createdAt: "2026-04-01T09:00:00Z"
  },

  // ── LOW RISK (4 cases) ───────────────────────────────────────────────────
  {
    id: "INS-2026-00721",
    customer: { name: "Vivek Malhotra", email: "vivek.m@gmail.com", phone: "+91 99001 23456", priorDisputes: 0 },
    claimType: "Motor Insurance — Minor Collision",
    claimAmount: 45000, currency: "INR",
    settlementOffered: 38000, settlementAccepted: false, rejectionCount: 0,
    daysElapsed: 8, slaStatus: "ON_TRACK", slaOverdueDays: 0,
    stage: 1, jurisdiction: "India",
    latestMessage: "Thanks for the quick update. The offer seems reasonable. I just want to make sure the bumper replacement cost is included. Can you confirm?",
    adjusterNotes: "Cooperative. Simple claim. Likely to resolve at first offer with minor adjustment.",
    riskScore: 12, riskLevel: "LOW",
    createdAt: "2026-04-18T10:00:00Z"
  },
  {
    id: "INS-2026-01011",
    customer: { name: "Sunita Agarwal", email: "sunita.agarwal@homemaker.com", phone: "+91 88001 23456", priorDisputes: 0 },
    claimType: "Health Insurance — Routine Hospitalisation",
    claimAmount: 85000, currency: "INR",
    settlementOffered: 80000, settlementAccepted: false, rejectionCount: 0,
    daysElapsed: 6, slaStatus: "ON_TRACK", slaOverdueDays: 0,
    stage: 1, jurisdiction: "India",
    latestMessage: "I received the settlement amount. I just have a question about the ₹5,000 deduction. Can someone explain what it's for?",
    adjusterNotes: "Near-full settlement. Customer seeking clarification only. Very low escalation risk.",
    riskScore: 8, riskLevel: "LOW",
    createdAt: "2026-04-20T09:00:00Z"
  },
  {
    id: "INS-2026-01199",
    customer: { name: "Thomas Kuriakose", email: "thomas.k@gmail.com", phone: "+91 97001 23456", priorDisputes: 0 },
    claimType: "Property Insurance — Theft",
    claimAmount: 120000, currency: "INR",
    settlementOffered: 105000, settlementAccepted: false, rejectionCount: 0,
    daysElapsed: 10, slaStatus: "ON_TRACK", slaOverdueDays: 0,
    stage: 1, jurisdiction: "India",
    latestMessage: "The offer looks fair. I'm just waiting for the police report clearance. Once I have it I'll send it across and we can finalise.",
    adjusterNotes: "Pending documentation from customer. Cooperative. No dispute language.",
    riskScore: 15, riskLevel: "LOW",
    createdAt: "2026-04-16T14:30:00Z"
  },
  {
    id: "INS-2026-US-0850",
    customer: { name: "Brian Okafor", email: "b.okafor@gmail.com", phone: "+1 312 555 0199", priorDisputes: 0 },
    claimType: "Auto Insurance — Rear End Collision",
    claimAmount: 8500, currency: "USD",
    settlementOffered: 7800, settlementAccepted: false, rejectionCount: 0,
    daysElapsed: 5, slaStatus: "ON_TRACK", slaOverdueDays: 0,
    stage: 1, jurisdiction: "USA",
    latestMessage: "The estimate looks about right. Can I choose my own repair shop or do I have to use a preferred provider?",
    adjusterNotes: "Minor admin question. No dispute. Will resolve today.",
    riskScore: 9, riskLevel: "LOW",
    createdAt: "2026-04-21T11:00:00Z"
  }
]

export const getCaseById = (id) => mockCases.find(c => c.id === id)

export const getCasesByRiskLevel = (level) => mockCases.filter(c => c.riskLevel === level)

export const getCriticalCases = () => mockCases.filter(c => c.riskLevel === "CRITICAL" || c.riskLevel === "HIGH")

export const getKPIs = () => ({
  totalActive: mockCases.length,
  critical: mockCases.filter(c => c.riskLevel === "CRITICAL").length,
  high: mockCases.filter(c => c.riskLevel === "HIGH").length,
  slaBreach: mockCases.filter(c => c.slaStatus === "BREACHED").length,
  avgRiskScore: Math.round(mockCases.reduce((a, c) => a + c.riskScore, 0) / mockCases.length)
})
