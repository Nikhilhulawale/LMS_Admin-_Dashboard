import { useState, useEffect } from 'react'
import { getStudents, getCourses } from '../utils/api'
import StatCard from '../components/UI/StatCard'
import QuickActionCard from '../components/UI/QuickActionCard'
import { showError } from '../utils/notifications'

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCourses: 0,
    activeStudents: 0,
    completionRate: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [students, courses] = await Promise.all([
        getStudents(),
        getCourses()
      ])

      const activeStudents = students.filter(s => s.status === 'Active').length
      const completionRate = students.length > 0 ? Math.round((activeStudents / students.length) * 100) : 0

      setStats({
        totalStudents: students.length,
        totalCourses: courses.length,
        activeStudents,
        completionRate
      })
    } catch (err) {
      console.error('Dashboard data fetch error:', err)
      showError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const quickActions = [
    {
      icon: 'bi-person-plus',
      title: 'Add Student',
      description: 'Enroll new students',
      action: 'add-student',
      color: 'primary'
    },
    {
      icon: 'bi-book',
      title: 'Create Course',
      description: 'Design new courses',
      action: 'add-course',
      color: 'success'
    },
    {
      icon: 'bi-graph-up-arrow',
      title: 'Analytics',
      description: 'View performance',
      action: 'view-analytics',
      color: 'info'
    },
    {
      icon: 'bi-gear',
      title: 'Settings',
      description: 'System config',
      action: 'system-settings',
      color: 'warning'
    }
  ]

  const recentActivities = [
    {
      icon: 'bi-person-check',
      title: 'New Enrollment',
      description: 'John Doe joined React Development',
      time: '2 hours ago',
      color: 'success'
    },
    {
      icon: 'bi-book-half',
      title: 'Course Updated',
      description: 'Python Development curriculum revised',
      time: '5 hours ago',
      color: 'info'
    },
    {
      icon: 'bi-award',
      title: 'Course Completed',
      description: 'Jane Smith finished JavaScript Basics',
      time: '1 day ago',
      color: 'warning'
    }
  ]

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard-container">
      {/* Welcome Section */}
      <div className="welcome-section">
        <h1>Welcome back! 👋</h1>
        <p>Here's what's happening with your learning management system today.</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <StatCard
          title="Total Students"
          value={stats.totalStudents}
          icon="bi-people"
          color="primary"
          change="12%"
          trend="up"
        />
        <StatCard
          title="Active Courses"
          value={stats.totalCourses}
          icon="bi-book"
          color="success"
          change="8%"
          trend="up"
        />
        <StatCard
          title="Active Students"
          value={stats.activeStudents}
          icon="bi-person-check"
          color="info"
          change="15%"
          trend="up"
        />
        <StatCard
          title="Completion Rate"
          value={`${stats.completionRate}%`}
          icon="bi-trophy"
          color="warning"
          change="3%"
          trend="up"
        />
      </div>

      {/* Main Content Grid */}
      <div className="row g-3 g-lg-4">
        {/* Quick Actions */}
        <div className="col-12 col-lg-8">
          <div className="quick-actions-section">
            <h4>Quick Actions</h4>
            <div className="quick-actions-grid">
              {quickActions.map((action, index) => (
                <QuickActionCard key={index} {...action} />
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="col-12 col-lg-4">
          <div className="recent-activities">
            <h4>Recent Activities</h4>
            <div className="activities-list">
              {recentActivities.map((activity, index) => (
                <div key={index} className="activity-item">
                  <div className={`activity-icon ${activity.color}`}>
                    <i className={`bi ${activity.icon}`}></i>
                  </div>
                  <div className="activity-content">
                    <h6>{activity.title}</h6>
                    <p>{activity.description}</p>
                    <small>{activity.time}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
