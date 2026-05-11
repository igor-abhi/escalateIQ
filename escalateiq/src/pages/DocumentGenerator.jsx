import { useParams, useNavigate } from 'react-router-dom'
import { getCaseById } from '../data/mockCases'
import { useState } from 'react'
import { callClaude, SYSTEM_PROMPTS } from '../hooks/useClaude'
import { formatCurrencyFull } from '../utils/riskCalc'
import { ArrowLeft, Download, Copy, FileText } from 'lucide-react'

const letterTypes = [
  { id: "settlement", label: "Settlement Offer Letter" },
  { id: "apology", label: "Apology & Acknowledgement" },
  { id: "final", label: "Final Decision Notice" },
  { id: "prelitigation", label: "Pre-Litigation Warning" },
]

export default function DocumentGenerator() {
  const { caseId } = useParams()
  const navigate = useNavigate()
  const caseData = getCaseById(caseId)

  const [letterType, setLetterType] = useState("settlement")
  const [tone, setTone] = useState("Formal")
  const [includeCompliance, setIncludeCompliance] = useState(true)
  const [jurisdictionOverride, setJurisdictionOverride] = useState(caseData?.jurisdiction || "India")
  const [generating, setGenerating] = useState(false)
  const [letter, setLetter] = useState("")
  const [error, setError] = useState(null)

  if (!caseData) {
    return (
      <div className="p-6 text-center">
        <p className="text-brand-muted">Case not found.</p>
        <button onClick={() => navigate("/dashboard")} className="mt-4 text-brand-teal hover:underline">← Back to Dashboard</button>
      </div>
    )
  }

  const generate = async () => {
    setGenerating(true)
    setLetter("")
    setError(null)

    const selectedType = letterTypes.find(t => t.id === letterType)?.label || "Settlement Offer Letter"

    const prompt = `Generate a ${selectedType} for:
Customer: ${caseData.customer.name}
Case ID: ${caseData.id}
Claim Type: ${caseData.claimType}
Claim Amount: ${formatCurrencyFull(caseData.claimAmount, caseData.currency)}
Settlement Offered: ${formatCurrencyFull(caseData.settlementOffered, caseData.currency)}
Jurisdiction: ${jurisdictionOverride}
Tone: ${tone}
${includeCompliance && jurisdictionOverride === "India" ? "Include IRDAI compliance language and relevant IRDAI circular references." : ""}
${jurisdictionOverride === "UK" ? "Include Arbitration Act 2025 reference where applicable." : ""}
${jurisdictionOverride === "USA" ? "Include No Surprises Act reference where applicable." : ""}`

    try {
      await callClaude({
        systemPrompt: SYSTEM_PROMPTS.documentGenerator,
        userPrompt: prompt,
        stream: true,
        onChunk: (text) => setLetter(text)
      })
      setGenerating(false)
    } catch (err) {
      setError(err.message)
      setGenerating(false)
    }
  }

  const copyToClipboard = () => navigator.clipboard.writeText(letter)

  const downloadTxt = () => {
    const blob = new Blob([letter], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${caseData.id}-letter.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 animate-fade-in max-w-4xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-brand-muted hover:text-brand-text text-sm mb-4">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="flex items-center gap-3 mb-6">
        <FileText size={20} className="text-brand-teal" />
        <h1 className="text-2xl font-bold text-brand-text">Generate Correspondence</h1>
        <span className="text-sm text-brand-muted font-mono">{caseData.id}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Controls */}
        <div className="space-y-5">
          <div>
            <label className="text-sm text-brand-muted mb-2 block">Letter Type</label>
            <div className="grid grid-cols-2 gap-2">
              {letterTypes.map(t => (
                <button
                  key={t.id}
                  onClick={() => setLetterType(t.id)}
                  className={`p-3 rounded-lg border text-sm text-left transition-colors ${
                    letterType === t.id ? "border-brand-teal bg-brand-teal/10 text-brand-teal" : "border-brand-border text-brand-muted hover:border-brand-teal/30"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm text-brand-muted mb-2 block">Tone</label>
            <div className="flex gap-2">
              {["Firm", "Conciliatory", "Formal"].map(t => (
                <button
                  key={t}
                  onClick={() => setTone(t)}
                  className={`px-4 py-2 rounded-lg border text-sm transition-colors ${
                    tone === t ? "border-brand-teal bg-brand-teal/10 text-brand-teal" : "border-brand-border text-brand-muted hover:border-brand-teal/30"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm text-brand-muted mb-2 block">Jurisdiction</label>
            <div className="flex gap-2">
              {["India", "USA", "UK"].map(j => (
                <button
                  key={j}
                  onClick={() => setJurisdictionOverride(j)}
                  className={`px-4 py-2 rounded-lg border text-sm transition-colors ${
                    jurisdictionOverride === j ? "border-brand-teal bg-brand-teal/10 text-brand-teal" : "border-brand-border text-brand-muted hover:border-brand-teal/30"
                  }`}
                >
                  {j}
                </button>
              ))}
            </div>
          </div>

          {jurisdictionOverride === "India" && (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIncludeCompliance(!includeCompliance)}
                className={`w-10 h-6 rounded-full transition-colors ${includeCompliance ? "bg-brand-teal" : "bg-brand-border"} relative`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${includeCompliance ? "left-5" : "left-1"}`} />
              </button>
              <span className="text-sm text-brand-muted">Include IRDAI compliance language</span>
            </div>
          )}

          <div className="bg-brand-card border border-brand-border rounded-xl p-4 text-sm">
            <h4 className="text-brand-text font-semibold mb-2">Pre-filled Case Data</h4>
            <div className="space-y-1 text-brand-muted">
              <div>Customer: <span className="text-brand-text">{caseData.customer.name}</span></div>
              <div>Claim: <span className="text-brand-text">{formatCurrencyFull(caseData.claimAmount, caseData.currency)}</span></div>
              <div>Offer: <span className="text-brand-text">{formatCurrencyFull(caseData.settlementOffered, caseData.currency)}</span></div>
              <div>Type: <span className="text-brand-text">{caseData.claimType}</span></div>
            </div>
          </div>

          <button
            onClick={generate}
            disabled={generating}
            className="w-full bg-brand-teal text-brand-dark font-semibold py-3 rounded-lg hover:bg-[#7C3AED] transition-colors disabled:opacity-50"
          >
            {generating ? "Generating..." : "Generate Letter →"}
          </button>

          {error && <p className="text-brand-red text-sm">{error}</p>}
        </div>

        {/* Preview */}
        <div>
          {letter ? (
            <div className="bg-brand-card border border-brand-border rounded-xl p-6 sticky top-[76px]">
              <pre className="whitespace-pre-wrap text-sm text-brand-text font-sans leading-relaxed max-h-[60vh] overflow-y-auto">
                {letter}
              </pre>
              <div className="flex items-center gap-3 mt-4 pt-4 border-t border-brand-border">
                <button onClick={copyToClipboard} className="flex items-center gap-1 px-4 py-2 bg-brand-teal text-brand-dark font-semibold rounded-lg text-sm hover:bg-[#7C3AED]">
                  <Copy size={14} /> Copy
                </button>
                <button onClick={downloadTxt} className="flex items-center gap-1 px-4 py-2 border border-brand-border text-brand-text rounded-lg text-sm hover:border-brand-teal/30">
                  <Download size={14} /> Download .txt
                </button>
                <button onClick={() => { setLetter(""); setGenerating(false) }} className="px-4 py-2 text-brand-muted text-sm hover:text-brand-text">
                  Start Over
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-brand-card border border-brand-border rounded-xl p-12 flex items-center justify-center text-center sticky top-[76px]">
              <div>
                <FileText size={40} className="text-brand-muted mx-auto mb-3 opacity-30" />
                <p className="text-brand-muted text-sm">Letter preview will appear here</p>
                <p className="text-xs text-brand-muted mt-1">Content streams in real-time as it's generated</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
