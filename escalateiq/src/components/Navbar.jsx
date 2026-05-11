import { Link } from 'react-router-dom'
import { Search, Bell, Plus, Activity, Moon, Sun } from 'lucide-react'
import EscalateIQLogo from './EscalateIQLogo'

export default function Navbar({ onOpenCommand, onNewCase, alertCount = 5, theme = 'dark', onToggleTheme }) {
  return (
    <header className="sticky top-0 z-40 h-[56px] flex items-center justify-between px-5"
      style={{
        background: 'var(--nav-bg)',
        backdropFilter: 'blur(24px) saturate(180%)',
        WebkitBackdropFilter: 'blur(24px) saturate(180%)',
        borderBottom: '1px solid var(--nav-border)',
      }}
    >
      {/* Left: Logo + live system status */}
      <div className="flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2.5 group">
          <EscalateIQLogo size={26} className="rounded-lg group-hover:drop-shadow-[0_0_10px_rgba(139,92,246,0.4)] transition-all duration-300" />
          <span className="font-semibold text-[15px] tracking-[-0.02em]" style={{ color: 'var(--brand-text)' }}>
            Escalate<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED]">IQ</span>
          </span>
        </Link>
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] tracking-wide"
          style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.15)' }}>
          <Activity size={10} className="text-emerald-400" />
          <span className="text-emerald-400 font-medium">LIVE</span>
        </div>
      </div>

      {/* Center: Search bar */}
      <button
        onClick={onOpenCommand}
        className="flex items-center gap-2.5 rounded-xl px-4 py-2 text-[13px] transition-all duration-200 w-80 group hover:border-[rgba(139,92,246,0.2)]"
        style={{
          background: 'var(--nav-control-bg)',
          border: '1px solid var(--nav-control-border)',
        }}
      >
        <Search size={13} className="group-hover:text-[#8B5CF6] transition-colors" style={{ color: 'var(--brand-dimmed)' }} />
        <span style={{ color: 'var(--brand-dimmed)' }}>Search cases, IDs, agents...</span>
        <kbd className="ml-auto text-[10px] px-1.5 py-0.5 rounded-md font-mono"
          style={{ color: 'var(--brand-dimmed)', background: 'var(--nav-control-bg)', border: '1px solid var(--nav-control-border)' }}>⌘K</kbd>
      </button>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleTheme}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all duration-200"
          style={{
            color: 'var(--nav-toggle-text)',
            background: 'var(--nav-toggle-bg)',
            border: '1px solid var(--nav-toggle-border)',
          }}
          title={theme === 'dark' ? 'Switch to light grey mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
          {theme === 'dark' ? 'Light Grey' : 'Dark'}
        </button>

        <Link
          to="/alerts"
          className="relative p-2 hover:text-[#8B5CF6] transition-all duration-200 rounded-xl hover:bg-[rgba(139,92,246,0.06)]"
          style={{ color: 'var(--brand-muted)' }}
        >
          <Bell size={17} strokeWidth={1.5} />
          {alertCount > 0 && (
            <span className="absolute top-0.5 right-0.5 w-[14px] h-[14px] bg-red-500 rounded-full text-[8px] flex items-center justify-center text-white font-bold"
              style={{ boxShadow: '0 0 8px rgba(239,68,68,0.6), 0 0 2px rgba(239,68,68,0.8)' }}>
              {alertCount}
            </span>
          )}
        </Link>

        <button
          onClick={onNewCase}
          className="flex items-center gap-1.5 text-[12px] font-semibold px-4 py-2 rounded-xl transition-all duration-200 text-white hover:scale-[1.02] active:scale-[0.98]"
          style={{
            background: 'linear-gradient(135deg, #8B5CF6, #7C3AED)',
            boxShadow: '0 1px 2px rgba(0,0,0,0.3), 0 0 20px rgba(139,92,246,0.15)',
          }}
        >
          <Plus size={13} strokeWidth={2.5} />
          New Case
        </button>

        <div className="flex items-center gap-2.5 pl-3 ml-1" style={{ borderLeft: '1px solid var(--nav-control-border)' }}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold tracking-wide"
            style={{
              background: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(139,92,246,0.05))',
              border: '1px solid rgba(139,92,246,0.2)',
              color: '#8B5CF6',
            }}>
            BT
          </div>
          <div className="hidden lg:block">
            <div className="text-[13px] leading-tight font-medium tracking-[-0.01em]" style={{ color: 'var(--brand-text)' }}>Bhaskar Taneja</div>
            <div className="text-[10px] leading-tight tracking-wide uppercase" style={{ color: 'var(--brand-dimmed)' }}>Senior Adjuster</div>
          </div>
        </div>
      </div>
    </header>
  )
}
