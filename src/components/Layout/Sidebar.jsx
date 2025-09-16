import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { getStudents, getCourses } from '../../utils/api'
import { clearSession, getSession } from '../../utils/auth'
import { showSuccess } from '../../utils/notifications'

const Sidebar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [counts, setCounts] = useState({ students: 0, courses: 0 })
  const [user, setUser] = useState(null)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    fetchCounts()
    const userData = getSession()
    setUser(userData)
    
    // Monitor screen size changes (including responsive mode)
    const handleResize = () => {
      setIsMobile(window.innerWidth < 992)
    }
    
    handleResize()
    window.addEventListener('resize', handleResize)
    
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const fetchCounts = async () => {
    try {
      const [students, courses] = await Promise.all([
        getStudents(),
        getCourses()
      ])
      setCounts({
        students: students.length,
        courses: courses.length
      })
    } catch (err) {
      console.error('Failed to fetch counts:', err)
    }
  }

  const closeMobileSidebar = () => {
    const sidebar = document.getElementById('mobileSidebar')
    const body = document.body
    const backdrop = document.querySelector('.mobile-backdrop')
    
    if (sidebar) {
      sidebar.classList.remove('show')
      body.classList.remove('sidebar-open')
      if (backdrop) backdrop.remove()
    }
  }

  const handleNavClick = (path) => {
    navigate(path)
    if (isMobile) {
      closeMobileSidebar()
    }
  }

  const handleLogout = () => {
    if (isMobile) closeMobileSidebar()
    
    setTimeout(() => {
      if (window.confirm('Are you sure you want to logout?')) {
        clearSession()
        showSuccess('Logged out successfully!')
        navigate('/login')
      }
    }, 100)
  }

  const menuItems = [
    { path: '/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
    { path: '/students', icon: 'bi-people', label: 'Students', count: counts.students },
    { path: '/courses', icon: 'bi-book', label: 'Courses', count: counts.courses },
    { path: '/analytics', icon: 'bi-graph-up', label: 'Analytics' },
    { path: '/settings', icon: 'bi-gear', label: 'Settings' }
  ]

  const isActive = (path) => location.pathname === path

  return (
    <>
      {/* Desktop Sidebar - Hidden on mobile */}
      {!isMobile && (
        <div className={`desktop-sidebar ${isCollapsed ? 'collapsed' : ''}`}>
          <div className="sidebar-header">
            <div className="logo">
              <i className="bi bi-mortarboard-fill"></i>
              {!isCollapsed && <span>EduAdmin</span>}
            </div>
          </div>

          <nav className="sidebar-nav">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
              >
                <i className={`bi ${item.icon}`}></i>
                {!isCollapsed && (
                  <>
                    <span>{item.label}</span>
                    {item.count > 0 && <span className="badge">{item.count}</span>}
                  </>
                )}
              </Link>
            ))}
          </nav>

          <div className="sidebar-footer">
            {!isCollapsed && (
              <button className="logout-btn" onClick={handleLogout}>
                <i className="bi bi-box-arrow-right"></i>
                <span>Logout</span>
              </button>
            )}
            <button 
              className="collapse-btn"
              onClick={() => setIsCollapsed(!isCollapsed)}
            >
              <i className={`bi bi-chevron-${isCollapsed ? 'right' : 'left'}`}></i>
            </button>
          </div>
        </div>
      )}

      {/* Mobile Sidebar - Always present, controlled by CSS */}
      <div className="mobile-sidebar-wrapper" id="mobileSidebar">
        <div className="mobile-sidebar-content">
          {/* Header */}
          <div className="mobile-header">
            <div className="mobile-logo">
              <i className="bi bi-mortarboard-fill"></i>
              <div>
                <h5>EduAdmin</h5>
                <small>Learning Management</small>
              </div>
            </div>
            <button className="mobile-close" onClick={closeMobileSidebar}>
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          {/* User Info */}
          <div className="mobile-user">
            <div className="user-avatar">
              <i className="bi bi-person-fill"></i>
            </div>
            <div className="user-info">
              <div className="user-name">{user?.email?.split('@')[0] || 'Admin'}</div>
              <div className="user-role">Administrator</div>
              <div className="user-email">{user?.email}</div>
            </div>
          </div>

          {/* Stats */}
          <div className="mobile-stats">
            <div className="stat-item">
              <i className="bi bi-people"></i>
              <div>
                <div className="stat-num">{counts.students}</div>
                <div className="stat-label">Students</div>
              </div>
            </div>
            <div className="stat-item">
              <i className="bi bi-book"></i>
              <div>
                <div className="stat-num">{counts.courses}</div>
                <div className="stat-label">Courses</div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="mobile-nav">
            <div className="nav-title">Menu</div>
            {menuItems.map((item) => (
              <button
                key={item.path}
                className={`mobile-nav-item ${isActive(item.path) ? 'active' : ''}`}
                onClick={() => handleNavClick(item.path)}
              >
                <div className="nav-left">
                  <i className={`bi ${item.icon}`}></i>
                  <span>{item.label}</span>
                </div>
                <div className="nav-right">
                  {item.count > 0 && <span className="nav-count">{item.count}</span>}
                  <i className="bi bi-chevron-right"></i>
                </div>
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="mobile-actions">
            <button className="logout-action" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right"></i>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default Sidebar
