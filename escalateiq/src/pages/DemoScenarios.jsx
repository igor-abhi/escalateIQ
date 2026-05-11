import { useNavigate } from 'react-router-dom'
import { demoScenarios } from '../data/demoScenarios'
import RiskBadge from '../components/RiskBadge'
import { ArrowRight, Zap, CheckCircle } from 'lucide-react'
import { motion } from 'framer-motion'

export default function DemoScenarios() {
  const navigate = useNavigate()

  return (
    <div className="p-5 animate-fade-in">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Zap size={18} className="text-brand-teal" />
          <h1 className="text-[22px] font-bold text-brand-text tracking-tight">Live Demo Scenarios</h1>
        </div>
        <p className="text-[13px] text-brand-muted max-w-2xl">
          Watch EscalateIQ analyse real-world dispute patterns. All cases run live through the AI engine.
        </p>
        <div className="flex items-center gap-2 mt-3">
          <span className="text-[11px] rounded-full px-2.5 py-1 text-brand-muted" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>5 scenarios</span>
          <span className="text-[11px] rounded-full px-2.5 py-1 text-brand-teal" style={{ background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.12)' }}>AI-powered predictions</span>
          <span className="text-[11px] rounded-full px-2.5 py-1 text-brand-muted" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>Real-time</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {demoScenarios.map((scenario, i) => (
          <motion.div
            key={scenario.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card card-interactive p-5 group"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-brand-teal/10 flex items-center justify-center text-brand-teal font-bold text-sm">
                  {i + 1}
                </span>
                <span className="text-xs bg-brand-teal/10 text-brand-teal rounded-full px-2.5 py-0.5 font-medium">
                  {scenario.badge}
                </span>
              </div>
              <RiskBadge level={scenario.expectedRiskLevel} />
            </div>

            <h3 className="text-xl font-bold text-brand-text mb-1 group-hover:text-brand-teal transition-colors">
              {scenario.title}
            </h3>
            <p className="text-sm text-brand-muted mb-3">{scenario.subtitle}</p>
            <p className="text-sm text-brand-muted mb-4 leading-relaxed">
              {scenario.description}
            </p>

            <div className="mb-4">
              <p className="text-xs text-brand-muted mb-2">What this demonstrates:</p>
              <div className="space-y-1">
                {scenario.demonstrates.map((d, j) => (
                  <div key={j} className="flex items-center gap-2 text-sm text-brand-text">
                    <CheckCircle size={12} className="text-brand-teal flex-shrink-0" />
                    {d}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-brand-border">
              <div className="text-xs text-brand-muted">
                Expected: <span className="text-brand-text font-medium">{scenario.expectedOutcome}</span>
              </div>
              <button
                onClick={() => navigate(`/demo/${scenario.id}`)}
                className="btn btn-primary text-[12px]"
              >
                Run This Demo <ArrowRight size={13} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
