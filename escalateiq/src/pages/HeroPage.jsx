import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Brain, Layers, Target, Users, ArrowRight, Play, Shield, TrendingUp, Zap, ChevronRight } from 'lucide-react'
import EscalateIQLogo from '../components/EscalateIQLogo'

// ─── Terminal Demo (Bloomberg-style) ───
function TypewriterTerminal() {
  const lines = [
    { text: "> EscalateIQ v2.1 — Dispute Intelligence Engine", type: "system" },
    { text: "> Loading case: INS-2026-00847...", type: "system" },
    { text: "> Running Risk Scoring Agent... [Score: 74/100]", type: "agent" },
    { text: "> Analysing sentiment & intent... [Legal threat: DETECTED]", type: "warning" },
    { text: "> Checking IRDAI regulatory deadlines... [BREACH: +30 pts]", type: "danger" },
    { text: "> RAG: Finding 3 similar cases... [Match: 94%]", type: "agent" },
    { text: "> Orchestrator synthesising...", type: "system" },
    { text: "", type: "blank" },
    { text: "━━━━━━━━━━━ ESCALATION INTELLIGENCE REPORT ━━━━━━━━━━━", type: "divider" },
    { text: "VERDICT: CRITICAL RISK", type: "critical" },
    { text: "Escalation Probability: 82%", type: "result" },
    { text: "Timeline: Within 7 days", type: "result" },
    { text: "Financial Exposure: ₹11.2L – ₹14.8L", type: "result" },
    { text: "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", type: "divider" },
    { text: "→ Action 1: Revise offer → ₹6,50,000", type: "action" },
    { text: "→ Action 2: Assign Senior Adjuster", type: "action" },
    { text: "→ Action 3: Pre-alert Legal Team", type: "action" },
  ]

  const [displayedLines, setDisplayedLines] = useState([])
  const [currentLine, setCurrentLine] = useState(0)
  const [currentChar, setCurrentChar] = useState(0)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (currentLine >= lines.length) { setDone(true); return }
    const line = lines[currentLine].text
    if (currentChar >= line.length) {
      const timer = setTimeout(() => {
        setDisplayedLines(prev => [...prev, lines[currentLine]])
        setCurrentLine(prev => prev + 1)
        setCurrentChar(0)
      }, lines[currentLine].type === "blank" ? 50 : 80)
      return () => clearTimeout(timer)
    }
    const timer = setTimeout(() => setCurrentChar(prev => prev + 1), lines[currentLine].type === "divider" ? 8 : 25)
    return () => clearTimeout(timer)
  }, [currentLine, currentChar, lines])

  const typeColors = {
    system: "text-[#A1A1AA]", agent: "text-[#8B5CF6]", warning: "text-[#EAB308]",
    danger: "text-[#EF4444]", divider: "text-[#52525B]",
    critical: "text-[#EF4444] font-bold text-base", result: "text-[#FAFAF9] font-medium",
    action: "text-[#8B5CF6] font-medium", blank: "",
  }

  const partialLine = currentLine < lines.length ? lines[currentLine].text.substring(0, currentChar) : ""

  return (
    <div className="relative rounded-2xl overflow-hidden" style={{ background: '#0C0C0E', border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 32px 100px rgba(0,0,0,0.5), 0 0 80px rgba(139,92,246,0.03)' }}>
      <div className="absolute top-0 left-0 right-0 h-[1px]" style={{ background: 'linear-gradient(90deg, transparent 5%, rgba(139,92,246,0.4) 50%, transparent 95%)' }} />
      <div className="flex items-center gap-2 px-5 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        <div className="w-3 h-3 rounded-full" style={{ background: '#EF4444' }} />
        <div className="w-3 h-3 rounded-full" style={{ background: '#EAB308' }} />
        <div className="w-3 h-3 rounded-full" style={{ background: '#22C55E' }} />
        <span className="ml-4 text-[11px] text-[#52525B] font-mono tracking-wide">escalateiq — agentic intelligence</span>
      </div>
      <div className="p-6 font-mono text-[13px] leading-[1.8] min-h-[360px]" style={{ background: 'linear-gradient(180deg, #0C0C0E 0%, #09090B 100%)' }}>
        {displayedLines.map((line, i) => (
          <div key={i} className={typeColors[line.type] || "text-[#A1A1AA]"}>
            {line.text || "\u00A0"}
          </div>
        ))}
        {!done && (
          <div className={typeColors[lines[currentLine]?.type] || "text-[#A1A1AA]"}>
            {partialLine}<span className="animate-pulse text-[#8B5CF6]">▊</span>
          </div>
        )}
      </div>
      {done && (
        <div className="px-6 pb-6 animate-fade-in">
          <button onClick={() => window.location.href = '/#/demo'} className="btn btn-primary text-[13px] font-semibold">
            Try It Live <ArrowRight size={14} />
          </button>
        </div>
      )}
    </div>
  )
}

const stages = [
  { num: 1, title: "Complaint", time: "Day 0–15", cost: "Minimal", severity: 0 },
  { num: 2, title: "Formal Dispute", time: "Day 15–30", cost: "Low", severity: 0 },
  { num: 3, title: "Consumer Forum", time: "Day 30–60", cost: "₹50K+", severity: 1 },
  { num: 4, title: "Ombudsman", time: "Day 45–90", cost: "₹2–5L", severity: 2 },
  { num: 5, title: "Civil Court", time: "Day 60–180", cost: "₹8–12L", severity: 3 },
]

const capabilities = [
  { icon: Brain, title: "Agentic AI Orchestration", desc: "12 specialist agents decompose, analyze, and synthesize dispute intelligence in parallel. Not a chatbot — a decision engine.", metric: "12 agents" },
  { icon: Shield, title: "Regulatory Intelligence", desc: "Real-time IRDAI, FCA, and No Surprises Act compliance monitoring. Auto-calculates breach risk and intervention windows.", metric: "3 jurisdictions" },
  { icon: Target, title: "Predictive Escalation", desc: "5-factor weighted risk model with 82% accuracy. Identifies litigation trajectory 21 days before human detection.", metric: "82% accuracy" },
  { icon: TrendingUp, title: "Settlement Optimization", desc: "Game-theoretic models calculate optimal offer ranges. Minimizes total cost of resolution while maximizing retention.", metric: "₹40-60Cr saved/yr" },
]

export default function HeroPage() {
  const navigate = useNavigate()
  const { scrollYProgress } = useScroll()
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0])
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.97])

  return (
    <div className="min-h-screen overflow-hidden" style={{ background: '#09090B' }}>

      {/* ─── Fixed Navbar ─── */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-panel">
        <div className="max-w-[1200px] mx-auto h-[64px] flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <EscalateIQLogo size={32} className="rounded-xl" />
            <span className="text-[#FAFAF9] font-semibold text-[16px] tracking-tight">
              Escalate<span className="gradient-text">IQ</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#capabilities" className="text-[13px] text-[#A1A1AA] hover:text-[#FAFAF9] transition-colors">Capabilities</a>
            <a href="#how" className="text-[13px] text-[#A1A1AA] hover:text-[#FAFAF9] transition-colors">How it works</a>
            <a href="#market" className="text-[13px] text-[#A1A1AA] hover:text-[#FAFAF9] transition-colors">Market</a>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard')} className="btn btn-ghost text-[13px]">Dashboard</button>
            <button onClick={() => navigate('/demo')} className="btn btn-primary text-[13px]">
              <Zap size={14} /> Live Demo
            </button>
          </div>
        </div>
      </nav>

      {/* ─── Hero — Apple keynote feel ─── */}
      <motion.section style={{ opacity: heroOpacity, scale: heroScale }} className="relative min-h-[100vh] flex flex-col items-center justify-center px-6 pt-[64px]">
        <div className="absolute inset-0">
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 40% at 50% 35%, rgba(139,92,246,0.07) 0%, transparent 70%)' }} />
          <div className="absolute top-[20%] left-[10%] w-[300px] h-[300px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.04) 0%, transparent 70%)', filter: 'blur(60px)' }} />
          <div className="absolute bottom-[20%] right-[10%] w-[400px] h-[400px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.03) 0%, transparent 70%)', filter: 'blur(80px)' }} />
        </div>

        <div className="relative z-10 max-w-[900px] text-center">
          <motion.div initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
            <div className="inline-flex items-center gap-2.5 mb-10 px-4 py-2 rounded-full" style={{ background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.1)' }}>
              <span className="w-2 h-2 rounded-full bg-[#8B5CF6] live-dot" />
              <span className="font-mono text-[#8B5CF6] text-[11px] tracking-[0.15em] uppercase font-medium">Agentic AI · Insurance Intelligence</span>
            </div>

            <h1 className="text-[clamp(40px,6vw,80px)] font-extrabold leading-[1.05] mb-8 text-[#FAFAF9] tracking-[-0.04em]">
              Your dispute is about to{' '}
              <br className="hidden md:block" />
              become a <span className="gradient-text">lawsuit</span>.
              <br />
              <span className="text-[#52525B]">We know </span>
              <span className="gradient-text">21 days</span>
              <span className="text-[#52525B]"> before you do.</span>
            </h1>

            <p className="text-[18px] text-[#A1A1AA] max-w-[620px] mx-auto mb-12 leading-[1.7]">
              The world's first agentic AI that predicts insurance dispute escalation,
              maps your legal exposure, and recommends precise interventions —
              before the notice arrives.
            </p>

            <div className="flex items-center justify-center gap-4 mb-16">
              <button onClick={() => navigate("/demo")} className="btn btn-primary text-[15px] px-8 py-3.5 font-semibold rounded-xl">
                Run Live Demo <ArrowRight size={16} />
              </button>
              <button onClick={() => navigate('/dashboard')} className="btn btn-outline text-[15px] px-8 py-3.5 rounded-xl">
                <Play size={14} /> Explore Dashboard
              </button>
            </div>

            <div className="flex items-center justify-center gap-8 text-[11px] text-[#52525B] font-mono tracking-wide">
              <span>IRDAI COMPLIANT</span>
              <span className="w-1 h-1 rounded-full bg-[#27272A]" />
              <span>SOC 2 READY</span>
              <span className="w-1 h-1 rounded-full bg-[#27272A]" />
              <span>FCA ALIGNED</span>
              <span className="w-1 h-1 rounded-full bg-[#27272A]" />
              <span>NO SURPRISES ACT</span>
            </div>
          </motion.div>
        </div>

        <motion.div className="absolute bottom-10 flex flex-col items-center gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}>
          <span className="text-[10px] text-[#52525B] font-mono tracking-widest uppercase">Scroll</span>
          <div className="w-[1px] h-8 bg-gradient-to-b from-[#8B5CF6]/30 to-transparent" />
        </motion.div>
      </motion.section>

      {/* ─── Stats ─── */}
      <section className="relative py-20 px-6" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
        <div className="max-w-[1100px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { value: "₹40–60 Cr", label: "Preventable annual cost per insurer" },
            { value: "21 Days", label: "Average early-warning lead time" },
            { value: "82%", label: "Escalation prediction accuracy" },
            { value: "60%", label: "Legal cost reduction achievable" },
          ].map((stat, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ delay: i * 0.1, duration: 0.5 }}
              className="text-center py-6 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
              <div className="font-mono text-3xl md:text-4xl font-bold gradient-text mb-3">{stat.value}</div>
              <div className="text-[13px] text-[#A1A1AA] px-4">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── Capabilities ─── */}
      <section id="capabilities" className="py-24 px-6">
        <div className="max-w-[1100px] mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <span className="text-[12px] font-mono text-[#8B5CF6] tracking-[0.2em] uppercase mb-4 block">Intelligence Platform</span>
            <h2 className="text-4xl md:text-5xl font-bold text-[#FAFAF9] tracking-tight">
              Built for the world's largest<br />insurance portfolios.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {capabilities.map((cap, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="group relative p-8 rounded-2xl transition-all duration-300 hover:translate-y-[-2px]"
                style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="absolute top-0 left-8 right-8 h-[1px] opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.3), transparent)' }} />
                <div className="flex items-start gap-5">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.1)' }}>
                    <cap.icon size={22} className="text-[#8B5CF6]" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-[16px] font-semibold text-[#FAFAF9]">{cap.title}</h3>
                      <span className="text-[11px] font-mono text-[#8B5CF6] px-2 py-0.5 rounded-md" style={{ background: 'rgba(139,92,246,0.08)' }}>{cap.metric}</span>
                    </div>
                    <p className="text-[14px] text-[#A1A1AA] leading-relaxed">{cap.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Escalation Chain ─── */}
      <section className="py-24 px-6" style={{ background: 'linear-gradient(180deg, #09090B 0%, #0C0C0E 50%, #09090B 100%)' }}>
        <div className="max-w-[1100px] mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <span className="text-[12px] font-mono text-[#EF4444] tracking-[0.2em] uppercase mb-4 block">Risk Escalation</span>
            <h2 className="text-4xl md:text-5xl font-bold text-[#FAFAF9] tracking-tight">The escalation chain<br />nobody is watching.</h2>
          </motion.div>
          <div className="flex flex-wrap justify-center gap-3">
            {stages.map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }} className="flex items-center gap-3">
                <div className="w-[180px] p-5 rounded-xl" style={{
                  background: s.severity >= 2 ? 'rgba(239,68,68,0.04)' : '#111113',
                  border: `1px solid ${s.severity >= 2 ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.06)'}`,
                  boxShadow: s.severity >= 2 ? '0 0 30px rgba(239,68,68,0.04)' : 'none',
                }}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[12px] font-bold ${
                      s.severity >= 2 ? "bg-[#EF4444]/15 text-[#EF4444]" : s.severity === 1 ? "bg-[#EAB308]/15 text-[#EAB308]" : "bg-[#8B5CF6]/10 text-[#8B5CF6]"}`}>
                      {s.num}
                    </div>
                    <span className="text-[#FAFAF9] font-semibold text-[13px]">{s.title}</span>
                  </div>
                  <div className="text-[12px] text-[#A1A1AA] mb-1">{s.time}</div>
                  <div className={`text-[12px] font-mono font-semibold ${s.severity >= 2 ? "text-[#EF4444]" : s.severity === 1 ? "text-[#EAB308]" : "text-[#52525B]"}`}>{s.cost}</div>
                </div>
                {i < stages.length - 1 && <ChevronRight size={16} className="text-[#27272A] hidden md:block" />}
              </motion.div>
            ))}
          </div>
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center text-[14px] text-[#52525B] max-w-lg mx-auto mt-12">
            By Stage 4, your settlement window has closed. By Stage 5, you're paying lawyers, not adjusters.
          </motion.p>
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section id="how" className="py-24 px-6">
        <div className="max-w-[900px] mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <span className="text-[12px] font-mono text-[#8B5CF6] tracking-[0.2em] uppercase mb-4 block">Architecture</span>
            <h2 className="text-4xl md:text-5xl font-bold text-[#FAFAF9] tracking-tight">How it works.</h2>
          </motion.div>
          <div className="space-y-4">
            {[
              { icon: Layers, num: "01", title: "Case Intake", desc: "Claims data, customer messages, adjuster notes, and SLA timelines ingested from any source system." },
              { icon: Brain, num: "02", title: "12 AI Agents Activate", desc: "Risk Scoring, Sentiment Analysis, SLA Compliance, Fraud Detection, and 8 more specialist agents run in parallel." },
              { icon: Target, num: "03", title: "Orchestrator Synthesises", desc: "Supervisor agent weighs all outputs, resolves conflicts, calibrates confidence, and produces a single escalation verdict." },
              { icon: Users, num: "04", title: "Human Reviews & Acts", desc: "Adjuster receives prediction with confidence score, recommended interventions, and pre-drafted correspondence." },
            ].map((step, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }}
                className="group flex items-start gap-6 p-6 rounded-2xl transition-all duration-300"
                style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                <div className="flex items-center gap-4 flex-shrink-0">
                  <span className="font-mono text-[24px] font-bold text-[#27272A] group-hover:text-[#8B5CF6] transition-colors">{step.num}</span>
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.06)' }}>
                    <step.icon size={22} className="text-[#8B5CF6]" />
                  </div>
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold text-[#FAFAF9] mb-1">{step.title}</h3>
                  <p className="text-[14px] text-[#A1A1AA] leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Market Data ─── */}
      <section id="market" className="py-24 px-6" style={{ background: 'linear-gradient(180deg, #09090B 0%, #0C0C0E 50%, #09090B 100%)' }}>
        <div className="max-w-[1100px] mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <span className="text-[12px] font-mono text-[#3B82F6] tracking-[0.2em] uppercase mb-4 block">Market Intelligence</span>
            <h2 className="text-4xl md:text-5xl font-bold text-[#FAFAF9] tracking-tight">The $900B problem<br />no software has solved.</h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { value: "4.8M", unit: "disputes", desc: "Filed in US IDR portal by 2025. Zero predictive intelligence layer exists." },
              { value: "978%", unit: "growth", desc: "In US AI-related litigation claims 2021–2025. No per-case risk pricing." },
              { value: "4%", unit: "of P&C insurers", desc: "Have meaningfully scaled AI in claims operations. (Bain & Co., 2025)" },
              { value: "₹15–20K Cr", unit: "annual loss", desc: "Lost in India from unexpected dispute escalation." },
              { value: "65%", unit: "of carriers", desc: "Report a gap between AI vision and reality." },
              { value: "$0", unit: "solutions", desc: "Exist for per-case dispute escalation prediction. We are creating the category." },
            ].map((stat, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                className="p-6 rounded-2xl" style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="flex items-baseline gap-2 mb-3">
                  <span className="font-mono text-[28px] font-bold gradient-text">{stat.value}</span>
                  <span className="text-[12px] text-[#52525B] font-mono">{stat.unit}</span>
                </div>
                <p className="text-[13px] text-[#A1A1AA] leading-relaxed">{stat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Terminal ─── */}
      <section className="py-24 px-6">
        <div className="max-w-[800px] mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-12">
            <span className="text-[12px] font-mono text-[#8B5CF6] tracking-[0.2em] uppercase mb-4 block">See It In Action</span>
            <h2 className="text-3xl md:text-4xl font-bold text-[#FAFAF9] tracking-tight">Real-time dispute analysis.</h2>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <TypewriterTerminal />
          </motion.div>
        </div>
      </section>

      {/* ─── Final CTA ─── */}
      <section className="py-32 px-6 text-center" style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(139,92,246,0.04) 0%, transparent 70%)' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-4xl md:text-6xl font-bold text-[#FAFAF9] tracking-tight mb-6">
            Ready to predict<br /><span className="gradient-text">before they escalate?</span>
          </h2>
          <p className="text-[16px] text-[#A1A1AA] max-w-md mx-auto mb-10">
            Start with a live demo on real dispute data. No integration required.
          </p>
          <div className="flex items-center justify-center gap-4">
            <button onClick={() => navigate("/demo")} className="btn btn-primary text-[16px] px-10 py-4 font-semibold rounded-xl">
              Run Live Demo <ArrowRight size={18} />
            </button>
            <button onClick={() => navigate('/dashboard')} className="btn btn-outline text-[16px] px-10 py-4 rounded-xl">
              Explore Platform
            </button>
          </div>
        </motion.div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="py-12 px-6" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
        <div className="max-w-[1100px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <EscalateIQLogo size={24} className="rounded-lg" />
            <span className="text-[#FAFAF9] font-semibold text-[15px]">Escalate<span className="gradient-text">IQ</span></span>
          </div>
          <div className="flex items-center gap-8 text-[13px] text-[#52525B]">
            <a href="#capabilities" className="hover:text-[#A1A1AA] transition-colors">Product</a>
            <a href="#how" className="hover:text-[#A1A1AA] transition-colors">Architecture</a>
            <a href="#market" className="hover:text-[#A1A1AA] transition-colors">Market Data</a>
          </div>
          <div className="text-[11px] text-[#52525B] font-mono tracking-wide text-center md:text-right">
            <div>IRDAI · SOC 2 · FCA · DISP</div>
            <div className="mt-1">EN · हिंदी · தமிழ் · বাংলা</div>
          </div>
        </div>
      </footer>
    </div>
  )
}
