import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import SkillGapPage from './pages/SkillGapPage'
import ApplicationsPage from './pages/ApplicationsPage'
import SavedJobsPage from './pages/SavedJobsPage'
import ApplyPage from './pages/ApplyPage'
import AIHubPage from './pages/AIHubPage'

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" />
}

function HomeRoute() {
  const { user } = useAuth()
  return user ? <DashboardPage /> : <LandingPage />
}

export default function App() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen">
      {/* Only show navbar when logged in — landing page has its own nav */}
      {user && <Navbar />}
      <main className={user ? "max-w-6xl mx-auto px-4 py-8" : ""}>
        <Routes>
          <Route path="/" element={<HomeRoute />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/skill-gap/:jobId" element={<ProtectedRoute><SkillGapPage /></ProtectedRoute>} />
          <Route path="/apply/:jobId" element={<ProtectedRoute><ApplyPage /></ProtectedRoute>} />
          <Route path="/applications" element={<ProtectedRoute><ApplicationsPage /></ProtectedRoute>} />
          <Route path="/saved" element={<ProtectedRoute><SavedJobsPage /></ProtectedRoute>} />
          <Route path="/ai" element={<ProtectedRoute><AIHubPage /></ProtectedRoute>} />
        </Routes>
      </main>
    </div>
  )
}
