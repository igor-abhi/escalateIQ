import { useState, useEffect, useCallback } from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import CommandPalette from './components/CommandPalette'
import ErrorBoundary from './components/ErrorBoundary'
import { ToastContainer } from './components/AlertToast'
import HeroPage from './pages/HeroPage'
import Dashboard from './pages/Dashboard'
import CaseDetail from './pages/CaseDetail'
import DemoScenarios from './pages/DemoScenarios'
import DemoRunner from './pages/DemoRunner'
import Analytics from './pages/Analytics'
import Alerts from './pages/Alerts'
import Settings from './pages/Settings'
import DocumentGenerator from './pages/DocumentGenerator'
import Integrations from './pages/Integrations'
import AuditTrail from './pages/AuditTrail'
import AgentConsole from './pages/AgentConsole'
import EscalateGPT from './pages/EscalateGPT'
import NotFound from './pages/NotFound'
import NewCaseModal from './components/NewCaseModal'

function AppLayout({ children, onOpenCommand, onNewCase, theme, onToggleTheme }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar onOpenCommand={onOpenCommand} onNewCase={onNewCase} theme={theme} onToggleTheme={onToggleTheme} />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}

export default function App() {
  const [commandOpen, setCommandOpen] = useState(false)
  const [newCaseOpen, setNewCaseOpen] = useState(false)
  const [toasts, setToasts] = useState([])
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark'
    return window.localStorage.getItem('escalateiq-theme') || 'dark'
  })
  const location = useLocation()
  const navigate = useNavigate()

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  const addToast = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random()
    setToasts(prev => [...prev, { id, message, type }])
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  // ⌘K shortcut + power-user shortcuts
  useEffect(() => {
    const handler = (e) => {
      // Command palette
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setCommandOpen(prev => !prev)
      }
      if (e.key === "Escape") { setCommandOpen(false); setNewCaseOpen(false) }

      // Skip shortcuts if user is typing in an input
      const tag = e.target.tagName
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return

      // Navigation shortcuts (g + key)
      if (e.key === "g" && !e.metaKey && !e.ctrlKey) {
        const next = (ev) => {
          const routes = { d: "/dashboard", a: "/analytics", l: "/alerts", s: "/settings", i: "/integrations", t: "/audit-trail", g: "/escalategpt", c: "/agents" }
          if (routes[ev.key]) { ev.preventDefault(); navigate(routes[ev.key]) }
          window.removeEventListener("keydown", next)
        }
        window.addEventListener("keydown", next, { once: true })
        setTimeout(() => window.removeEventListener("keydown", next), 1000)
      }
      // New case
      if (e.key === "n" && !e.metaKey && !e.ctrlKey) setNewCaseOpen(true)
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [navigate])

  // Demo toasts on dashboard
  useEffect(() => {
    if (location.pathname === "/dashboard") {
      const t1 = setTimeout(() => addToast("ALERT: Case INS-2026-00847 risk updated to CRITICAL", "critical"), 3000)
      const t2 = setTimeout(() => addToast("SLA breach detected: INS-2026-US-0589 overdue by 15 days", "warning"), 8000)
      return () => { clearTimeout(t1); clearTimeout(t2) }
    }
  }, [location.pathname, addToast])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    window.localStorage.setItem('escalateiq-theme', theme)
  }, [theme])

  const isHero = location.pathname === "/"

  return (
    <ErrorBoundary>
      {isHero ? (
        <Routes>
          <Route path="/" element={<HeroPage />} />
        </Routes>
      ) : (
        <AppLayout
          onOpenCommand={() => setCommandOpen(true)}
          onNewCase={() => setNewCaseOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
        >
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/case/:id" element={<CaseDetail />} />
            <Route path="/demo" element={<DemoScenarios />} />
            <Route path="/demo/:id" element={<DemoRunner />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/integrations" element={<Integrations />} />
            <Route path="/audit-trail" element={<AuditTrail />} />
            <Route path="/agents" element={<AgentConsole />} />
            <Route path="/escalategpt" element={<EscalateGPT />} />
            <Route path="/generate/:caseId" element={<DocumentGenerator />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AppLayout>
      )}

      <CommandPalette isOpen={commandOpen} onClose={() => setCommandOpen(false)} />
      <NewCaseModal isOpen={newCaseOpen} onClose={() => setNewCaseOpen(false)} />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ErrorBoundary>
  )
}
