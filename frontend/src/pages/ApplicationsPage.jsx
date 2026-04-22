import { useState, useEffect } from 'react'
import { getApplications, updateApplication } from '../services/api'

const STATUS_COLORS = {
  applied: 'bg-blue-100 text-blue-700',
  interview: 'bg-yellow-100 text-yellow-700',
  offer: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
}

const STATUS_OPTIONS = ['applied', 'interview', 'offer', 'rejected']

export default function ApplicationsPage() {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const res = await getApplications()
        setApps(res.data.applications || [])
      } catch (err) { console.error(err) }
      finally { setLoading(false) }
    }
    load()
  }, [])

  const handleStatusChange = async (appId, newStatus) => {
    try {
      await updateApplication(appId, { status: newStatus })
      setApps(prev => prev.map(a => a.application_id === appId ? { ...a, status: newStatus } : a))
    } catch (err) { console.error(err) }
  }

  const handleNoteChange = async (appId, note) => {
    try {
      await updateApplication(appId, { response_note: note })
      setApps(prev => prev.map(a => a.application_id === appId ? { ...a, response_note: note } : a))
    } catch (err) { console.error(err) }
  }

  if (loading) return <div className="text-center py-16 text-gray-400">Loading applications...</div>

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">My Applications</h1>
      <p className="text-gray-500 mb-8">Track the status of all your job applications.</p>

      {apps.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
          <p className="text-gray-400 text-lg">No applications yet. Find jobs and apply!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {apps.map(app => (
            <div key={app.application_id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{app.title}</h3>
                  <p className="text-sm text-gray-500">{app.company} &middot; {app.location}</p>
                  <p className="text-xs text-gray-400 mt-1">Applied: {new Date(app.applied_at).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <select value={app.status} onChange={e => handleStatusChange(app.application_id, e.target.value)}
                    className={`text-sm font-medium px-3 py-1.5 rounded-lg border-0 cursor-pointer ${STATUS_COLORS[app.status] || 'bg-gray-100 text-gray-700'}`}>
                    {STATUS_OPTIONS.map(s => (
                      <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <input type="text" placeholder="Add notes (e.g., interview date, response received...)"
                  defaultValue={app.response_note}
                  onBlur={e => handleNoteChange(app.application_id, e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none text-gray-600" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
