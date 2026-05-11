import { Component } from 'react'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'

export default class ErrorBoundary extends Component {
  state = { hasError: false, error: null }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="min-h-screen bg-brand-dark flex items-center justify-center p-6">
        <div className="card max-w-lg w-full text-center py-16 px-8">
          <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-8 h-8 text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-brand-text mb-2">Something went wrong</h1>
          <p className="text-brand-muted text-sm mb-8 leading-relaxed">
            An unexpected error occurred. Our engineering team has been notified.
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="btn btn-secondary flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" /> Retry
            </button>
            <a href="/dashboard" className="btn btn-primary flex items-center gap-2">
              <Home className="w-4 h-4" /> Dashboard
            </a>
          </div>
        </div>
      </div>
    )
  }
}
