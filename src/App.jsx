import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useEffect } from 'react'

// Pages
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Students from './pages/Students'
import Courses from './pages/Courses'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'

// Components
import Sidebar from './components/Layout/Sidebar'
import Navbar from './components/Layout/Navbar'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  useEffect(() => {
    // Ensure Bootstrap JS is loaded for responsive testing
    const loadBootstrap = async () => {
      try {
        const bootstrap = await import('bootstrap/dist/js/bootstrap.bundle.min.js')
        window.bootstrap = bootstrap.default || bootstrap
        console.log('Bootstrap loaded for responsive mode')
      } catch (error) {
        console.error('Bootstrap loading error:', error)
      }
    }
    
    loadBootstrap()
  }, [])

  return (
    <>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: '12px',
            background: '#363636',
            color: '#fff',
            fontWeight: '500'
          }
        }}
      />
      
      <Router
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true
        }}
      >
        <div className="app">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <div className="main-layout">
                    <Sidebar />
                    <div className="main-content">
                      <Navbar />
                      <div className="content-area">
                        <Routes>
                          <Route path="/" element={<Navigate to="/dashboard" replace />} />
                          <Route path="/dashboard" element={<Dashboard />} />
                          <Route path="/students" element={<Students />} />
                          <Route path="/courses" element={<Courses />} />
                          <Route path="/analytics" element={<Analytics />} />
                          <Route path="/settings" element={<Settings />} />
                        </Routes>
                      </div>
                    </div>
                  </div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </Router>
    </>
  )
}

export default App
