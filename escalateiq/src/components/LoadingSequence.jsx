import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, Loader2 } from 'lucide-react'

export default function LoadingSequence({ steps, onComplete }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [completedSteps, setCompletedSteps] = useState([])

  useEffect(() => {
    if (currentStep >= steps.length) {
      onComplete?.()
      return
    }

    const timer = setTimeout(() => {
      setCompletedSteps(prev => [...prev, currentStep])
      setCurrentStep(prev => prev + 1)
    }, steps[currentStep].duration || 1500)

    return () => clearTimeout(timer)
  }, [currentStep, steps, onComplete])

  return (
    <div className="space-y-3 py-4">
      {steps.map((step, i) => {
        const isCompleted = completedSteps.includes(i)
        const isCurrent = i === currentStep
        const isPending = i > currentStep

        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.3, duration: 0.3 }}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all ${
              isCompleted ? "bg-brand-teal/5" : isCurrent ? "bg-brand-card2" : "opacity-40"
            }`}
          >
            {isCompleted && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400 }}>
                <CheckCircle size={18} className="text-brand-teal" />
              </motion.div>
            )}
            {isCurrent && <Loader2 size={18} className="text-brand-teal animate-spin" />}
            {isPending && <div className="w-[18px] h-[18px] rounded-full border border-brand-border" />}
            <span className={`text-sm ${isCompleted ? "text-brand-teal" : isCurrent ? "text-brand-text animate-pulse" : "text-brand-muted"}`}>
              {step.title}
            </span>
            {isCompleted && step.result && (
              <span className="ml-auto text-xs font-mono text-brand-muted">{step.result}</span>
            )}
          </motion.div>
        )
      })}
    </div>
  )
}
