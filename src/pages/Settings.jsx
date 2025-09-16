import { useState, useEffect, useCallback } from 'react'
import { getSession } from '../utils/auth'
import { showSuccess, showError, showInfo } from '../utils/notifications'

const Settings = () => {
  const user = getSession()
  const [activeTab, setActiveTab] = useState('profile')
  const [settings, setSettings] = useState({
    // Profile Settings
    firstName: '',
    lastName: '',
    email: user?.email || '',
    phone: '',
    bio: '',
    
    // System Settings
    emailNotifications: true,
    pushNotifications: false,
    weeklyReports: true,
    marketingEmails: false,
    
    // Preferences
    language: 'English',
    timezone: 'UTC+05:30',
    theme: 'light',
    dateFormat: 'DD/MM/YYYY',
    autoSave: true,
    compactMode: false,
    
    // Security
    twoFactorAuth: false,
    sessionTimeout: '30',
    passwordExpiry: '90'
  })
  const [isLoading, setIsLoading] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  // Apply theme with enhanced dark mode
  const applyTheme = useCallback(() => {
    const body = document.body
    const navbar = document.querySelector('.modern-navbar')
    const sidebar = document.querySelector('.modern-sidebar')
    const cards = document.querySelectorAll('.card')
    
    // Remove existing theme classes
    body.classList.remove('dark-theme', 'light-theme', 'auto-theme')
    
    if (settings.theme === 'dark') {
      body.classList.add('dark-theme')
      if (navbar) navbar.classList.add('dark-theme')
      if (sidebar) sidebar.classList.add('dark-theme')
      cards.forEach(card => card.classList.add('dark-theme'))
    } else if (settings.theme === 'auto') {
      // Auto theme based on system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      body.classList.add(prefersDark ? 'dark-theme' : 'light-theme')
      if (navbar) navbar.classList.toggle('dark-theme', prefersDark)
      if (sidebar) sidebar.classList.toggle('dark-theme', prefersDark)
      cards.forEach(card => card.classList.toggle('dark-theme', prefersDark))
    } else {
      body.classList.add('light-theme')
      if (navbar) navbar.classList.remove('dark-theme')
      if (sidebar) sidebar.classList.remove('dark-theme')
      cards.forEach(card => card.classList.remove('dark-theme'))
    }
  }, [settings.theme])

  useEffect(() => {
    loadSettings()
  }, [])

  useEffect(() => {
    applyTheme()
  }, [applyTheme])

  const loadSettings = () => {
    const savedSettings = localStorage.getItem('lmsSettings')
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings)
        setSettings(prev => ({ ...prev, ...parsed }))
      } catch (error) {
        console.error('Failed to load settings:', error)
        showError('Failed to load saved settings')
      }
    }
  }

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }))
    setHasChanges(true)
    
    // Show immediate feedback for certain settings
    if (key === 'theme') {
      showInfo(`Theme changed to ${value}`)
    } else if (key === 'language') {
      showInfo(`Language changed to ${value}`)
    } else if (key === 'compactMode') {
      showInfo(`Compact mode ${value ? 'enabled' : 'disabled'}`)
      // Apply compact mode immediately
      document.body.classList.toggle('compact-mode', value)
    }
  }

  const handleSaveSettings = async () => {
    setIsLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      localStorage.setItem('lmsSettings', JSON.stringify(settings))
      applyTheme()
      setHasChanges(false)
      showSuccess('Settings saved successfully!')
    } catch (error) {
      console.error('Save settings error:', error)
      showError('Failed to save settings')
    } finally {
      setIsLoading(false)
    }
  }

  const handleResetSettings = () => {
    if (window.confirm('Are you sure you want to reset all settings to default? This action cannot be undone.')) {
      const defaultSettings = {
        firstName: '',
        lastName: '',
        email: user?.email || '',
        phone: '',
        bio: '',
        emailNotifications: true,
        pushNotifications: false,
        weeklyReports: true,
        marketingEmails: false,
        language: 'English',
        timezone: 'UTC+05:30',
        theme: 'light',
        dateFormat: 'DD/MM/YYYY',
        autoSave: true,
        compactMode: false,
        twoFactorAuth: false,
        sessionTimeout: '30',
        passwordExpiry: '90'
      }
      setSettings(defaultSettings)
      localStorage.setItem('lmsSettings', JSON.stringify(defaultSettings))
      setHasChanges(false)
      applyTheme()
      showSuccess('Settings reset to default!')
    }
  }

  const handleExportSettings = () => {
    try {
      const dataStr = JSON.stringify(settings, null, 2)
      const dataBlob = new Blob([dataStr], {type: 'application/json'})
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'lms-settings-export.json'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      showSuccess('Settings exported successfully!')
    } catch (error) {
      console.error('Export settings error:', error)
      showError('Failed to export settings')
    }
  }

  const tabs = [
    { 
      id: 'profile', 
      label: 'Profile', 
      icon: 'bi-person', 
      count: null,
      shortLabel: 'Profile'
    },
    { 
      id: 'notifications', 
      label: 'Notifications', 
      icon: 'bi-bell', 
      count: settings.emailNotifications || settings.pushNotifications ? 'ON' : 'OFF',
      shortLabel: 'Alerts'
    },
    { 
      id: 'preferences', 
      label: 'Preferences', 
      icon: 'bi-gear', 
      count: null,
      shortLabel: 'Prefs'
    },
    { 
      id: 'security', 
      label: 'Security', 
      icon: 'bi-shield-check', 
      count: settings.twoFactorAuth ? 'ON' : 'OFF',
      shortLabel: 'Security'
    }
  ]

  return (
    <div className="settings-container">
      {/* Enhanced Header */}
      <div className="settings-header">
        <div className="header-content">
          <div className="header-info">
            <h2>Settings</h2>
            <p>Manage your account and system preferences</p>
            {hasChanges && (
              <div className="unsaved-changes-indicator">
                <i className="bi bi-circle-fill"></i>
                <span>Unsaved changes</span>
              </div>
            )}
          </div>
          <div className="header-actions">
            <button
              className="btn btn-outline-secondary"
              onClick={handleExportSettings}
              disabled={isLoading}
            >
              <i className="bi bi-download me-2"></i>
              <span className="d-none d-md-inline">Export</span>
            </button>
            <button
              className="btn btn-outline-warning"
              onClick={handleResetSettings}
              disabled={isLoading}
            >
              <i className="bi bi-arrow-clockwise me-2"></i>
              <span className="d-none d-md-inline">Reset</span>
            </button>
            <button
              className={`btn ${hasChanges ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={handleSaveSettings}
              disabled={isLoading || !hasChanges}
            >
              {isLoading ? (
                <>
                  <div className="spinner-border spinner-border-sm me-2"></div>
                  <span className="d-none d-sm-inline">Saving...</span>
                  <span className="d-sm-none">...</span>
                </>
              ) : (
                <>
                  <i className="bi bi-check-lg me-2"></i>
                  <span className="d-none d-sm-inline">
                    {hasChanges ? 'Save Changes' : 'Saved'}
                  </span>
                  <span className="d-sm-none">Save</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Tabs */}
      <div className="settings-card">
        <div className="settings-tabs">
          <div className="tabs-nav">
            {tabs.map(tab => (
              <button
                key={tab.id}
                className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <div className="tab-content">
                  <i className={`bi ${tab.icon} tab-icon`}></i>
                  <span className="tab-label d-none d-sm-inline">{tab.label}</span>
                  <span className="tab-label d-sm-none">{tab.shortLabel}</span>
                  {tab.count && (
                    <span className={`tab-badge ${tab.count === 'ON' ? 'badge-success' : 'badge-secondary'}`}>
                      {tab.count}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="tab-content-area">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="tab-panel profile-panel">
              <div className="row g-4">
                <div className="col-12 col-lg-8">
                  <div className="section-card">
                    <h5 className="section-title">Personal Information</h5>
                    
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label">First Name</label>
                        <input
                          type="text"
                          className="form-control"
                          value={settings.firstName}
                          onChange={(e) => handleSettingChange('firstName', e.target.value)}
                          placeholder="Enter your first name"
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label">Last Name</label>
                        <input
                          type="text"
                          className="form-control"
                          value={settings.lastName}
                          onChange={(e) => handleSettingChange('lastName', e.target.value)}
                          placeholder="Enter your last name"
                        />
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Email Address</label>
                      <input
                        type="email"
                        className="form-control"
                        value={settings.email}
                        onChange={(e) => handleSettingChange('email', e.target.value)}
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Phone Number</label>
                      <input
                        type="tel"
                        className="form-control"
                        value={settings.phone}
                        onChange={(e) => handleSettingChange('phone', e.target.value)}
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Bio</label>
                      <textarea
                        className="form-control"
                        rows="4"
                        value={settings.bio}
                        onChange={(e) => handleSettingChange('bio', e.target.value)}
                        placeholder="Tell us about yourself..."
                        maxLength="500"
                      />
                      <div className="form-text">
                        {settings.bio.length}/500 characters
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-12 col-lg-4">
                  <div className="profile-sidebar">
                    <div className="profile-avatar-section">
                      <div className="profile-avatar-large">
                        <i className="bi bi-person-fill"></i>
                      </div>
                      <h6 className="mt-3">
                        {settings.firstName || settings.lastName 
                          ? `${settings.firstName} ${settings.lastName}`.trim()
                          : 'Admin User'
                        }
                      </h6>
                      <p className="text-muted">{settings.email}</p>
                      <button className="btn btn-outline-primary btn-sm w-100">
                        <i className="bi bi-camera me-1"></i>
                        Change Avatar
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Enhanced Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="tab-panel notifications-panel">
              <div className="section-card">
                <h5 className="section-title">Notification Preferences</h5>
                
                <div className="notification-categories">
                  <div className="notification-category">
                    <h6 className="category-title">
                      <i className="bi bi-envelope me-2"></i>
                      Email Notifications
                    </h6>
                    
                    <div className="notification-items">
                      <div className="notification-item">
                        <div className="form-check form-switch">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            checked={settings.emailNotifications}
                            onChange={(e) => handleSettingChange('emailNotifications', e.target.checked)}
                            id="emailNotifications"
                          />
                          <label className="form-check-label" htmlFor="emailNotifications">
                            <div className="notification-info">
                              <strong>General Notifications</strong>
                              <div className="text-muted small">Receive important updates and alerts via email</div>
                            </div>
                          </label>
                        </div>
                      </div>

                      <div className="notification-item">
                        <div className="form-check form-switch">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            checked={settings.weeklyReports}
                            onChange={(e) => handleSettingChange('weeklyReports', e.target.checked)}
                            id="weeklyReports"
                          />
                          <label className="form-check-label" htmlFor="weeklyReports">
                            <div className="notification-info">
                              <strong>Weekly Reports</strong>
                              <div className="text-muted small">Get weekly summaries of system activity and analytics</div>
                            </div>
                          </label>
                        </div>
                      </div>

                      <div className="notification-item">
                        <div className="form-check form-switch">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            checked={settings.marketingEmails}
                            onChange={(e) => handleSettingChange('marketingEmails', e.target.checked)}
                            id="marketingEmails"
                          />
                          <label className="form-check-label" htmlFor="marketingEmails">
                            <div className="notification-info">
                              <strong>Marketing Communications</strong>
                              <div className="text-muted small">Receive product updates, tips, and promotional content</div>
                            </div>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="notification-category">
                    <h6 className="category-title">
                      <i className="bi bi-bell me-2"></i>
                      Push Notifications
                    </h6>
                    
                    <div className="notification-items">
                      <div className="notification-item">
                        <div className="form-check form-switch">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            checked={settings.pushNotifications}
                            onChange={(e) => handleSettingChange('pushNotifications', e.target.checked)}
                            id="pushNotifications"
                          />
                          <label className="form-check-label" htmlFor="pushNotifications">
                            <div className="notification-info">
                              <strong>Browser Notifications</strong>
                              <div className="text-muted small">Show desktop notifications for real-time updates</div>
                            </div>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Enhanced Preferences Tab */}
          {activeTab === 'preferences' && (
            <div className="tab-panel preferences-panel">
              <div className="section-card">
                <h5 className="section-title">System Preferences</h5>
                
                <div className="row g-4">
                  <div className="col-12 col-md-6">
                    <label className="form-label">Language & Region</label>
                    <select
                      className="form-select"
                      value={settings.language}
                      onChange={(e) => handleSettingChange('language', e.target.value)}
                    >
                      <option value="English">🇺🇸 English (US)</option>
                      <option value="Spanish">🇪🇸 Español</option>
                      <option value="French">🇫🇷 Français</option>
                      <option value="German">🇩🇪 Deutsch</option>
                      <option value="Hindi">🇮🇳 हिन्दी</option>
                      <option value="Chinese">🇨🇳 中文</option>
                      <option value="Japanese">🇯🇵 日本語</option>
                    </select>
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label">Timezone</label>
                    <select
                      className="form-select"
                      value={settings.timezone}
                      onChange={(e) => handleSettingChange('timezone', e.target.value)}
                    >
                      <option value="UTC+05:30">IST - India Standard Time (UTC+05:30)</option>
                      <option value="UTC+00:00">UTC - Coordinated Universal Time (UTC+00:00)</option>
                      <option value="UTC-05:00">EST - Eastern Standard Time (UTC-05:00)</option>
                      <option value="UTC-08:00">PST - Pacific Standard Time (UTC-08:00)</option>
                      <option value="UTC+01:00">CET - Central European Time (UTC+01:00)</option>
                      <option value="UTC+08:00">CST - China Standard Time (UTC+08:00)</option>
                      <option value="UTC+09:00">JST - Japan Standard Time (UTC+09:00)</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label">Theme Appearance</label>
                    <div className="theme-selector">
                      {['light', 'dark', 'auto'].map(theme => (
                        <div key={theme} className="theme-option">
                          <input
                            type="radio"
                            name="theme"
                            id={`theme-${theme}`}
                            value={theme}
                            checked={settings.theme === theme}
                            onChange={(e) => handleSettingChange('theme', e.target.value)}
                          />
                          <label htmlFor={`theme-${theme}`} className="theme-label">
                            <div className={`theme-preview ${theme}`}>
                              <div className="preview-header"></div>
                              <div className="preview-body"></div>
                              <div className="preview-sidebar"></div>
                            </div>
                            <span className="theme-name">
                              {theme === 'light' && '☀️ Light'}
                              {theme === 'dark' && '🌙 Dark'}
                              {theme === 'auto' && '🔄 Auto'}
                            </span>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label">Date Format</label>
                    <select
                      className="form-select"
                      value={settings.dateFormat}
                      onChange={(e) => handleSettingChange('dateFormat', e.target.value)}
                    >
                      <option value="DD/MM/YYYY">DD/MM/YYYY (31/12/2025)</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY (12/31/2025)</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD (2025-12-31)</option>
                      <option value="DD-MM-YYYY">DD-MM-YYYY (31-12-2025)</option>
                      <option value="MMM DD, YYYY">MMM DD, YYYY (Dec 31, 2025)</option>
                    </select>
                  </div>
                </div>

                <div className="preferences-toggles">
                  <h6 className="subsection-title">Interface Options</h6>
                  
                  <div className="preference-items">
                    <div className="preference-item">
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={settings.autoSave}
                          onChange={(e) => handleSettingChange('autoSave', e.target.checked)}
                          id="autoSave"
                        />
                        <label className="form-check-label" htmlFor="autoSave">
                          <div className="preference-info">
                            <strong>Auto-save Settings</strong>
                            <div className="text-muted small">Automatically save changes as you make them</div>
                          </div>
                        </label>
                      </div>
                    </div>

                    <div className="preference-item">
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={settings.compactMode}
                          onChange={(e) => handleSettingChange('compactMode', e.target.checked)}
                          id="compactMode"
                        />
                        <label className="form-check-label" htmlFor="compactMode">
                          <div className="preference-info">
                            <strong>Compact Mode</strong>
                            <div className="text-muted small">Use a more condensed layout with smaller spacing</div>
                          </div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Enhanced Security Tab */}
          {activeTab === 'security' && (
            <div className="tab-panel security-panel">
              <div className="section-card">
                <h5 className="section-title">Security Settings</h5>
                
                <div className="row g-4">
                  <div className="col-12 col-md-6">
                    <div className="security-feature">
                      <div className="feature-header">
                        <h6>Two-Factor Authentication</h6>
                        <div className="form-check form-switch">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            checked={settings.twoFactorAuth}
                            onChange={(e) => handleSettingChange('twoFactorAuth', e.target.checked)}
                            id="twoFactorAuth"
                          />
                        </div>
                      </div>
                      <p className="text-muted small mb-3">
                        Add an extra layer of security to your account with 2FA
                      </p>
                      {settings.twoFactorAuth && (
                        <div className="security-actions">
                          <button className="btn btn-outline-primary btn-sm me-2">
                            <i className="bi bi-qr-code me-1"></i>
                            <span className="d-none d-sm-inline">Setup Authenticator</span>
                            <span className="d-sm-none">Setup</span>
                          </button>
                          <button className="btn btn-outline-secondary btn-sm">
                            <i className="bi bi-key me-1"></i>
                            <span className="d-none d-sm-inline">Backup Codes</span>
                            <span className="d-sm-none">Codes</span>
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Session Timeout</label>
                      <select
                        className="form-select"
                        value={settings.sessionTimeout}
                        onChange={(e) => handleSettingChange('sessionTimeout', e.target.value)}
                      >
                        <option value="15">15 minutes</option>
                        <option value="30">30 minutes</option>
                        <option value="60">1 hour</option>
                        <option value="120">2 hours</option>
                        <option value="480">8 hours</option>
                        <option value="1440">24 hours</option>
                      </select>
                    </div>
                  </div>

                  <div className="col-12 col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Password Expiry</label>
                      <select
                        className="form-select"
                        value={settings.passwordExpiry}
                        onChange={(e) => handleSettingChange('passwordExpiry', e.target.value)}
                      >
                        <option value="30">30 days</option>
                        <option value="60">60 days</option>
                        <option value="90">90 days</option>
                        <option value="180">6 months</option>
                        <option value="365">1 year</option>
                        <option value="never">Never expire</option>
                      </select>
                    </div>

                    <div className="security-actions-group">
                      <button className="btn btn-outline-warning w-100 mb-2">
                        <i className="bi bi-key me-2"></i>
                        Change Password
                      </button>
                      <button className="btn btn-outline-info w-100 mb-2">
                        <i className="bi bi-shield-check me-2"></i>
                        Security Audit
                      </button>
                      <button className="btn btn-outline-danger w-100">
                        <i className="bi bi-download me-2"></i>
                        <span className="d-none d-sm-inline">Export Security Log</span>
                        <span className="d-sm-none">Export Log</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="security-status mt-4">
                  <h6>Security Overview</h6>
                  <div className="row g-3">
                    <div className="col-6 col-md-3">
                      <div className="security-metric">
                        <div className="metric-value text-success">
                          <i className="bi bi-check-circle me-1"></i>
                          <span className="d-none d-sm-inline">Strong</span>
                          <span className="d-sm-none">OK</span>
                        </div>
                        <div className="metric-label">Password</div>
                      </div>
                    </div>
                    <div className="col-6 col-md-3">
                      <div className="security-metric">
                        <div className="metric-value text-info">3</div>
                        <div className="metric-label">Sessions</div>
                      </div>
                    </div>
                    <div className="col-6 col-md-3">
                      <div className="security-metric">
                        <div className="metric-value text-warning">Today</div>
                        <div className="metric-label">Last Login</div>
                      </div>
                    </div>
                    <div className="col-6 col-md-3">
                      <div className="security-metric">
                        <div className="metric-value text-success">
                          <span className="d-none d-sm-inline">
                            {settings.twoFactorAuth ? 'Enabled' : 'Disabled'}
                          </span>
                          <span className="d-sm-none">
                            {settings.twoFactorAuth ? 'ON' : 'OFF'}
                          </span>
                        </div>
                        <div className="metric-label">2FA</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Settings
