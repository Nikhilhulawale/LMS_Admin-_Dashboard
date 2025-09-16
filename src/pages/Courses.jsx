import { useState, useEffect } from 'react'
import { getCourses, createCourse, updateCourse, deleteCourse } from '../utils/api'
import { showSuccess, showError } from '../utils/notifications'
import { validateCourseForm } from '../utils/validation'

const Courses = () => {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingCourse, setEditingCourse] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    instructor: '',
    duration: '',
    students: 0,
    price: '',
    status: 'Active'
  })
  const [formErrors, setFormErrors] = useState({})

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const data = await getCourses()
      setCourses(data)
    } catch (err) {
      console.error('Fetch courses error:', err)
      showError('Failed to fetch courses')
    } finally {
      setLoading(false)
    }
  }

  const handleAddCourse = () => {
    setFormData({
      title: '',
      instructor: '',
      duration: '',
      students: 0,
      price: '',
      status: 'Active'
    })
    setFormErrors({})
    setEditingCourse(null)
    setShowForm(true)
  }

  const handleEditCourse = (course) => {
    setFormData(course)
    setFormErrors({})
    setEditingCourse(course)
    setShowForm(true)
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    const errors = validateCourseForm(formData)
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    try {
      if (editingCourse) {
        const updatedCourse = await updateCourse(editingCourse.id, formData)
        setCourses(courses.map(c => c.id === editingCourse.id ? updatedCourse : c))
        showSuccess('Course updated successfully!')
      } else {
        const newCourse = await createCourse(formData)
        setCourses([...courses, newCourse])
        showSuccess('Course added successfully!')
      }
      setShowForm(false)
      setEditingCourse(null)
      setFormErrors({})
    } catch (err) {
      console.error('Submit course error:', err)
      showError(`Failed to ${editingCourse ? 'update' : 'add'} course`)
    }
  }

  const handleDeleteCourse = async (courseId, courseTitle) => {
    if (window.confirm(`Are you sure you want to delete ${courseTitle}?`)) {
      try {
        await deleteCourse(courseId)
        setCourses(courses.filter(c => c.id !== courseId))
        showSuccess('Course deleted successfully!')
      } catch (err) {
        console.error('Delete course error:', err)
        showError('Failed to delete course')
      }
    }
  }

  const filteredCourses = courses.filter(course =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.instructor.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="courses-container">
      <div className="page-header">
        <div className="header-info">
          <h2>Course Management</h2>
          <p>Manage all course offerings and curriculum</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={handleAddCourse}>
            <i className="bi bi-plus-circle me-2"></i>
            <span className="d-none d-sm-inline">Add Course</span>
            <span className="d-sm-none">Add</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="row mb-4">
        <div className="col-12 col-md-6 col-lg-4">
          <div className="search-container">
            <i className="bi bi-search"></i>
            <input
              type="text"
              className="form-control"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Courses Grid - Mobile Cards, Desktop Table */}
      <div className="courses-content">
        {/* Mobile View - Cards */}
        <div className="d-block d-lg-none">
          {filteredCourses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <i className="bi bi-book"></i>
              </div>
              <h5>No courses found</h5>
              <p className="text-muted">
                {searchTerm ? 'No courses found matching your search.' : 'No courses available.'}
              </p>
              {!searchTerm && (
                <button className="btn btn-primary" onClick={handleAddCourse}>
                  <i className="bi bi-plus-circle me-2"></i>
                  Add First Course
                </button>
              )}
            </div>
          ) : (
            <div className="courses-grid">
              {filteredCourses.map((course) => (
                <div key={course.id} className="course-card">
                  <div className="course-card-header">
                    <h6 className="course-title">{course.title}</h6>
                    <div className="course-actions">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleEditCourse(course)}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDeleteCourse(course.id, course.title)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </div>
                  <div className="course-card-body">
                    <div className="course-detail">
                      <i className="bi bi-person"></i>
                      <span>{course.instructor}</span>
                    </div>
                    <div className="course-detail">
                      <i className="bi bi-clock"></i>
                      <span>{course.duration}</span>
                    </div>
                    <div className="course-detail">
                      <i className="bi bi-people"></i>
                      <span>{course.students} enrolled</span>
                    </div>
                    <div className="course-detail">
                      <i className="bi bi-currency-dollar"></i>
                      <span>{course.price}</span>
                    </div>
                  </div>
                  <div className="course-card-footer">
                    <span className={`badge ${course.status === 'Active' ? 'bg-success' : 'bg-secondary'}`}>
                      {course.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Desktop View - Table */}
        <div className="d-none d-lg-block">
          <div className="card">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Course Title</th>
                    <th>Instructor</th>
                    <th>Duration</th>
                    <th>Students</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCourses.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-4">
                        <div className="empty-state-inline">
                          <i className="bi bi-book text-muted mb-2"></i>
                          <p className="text-muted mb-2">
                            {searchTerm ? 'No courses found matching your search.' : 'No courses available.'}
                          </p>
                          {!searchTerm && (
                            <button className="btn btn-primary btn-sm" onClick={handleAddCourse}>
                              <i className="bi bi-plus-circle me-1"></i>
                              Add First Course
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredCourses.map((course) => (
                      <tr key={course.id}>
                        <td>
                          <div className="course-info">
                            <strong>{course.title}</strong>
                          </div>
                        </td>
                        <td>{course.instructor}</td>
                        <td>{course.duration}</td>
                        <td>
                          <span className="text-muted">{course.students} enrolled</span>
                        </td>
                        <td><strong>{course.price}</strong></td>
                        <td>
                          <span className={`badge ${course.status === 'Active' ? 'bg-success' : 'bg-secondary'}`}>
                            {course.status}
                          </span>
                        </td>
                        <td>
                          <div className="btn-group" role="group">
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handleEditCourse(course)}
                              title="Edit Course"
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDeleteCourse(course.id, course.title)}
                              title="Delete Course"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Course Form Modal */}
      {showForm && (
        <div className="modal fade show d-block" tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingCourse ? 'Edit Course' : 'Add New Course'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowForm(false)}
                ></button>
              </div>
              <form onSubmit={handleFormSubmit}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label">Course Title</label>
                      <input
                        type="text"
                        className={`form-control ${formErrors.title ? 'is-invalid' : ''}`}
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        placeholder="Enter course title"
                      />
                      {formErrors.title && <div className="invalid-feedback">{formErrors.title}</div>}
                    </div>
                    <div className="col-12 col-sm-6">
                      <label className="form-label">Instructor</label>
                      <input
                        type="text"
                        className={`form-control ${formErrors.instructor ? 'is-invalid' : ''}`}
                        value={formData.instructor}
                        onChange={(e) => setFormData({...formData, instructor: e.target.value})}
                        placeholder="Instructor name"
                      />
                      {formErrors.instructor && <div className="invalid-feedback">{formErrors.instructor}</div>}
                    </div>
                    <div className="col-12 col-sm-6">
                      <label className="form-label">Duration</label>
                      <input
                        type="text"
                        className={`form-control ${formErrors.duration ? 'is-invalid' : ''}`}
                        value={formData.duration}
                        onChange={(e) => setFormData({...formData, duration: e.target.value})}
                        placeholder="e.g., 3 months"
                      />
                      {formErrors.duration && <div className="invalid-feedback">{formErrors.duration}</div>}
                    </div>
                    <div className="col-12 col-sm-6">
                      <label className="form-label">Students</label>
                      <input
                        type="number"
                        className="form-control"
                        value={formData.students}
                        onChange={(e) => setFormData({...formData, students: parseInt(e.target.value) || 0})}
                        min="0"
                      />
                    </div>
                    <div className="col-12 col-sm-6">
                      <label className="form-label">Price</label>
                      <input
                        type="text"
                        className={`form-control ${formErrors.price ? 'is-invalid' : ''}`}
                        value={formData.price}
                        onChange={(e) => setFormData({...formData, price: e.target.value})}
                        placeholder="e.g., $299"
                      />
                      {formErrors.price && <div className="invalid-feedback">{formErrors.price}</div>}
                    </div>
                    <div className="col-12">
                      <label className="form-label">Status</label>
                      <select
                        className="form-select"
                        value={formData.status}
                        onChange={(e) => setFormData({...formData, status: e.target.value})}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingCourse ? 'Update Course' : 'Add Course'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      {showForm && <div className="modal-backdrop fade show"></div>}
    </div>
  )
}

export default Courses
