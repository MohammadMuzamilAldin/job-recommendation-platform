import { useState } from 'react'
import { getCareerAdvice } from '../../services/api'

export default function CareerAdvisorTab() {
  const [interests, setInterests] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleGenerate = async () => {
    setLoading(true); setError(''); setData(null)
    try {
      const res = await getCareerAdvice({ interests })
      setData(res.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to get career advice')
    } finally { setLoading(false) }
  }

  return (
    <div className="space-y-6">
      <div className="glass rounded-2xl p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">AI Career Path Advisor</h2>
        <p className="text-sm text-gray-500 mb-4">Get personalized career path recommendations based on your skills and interests.</p>
        <div className="flex gap-3">
          <input type="text" value={interests} onChange={e => setInterests(e.target.value)}
            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="Your interests (e.g., AI, cloud, startups — optional)" />
          <button onClick={handleGenerate} disabled={loading}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-xl font-medium hover:shadow-lg hover:shadow-indigo-200 disabled:opacity-50 transition">
            {loading ? '🚀 Analyzing...' : '🚀 Get Advice'}
          </button>
        </div>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      </div>

      {data && (
        <div className="animate-fade-in space-y-6">
          {/* Current Level */}
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <p className="text-sm text-gray-500 mb-1">Your Current Level</p>
            <p className="text-3xl font-extrabold gradient-text capitalize">{data.current_level}</p>
          </div>

          {/* Career Paths */}
          <div>
            <h3 className="font-bold text-gray-900 text-lg mb-4">🛤️ Recommended Career Paths</h3>
            <div className="grid gap-4">
              {data.recommended_paths?.map((path, i) => (
                <div key={i} className="bg-white rounded-2xl shadow-lg p-6 card-hover border-l-4 border-indigo-500">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-bold text-gray-900 text-lg">{path.title}</h4>
                    {path.salary_range && (
                      <span className="text-sm bg-green-50 text-green-700 px-3 py-1 rounded-full font-medium">{path.salary_range}</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{path.description}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                    <span>⏱️ {path.timeline}</span>
                  </div>
                  {path.skills_to_add?.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1.5 font-medium">Skills to develop:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {path.skills_to_add.map((s, j) => (
                          <span key={j} className="skill-tag text-xs px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Immediate Actions */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="font-bold text-gray-900 mb-4 text-lg">⚡ Immediate Actions</h3>
            <div className="space-y-2">
              {data.immediate_actions?.map((a, i) => (
                <div key={i} className="flex items-start gap-3 bg-gray-50 rounded-xl p-3">
                  <span className="text-white bg-gradient-to-r from-indigo-500 to-purple-500 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</span>
                  <p className="text-sm text-gray-700">{a}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Skills Assessment */}
          {data.skills_assessment && (
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h4 className="font-bold text-green-700 mb-3">💪 Strong Skills</h4>
                <div className="flex flex-wrap gap-1.5">
                  {data.skills_assessment.strong?.map((s, i) => (
                    <span key={i} className="text-xs px-2.5 py-1 bg-green-50 text-green-700 rounded-full">{s}</span>
                  ))}
                </div>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h4 className="font-bold text-yellow-700 mb-3">📈 Developing</h4>
                <div className="flex flex-wrap gap-1.5">
                  {data.skills_assessment.developing?.map((s, i) => (
                    <span key={i} className="text-xs px-2.5 py-1 bg-yellow-50 text-yellow-700 rounded-full">{s}</span>
                  ))}
                </div>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h4 className="font-bold text-red-700 mb-3">🎯 Gaps to Fill</h4>
                <div className="flex flex-wrap gap-1.5">
                  {data.skills_assessment.gaps?.map((s, i) => (
                    <span key={i} className="text-xs px-2.5 py-1 bg-red-50 text-red-700 rounded-full">{s}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Industry Trends */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="font-bold text-gray-900 mb-3 text-lg">📊 Industry Trends (2025-2026)</h3>
            <div className="flex flex-wrap gap-2">
              {data.industry_trends?.map((t, i) => (
                <span key={i} className="text-sm px-4 py-2 bg-purple-50 text-purple-700 rounded-xl border border-purple-100">{t}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
