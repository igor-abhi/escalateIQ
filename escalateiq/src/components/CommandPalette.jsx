import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, FileText, LayoutDashboard, BarChart3, Settings, Zap, X, Globe, Shield, Bot, Sparkles } from 'lucide-react'
import { mockCases } from '../data/mockCases'

const pages = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "EscalateGPT", path: "/escalategpt", icon: Sparkles },
  { label: "Agent Console", path: "/agents", icon: Bot },
  { label: "Live Demos", path: "/demo", icon: Zap },
  { label: "Analytics", path: "/analytics", icon: BarChart3 },
  { label: "Critical Alerts", path: "/alerts", icon: FileText },
  { label: "Integrations", path: "/integrations", icon: Globe },
  { label: "Audit Trail", path: "/audit-trail", icon: Shield },
  { label: "Settings", path: "/settings", icon: Settings },
]

export default function CommandPalette({ isOpen, onClose }) {
  const [query, setQuery] = useState("")
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
      setQuery("")
      setSelectedIndex(0)
    }
  }, [isOpen])

  if (!isOpen) return null

  const q = query.toLowerCase()

  const filteredCases = q
    ? mockCases.filter(c =>
        c.id.toLowerCase().includes(q) ||
        c.customer.name.toLowerCase().includes(q) ||
        c.claimType.toLowerCase().includes(q)
      ).slice(0, 5)
    : []

  const filteredPages = q
    ? pages.filter(p => p.label.toLowerCase().includes(q))
    : pages

  const allResults = [
    ...filteredPages.map(p => ({ type: "page", ...p })),
    ...filteredCases.map(c => ({ type: "case", label: `${c.id} — ${c.customer.name}`, path: `/case/${c.id}`, icon: FileText })),
  ]

  const handleSelect = (item) => {
    navigate(item.path)
    onClose()
  }

  const handleKeyDown = (e) => {
    if (e.key === "Escape") { onClose(); return }
    if (e.key === "ArrowDown") { e.preventDefault(); setSelectedIndex(i => Math.min(i + 1, allResults.length - 1)) }
    if (e.key === "ArrowUp") { e.preventDefault(); setSelectedIndex(i => Math.max(i - 1, 0)) }
    if (e.key === "Enter" && allResults[selectedIndex]) { handleSelect(allResults[selectedIndex]) }
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center pt-[20vh]" onClick={onClose}>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative bg-brand-card border border-brand-border rounded-xl w-[560px] shadow-2xl overflow-hidden animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-brand-border">
          <Search size={16} className="text-brand-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => { setQuery(e.target.value); setSelectedIndex(0) }}
            onKeyDown={handleKeyDown}
            placeholder="Search cases, pages, actions..."
            className="flex-1 bg-transparent text-brand-text text-sm outline-none placeholder:text-brand-muted"
          />
          <button onClick={onClose} className="text-brand-muted hover:text-brand-text">
            <X size={16} />
          </button>
        </div>

        <div className="max-h-[320px] overflow-y-auto py-2">
          {filteredPages.length > 0 && (
            <div className="px-3 py-1">
              <div className="text-[10px] uppercase text-brand-muted tracking-wider mb-1 px-2">Pages</div>
              {filteredPages.map((p, i) => {
                const Icon = p.icon
                const idx = allResults.findIndex(r => r.path === p.path)
                return (
                  <button
                    key={p.path}
                    onClick={() => handleSelect(p)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      idx === selectedIndex ? "bg-brand-teal/10 text-brand-teal" : "text-brand-text hover:bg-brand-card2"
                    }`}
                  >
                    <Icon size={14} />
                    {p.label}
                  </button>
                )
              })}
            </div>
          )}

          {filteredCases.length > 0 && (
            <div className="px-3 py-1">
              <div className="text-[10px] uppercase text-brand-muted tracking-wider mb-1 px-2">Cases</div>
              {filteredCases.map((c) => {
                const idx = allResults.findIndex(r => r.path === `/case/${c.id}`)
                return (
                  <button
                    key={c.id}
                    onClick={() => handleSelect({ path: `/case/${c.id}` })}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      idx === selectedIndex ? "bg-brand-teal/10 text-brand-teal" : "text-brand-text hover:bg-brand-card2"
                    }`}
                  >
                    <FileText size={14} />
                    <span className="font-mono text-xs text-brand-muted">{c.id}</span>
                    <span>{c.customer.name}</span>
                    <span className="ml-auto text-xs text-brand-muted">{c.claimType}</span>
                  </button>
                )
              })}
            </div>
          )}

          {allResults.length === 0 && (
            <div className="px-4 py-8 text-center text-brand-muted text-sm">No results found</div>
          )}
        </div>
      </div>
    </div>
  )
}
