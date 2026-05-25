import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import HomePage from './HomePage'
import StretchPage from './StretchPage'
import FitnessPage from './FitnessPage'
import ShopPage from './ShopPage'
import RecordsPage from './RecordsPage'
import ProfilePage from './ProfilePage'
import LoginPage from './LoginPage'
import RegisterPage from './RegisterPage'
import VideoPage from './VideoPage'
import './App.css'
import { useLocation } from 'react-router-dom'

const pages = [
  { path: '/', label: '首頁' },
  { path: '/stretch', label: '伸展運動' },
  { path: '/fitness', label: '健身運動' },
  { path: '/shop', label: '商店' },
  { path: '/records', label: '紀錄' },
  { path: '/profile', label: '個人頁面' },
]

function AppContent() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('userId'))
  const [isSidebarOpen, setIsSidebarOpen] = useState(false) // 預設隱藏
  const location = useLocation()
  const isVideoPage = location.pathname.startsWith('/exercise-video')

  useEffect(() => {
    const checkAuth = () => {
      setIsAuthenticated(!!localStorage.getItem('userId'))
    }
    window.addEventListener('authChange', checkAuth)
    return () => window.removeEventListener('authChange', checkAuth)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('userId')
    localStorage.removeItem('user')
    setIsAuthenticated(false)
  }

  return (
    <div className={`app-layout ${!isAuthenticated || isVideoPage ? 'full-bleed' : ''}`}>
      {isAuthenticated && !isVideoPage && (
        <>
          <button 
            className={`sidebar-toggle ${isSidebarOpen ? 'open' : ''}`}
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            {isSidebarOpen ? '<' : '<'}
          </button>
          <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
            <div className="sidebar-title">像素運動療癒空間</div>
            <nav className="sidebar-nav">
              {pages.map((page) => (
                <NavLink
                  key={page.path}
                  to={page.path}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? 'active' : ''}`
                  }
                  onClick={() => setIsSidebarOpen(false)} // 點擊導覽後自動收合 (選用)
                >
                  {page.label}
                </NavLink>
              ))}
              <button 
                onClick={handleLogout} 
                className="sidebar-link" 
                style={{ 
                  width: '100%', 
                  textAlign: 'left', 
                  background: 'none', 
                  border: 'none', 
                  cursor: 'pointer',
                  marginTop: '20px',
                  color: 'var(--secondary)'
                }}
              >
                登出
              </button>
            </nav>
          </aside>
        </>
      )}

      <main className={`content-area ${isAuthenticated && !isVideoPage && isSidebarOpen ? 'sidebar-open' : ''}`}>
        <Routes>
          <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" />} />
          <Route path="/register" element={!isAuthenticated ? <RegisterPage /> : <Navigate to="/" />} />

          <Route path="/" element={isAuthenticated ? <HomePage /> : <Navigate to="/login" />} />
          <Route path="/stretch" element={isAuthenticated ? <StretchPage /> : <Navigate to="/login" />} />
          <Route path="/fitness" element={isAuthenticated ? <FitnessPage /> : <Navigate to="/login" />} />
          <Route path="/shop" element={isAuthenticated ? <ShopPage /> : <Navigate to="/login" />} />
          <Route path="/records" element={isAuthenticated ? <RecordsPage /> : <Navigate to="/login" />} />
          <Route path="/profile" element={isAuthenticated ? <ProfilePage /> : <Navigate to="/login" />} />
          <Route path="/exercise-video/:filename" element={isAuthenticated ? <VideoPage /> : <Navigate to="/login" />} />
        </Routes>
      </main>
    </div>
  )
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  )
}
export default App