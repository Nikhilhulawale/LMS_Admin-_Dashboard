import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { getSession, clearSession } from '../../utils/auth'
import { showInfo, showSuccess } from '../../utils/notifications'

const Navbar = () => {
  const [user, setUser] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [isMobile, setIsMobile] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const userData = getSession()
    setUser(userData)
    
    // Check if we're in mobile mode (responsive or actual mobile)
    const checkMobileMode = () => {
      setIsMobile(window.innerWidth < 992)
    }
    
    checkMobileMode()
    window.addEventListener('resize', checkMobileMode)
    
    return () => window.removeEventListener('resize', checkMobileMode)
  }, [])

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      clearSession()
      showSuccess('Logged out successfully!')
      navigate('/login')
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchTerm.trim()) {
      showInfo(`Searching for: ${searchTerm}`)
      setSearchTerm('')
    }
  }

  // Enhanced mobile toggle that works in responsive mode
  const handleMobileToggle = (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    const sidebar = document.getElementById('mobileSidebar')
    const body = document.body
    
    if (sidebar) {
      const isOpen = sidebar.classList.contains('show')
      
      if (isOpen) {
        // Close sidebar
        sidebar.classList.remove('show')
        body.classList.remove('sidebar-open')
        const backdrop = document.querySelector('.mobile-backdrop')
        if (backdrop) backdrop.remove()
      } else {
        // Open sidebar
        sidebar.classList.add('show')
        body.classList.add('sidebar-open')
        
        // Create backdrop
        const backdrop = document.createElement('div')
        backdrop.className = 'mobile-backdrop'
        backdrop.addEventListener('click', () => {
          sidebar.classList.remove('show')
          body.classList.remove('sidebar-open')
          backdrop.remove()
        })
        body.appendChild(backdrop)
      }
    }
  }

  const getPageTitle = () => {
    const path = location.pathname
    const titles = {
      '/dashboard': 'Dashboard',
      '/students': 'Students',
      '/courses': 'Courses', 
      '/analytics': 'Analytics',
      '/settings': 'Settings'
    }
    return titles[path] || 'LMS Admin'
  }

  return (
    <nav className="modern-navbar">
      <div className="navbar-content">
        {/* Left Side - Page Title */}
        <div className="navbar-left">
          <div className="page-info">
            <h3 className="page-title">{getPageTitle()}</h3>
            <small className="breadcrumb d-none d-sm-block">
              Admin / {location.pathname.slice(1) || 'Dashboard'}
            </small>
          </div>
        </div>

        {/* Right Side - Actions & Mobile Toggle */}
        <div className="navbar-right">
          {/* Search - Desktop & Tablet only */}
          {!isMobile && (
            <div className="search-wrapper d-none d-md-block">
              <form onSubmit={handleSearch}>
                <div className="search-input-group">
                  <i className="bi bi-search search-icon"></i>
                  <input 
                    type="text" 
                    className="search-input"
                    placeholder="Search..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </form>
            </div>
          )}

          {/* Profile Dropdown - Desktop only */}
          {!isMobile && (
            <div className="dropdown d-none d-lg-block">
              <button 
                className="profile-btn" 
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <div className="profile-avatar">
                  <i className="bi bi-person-fill"></i>
                </div>
                <span className="profile-name">
                  {user?.email?.split('@')[0] || 'Admin'}
                </span>
                <i className="bi bi-chevron-down ms-1"></i>
              </button>

              <ul className="dropdown-menu dropdown-menu-end">
                <li>
                  <div className="dropdown-header">
                    <div className="user-info-header">
                      <strong>{user?.email?.split('@')[0] || 'Admin'}</strong>
                      <small className="text-muted d-block">{user?.email}</small>
                    </div>
                  </div>
                </li>
                <li><hr className="dropdown-divider" /></li>
                <li>
                  <button className="dropdown-item" onClick={() => navigate('/settings')}>
                    <i className="bi bi-gear me-2"></i>Settings
                  </button>
                </li>
                <li>
                  <button className="dropdown-item">
                    <i className="bi bi-person me-2"></i>Profile
                  </button>
                </li>
                <li><hr className="dropdown-divider" /></li>
                <li>
                  <button className="dropdown-item text-danger" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right me-2"></i>Logout
                  </button>
                </li>
              </ul>
            </div>
          )}

          {/* Mobile Menu Toggle - Right Side for Mobile/Tablet */}
          {isMobile && (
            <button 
              className="mobile-menu-toggle"
              type="button"
              onClick={handleMobileToggle}
              aria-label="Toggle menu"
            >
              <div className="hamburger-icon">
                <span className="hamburger-line"></span>
                <span className="hamburger-line"></span>
                <span className="hamburger-line"></span>
              </div>
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
