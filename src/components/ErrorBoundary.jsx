import React from 'react'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    // Filter out MetaMask errors as they're not critical for LMS functionality
    if (error.message && error.message.includes('MetaMask')) {
      console.warn('MetaMask extension not found - This is normal if MetaMask is not installed')
      this.setState({ hasError: false, error: null })
      return
    }
    
    console.error('Error caught by boundary:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="container mt-5">
            <div className="row justify-content-center">
              <div className="col-md-6">
                <div className="card border-danger">
                  <div className="card-header bg-danger text-white">
                    <h5 className="mb-0">
                      <i className="bi bi-exclamation-triangle me-2"></i>
                      Something went wrong
                    </h5>
                  </div>
                  <div className="card-body">
                    <p className="text-muted">
                      An unexpected error occurred. Please refresh the page or try again later.
                    </p>
                    <button 
                      className="btn btn-primary"
                      onClick={() => window.location.reload()}
                    >
                      <i className="bi bi-arrow-clockwise me-2"></i>
                      Refresh Page
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
