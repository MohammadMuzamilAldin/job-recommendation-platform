import { useState } from 'react'
import { getInterviewPrep } from '../../services/api'

const DIFF_COLORS = { easy: 'bg-green-100 text-green-700', medium: 'bg-yellow-100 text-yellow-700', hard: 'bg-red-100 text-red-700' }

export default function InterviewPrepTab() {
  const [jobId, setJobId] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showTip, setShowTip] = useState({})

  const handleGenerate = async () => {
    if (!jobId) { setError('Enter a Job ID'); return }
    setLoading(true); setError(''); setData(null)
    try {
      const res = await getInterviewPrep(parseInt(jobId))
      setData(res.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate questions')
    } finally { setLoading(false) }
  }

  const toggleTip = (key) => setShowTip(prev => ({ ...prev, [key]: !prev[key] }))

  return (
    <div className="space-y-6">
      <div className="glass rounded-2xl p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">AI Interview Prep</h2>
        <p className="text-sm text-gray-500 mb-4">Enter a Job ID to get tailored interview questions with tips on how to answer them.</p>
        <div className="flex gap-3">
          <input type="number" value={jobId} onChange={e => setJobId(e.target.value)}
            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="Job ID (e.g., 42)" />
          <button onClick={handleGenerate} disabled={loading}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-xl font-medium hover:shadow-lg hover:shadow-indigo-200 disabled:opacity-50 transition">
            {loading ? '🎤 Preparing...' : '🎤 Generate Questions'}
          </button>
        </div>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      </div>

      {data && (
        <div className="animate-fade-in space-y-6">
          {data.job_title && (
            <div className="bg-indigo-50 rounded-xl p-3">
              <p className="text-sm text-indigo-700 font-medium">Preparing for: {data.job_title} at {data.company}</p>
            </div>
          )}

          {/* Technical Questions */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="font-bold text-gray-900 mb-4 text-lg">💻 Technical Questions</h3>
            <div className="space-y-3">
              {data.technical?.map((q, i) => (
                <div key={i} className="border border-gray-100 rounded-xl p-4">
                  <div className="flex items-start justify-between">
                    <p className="font-medium text-gray-800 flex-1">{q.question}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ml-3 ${DIFF_COLORS[q.difficulty] || DIFF_COLORS.medium}`}>
                      {q.difficulty?.toUpperCase()}
                    </span>
                  </div>
                  <button onClick={() => toggleTip(`tech-${i}`)} className="text-xs text-indigo-600 mt-2 hover:underline">
                    {showTip[`tech-${i}`] ? 'Hide tip ▲' : 'Show answer tip ▼'}
                  </button>
                  {showTip[`tech-${i}`] && (
                    <div className="mt-2 bg-green-50 rounded-lg p-3 text-sm text-green-800 border border-green-100">{q.tip}</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Behavioral Questions */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="font-bold text-gray-900 mb-4 text-lg">🧠 Behavioral Questions (STAR Format)</h3>
            <div className="space-y-3">
              {data.behavioral?.map((q, i) => (
                <div key={i} className="border border-gray-100 rounded-xl p-4">
                  <p className="font-medium text-gray-800">{q.question}</p>
                  <button onClick={() => toggleTip(`beh-${i}`)} className="text-xs text-indigo-600 mt-2 hover:underline">
                    {showTip[`beh-${i}`] ? 'Hide tip ▲' : 'Show answer tip ▼'}
                  </button>
                  {showTip[`beh-${i}`] && (
                    <div className="mt-2 bg-blue-50 rounded-lg p-3 text-sm text-blue-800 border border-blue-100">{q.tip}</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Situational Questions */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="font-bold text-gray-900 mb-4 text-lg">🎯 Situational Questions</h3>
            <div className="space-y-3">
              {data.situational?.map((q, i) => (
                <div key={i} className="border border-gray-100 rounded-xl p-4">
                  <p className="font-medium text-gray-800">{q.question}</p>
                  <button onClick={() => toggleTip(`sit-${i}`)} className="text-xs text-indigo-600 mt-2 hover:underline">
                    {showTip[`sit-${i}`] ? 'Hide tip ▲' : 'Show answer tip ▼'}
                  </button>
                  {showTip[`sit-${i}`] && (
                    <div className="mt-2 bg-purple-50 rounded-lg p-3 text-sm text-purple-800 border border-purple-100">{q.tip}</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Questions to Ask */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="font-bold text-gray-900 mb-4 text-lg">❓ Questions You Should Ask</h3>
            <ul className="space-y-2">
              {data.questions_to_ask?.map((q, i) => (
                <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                  <span className="text-indigo-500 mt-0.5 font-bold">{i + 1}.</span>{q}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
