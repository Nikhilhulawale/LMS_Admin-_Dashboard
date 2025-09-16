import { useState, useEffect } from 'react'
import { getStudents, createStudent, updateStudent, deleteStudent } from '../utils/api'
import { showSuccess, showError } from '../utils/notifications'
import { validateStudentForm } from '../utils/validation'

const Students = () => {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingStudent, setEditingStudent] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    course: '',
    phone: '',
    status: 'Active',
    enrollDate: new Date().toISOString().split('T')[0]
  })
  const [formErrors, setFormErrors] = useState({})

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    try {
      const data = await getStudents()
      setStudents(data)
    } catch (err) {
      console.error('Fetch students error:', err)
      showError('Failed to fetch students')
    } finally {
      setLoading(false)
    }
  }

  const handleAddStudent = () => {
    setFormData({
      name: '',
      email: '',
      course: '',
      phone: '',
      status: 'Active',
      enrollDate: new Date().toISOString().split('T')[0]
    })
    setFormErrors({})
    setEditingStudent(null)
    setShowForm(true)
  }

  const handleEditStudent = (student) => {
    setFormData(student)
    setFormErrors({})
    setEditingStudent(student)
    setShowForm(true)
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    const errors = validateStudentForm(formData)
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    try {
      if (editingStudent) {
        const updatedStudent = await updateStudent(editingStudent.id, formData)
        setStudents(students.map(s => s.id === editingStudent.id ? updatedStudent : s))
        showSuccess('Student updated successfully!')
      } else {
        const newStudent = await createStudent(formData)
        setStudents([...students, newStudent])
        showSuccess('Student added successfully!')
      }
      setShowForm(false)
      setEditingStudent(null)
      setFormErrors({})
    } catch (err) {
      console.error('Submit student error:', err)
      showError(`Failed to ${editingStudent ? 'update' : 'add'} student`)
    }
  }

  const handleDeleteStudent = async (studentId, studentName) => {
    if (window.confirm(`Are you sure you want to delete ${studentName}?`)) {
      try {
        await deleteStudent(studentId)
        setStudents(students.filter(s => s.id !== studentId))
        showSuccess('Student deleted successfully!')
      } catch (err) {
        console.error('Delete student error:', err)
        showError('Failed to delete student')
      }
    }
  }

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.course.toLowerCase().includes(searchTerm.toLowerCase())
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
    <div className="students-container">
      <div className="page-header">
        <div className="header-info">
          <h2>Student Management</h2>
          <p>Manage all student records and enrollments</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={handleAddStudent}>
            <i className="bi bi-person-plus me-2"></i>
            <span className="d-none d-sm-inline">Add Student</span>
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
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Students Content */}
      <div className="students-content">
        {/* Mobile View - Cards */}
        <div className="d-block d-lg-none">
          {filteredStudents.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <i className="bi bi-people"></i>
              </div>
              <h5>No students found</h5>
              <p className="text-muted">
                {searchTerm ? 'No students found matching your search.' : 'No students available.'}
              </p>
              {!searchTerm && (
                <button className="btn btn-primary" onClick={handleAddStudent}>
                  <i className="bi bi-person-plus me-2"></i>
                  Add First Student
                </button>
              )}
            </div>
          ) : (
            <div className="students-grid">
              {filteredStudents.map((student) => (
                <div key={student.id} className="student-card">
                  <div className="student-card-header">
                    <div className="student-info">
                      <h6 className="student-name">{student.name}</h6>
                      <small className="student-email">{student.email}</small>
                    </div>
                    <div className="student-actions">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleEditStudent(student)}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDeleteStudent(student.id, student.name)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </div>
                  <div className="student-card-body">
                    <div className="student-detail">
                      <i className="bi bi-book"></i>
                      <span>{student.course}</span>
                    </div>
                    <div className="student-detail">
                      <i className="bi bi-telephone"></i>
                      <span>{student.phone}</span>
                    </div>
                    <div className="student-detail">
                      <i className="bi bi-calendar"></i>
                      <span>{new Date(student.enrollDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="student-card-footer">
                    <span className={`badge ${student.status === 'Active' ? 'bg-success' : 'bg-secondary'}`}>
                      {student.status}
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
                    <th>Name</th>
                    <th>Course</th>
                    <th className="d-none d-xl-table-cell">Phone</th>
                    <th>Enrollment Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-4">
                        <div className="empty-state-inline">
                          <i className="bi bi-people text-muted mb-2"></i>
                          <p className="text-muted mb-2">
                            {searchTerm ? 'No students found matching your search.' : 'No students available.'}
                          </p>
                          {!searchTerm && (
                            <button className="btn btn-primary btn-sm" onClick={handleAddStudent}>
                              <i className="bi bi-person-plus me-1"></i>
                              Add First Student
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student) => (
                      <tr key={student.id}>
                        <td>
                          <div className="student-info">
                            <strong>{student.name}</strong>
                            <br />
                            <small className="text-muted">{student.email}</small>
                          </div>
                        </td>
                        <td>{student.course}</td>
                        <td className="d-none d-xl-table-cell">{student.phone}</td>
                        <td>{new Date(student.enrollDate).toLocaleDateString()}</td>
                        <td>
                          <span className={`badge ${student.status === 'Active' ? 'bg-success' : 'bg-secondary'}`}>
                            {student.status}
                          </span>
                        </td>
                        <td>
                          <div className="btn-group" role="group">
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handleEditStudent(student)}
                              title="Edit Student"
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDeleteStudent(student.id, student.name)}
                              title="Delete Student"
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

      {/* Student Form Modal */}
      {showForm && (
        <div className="modal fade show d-block" tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingStudent ? 'Edit Student' : 'Add New Student'}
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
                      <label className="form-label">Full Name</label>
                      <input
                        type="text"
                        className={`form-control ${formErrors.name ? 'is-invalid' : ''}`}
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="Enter full name"
                      />
                      {formErrors.name && <div className="invalid-feedback">{formErrors.name}</div>}
                    </div>
                    <div className="col-12">
                      <label className="form-label">Email</label>
                      <input
                        type="email"
                        className={`form-control ${formErrors.email ? 'is-invalid' : ''}`}
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        placeholder="Enter email address"
                      />
                      {formErrors.email && <div className="invalid-feedback">{formErrors.email}</div>}
                    </div>
                    <div className="col-12 col-sm-6">
                      <label className="form-label">Course</label>
                      <input
                        type="text"
                        className={`form-control ${formErrors.course ? 'is-invalid' : ''}`}
                        value={formData.course}
                        onChange={(e) => setFormData({...formData, course: e.target.value})}
                        placeholder="Course name"
                      />
                      {formErrors.course && <div className="invalid-feedback">{formErrors.course}</div>}
                    </div>
                    <div className="col-12 col-sm-6">
                      <label className="form-label">Phone</label>
                      <input
                        type="tel"
                        className={`form-control ${formErrors.phone ? 'is-invalid' : ''}`}
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        placeholder="Phone number"
                      />
                      {formErrors.phone && <div className="invalid-feedback">{formErrors.phone}</div>}
                    </div>
                    <div className="col-12 col-sm-6">
                      <label className="form-label">Enrollment Date</label>
                      <input
                        type="date"
                        className="form-control"
                        value={formData.enrollDate}
                        onChange={(e) => setFormData({...formData, enrollDate: e.target.value})}
                      />
                    </div>
                    <div className="col-12 col-sm-6">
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
                    {editingStudent ? 'Update Student' : 'Add Student'}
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

export default Students
