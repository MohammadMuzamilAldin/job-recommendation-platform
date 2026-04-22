import { useState } from 'react'
import { analyzeResume } from '../../services/api'

export default function ResumeAnalyzerTab() {
  const [targetRole, setTargetRole] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleAnalyze = async () => {
    setLoading(true); setError(''); setAnalysis(null)
    try {
      const res = await analyzeResume(targetRole)
      setAnalysis(res.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze resume')
    } finally { setLoading(false) }
  }

  const scoreColor = (score) => score >= 80 ? 'text-green-600' : score >= 60 ? 'text-yellow-600' : 'text-red-600'
  const scoreBg = (score) => score >= 80 ? 'from-green-400 to-emerald-500' : score >= 60 ? 'from-yellow-400 to-orange-500' : 'from-red-400 to-red-500'

  return (
    <div className="space-y-6">
      <div className="glass rounded-2xl p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">AI Resume Analyzer</h2>
        <p className="text-sm text-gray-500 mb-4">Upload a resume first (from Dashboard), then get an AI-powered analysis with score, strengths, and improvements.</p>
        <div className="flex gap-3">
          <input type="text" value={targetRole} onChange={e => setTargetRole(e.target.value)}
            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="Target role (e.g., Data Engineer, optional)" />
          <button onClick={handleAnalyze} disabled={loading}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-xl font-medium hover:shadow-lg hover:shadow-indigo-200 disabled:opacity-50 transition">
            {loading ? '🔍 Analyzing...' : '🔍 Analyze Resume'}
          </button>
        </div>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      </div>

      {analysis && (
        <div className="animate-fade-in space-y-6">
          {/* Score Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
              <div className={`text-5xl font-extrabold bg-gradient-to-br ${scoreBg(analysis.score)} bg-clip-text text-transparent`}>
                {analysis.score}
              </div>
              <div className="text-sm text-gray-500 mt-1 font-medium">Overall Score</div>
              <div className="w-full bg-gray-100 rounded-full h-2 mt-3">
                <div className={`h-2 rounded-full bg-gradient-to-r ${scoreBg(analysis.score)}`} style={{width: `${analysis.score}%`}}></div>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
              <div className={`text-5xl font-extrabold bg-gradient-to-br ${scoreBg(analysis.ats_score || 65)} bg-clip-text text-transparent`}>
                {analysis.ats_score || '—'}
              </div>
              <div className="text-sm text-gray-500 mt-1 font-medium">ATS Compatibility</div>
              <div className="w-full bg-gray-100 rounded-full h-2 mt-3">
                <div className={`h-2 rounded-full bg-gradient-to-r ${scoreBg(analysis.ats_score || 65)}`} style={{width: `${analysis.ats_score || 65}%`}}></div>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <p className="text-gray-700 font-medium">{analysis.summary}</p>
          </div>

          {/* Strengths & Improvements */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="font-bold text-green-700 mb-3 flex items-center gap-2">💪 Strengths</h3>
              <ul className="space-y-2">
                {analysis.strengths?.map((s, i) => (
                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-green-500 mt-0.5">✓</span>{s}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="font-bold text-red-700 mb-3 flex items-center gap-2">🔧 Improvements</h3>
              <ul className="space-y-2">
                {analysis.improvements?.map((s, i) => (
                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-red-500 mt-0.5">→</span>{s}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Missing Keywords & ATS Tips */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="font-bold text-amber-700 mb-3">🔑 Missing Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.missing_keywords?.map((k, i) => (
                  <span key={i} className="text-xs px-3 py-1.5 bg-amber-50 text-amber-700 rounded-full border border-amber-200">{k}</span>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="font-bold text-blue-700 mb-3">🤖 ATS Tips</h3>
              <ul className="space-y-2">
                {analysis.ats_tips?.map((t, i) => (
                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">•</span>{t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
