import { useState, useEffect } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { getSkillGap } from '../services/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

export default function SkillGapPage() {
  const { jobId } = useParams()
  const [searchParams] = useSearchParams()
  const skills = searchParams.get('skills') || ''
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [expandedSkill, setExpandedSkill] = useState(null)

  useEffect(() => {
    async function fetchGap() {
      try {
        const res = await getSkillGap(skills, parseInt(jobId))
        setData(res.data)
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to analyze skill gap')
      } finally { setLoading(false) }
    }
    fetchGap()
  }, [jobId, skills])

  if (loading) return <div className="text-center py-16 text-gray-400">Analyzing skill gaps...</div>
  if (error) return <div className="bg-red-50 text-red-600 p-4 rounded-lg">{error}</div>
  if (!data) return null

  const chartData = data.missing_skills.map(s => ({
    name: s.skill, priority: s.priority, required: s.is_required,
  }))

  return (
    <div>
      <Link to="/" className="text-sm text-indigo-600 hover:underline mb-4 inline-block">&larr; Back to results</Link>

      <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Skill Gap Analysis</h1>
        <p className="text-gray-500 mb-6">{data.job_title}</p>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-green-50 rounded-xl p-4 text-center border border-green-100">
            <div className="text-3xl font-bold text-green-600">{data.matched_count}</div>
            <div className="text-sm text-green-700">Skills Matched</div>
          </div>
          <div className="bg-red-50 rounded-xl p-4 text-center border border-red-100">
            <div className="text-3xl font-bold text-red-600">{data.gap_count}</div>
            <div className="text-sm text-red-700">Skills Missing</div>
          </div>
          <div className="bg-blue-50 rounded-xl p-4 text-center border border-blue-100">
            <div className="text-3xl font-bold text-blue-600">{data.total_required}</div>
            <div className="text-sm text-blue-700">Total Required</div>
          </div>
        </div>

        {chartData.length > 0 && (
          <>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Missing Skills by Priority</h2>
            <ResponsiveContainer width="100%" height={Math.max(300, chartData.length * 45)}>
              <BarChart data={chartData} layout="vertical" margin={{ left: 130, right: 20, top: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 2.5]} />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="priority" radius={[0, 6, 6, 0]}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.required ? '#EF4444' : '#F59E0B'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="flex gap-6 mt-4 text-sm">
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-red-500"></span> Required skill</div>
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-yellow-500"></span> Preferred skill</div>
            </div>
          </>
        )}

        {chartData.length === 0 && (
          <div className="text-center py-8 text-green-600 font-medium text-lg">
            🎉 You have all the skills needed for this role!
          </div>
        )}
      </div>

      {/* Learning Resources Section */}
      {data.missing_skills.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">📚 Improve Your Skills</h2>
          <p className="text-gray-500 mb-6">Here are curated resources to help you learn the missing skills.</p>

          <div className="space-y-4">
            {data.missing_skills.map((skill) => (
              <div key={skill.skill} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <button
                  onClick={() => setExpandedSkill(expandedSkill === skill.skill ? null : skill.skill)}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition"
                >
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      skill.is_required ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {skill.is_required ? 'Required' : 'Preferred'}
                    </span>
                    <span className="font-semibold text-gray-900">{skill.skill}</span>
                  </div>
                  <span className="text-gray-400 text-xl">{expandedSkill === skill.skill ? '−' : '+'}</span>
                </button>

                {expandedSkill === skill.skill && skill.resources && (
                  <div className="px-6 pb-5 border-t border-gray-100 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* YouTube */}
                      <div className="bg-red-50 rounded-lg p-4">
                        <h4 className="font-semibold text-red-800 mb-3 flex items-center gap-2">
                          <span>▶</span> YouTube Tutorials
                        </h4>
                        <div className="space-y-2">
                          {skill.resources.youtube?.map((url, i) => (
                            <a key={i} href={url} target="_blank" rel="noopener noreferrer"
                              className="block text-sm text-red-700 hover:text-red-900 hover:underline truncate">
                              {url.includes('results') ? '🔍 Search tutorials' : `📹 Tutorial ${i + 1}`}
                            </a>
                          ))}
                        </div>
                      </div>

                      {/* Courses */}
                      <div className="bg-blue-50 rounded-lg p-4">
                        <h4 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                          <span>🎓</span> Online Courses
                        </h4>
                        <div className="space-y-2">
                          {skill.resources.courses?.map((url, i) => (
                            <a key={i} href={url} target="_blank" rel="noopener noreferrer"
                              className="block text-sm text-blue-700 hover:text-blue-900 hover:underline truncate">
                              {url.includes('coursera') ? '📘 Coursera' : url.includes('udemy') ? '📗 Udemy' : `Course ${i + 1}`}
                            </a>
                          ))}
                        </div>
                      </div>

                      {/* Books */}
                      <div className="bg-green-50 rounded-lg p-4">
                        <h4 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                          <span>📖</span> Recommended Books
                        </h4>
                        <div className="space-y-2">
                          {skill.resources.books?.map((book, i) => (
                            <p key={i} className="text-sm text-green-700">{book}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
