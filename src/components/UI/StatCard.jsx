const StatCard = ({ title, value, icon, color, change, trend }) => {
  return (
    <div className={`stat-card ${color}`}>
      <div className="stat-content">
        <div className="stat-header">
          <h3 className="stat-value">{value}</h3>
          {change && (
            <div className={`stat-badge ${trend}`}>
              <i className={`bi bi-arrow-${trend}`}></i>
              <span>{change}</span>
            </div>
          )}
        </div>
        <p className="stat-label">{title}</p>
        <div className="stat-progress">
          <div className="progress-bar"></div>
        </div>
      </div>
      <div className="stat-icon">
        <i className={`bi ${icon}`}></i>
      </div>
    </div>
  )
}

export default StatCard
