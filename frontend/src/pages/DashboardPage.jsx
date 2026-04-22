import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { getRecommendations, uploadResume, saveJob, getProfile } from '../services/api'
import JobCard from '../components/JobCard'

export default function DashboardPage() {
  const [skills, setSkills] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [uploadMsg, setUploadMsg] = useState('')
  const [savedIds, setSavedIds] = useState(new Set())
  const [resumeFile, setResumeFile] = useState('')
  const autoSearched = useRef(false)
  const navigate = useNavigate()

  // Load skills from profile and auto-search
  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await getProfile()
        const profile = res.data
        if (profile.skills && profile.skills.length > 0) {
          const skillStr = profile.skills.join(', ')
          setSkills(skillStr)
          setUploadMsg(`${profile.skills.length} skills loaded from your profile`)
          // Auto-search with loaded skills
          if (!autoSearched.current) {
            autoSearched.current = true
            setLoading(true)
            try {
              const recRes = await getRecommendations(skillStr)
              setResults(recRes.data.recommendations || [])
            } catch (err) { /* silently fail */ }
            finally { setLoading(false) }
          }
        }
        if (profile.resume_filename) {
          setResumeFile(profile.resume_filename)
        }
      } catch (err) { /* no profile yet */ }
    }
    loadProfile()
  }, [])

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!skills.trim()) return
    setError(''); setLoading(true)
    try {
      const res = await getRecommendations(skills)
      setResults(res.data.recommendations || [])
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to get recommendations')
    } finally { setLoading(false) }
  }

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true); setUploadMsg(''); setError('')
    try {
      const res = await uploadResume(file)
      const extracted = res.data.skills || []
      if (extracted.length > 0) {
        const skillStr = extracted.join(', ')
        setSkills(skillStr)
        setResumeFile(file.name)
        setUploadMsg(`Extracted ${extracted.length} skills from ${file.name} — saved to your profile`)
        // Auto-search after upload
        setLoading(true)
        try {
          const recRes = await getRecommendations(skillStr)
          setResults(recRes.data.recommendations || [])
        } catch (err) { /* silently fail */ }
        finally { setLoading(false) }
      } else {
        setUploadMsg('No skills found in the resume. Try entering them manually.')
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to process resume')
    } finally { setUploading(false); e.target.value = '' }
  }

  const handleClearResume = () => {
    setSkills(''); setResumeFile(''); setUploadMsg(''); setResults([])
  }

  const handleSaveJob = async (jobId) => {
    try {
      await saveJob(jobId)
      setSavedIds(prev => new Set([...prev, jobId]))
    } catch (err) { setSavedIds(prev => new Set([...prev, jobId])) }
  }

  const handleApply = (jobId) => {
    navigate(`/apply/${jobId}?skills=${encodeURIComponent(skills)}`)
  }

  const handleSkillGap = (jobId) => {
    navigate(`/skill-gap/${jobId}?skills=${encodeURIComponent(skills)}`)
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Your Perfect Job</h1>
        <p className="text-gray-500">Enter your skills or upload your resume and we'll match you with the best opportunities using AI.</p>
      </div>

      <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-lg p-6 mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-2">Your Skills</label>
        <div className="flex gap-3">
          <input type="text" value={skills} onChange={e => setSkills(e.target.value)}
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            placeholder="e.g. Python, SQL, Machine Learning, Docker, React" />
          <button type="submit" disabled={loading}
            className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 transition whitespace-nowrap">
            {loading ? 'Searching...' : 'Get Matches'}
          </button>
        </div>

        <div className="flex items-center gap-4 mt-4">
          <div className="flex-1 border-t border-gray-200"></div>
          <span className="text-xs text-gray-400 uppercase">or</span>
          <div className="flex-1 border-t border-gray-200"></div>
        </div>

        <div className="mt-4 flex items-center gap-3 flex-wrap">
          <label className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 border-2 border-dashed border-indigo-300 rounded-lg text-indigo-600 hover:bg-indigo-50 transition">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <span className="text-sm font-medium">{uploading ? 'Extracting skills...' : 'Upload Resume (PDF, DOCX, TXT)'}</span>
            <input type="file" className="hidden" accept=".pdf,.docx,.txt" onChange={handleResumeUpload} disabled={uploading} />
          </label>
          {resumeFile && (
            <div className="flex items-center gap-2 px-3 py-2 bg-green-50 rounded-lg border border-green-200">
              <span className="text-sm text-green-700 font-medium">📄 {resumeFile}</span>
              <button type="button" onClick={handleClearResume} className="text-xs text-red-500 hover:text-red-700 font-bold">✕</button>
            </div>
          )}
        </div>
        {uploadMsg && <div className="mt-3 text-sm text-green-600 bg-green-50 px-4 py-2 rounded-lg">{uploadMsg}</div>}
        <p className="text-xs text-gray-400 mt-3">Skills persist across sessions. Jobs auto-load when you return.</p>
      </form>

      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">{error}</div>}

      {loading && (
        <div className="text-center py-8 text-gray-400">Finding the best matches for you...</div>
      )}

      {!loading && results.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Top {results.length} Matches</h2>
          <div className="space-y-4">
            {results.map((job, i) => (
              <JobCard key={job.job_id} job={job} rank={i + 1}
                onApply={handleApply} onSkillGap={handleSkillGap}
                onSave={handleSaveJob} isSaved={savedIds.has(job.job_id)} />
            ))}
          </div>
        </div>
      )}

      {!loading && results.length === 0 && !error && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg">Enter your skills or upload a resume to find matching jobs.</p>
        </div>
      )}
    </div>
  )
}
