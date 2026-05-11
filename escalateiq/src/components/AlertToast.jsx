import { useEffect, useState } from 'react'
import { X, AlertTriangle, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const icons = {
  critical: AlertTriangle,
  success: CheckCircle,
  warning: AlertCircle,
  info: Info,
}

const borderColors = {
  critical: "border-l-brand-red",
  success: "border-l-brand-teal",
  warning: "border-l-brand-amber",
  info: "border-l-[#6366F1]",
}

const iconColors = {
  critical: "text-brand-red",
  success: "text-brand-teal",
  warning: "text-brand-amber",
  info: "text-[#6366F1]",
}

const durations = {
  critical: 6000,
  success: 3000,
  warning: 4000,
  info: 3000,
}

export default function AlertToast({ toast, onDismiss }) {
  const Icon = icons[toast.type] || Info

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), durations[toast.type] || 3000)
    return () => clearTimeout(timer)
  }, [toast.id, toast.type, onDismiss])

  return (
    <motion.div
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 400, opacity: 0 }}
      className={`bg-brand-card border border-brand-border border-l-4 ${borderColors[toast.type]} rounded-lg p-4 shadow-2xl min-w-[340px] max-w-[420px] flex items-start gap-3`}
    >
      <Icon size={18} className={`${iconColors[toast.type]} flex-shrink-0 mt-0.5 ${toast.type === "critical" ? "animate-pulse" : ""}`} />
      <div className="flex-1">
        <p className="text-sm text-brand-text">{toast.message}</p>
      </div>
      <button onClick={() => onDismiss(toast.id)} className="text-brand-muted hover:text-brand-text">
        <X size={14} />
      </button>
    </motion.div>
  )
}

export function ToastContainer({ toasts, onDismiss }) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3">
      <AnimatePresence>
        {toasts.map((t) => (
          <AlertToast key={t.id} toast={t} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  )
}
