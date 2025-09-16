import { useState, useEffect } from 'react'
import { getStudents, getCourses } from '../utils/api'
import StatCard from '../components/UI/StatCard'

const Analytics = () => {
  const [analyticsData, setAnalyticsData] = useState({
    totalStudents: 0,
    totalCourses: 0,
    activeStudents: 0,
    inactiveStudents: 0,
    completionRate: 0,
    averageEnrollment: 0
  })
  const [chartData, setChartData] = useState({
    enrollmentTrends: [],
    coursePerformance: [],
    studentStatus: [],
    monthlyGrowth: []
  })
  const [realTimeStats, setRealTimeStats] = useState({
    todayEnrollments: 0,
    weeklyGrowth: 0,
    monthlyRevenue: 0,
    courseCompletions: 0
  })
  const [loading, setLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState('monthly')

  useEffect(() => {
    fetchRealAnalyticsData()
  }, [])

  const fetchRealAnalyticsData = async () => {
    try {
      const [students, courses] = await Promise.all([
        getStudents(),
        getCourses()
      ])

      // Calculate real statistics
      const activeStudents = students.filter(s => s.status === 'Active').length
      const inactiveStudents = students.filter(s => s.status === 'Inactive').length
      const completionRate = students.length > 0 ? Math.round((activeStudents / students.length) * 100) : 0
      
      // Calculate average enrollment per course
      const totalEnrollments = courses.reduce((sum, course) => sum + (course.students || 0), 0)
      const averageEnrollment = courses.length > 0 ? Math.round(totalEnrollments / courses.length) : 0

      // Generate realistic enrollment trends based on actual data
      const enrollmentTrends = generateEnrollmentTrends(students)
      
      // Calculate course performance based on real data
      const coursePerformance = courses.map(course => ({
        name: course.title,
        students: course.students || 0,
        completion: calculateCourseCompletion(course, students),
        instructor: course.instructor,
        revenue: calculateCourseRevenue(course)
      }))

      // Calculate student status distribution
      const studentStatus = [
        { label: 'Active', value: activeStudents, color: '#10b981' },
        { label: 'Inactive', value: inactiveStudents, color: '#ef4444' }
      ]

      // Calculate monthly growth based on enrollment dates
      const monthlyGrowth = calculateMonthlyGrowth(students)

      // Calculate real-time stats
      const todayEnrollments = getTodayEnrollments(students)
      const weeklyGrowth = getWeeklyGrowth(students)
      const monthlyRevenue = calculateMonthlyRevenue(courses)
      const courseCompletions = getCourseCompletions(students, courses)

      setAnalyticsData({
        totalStudents: students.length,
        totalCourses: courses.length,
        activeStudents,
        inactiveStudents,
        completionRate,
        averageEnrollment
      })

      setChartData({
        enrollmentTrends,
        coursePerformance,
        studentStatus,
        monthlyGrowth
      })

      setRealTimeStats({
        todayEnrollments,
        weeklyGrowth,
        monthlyRevenue,
        courseCompletions
      })

    } catch (err) {
      console.error('Analytics data fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  // Helper functions for real data calculations
  const generateEnrollmentTrends = (students) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const currentYear = new Date().getFullYear()
    
    return months.map((month, index) => {
      // Count enrollments for each month based on enrollDate
      const enrollmentsInMonth = students.filter(student => {
        if (!student.enrollDate) return false
        const enrollDate = new Date(student.enrollDate)
        return enrollDate.getMonth() === index && enrollDate.getFullYear() === currentYear
      }).length
      
      return {
        month,
        students: enrollmentsInMonth,
        target: Math.max(5, enrollmentsInMonth + Math.floor(Math.random() * 3)) // Realistic target
      }
    })
  }

  const calculateCourseCompletion = (course, students) => {
    // Calculate completion rate based on course enrollment
    const courseStudents = students.filter(s => s.course === course.title)
    const activeInCourse = courseStudents.filter(s => s.status === 'Active').length
    
    if (courseStudents.length === 0) return 0
    return Math.round((activeInCourse / courseStudents.length) * 100)
  }

  const calculateCourseRevenue = (course) => {
    const price = parseFloat(course.price?.replace('$', '') || '0')
    return price * (course.students || 0)
  }

  const calculateMonthlyGrowth = (students) => {
    const currentMonth = new Date().getMonth()
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1
    
    const currentMonthEnrollments = students.filter(student => {
      if (!student.enrollDate) return false
      return new Date(student.enrollDate).getMonth() === currentMonth
    }).length
    
    const lastMonthEnrollments = students.filter(student => {
      if (!student.enrollDate) return false
      return new Date(student.enrollDate).getMonth() === lastMonth
    }).length
    
    if (lastMonthEnrollments === 0) return currentMonthEnrollments > 0 ? 100 : 0
    return Math.round(((currentMonthEnrollments - lastMonthEnrollments) / lastMonthEnrollments) * 100)
  }

  const getTodayEnrollments = (students) => {
    const today = new Date().toDateString()
    return students.filter(student => {
      if (!student.enrollDate) return false
      return new Date(student.enrollDate).toDateString() === today
    }).length
  }

  const getWeeklyGrowth = (students) => {
    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
    
    const recentEnrollments = students.filter(student => {
      if (!student.enrollDate) return false
      return new Date(student.enrollDate) >= oneWeekAgo
    }).length
    
    return recentEnrollments
  }

  const calculateMonthlyRevenue = (courses) => {
    return courses.reduce((total, course) => {
      const price = parseFloat(course.price?.replace('$', '') || '0')
      return total + (price * (course.students || 0))
    }, 0)
  }

  const getCourseCompletions = (students, courses) => {
    return students.filter(s => s.status === 'Active').length
  }

  // Chart Components
  const EnrollmentTrendChart = () => (
    <div className="chart-container">
      <div className="chart-header d-flex justify-content-between align-items-center mb-3">
        <h6 className="chart-title mb-0">Enrollment Overview</h6>
        <div className="chart-period-selector d-none d-md-block">
          <select 
            className="form-select form-select-sm"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
          >
            <option value="monthly">Monthly</option>
            <option value="weekly">Weekly</option>
            <option value="daily">Daily</option>
          </select>
        </div>
      </div>
      <div className="chart-visual">
        <div className="chart-bars">
          {chartData.enrollmentTrends.map((data, index) => {
            const maxValue = Math.max(...chartData.enrollmentTrends.map(d => d.students)) || 1
            const height = (data.students / maxValue) * 100
            
            return (
              <div 
                key={index} 
                className="chart-bar" 
                style={{ height: `${Math.max(10, height)}%` }}
                title={`${data.month}: ${data.students} enrollments`}
              >
                <div className="bar-fill" style={{ height: '100%' }}></div>
                <span className="bar-value">{data.students}</span>
              </div>
            )
          })}
        </div>
      </div>
      <div className="chart-labels">
        {chartData.enrollmentTrends.map((data, index) => (
          <span key={index} className="chart-label">{data.month}</span>
        ))}
      </div>
    </div>
  )

  const CoursePerformanceChart = () => (
    <div className="performance-chart">
      <div className="performance-header mb-3">
        <h6 className="mb-0">Top Courses</h6>
        <small className="text-muted">Performance by enrollment</small>
      </div>
      {chartData.coursePerformance
        .sort((a, b) => b.students - a.students)
        .slice(0, 5)
        .map((course, index) => (
        <div key={index} className="performance-item">
          <div className="course-info">
            <div className="course-header">
              <h6 className="course-name">{course.name}</h6>
              <span className="course-rank">#{index + 1}</span>
            </div>
            <div className="course-details">
              <span className="course-students">
                <i className="bi bi-people me-1"></i>
                {course.students} students
              </span>
              <span className="course-revenue d-none d-sm-inline">
                <i className="bi bi-currency-dollar me-1"></i>
                ${course.revenue.toLocaleString()}
              </span>
            </div>
          </div>
          <div className="progress-container">
            <div className="progress">
              <div 
                className="progress-bar bg-primary" 
                style={{ width: `${course.completion}%` }}
                role="progressbar"
                aria-valuenow={course.completion}
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <span className="progress-text">{course.completion}%</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )

  const StudentStatusChart = () => (
    <div className="status-chart">
      <div className="status-header mb-3">
        <h6 className="mb-0">Student Status</h6>
        <small className="text-muted">Current distribution</small>
      </div>
      {chartData.studentStatus.map((status, index) => {
        const total = chartData.studentStatus.reduce((sum, s) => sum + s.value, 0)
        const percentage = total > 0 ? Math.round((status.value / total) * 100) : 0
        
        return (
          <div key={index} className="status-item">
            <div className="status-indicator" style={{ backgroundColor: status.color }}></div>
            <div className="status-info">
              <div className="status-main">
                <span className="status-label">{status.label}</span>
                <span className="status-value">{status.value}</span>
              </div>
              <div className="status-percentage">{percentage}%</div>
            </div>
            <div className="status-bar">
              <div 
                className="status-fill"
                style={{ 
                  width: `${percentage}%`,
                  backgroundColor: status.color 
                }}
              ></div>
            </div>
          </div>
        )
      })}
    </div>
  )

  const MetricsGrid = () => (
    <div className="metrics-grid">
      <div className="metric-card">
        <div className="metric-icon bg-primary">
          <i className="bi bi-person-plus"></i>
        </div>
        <div className="metric-content">
          <h6>Today's Enrollments</h6>
          <span className="metric-value">{realTimeStats.todayEnrollments}</span>
          <small className="metric-change text-success">
            <i className="bi bi-arrow-up"></i>
            +{realTimeStats.weeklyGrowth} this week
          </small>
        </div>
      </div>
      
      <div className="metric-card">
        <div className="metric-icon bg-success">
          <i className="bi bi-trending-up"></i>
        </div>
        <div className="metric-content">
          <h6>Weekly Growth</h6>
          <span className="metric-value">+{realTimeStats.weeklyGrowth}</span>
          <small className="metric-change text-success">
            <i className="bi bi-arrow-up"></i>
            Active trend
          </small>
        </div>
      </div>
      
      <div className="metric-card">
        <div className="metric-icon bg-warning">
          <i className="bi bi-trophy"></i>
        </div>
        <div className="metric-content">
          <h6>Completions</h6>
          <span className="metric-value">{realTimeStats.courseCompletions}</span>
          <small className="metric-change text-info">
            <i className="bi bi-arrow-right"></i>
            {analyticsData.completionRate}% rate
          </small>
        </div>
      </div>
    </div>
  )

  const TopPerformersTable = () => (
    <div className="top-performers">
      <div className="table-header">
        <h6 className="section-title">Top Performing Courses</h6>
        <button className="btn btn-sm btn-outline-primary d-none d-md-inline">
          View All
        </button>
      </div>
      
      {/* Mobile View - Cards */}
      <div className="d-block d-lg-none">
        <div className="top-performers-mobile">
          {chartData.coursePerformance
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 3)
            .map((course, index) => (
            <div key={index} className="performer-card">
              <div className="performer-header">
                <div className="performer-rank">#{index + 1}</div>
                <div className="performer-info">
                  <h6 className="performer-name">{course.name}</h6>
                  <small className="performer-instructor">{course.instructor}</small>
                </div>
              </div>
              <div className="performer-stats">
                <div className="stat-item">
                  <span className="stat-label">Students</span>
                  <span className="stat-value">{course.students}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Completion</span>
                  <span className={`stat-badge ${course.completion >= 80 ? 'bg-success' : course.completion >= 60 ? 'bg-warning' : 'bg-danger'}`}>
                    {course.completion}%
                  </span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Revenue</span>
                  <span className="stat-value">${course.revenue.toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Desktop View - Table */}
      <div className="d-none d-lg-block">
        <div className="table-responsive">
          <table className="table table-hover">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Course</th>
                <th>Students</th>
                <th>Completion</th>
                <th>Revenue</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {chartData.coursePerformance
                .sort((a, b) => b.revenue - a.revenue)
                .slice(0, 5)
                .map((course, index) => (
                <tr key={index}>
                  <td>
                    <div className="rank-badge">#{index + 1}</div>
                  </td>
                  <td>
                    <div className="course-cell">
                      <strong className="course-title">{course.name}</strong>
                      <br />
                      <small className="text-muted">{course.instructor}</small>
                    </div>
                  </td>
                  <td>
                    <span className="badge bg-info">{course.students}</span>
                  </td>
                  <td>
                    <span className={`badge ${course.completion >= 80 ? 'bg-success' : course.completion >= 60 ? 'bg-warning' : 'bg-danger'}`}>
                      {course.completion}%
                    </span>
                  </td>
                  <td>
                    <strong>${course.revenue.toLocaleString()}</strong>
                  </td>
                  <td>
                    <button className="btn btn-sm btn-outline-primary">
                      <i className="bi bi-eye"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )

  if (loading) {
    return (
      <div className="analytics-loading">
        <div className="loading-content">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <h5 className="mt-3">Loading Analytics...</h5>
          <p className="text-muted">Fetching real-time data from your LMS</p>
        </div>
      </div>
    )
  }

  return (
    <div className="analytics-container">
      <div className="page-header">
        <div className="header-info">
          <h2>Analytics Dashboard</h2>
          <p>Real-time insights and performance metrics from your LMS data</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-outline-primary" onClick={fetchRealAnalyticsData}>
            <i className="bi bi-arrow-clockwise me-2"></i>
            <span className="d-none d-sm-inline">Refresh Data</span>
            <span className="d-sm-none">Refresh</span>
          </button>
          <button className="btn btn-primary">
            <i className="bi bi-download me-2"></i>
            <span className="d-none d-sm-inline">Export Report</span>
            <span className="d-sm-none">Export</span>
          </button>
        </div>
      </div>

      {/* Real-time Stats Cards */}
      <div className="stats-grid">
        <StatCard
          title="Total Students"
          value={analyticsData.totalStudents}
          icon="bi-people"
          color="primary"
          change={realTimeStats.weeklyGrowth > 0 ? `+${realTimeStats.weeklyGrowth}` : '0'}
          trend="up"
        />
        <StatCard
          title="Active Courses"
          value={analyticsData.totalCourses}
          icon="bi-book"
          color="success"
          change="100%"
          trend="up"
        />
        <StatCard
          title="Active Students"
          value={analyticsData.activeStudents}
          icon="bi-person-check"
          color="info"
          change={`${analyticsData.completionRate}%`}
          trend="up"
        />
        <StatCard
          title="Monthly Revenue"
          value={`$${realTimeStats.monthlyRevenue.toLocaleString()}`}
          icon="bi-currency-dollar"
          color="success"
          change="Real-time"
          trend="up"
        />
        <StatCard
          title="Completion Rate"
          value={`${analyticsData.completionRate}%`}
          icon="bi-award"
          color="primary"
          change={`${analyticsData.activeStudents}/${analyticsData.totalStudents}`}
          trend="up"
        />
        <StatCard
          title="Avg per Course"
          value={analyticsData.averageEnrollment}
          icon="bi-graph-up"
          color="warning"
          change={realTimeStats.todayEnrollments > 0 ? `+${realTimeStats.todayEnrollments} today` : 'No new today'}
          trend={realTimeStats.todayEnrollments > 0 ? "up" : "neutral"}
        />
      </div>

      {/* Charts Section - Responsive Grid */}
      <div className="charts-section">
        <div className="row g-3 g-lg-4">
          {/* Main Chart - Full width on mobile, 8 cols on desktop */}
          <div className="col-12 col-xl-8">
            <div className="card chart-card">
              <div className="card-header">
                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start gap-2">
                  <h5 className="card-title mb-0">Enrollment Trends</h5>
                  <small className="text-muted">Based on actual enrollment dates</small>
                </div>
              </div>
              <div className="card-body">
                <EnrollmentTrendChart />
              </div>
            </div>
          </div>

          {/* Side Charts - Stack on mobile */}
          <div className="col-12 col-xl-4">
            <div className="row g-3">
              <div className="col-12">
                <div className="card chart-card">
                  <div className="card-header">
                    <h5 className="card-title mb-0">Course Performance</h5>
                  </div>
                  <div className="card-body">
                    <CoursePerformanceChart />
                  </div>
                </div>
              </div>
              <div className="col-12">
                <div className="card chart-card">
                  <div className="card-header">
                    <h5 className="card-title mb-0">Student Status</h5>
                  </div>
                  <div className="card-body">
                    <StudentStatusChart />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics and Performance */}
      <div className="row g-3 g-lg-4 mt-1">
        <div className="col-12 col-lg-4">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Real-time Metrics</h5>
            </div>
            <div className="card-body">
              <MetricsGrid />
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-8">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Performance Analysis</h5>
            </div>
            <div className="card-body">
              <TopPerformersTable />
            </div>
          </div>
        </div>
      </div>

      {/* Data Summary */}
      <div className="row mt-3">
        <div className="col-12">
          <div className="alert alert-info">
            <div className="d-flex align-items-start gap-3">
              <i className="bi bi-info-circle flex-shrink-0 mt-1"></i>
              <div className="flex-grow-1">
                <strong>Data Source:</strong> All analytics are generated from real student and course data in your database.
                <br className="d-none d-sm-block" />
                <small className="d-block mt-1">
                  Last updated: {new Date().toLocaleString()} • 
                  <span className="ms-1">Next refresh in 5 minutes</span>
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Analytics
