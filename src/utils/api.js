// Embedded data from your db.json file
const STUDENTS_DATA = [
  {
    id: "af24",
    name: "Aman Bhau",
    email: "Aman123@gmail.com",
    course: "Python Development",
    phone: "+1234567890",
    status: "Active",
    enrollDate: "2025-08-15"
  },
  {
    id: "e734",
    name: "Rashtrapal",
    email: "Ras007@gmail.com",
    course: "React Development",
    phone: "+1234567890",
    status: "Active",
    enrollDate: "2025-07-15"
  },
  {
    id: "8512",
    name: "Soham Bai",
    email: "Somaya@gmail.com",
    course: "JavaScript Basics",
    phone: "+1234567890",
    status: "Inactive",
    enrollDate: "2025-09-01"
  },
  {
    id: "0a7a",
    name: "Mitesh Bhau",
    email: "Mitesh10@gmail.com",
    course: "Python Development",
    phone: "+1234567890",
    status: "Active",
    enrollDate: "2025-08-15"
  }
]

const COURSES_DATA = [
  {
    id: "1",
    title: "React Development",
    instructor: "Pratik",
    duration: "3 months",
    students: 22,
    price: "$299",
    status: "Active"
  },
  {
    id: "2",
    title: "Python Development",
    instructor: "Mukesh More",
    duration: "4 months",
    students: 18,
    price: "$399",
    status: "Active"
  },
  {
    id: "3",
    title: "JavaScript Basics",
    instructor: "Deepti Chaudhary",
    duration: "2 months",
    students: 32,
    price: "$199",
    status: "Active"
  },
  {
    id: "8278",
    title: "HTML5,CSS,Bootstrap",
    instructor: "Rutvik",
    duration: "1 month",
    students: 14,
    price: "$199",
    status: "Active"
  }
]

// Working copies that can be modified
let studentsData = [...STUDENTS_DATA]
let coursesData = [...COURSES_DATA]

// Check environment
const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
const API_BASE_URL = 'http://localhost:3001'

// Simulate network delay
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms))

// Generate ID for new records
const generateId = () => Date.now().toString() + Math.random().toString(36).substr(2, 4)

// Students API
export const getStudents = async () => {
  if (isDevelopment) {
    try {
      const response = await fetch(`${API_BASE_URL}/students`)
      if (response.ok) {
        return await response.json()
      }
    } catch (error) {
      console.warn('JSON Server not running, using embedded data')
    }
  }
  
  await delay()
  return [...studentsData]
}

export const createStudent = async (studentData) => {
  if (isDevelopment) {
    try {
      const response = await fetch(`${API_BASE_URL}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(studentData),
      })
      if (response.ok) {
        return await response.json()
      }
    } catch (error) {
      console.warn('JSON Server not running, simulating create')
    }
  }
  
  await delay()
  const newStudent = { id: generateId(), ...studentData }
  studentsData.push(newStudent)
  return newStudent
}

export const updateStudent = async (id, studentData) => {
  if (isDevelopment) {
    try {
      const response = await fetch(`${API_BASE_URL}/students/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...studentData }),
      })
      if (response.ok) {
        return await response.json()
      }
    } catch (error) {
      console.warn('JSON Server not running, simulating update')
    }
  }
  
  await delay()
  const index = studentsData.findIndex(s => s.id === id)
  if (index !== -1) {
    studentsData[index] = { id, ...studentData }
    return studentsData[index]
  }
  return { id, ...studentData }
}

export const deleteStudent = async (id) => {
  if (isDevelopment) {
    try {
      const response = await fetch(`${API_BASE_URL}/students/${id}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        return true
      }
    } catch (error) {
      console.warn('JSON Server not running, simulating delete')
    }
  }
  
  await delay()
  const index = studentsData.findIndex(s => s.id === id)
  if (index !== -1) {
    studentsData.splice(index, 1)
  }
  return true
}

// Courses API
export const getCourses = async () => {
  if (isDevelopment) {
    try {
      const response = await fetch(`${API_BASE_URL}/courses`)
      if (response.ok) {
        return await response.json()
      }
    } catch (error) {
      console.warn('JSON Server not running, using embedded data')
    }
  }
  
  await delay()
  return [...coursesData]
}

export const createCourse = async (courseData) => {
  if (isDevelopment) {
    try {
      const response = await fetch(`${API_BASE_URL}/courses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(courseData),
      })
      if (response.ok) {
        return await response.json()
      }
    } catch (error) {
      console.warn('JSON Server not running, simulating create')
    }
  }
  
  await delay()
  const newCourse = { id: generateId(), ...courseData }
  coursesData.push(newCourse)
  return newCourse
}

export const updateCourse = async (id, courseData) => {
  if (isDevelopment) {
    try {
      const response = await fetch(`${API_BASE_URL}/courses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...courseData }),
      })
      if (response.ok) {
        return await response.json()
      }
    } catch (error) {
      console.warn('JSON Server not running, simulating update')
    }
  }
  
  await delay()
  const index = coursesData.findIndex(c => c.id === id)
  if (index !== -1) {
    coursesData[index] = { id, ...courseData }
    return coursesData[index]
  }
  return { id, ...courseData }
}

export const deleteCourse = async (id) => {
  if (isDevelopment) {
    try {
      const response = await fetch(`${API_BASE_URL}/courses/${id}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        return true
      }
    } catch (error) {
      console.warn('JSON Server not running, simulating delete')
    }
  }
  
  await delay()
  const index = coursesData.findIndex(c => c.id === id)
  if (index !== -1) {
    coursesData.splice(index, 1)
  }
  return true
}
