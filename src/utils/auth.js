export const saveSession = (userData) => {
  sessionStorage.setItem('user', JSON.stringify(userData))
}

export const getSession = () => {
  const user = sessionStorage.getItem('user')
  return user ? JSON.parse(user) : null
}

export const clearSession = () => {
  sessionStorage.removeItem('user')
}

export const isAuthenticated = () => {
  return getSession() !== null
}

export const validateLogin = (email, password) => {
  const validCredentials = {
    'admin@lms.com': 'admin123',
    'teacher@lms.com': 'teacher123'
  }
  
  return validCredentials[email] === password
}
