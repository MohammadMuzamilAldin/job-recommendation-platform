import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSavedJobs, unsaveJob } from '../services/api'

export default function SavedJobsPage() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    async function load() {
      try {
        const res = await getSavedJobs()
        setJobs(res.data.saved_jobs || [])
      } catch (err) { console.error(err) }
      finally { setLoading(false) }
    }
    load()
  }, [])

  const handleUnsave = async (jobId) => {
    try {
      await unsaveJob(jobId)
      setJobs(prev => prev.filter(j => j.job_id !== jobId))
    } catch (err) { console.error(err) }
  }

  if (loading) return <div className="text-center py-16 text-gray-400">Loading saved jobs...</div>

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Saved Jobs</h1>
      <p className="text-gray-500 mb-8">Jobs you've bookmarked for later.</p>

      {jobs.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
          <p className="text-gray-400 text-lg">No saved jobs yet. Save jobs from the dashboard!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map(job => (
            <div key={job.job_id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                <p className="text-sm text-gray-500">{job.company} &middot; {job.location}</p>
                <p className="text-xs text-gray-400 mt-1">Saved: {new Date(job.saved_at).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => navigate(`/apply/${job.job_id}`)}
                  className="text-sm bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition font-medium">
                  Apply
                </button>
                <button onClick={() => handleUnsave(job.job_id)}
                  className="text-sm bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition font-medium">
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
