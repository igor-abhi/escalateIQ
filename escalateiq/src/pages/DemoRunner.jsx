import { useParams, Link } from 'react-router-dom'
import { demoScenarios } from '../data/demoScenarios'
import { getCaseById } from '../data/mockCases'
import CaseDetail from './CaseDetail'
import { ArrowLeft } from 'lucide-react'

export default function DemoRunner() {
  const { id } = useParams()
  const scenario = demoScenarios.find(s => s.id === id)

  if (!scenario) {
    return (
      <div className="p-6 text-center">
        <p className="text-brand-muted">Scenario not found.</p>
        <Link to="/demo" className="text-brand-teal hover:underline mt-4 inline-block">← Back to Scenarios</Link>
      </div>
    )
  }

  return (
    <div>
      <div className="px-6 pt-4">
        <Link to="/demo" className="inline-flex items-center gap-1 text-brand-muted hover:text-brand-text text-sm mb-2">
          <ArrowLeft size={14} /> Back to Scenarios
        </Link>
      </div>
      <CaseDetail
        autoRun={true}
        demoBanner={`Scenario: ${scenario.title} · This case is pre-loaded for demonstration`}
        overrideCaseId={scenario.caseId}
        key={scenario.caseId}
      />
    </div>
  )
}
