import { useState } from 'react'
import { Settings as SettingsIcon, Sliders, Globe, Users, Save, Check } from 'lucide-react'
import Breadcrumbs from '../components/Breadcrumbs'

const defaultWeights = { claimGap: 25, slaStatus: 20, priorDisputes: 20, rejectionCount: 20, claimType: 15 }
const jurisdictions = [
  { id: "india", label: "India (IRDAI)", deadlines: ["24hr acknowledgement", "15-day grievance response", "30-day claim decision"] },
  { id: "usa", label: "USA (No Surprises Act)", deadlines: ["30-day determination", "External review within 60 days", "State DOI complaint deadline"] },
  { id: "uk", label: "UK (Arbitration Act 2025)", deadlines: ["14-day arbitration notice response", "28-day FOS referral", "56-day complaint resolution"] },
  { id: "eu", label: "EU (EIOPA)", deadlines: ["15 working days acknowledgement", "30-day complaint resolution", "Cross-border mediation deadline"] },
]

const adjusters = [
  { name: "Bhaskar Taneja", specialisation: "Health Claims", activeCases: 8, available: true },
  { name: "Rajesh Kumar", specialisation: "Motor & Property", activeCases: 6, available: true },
  { name: "Sarah Johnson", specialisation: "Commercial Liability", activeCases: 4, available: true },
  { name: "Anil Desai", specialisation: "Critical Illness", activeCases: 7, available: false },
  { name: "Michael Chen", specialisation: "US Jurisdiction", activeCases: 3, available: true },
  { name: "Fatima Ali", specialisation: "UK & EU Regulatory", activeCases: 5, available: true },
]

export default function Settings() {
  const [tab, setTab] = useState("risk")
  const [weights, setWeights] = useState(defaultWeights)
  const [highThreshold, setHighThreshold] = useState(60)
  const [criticalThreshold, setCriticalThreshold] = useState(80)
  const [activeJurisdictions, setActiveJurisdictions] = useState(["india", "usa"])
  const [adjusterList, setAdjusterList] = useState(adjusters)
  const [autoRoutingThreshold, setAutoRoutingThreshold] = useState(85)
  const [saved, setSaved] = useState(false)
  const [notifications, setNotifications] = useState({
    riskUpdate: true, slaBreach: true, legalThreat: true, newCase: false, settlement: true
  })

  const handleWeightChange = (key, value) => {
    const numVal = parseInt(value) || 0
    setWeights(prev => ({ ...prev, [key]: numVal }))
  }

  const weightTotal = Object.values(weights).reduce((a, b) => a + b, 0)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const toggleJurisdiction = (id) => {
    setActiveJurisdictions(prev =>
      prev.includes(id) ? prev.filter(j => j !== id) : [...prev, id]
    )
  }

  const toggleAdjuster = (idx) => {
    setAdjusterList(prev => prev.map((a, i) => i === idx ? { ...a, available: !a.available } : a))
  }

  const tabs = [
    { id: "risk", label: "Risk Configuration", icon: Sliders },
    { id: "regulatory", label: "Regulatory Profile", icon: Globe },
    { id: "team", label: "Team & Notifications", icon: Users },
  ]

  return (
    <div className="p-5 animate-fade-in">
      <Breadcrumbs items={[{ label: "Dashboard", to: "/dashboard" }, { label: "Settings" }]} />
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-2">
          <SettingsIcon size={18} className="text-brand-teal" />
          <h1 className="text-[22px] font-bold text-brand-text tracking-tight">Settings</h1>
        </div>
        <p className="text-[13px] text-brand-muted">Configure risk parameters, regulatory profiles, and team routing</p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-5 p-1 w-fit rounded-lg" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-[13px] font-medium transition-all ${
              tab === t.id ? "text-brand-teal" : "text-brand-muted hover:text-brand-text"
            }`}
            style={tab === t.id ? { background: 'rgba(139,92,246,0.06)' } : {}}
          >
            <t.icon size={14} />
            {t.label}
          </button>
        ))}
      </div>

      {/* Risk Configuration */}
      {tab === "risk" && (
        <div className="max-w-2xl space-y-6">
          <div className="card p-5">
            <h3 className="text-brand-text font-semibold mb-4 text-[15px]">Risk Factor Weights</h3>
            <p className="text-xs text-brand-muted mb-4">Adjust the weight of each risk factor. Total must equal 100%.</p>
            <div className="space-y-4">
              {Object.entries(weights).map(([key, value]) => (
                <div key={key}>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-sm text-brand-text capitalize">{key.replace(/([A-Z])/g, ' $1')}</label>
                    <span className="font-mono text-sm text-brand-teal">{value}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    value={value}
                    onChange={(e) => handleWeightChange(key, e.target.value)}
                    className="w-full h-2 bg-brand-border rounded-lg appearance-none cursor-pointer accent-[#8B5CF6]"
                  />
                </div>
              ))}
            </div>
            <div className={`mt-4 text-sm font-semibold ${weightTotal === 100 ? "text-brand-teal" : "text-brand-red"}`}>
              Total: {weightTotal}% {weightTotal !== 100 && "(must equal 100%)"}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-brand-text font-semibold mb-4 text-[15px]">Risk Thresholds</h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-sm text-brand-text">Flag as HIGH if score ≥</label>
                  <span className="font-mono text-sm text-brand-orange">{highThreshold}</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="80"
                  value={highThreshold}
                  onChange={(e) => setHighThreshold(parseInt(e.target.value))}
                  className="w-full h-2 bg-brand-border rounded-lg appearance-none cursor-pointer accent-[#F97316]"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-sm text-brand-text">Flag as CRITICAL if score ≥</label>
                  <span className="font-mono text-sm text-brand-red">{criticalThreshold}</span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="95"
                  value={criticalThreshold}
                  onChange={(e) => setCriticalThreshold(parseInt(e.target.value))}
                  className="w-full h-2 bg-brand-border rounded-lg appearance-none cursor-pointer accent-[#FF4444]"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleSave}
            className="btn btn-primary px-6 py-2.5 text-[13px] font-semibold"
          >
            {saved ? <Check size={14} /> : <Save size={14} />}
            {saved ? "Saved!" : "Save Configuration"}
          </button>
        </div>
      )}

      {/* Regulatory Profile */}
      {tab === "regulatory" && (
        <div className="max-w-2xl space-y-4">
          <p className="text-[13px] text-brand-muted mb-4">Select active jurisdictions and review applicable regulatory deadlines.</p>
          {jurisdictions.map(j => (
            <div key={j.id} className={`card p-5 transition-colors ${
              activeJurisdictions.includes(j.id) ? "" : ""
            }`} style={activeJurisdictions.includes(j.id) ? { boxShadow: 'inset 0 0 0 1px rgba(139,92,246,0.15)' } : {}}>
              <div className="flex items-center gap-3 mb-3">
                <button
                  onClick={() => toggleJurisdiction(j.id)}
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                    activeJurisdictions.includes(j.id) ? "border-brand-teal bg-brand-teal" : "border-brand-border"
                  }`}
                >
                  {activeJurisdictions.includes(j.id) && <Check size={12} className="text-brand-dark" />}
                </button>
                <h3 className="text-brand-text font-semibold">{j.label}</h3>
              </div>
              {activeJurisdictions.includes(j.id) && (
                <div className="ml-8 space-y-1">
                  {j.deadlines.map((d, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-brand-muted">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
                      {d}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Team & Notifications */}
      {tab === "team" && (
        <div className="max-w-3xl space-y-6">
          <div className="card overflow-hidden">
            <div className="px-5 py-3" style={{ borderBottom: '1px solid var(--color-border)' }}>
              <h3 className="text-brand-text font-semibold text-[15px]">Adjuster Team</h3>
            </div>
            <table className="data-table">
              <thead>
                <tr className="border-b border-brand-border">
                  <th className="px-4 py-3 text-left text-xs text-brand-muted font-medium">Name</th>
                  <th className="px-4 py-3 text-left text-xs text-brand-muted font-medium">Specialisation</th>
                  <th className="px-4 py-3 text-center text-xs text-brand-muted font-medium">Active Cases</th>
                  <th className="px-4 py-3 text-center text-xs text-brand-muted font-medium">Available</th>
                </tr>
              </thead>
              <tbody>
                {adjusterList.map((a, i) => (
                  <tr key={i} className="border-b border-brand-border/50">
                    <td className="px-4 py-3 text-brand-text font-medium">{a.name}</td>
                    <td className="px-4 py-3 text-brand-muted">{a.specialisation}</td>
                    <td className="px-4 py-3 text-center font-mono text-brand-text">{a.activeCases}</td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => toggleAdjuster(i)}
                        className={`w-9 h-5 rounded-full transition-colors ${a.available ? "bg-brand-teal" : "bg-brand-border"} relative`}
                      >
                        <div className={`w-3.5 h-3.5 rounded-full bg-white absolute top-[3px] transition-all ${a.available ? "left-[18px]" : "left-[3px]"}`} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card p-5">
            <h3 className="text-brand-text font-semibold mb-4 text-[15px]">Auto-Routing Rule</h3>
            <div className="flex items-center gap-4">
              <span className="text-sm text-brand-muted">If risk score ≥</span>
              <input
                type="number"
                min="50"
                max="100"
                value={autoRoutingThreshold}
                onChange={(e) => setAutoRoutingThreshold(parseInt(e.target.value) || 85)}
                className="w-20 bg-brand-card2 border border-brand-border rounded-lg px-3 py-2 text-sm text-brand-text font-mono text-center"
              />
              <span className="text-sm text-brand-muted">→ auto-suggest Senior Adjuster pool</span>
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-brand-text font-semibold mb-4 text-[15px]">Notification Preferences</h3>
            <div className="space-y-3">
              {[
                { key: "riskUpdate", label: "Risk Score Updates" },
                { key: "slaBreach", label: "SLA Breach Alerts" },
                { key: "legalThreat", label: "Legal Threat Detection" },
                { key: "newCase", label: "New Case Assignment" },
                { key: "settlement", label: "Settlement Generated" },
              ].map(n => (
                <div key={n.key} className="flex items-center justify-between">
                  <span className="text-sm text-brand-text">{n.label}</span>
                  <button
                    onClick={() => setNotifications(prev => ({ ...prev, [n.key]: !prev[n.key] }))}
                    className={`w-9 h-5 rounded-full transition-colors ${notifications[n.key] ? "bg-brand-teal" : "bg-brand-border"} relative`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full bg-white absolute top-[3px] transition-all ${notifications[n.key] ? "left-[18px]" : "left-[3px]"}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={handleSave}
            className="btn btn-primary px-6 py-2.5 text-[13px] font-semibold"
          >
            {saved ? <Check size={14} /> : <Save size={14} />}
            {saved ? "Saved!" : "Save Settings"}
          </button>
        </div>
      )}
    </div>
  )
}
