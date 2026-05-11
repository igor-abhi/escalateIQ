import { Link } from 'react-router-dom'
import { Ghost, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="card max-w-lg w-full text-center py-16 px-8">
        <div className="w-16 h-16 rounded-full bg-brand-teal/10 border border-brand-teal/20 flex items-center justify-center mx-auto mb-6">
          <Ghost className="w-8 h-8 text-brand-teal" />
        </div>
        <h1 className="text-5xl font-bold text-brand-text mb-2">404</h1>
        <p className="text-brand-muted text-sm mb-8">
          This page doesn't exist or has been moved.
        </p>
        <Link to="/dashboard" className="btn btn-primary inline-flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
      </div>
    </div>
  )
}
