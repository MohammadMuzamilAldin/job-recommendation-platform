import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => { logout(); navigate('/') }

  const navLink = (to, label) => {
    const isActive = location.pathname === to
    return (
      <Link to={to} className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-all ${
        isActive ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:text-indigo-600 hover:bg-indigo-50'
      }`}>{label}</Link>
    )
  }

  return (
    <nav className="glass sticky top-0 z-50 border-b border-white/40">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">JM</span>
          </div>
          <span className="text-xl font-bold gradient-text">JobMatch AI</span>
        </Link>
        <div className="flex items-center gap-2">
          {user && (
            <>
              {navLink('/dashboard', 'Dashboard')}
              {navLink('/saved', 'Saved')}
              {navLink('/applications', 'Applications')}
              {navLink('/ai', '✨ AI Tools')}
              <div className="w-px h-6 bg-gray-200 mx-2"></div>
              <div className="flex items-center gap-2 bg-gray-50 rounded-full pl-3 pr-1 py-1">
                <span className="text-sm text-gray-600">{user.name}</span>
                <button onClick={handleLogout}
                  className="text-xs bg-white text-gray-500 hover:text-red-500 px-3 py-1.5 rounded-full border border-gray-200 transition font-medium">
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
