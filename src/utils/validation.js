export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const validateRequired = (value) => {
  return value && value.trim().length > 0
}

export const validatePhone = (phone) => {
  const phoneRegex = /^\+?[\d\s-()]+$/
  return phoneRegex.test(phone)
}

export const validateStudentForm = (student) => {
  const errors = {}
  
  if (!validateRequired(student.name)) {
    errors.name = 'Name is required'
  }
  
  if (!validateRequired(student.email)) {
    errors.email = 'Email is required'
  } else if (!validateEmail(student.email)) {
    errors.email = 'Invalid email format'
  }
  
  if (!validateRequired(student.course)) {
    errors.course = 'Course is required'
  }
  
  if (!validateRequired(student.phone)) {
    errors.phone = 'Phone is required'
  } else if (!validatePhone(student.phone)) {
    errors.phone = 'Invalid phone format'
  }
  
  return errors
}

export const validateCourseForm = (course) => {
  const errors = {}
  
  if (!validateRequired(course.title)) {
    errors.title = 'Course title is required'
  }
  
  if (!validateRequired(course.instructor)) {
    errors.instructor = 'Instructor name is required'
  }
  
  if (!validateRequired(course.duration)) {
    errors.duration = 'Duration is required'
  }
  
  if (!validateRequired(course.price)) {
    errors.price = 'Price is required'
  }
  
  return errors
}
