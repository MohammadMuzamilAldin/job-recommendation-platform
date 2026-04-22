import { useState } from 'react'
import { generateCoverLetter } from '../../services/api'

export default function CoverLetterTab() {
  const [jobId, setJobId] = useState('')
  const [letter, setLetter] = useState('')
  const [meta, setMeta] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleGenerate = async () => {
    if (!jobId) { setError('Enter a Job ID'); return }
    setLoading(true); setError(''); setLetter('')
    try {
      const res = await generateCoverLetter(parseInt(jobId))
      setLetter(res.data.cover_letter)
      setMeta({ title: res.data.job_title, company: res.data.company })
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate cover letter')
    } finally { setLoading(false) }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(letter)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-6">
      <div className="glass rounded-2xl p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Generate a Cover Letter</h2>
        <p className="text-sm text-gray-500 mb-4">Enter a Job ID from your search results. The AI will write a personalized cover letter using your resume skills.</p>
        <div className="flex gap-3">
          <input type="number" value={jobId} onChange={e => setJobId(e.target.value)}
            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="Job ID (e.g., 42)" />
          <button onClick={handleGenerate} disabled={loading}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-xl font-medium hover:shadow-lg hover:shadow-indigo-200 disabled:opacity-50 transition">
            {loading ? '✍️ Writing...' : '✍️ Generate'}
          </button>
        </div>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      </div>

      {letter && (
        <div className="bg-white rounded-2xl shadow-lg p-6 animate-fade-in">
          {meta && (
            <div className="bg-indigo-50 rounded-xl p-3 mb-4">
              <p className="text-sm text-indigo-700 font-medium">{meta.title} at {meta.company}</p>
            </div>
          )}
          <div className="prose max-w-none">
            <pre className="whitespace-pre-wrap font-sans text-gray-800 text-sm leading-relaxed bg-gray-50 rounded-xl p-6">{letter}</pre>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={copyToClipboard}
              className={`px-5 py-2 rounded-xl font-medium text-sm transition ${
                copied ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}>
              {copied ? '✓ Copied!' : '📋 Copy to Clipboard'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
