import toast from 'react-hot-toast'

export const showSuccess = (message) => {
  toast.success(message, {
    duration: 3000,
    position: 'top-right',
    style: {
      background: '#10b981',
      color: '#fff',
      fontWeight: '500',
      borderRadius: '12px',
      boxShadow: '0 10px 25px rgba(16, 185, 129, 0.2)'
    },
    iconTheme: {
      primary: '#fff',
      secondary: '#10b981',
    },
  })
}

export const showError = (message) => {
  toast.error(message, {
    duration: 4000,
    position: 'top-right',
    style: {
      background: '#ef4444',
      color: '#fff',
      fontWeight: '500',
      borderRadius: '12px',
      boxShadow: '0 10px 25px rgba(239, 68, 68, 0.2)'
    },
  })
}

export const showInfo = (message) => {
  toast(message, {
    duration: 3000,
    position: 'top-right',
    icon: '💡',
    style: {
      background: '#3b82f6',
      color: '#fff',
      fontWeight: '500',
      borderRadius: '12px',
      boxShadow: '0 10px 25px rgba(59, 130, 246, 0.2)'
    },
  })
}
