import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getJobDetails, getProfile, applyToJob } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function ApplyPage() {
  const { jobId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [profile, setProfile] = useState({})
  const [coverNote, setCoverNote] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [step, setStep] = useState('review') // review -> external -> confirm -> done
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadData() {
      try {
        const [jobRes, profileRes] = await Promise.all([
          getJobDetails(parseInt(jobId)),
          getProfile()
        ])
        setJob(jobRes.data)
        setProfile(profileRes.data)
      } catch (err) {
        setError('Failed to load job details')
      } finally { setLoading(false) }
    }
    loadData()
  }, [jobId])

  const openExternalJob = () => {
    if (job?.url) {
      window.open(job.url, '_blank', 'noopener,noreferrer')
    } else {
      const query = encodeURIComponent(`${job?.title} ${job?.company} careers apply`)
      window.open(`https://www.google.com/search?q=${query}`, '_blank', 'noopener,noreferrer')
    }
    setStep('confirm')
  }

  const confirmApplied = async () => {
    setSubmitting(true); setError('')
    try {
      await applyToJob(parseInt(jobId), coverNote)
      setStep('done')
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save application')
    } finally { setSubmitting(false) }
  }

  const didNotApply = () => {
    navigate('/')
  }

  if (loading) return <div className="text-center py-16 text-gray-400">Loading...</div>

  // ─── STEP 3: Done ───────────────────────────────────────────────
  if (step === 'done') {
    return (
      <div className="max-w-2xl mx-auto mt-8">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="text-5xl mb-4">🎉</div>
          <h1 className="text-2xl font-bold text-green-600 mb-2">Application Tracked!</h1>
          <p className="text-gray-600 mb-6">
            Your application for <strong>{job?.title}</strong> at <strong>{job?.company}</strong> has been saved.
            You can track its status in My Applications.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <button onClick={() => navigate('/applications')}
              className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition font-medium">
              View My Applications
            </button>
            <button onClick={() => navigate('/')}
              className="bg-gray-100 text-gray-700 px-6 py-2.5 rounded-lg hover:bg-gray-200 transition font-medium">
              Find More Jobs
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ─── STEP 2: Confirm after external redirect ───────────────────
  if (step === 'confirm') {
    return (
      <div className="max-w-2xl mx-auto mt-8">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="text-5xl mb-4">🤔</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Did you complete the application?</h1>
          <p className="text-gray-600 mb-2">
            For <strong>{job?.title}</strong> at <strong>{job?.company}</strong>
          </p>
          <p className="text-sm text-gray-400 mb-6">
            We opened the company's job page for you. Let us know if you submitted your application so we can track it.
          </p>

          <div className="flex gap-3 justify-center flex-wrap">
            <button onClick={confirmApplied} disabled={submitting}
              className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 transition font-medium text-lg">
              {submitting ? 'Saving...' : 'Yes, I Applied ✓'}
            </button>
            <button onClick={openExternalJob}
              className="bg-blue-100 text-blue-700 px-6 py-3 rounded-lg hover:bg-blue-200 transition font-medium">
              Open Job Page Again
            </button>
            <button onClick={didNotApply}
              className="bg-gray-100 text-gray-600 px-6 py-3 rounded-lg hover:bg-gray-200 transition font-medium">
              No, Not Yet
            </button>
          </div>

          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mt-4 text-sm">{error}</div>}
        </div>
      </div>
    )
  }

  // ─── STEP 1: Review details before applying ────────────────────
  return (
    <div className="max-w-2xl mx-auto mt-4">
      <button onClick={() => navigate(-1)} className="text-sm text-indigo-600 hover:underline mb-4 inline-block">&larr; Back</button>

      {job && (
        <div className="bg-indigo-50 rounded-xl p-4 mb-6">
          <h2 className="font-semibold text-indigo-900">{job.title}</h2>
          <p className="text-sm text-indigo-700">{job.company} &middot; {job.location}</p>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Apply for This Position</h1>
        <p className="text-sm text-gray-500 mb-6">Review your details below. Click "Apply on Company Site" to submit your application.</p>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <div className="px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-700">
                {profile.name || user?.name || '—'}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <div className="px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-700">
                {profile.email || user?.email || '—'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <div className="px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-500">
                {profile.phone || 'Not set'}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <div className="px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-500">
                {profile.location || 'Not set'}
              </div>
            </div>
          </div>

          {profile.skills?.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Your Skills</label>
              <div className="flex flex-wrap gap-1.5">
                {profile.skills.map(skill => (
                  <span key={skill} className="text-xs px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full">{skill}</span>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cover Note (copy this to the application)</label>
            <textarea value={coverNote} onChange={e => setCoverNote(e.target.value)} rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              placeholder="Why you're a great fit for this role... You can copy this text when filling out the external application." />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <p className="text-sm text-blue-800">
              <strong>How this works:</strong> We'll open the company's job posting in a new tab so you can apply directly. After you return, we'll ask if you completed the application to track it for you.
            </p>
          </div>

          <button onClick={openExternalJob}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition text-lg">
            Apply on Company Site →
          </button>
        </div>
      </div>
    </div>
  )
}
