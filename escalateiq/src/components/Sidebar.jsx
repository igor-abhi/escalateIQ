import { NavLink } from 'react-router-dom'
import { LayoutDashboard, AlertTriangle, BarChart3, Settings, ChevronLeft, ChevronRight, Zap, Globe, Shield, Bot, Sparkles, FileSearch } from 'lucide-react'
import { useState } from 'react'

const navSections = [
  {
    label: "Core",
    items: [
      { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
      { to: "/alerts", icon: AlertTriangle, label: "Alerts" },
      { to: "/analytics", icon: BarChart3, label: "Analytics" },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { to: "/escalategpt", icon: Sparkles, label: "EscalateGPT" },
      { to: "/agents", icon: Bot, label: "Agent Console" },
      { to: "/demo", icon: Zap, label: "Live Demos" },
    ],
  },
  {
    label: "Operations",
    items: [
      { to: "/audit-trail", icon: Shield, label: "Audit Trail" },
      { to: "/integrations", icon: Globe, label: "Integrations" },
      { to: "/settings", icon: Settings, label: "Settings" },
    ],
  },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={`sticky top-[56px] h-[calc(100vh-56px)] flex flex-col transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
        collapsed ? "w-[60px]" : "w-[220px]"
      }`}
      style={{ background: 'var(--sidebar-bg)', borderRight: '1px solid var(--sidebar-border)' }}
    >
      <nav className="flex-1 py-3 px-2 overflow-y-auto">
        {navSections.map((section, si) => (
          <div key={section.label} className={si > 0 ? "mt-5" : ""}>
            {!collapsed && (
              <div className="px-3.5 mb-2 text-[10px] uppercase tracking-[0.1em] font-semibold select-none" style={{ color: 'var(--sidebar-section-text)' }}>
                {section.label}
              </div>
            )}
            {collapsed && si > 0 && (
              <div className="mx-3 mb-2" style={{ borderTop: '1px solid var(--sidebar-border)' }} />
            )}
            <div className="space-y-0.5">
              {section.items.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 py-2.5 text-[13px] rounded-xl transition-all duration-200 relative group ${
                      isActive
                        ? "text-[#8B5CF6] font-medium"
                        : ""
                    } ${collapsed ? "justify-center px-2.5" : "px-3.5"}`
                  }
                  style={({ isActive }) => {
                    if (isActive) return { background: 'var(--sidebar-active-bg)' }
                    return { color: 'var(--sidebar-item-text)' }
                  }}
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-5 rounded-r-full bg-[#8B5CF6]"
                          style={{ boxShadow: '0 0 12px rgba(139,92,246,0.5)' }} />
                      )}
                      <Icon
                        size={18}
                        strokeWidth={isActive ? 2 : 1.5}
                        className={`flex-shrink-0 transition-all ${isActive ? 'text-[#8B5CF6]' : ''}`}
                        style={isActive ? undefined : { color: 'var(--sidebar-item-text)' }}
                      />
                      {!collapsed && <span className="tracking-[-0.01em]">{label}</span>}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="p-3.5 transition-colors flex items-center justify-center"
        style={{ borderTop: '1px solid var(--sidebar-border)', color: 'var(--sidebar-section-text)' }}
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>
    </aside>
  )
}
