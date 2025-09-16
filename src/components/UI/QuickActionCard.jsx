import { useNavigate } from 'react-router-dom'
import { showInfo } from '../../utils/notifications'

const QuickActionCard = ({ icon, title, description, action, color = 'primary' }) => {
  const navigate = useNavigate()

  const handleClick = () => {
    switch (action) {
      case 'add-student':
        navigate('/students')
        showInfo('Navigate to Students page to add new student')
        break
      case 'add-course':
        navigate('/courses')
        showInfo('Navigate to Courses page to add new course')
        break
      case 'view-analytics':
        navigate('/analytics')
        showInfo('Opening Analytics dashboard')
        break
      case 'system-settings':
        navigate('/settings')
        showInfo('Opening System Settings')
        break
      default:
        showInfo(`${title} action triggered`)
    }
  }

  return (
    <div className={`quick-action-card ${color}`} onClick={handleClick}>
      <div className="action-icon">
        <i className={`bi ${icon}`}></i>
      </div>
      <h5>{title}</h5>
      <p>{description}</p>
    </div>
  )
}

export default QuickActionCard
