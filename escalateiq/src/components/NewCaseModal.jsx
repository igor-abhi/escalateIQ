import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Plus, FileText, User, DollarSign, MapPin } from 'lucide-react'
import { mockCases } from '../data/mockCases'

const claimTypes = [
  "Health Insurance — Hospitalisation",
  "Health Insurance — Critical Illness",
  "Motor Insurance — Accident Claim",
  "Motor Insurance — Total Loss",
  "Property Insurance — Fire Damage",
  "Property Insurance — Natural Disaster",
  "Commercial Liability — Product Defect",
  "Life Insurance — Death Benefit Dispute",
  "Travel Insurance — Trip Cancellation",
]

const jurisdictions = ["India", "USA", "UK", "EU"]

export default function NewCaseModal({ isOpen, onClose }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    customerName: '',
    claimType: claimTypes[0],
    claimAmount: '',
    settlementOffered: '',
    jurisdiction: 'India',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)

  if (!isOpen) return null

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.customerName || !form.claimAmount) return

    // Generate a case ID
    const newId = `INS-2026-${String(mockCases.length + 1).padStart(5, '0')}`

    // Add to mock cases array (runtime only)
    const newCase = {
      id: newId,
      claimType: form.claimType,
      claimAmount: parseInt(form.claimAmount) || 500000,
      settlementOffered: parseInt(form.settlementOffered) || Math.round((parseInt(form.claimAmount) || 500000) * 0.4),
      currency: form.jurisdiction === "India" ? "INR" : form.jurisdiction === "USA" ? "USD" : "GBP",
      riskScore: 0,
      riskLevel: "MEDIUM",
      stage: 1,
      daysElapsed: 0,
      slaStatus: "COMPLIANT",
      slaOverdueDays: 0,
      rejectionCount: 0,
      jurisdiction: form.jurisdiction,
      createdAt: new Date().toISOString().split('T')[0],
      customer: {
        name: form.customerName,
        email: `${form.customerName.toLowerCase().replace(/\s/g, '.')}@example.com`,
        phone: "+91 98765 43210",
        priorDisputes: 0,
      },
      latestMessage: form.message || "I would like to discuss my claim further.",
      adjusterNotes: "New case — pending initial review.",
    }

    mockCases.push(newCase)
    setSubmitted(true)

    // Navigate to the new case after a brief moment
    setTimeout(() => {
      onClose()
      setSubmitted(false)
      setForm({ customerName: '', claimType: claimTypes[0], claimAmount: '', settlementOffered: '', jurisdiction: 'India', message: '' })
      navigate(`/case/${newId}`)
    }, 800)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="fixed inset-0 bg-black/60" style={{ backdropFilter: 'blur(16px)' }} />
      <div
        className="relative w-full max-w-lg card animate-scale-in"
        style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <div className="flex items-center gap-2">
            <Plus size={16} className="text-brand-teal" />
            <h2 className="text-[15px] text-brand-text font-semibold">New Dispute Case</h2>
          </div>
          <button onClick={onClose} className="text-brand-dimmed hover:text-brand-text transition-colors">
            <X size={16} />
          </button>
        </div>

        {submitted ? (
          <div className="p-10 text-center">
            <div className="w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.1)' }}>
              <FileText size={20} className="text-brand-teal" />
            </div>
            <p className="text-brand-text font-semibold mb-1">Case Created</p>
            <p className="text-[13px] text-brand-muted">Redirecting to case analysis...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Customer Name */}
            <div>
              <label className="text-[12px] text-brand-muted mb-1.5 block font-medium">Customer Name *</label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-dimmed" />
                <input
                  type="text"
                  required
                  value={form.customerName}
                  onChange={e => update('customerName', e.target.value)}
                  placeholder="e.g. Rajesh Sharma"
                  className="input pl-9"
                />
              </div>
            </div>

            {/* Claim Type */}
            <div>
              <label className="text-[12px] text-brand-muted mb-1.5 block font-medium">Claim Type</label>
              <select
                value={form.claimType}
                onChange={e => update('claimType', e.target.value)}
                className="input"
              >
                {claimTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            {/* Amount row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[12px] text-brand-muted mb-1.5 block font-medium">Claim Amount *</label>
                <div className="relative">
                  <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-dimmed" />
                  <input
                    type="number"
                    required
                    value={form.claimAmount}
                    onChange={e => update('claimAmount', e.target.value)}
                    placeholder="850000"
                    className="input pl-9"
                  />
                </div>
              </div>
              <div>
                <label className="text-[12px] text-brand-muted mb-1.5 block font-medium">Settlement Offered</label>
                <div className="relative">
                  <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-dimmed" />
                  <input
                    type="number"
                    value={form.settlementOffered}
                    onChange={e => update('settlementOffered', e.target.value)}
                    placeholder="320000"
                    className="input pl-9"
                  />
                </div>
              </div>
            </div>

            {/* Jurisdiction */}
            <div>
              <label className="text-[12px] text-brand-muted mb-1.5 block font-medium">Jurisdiction</label>
              <div className="flex gap-2">
                {jurisdictions.map(j => (
                  <button
                    key={j}
                    type="button"
                    onClick={() => update('jurisdiction', j)}
                    className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all ${
                      form.jurisdiction === j ? 'text-brand-teal' : 'text-brand-muted hover:text-brand-text'
                    }`}
                    style={form.jurisdiction === j ? {
                      background: 'rgba(139,92,246,0.06)',
                      boxShadow: 'inset 0 0 0 1px rgba(139,92,246,0.15)',
                    } : {
                      background: 'var(--color-surface)',
                      boxShadow: 'inset 0 0 0 1px var(--color-border)',
                    }}
                  >
                    {j}
                  </button>
                ))}
              </div>
            </div>

            {/* Customer Message */}
            <div>
              <label className="text-[12px] text-brand-muted mb-1.5 block font-medium">Initial Customer Message</label>
              <textarea
                value={form.message}
                onChange={e => update('message', e.target.value)}
                placeholder="Customer's initial complaint or message..."
                rows={3}
                className="input resize-none"
              />
            </div>

            {/* Submit */}
            <button type="submit" className="w-full btn btn-primary py-2.5 text-[13px] font-semibold">
              <Plus size={14} /> Create Case & Run AI Analysis
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
