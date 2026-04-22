import axios from 'axios'

const api = axios.create({ baseURL: '/api/v1' })

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auth
export const registerUser = (data) => api.post('/auth/register', data)
export const loginUser = (data) => api.post('/auth/login', data)

// Profile
export const getProfile = () => api.get('/profile')
export const updateProfile = (data) => api.put('/profile', data)

// Resume
export const uploadResume = (file) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post('/upload-resume', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
}
export const getResumes = () => api.get('/resumes')
export const deleteResume = (filename) => api.delete(`/resumes/${filename}`)

// Recommendations
export const getRecommendations = (skills) => api.post('/recommendations', { skills })

// Skill Gap
export const getSkillGap = (userSkills, jobId) =>
  api.post('/skill-gap', { user_skills: userSkills, job_id: jobId })

// Learning Resources
export const getLearningResources = (skills) => api.post('/learning-resources', { skills })

// Saved Jobs
export const saveJob = (jobId) => api.post('/saved-jobs', { job_id: jobId })
export const unsaveJob = (jobId) => api.delete(`/saved-jobs/${jobId}`)
export const getSavedJobs = () => api.get('/saved-jobs')

// Applications
export const applyToJob = (jobId, coverNote) =>
  api.post('/applications', { job_id: jobId, cover_note: coverNote || '' })
export const getApplications = () => api.get('/applications')
export const updateApplication = (appId, data) => api.put(`/applications/${appId}`, data)

// Job Details
export const getJobDetails = (jobId) => api.get(`/jobs/${jobId}`)

// ─── AI Features ──────────────────────────────────────────────────
export const generateCoverLetter = (jobId) => api.post('/ai/cover-letter', { job_id: jobId })
export const analyzeResume = (targetRole) => api.post('/ai/analyze-resume', { target_role: targetRole || '' })
export const getInterviewPrep = (jobId) => api.post('/ai/interview-prep', { job_id: jobId })
export const getCareerAdvice = (data) => api.post('/ai/career-advice', data || {})

export default api
