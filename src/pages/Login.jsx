import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { validateLogin, saveSession, isAuthenticated } from '../utils/auth'

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (isAuthenticated()) {
      navigate('/dashboard')
    }
  }, [navigate])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    const newErrors = {}
    if (!formData.email) newErrors.email = 'Email is required'
    if (!formData.password) newErrors.password = 'Password is required'
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      setLoading(false)
      return
    }

    try {
      if (validateLogin(formData.email, formData.password)) {
        saveSession({ email: formData.email, loginTime: new Date().toISOString() })
        navigate('/dashboard')
      } else {
        setErrors({ general: 'Invalid email or password' })
      }
    } catch (err) {
      console.error('Login error:', err)
      setErrors({ general: 'Login failed. Please try again.' })
    }
    
    setLoading(false)
  }

  return (
    <div className="login-container">
      {/* Animated Background */}
      <div className="background-animation">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
        <div className="floating-shape shape-4"></div>
      </div>

      {/* Login Card */}
      <div className="login-card">
        <div className="login-header">
          <div className="brand-logo">
            <div className="logo-circle">
              <i className="bi bi-mortarboard-fill"></i>
            </div>
            <div className="brand-text">
              <h2>EduAdmin</h2>
              <p>Learning Management System</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {errors.general && (
            <div className="alert alert-danger d-flex align-items-center">
              <i className="bi bi-exclamation-circle me-2"></i>
              {errors.general}
            </div>
          )}

          <div className="form-group">
            <div className="floating-input-wrapper">
              <div className="input-icon-container">
                <i className="bi bi-envelope input-icon"></i>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`form-control floating-input ${errors.email ? 'is-invalid' : ''}`}
                  placeholder="Email Address"
                  required
                />
              </div>
            </div>
            {errors.email && <div className="invalid-feedback d-block">{errors.email}</div>}
          </div>

          <div className="form-group">
            <div className="floating-input-wrapper">
              <div className="input-icon-container">
                <i className="bi bi-lock input-icon"></i>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`form-control floating-input ${errors.password ? 'is-invalid' : ''}`}
                  placeholder="Password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                </button>
              </div>
            </div>
            {errors.password && <div className="invalid-feedback d-block">{errors.password}</div>}
          </div>

          <button type="submit" className="btn btn-primary login-btn w-100" disabled={loading}>
            {loading ? (
              <>
                <div className="spinner-border spinner-border-sm me-2"></div>
                Signing In...
              </>
            ) : (
              <>
                <span>Sign In</span>
                <i className="bi bi-arrow-right ms-2"></i>
              </>
            )}
          </button>

          <div className="demo-section">
            <h6>Demo Credentials</h6>
            <div className="demo-cards">
              <div className="demo-card">
                <div className="demo-role">Admin Access</div>
                <div className="demo-email">admin@lms.com</div>
                <div className="demo-pass">admin123</div>
              </div>
              <div className="demo-card">
                <div className="demo-role">Teacher Access</div>
                <div className="demo-email">teacher@lms.com</div>
                <div className="demo-pass">teacher123</div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Login
