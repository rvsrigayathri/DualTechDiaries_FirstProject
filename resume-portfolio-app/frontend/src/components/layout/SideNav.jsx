import { useAuth } from '../../context/AuthContext'

export const BUILDER_PAGES = [
  {
    page: 1,
    shortTitle: 'Page 1',
    title: 'Core Info',
    description: 'Personal, Career, Education, Skills, Experience',
    items: [
      { id: 'personal',   icon: '👤', label: 'Personal Info' },
      { id: 'career',     icon: '🎯', label: 'Career Objective' },
      { id: 'education',  icon: '🎓', label: 'Education' },
      { id: 'skills',     icon: '⚡', label: 'Technical Skills' },
      { id: 'experience', icon: '💼', label: 'Experience' },
    ]
  },
  {
    page: 2,
    shortTitle: 'Page 2',
    title: 'Extras & Design',
    description: 'Additional Sections, Templates & Live Preview',
    items: [
      { id: 'additional', icon: '➕', label: 'Additional Sections' },
      { id: 'templates',  icon: '🎨', label: 'Resume Templates' },
      { id: 'preview',    icon: '👁', label: 'Live Preview' },
    ]
  }
]

export default function SideNav({
  activeSection,
  activePage = 1,
  onNavigate,
  onPageChange,
  onGoDashboard,
  healthProps
}) {
  const { user, logout } = useAuth()

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-text">ResumeCraft</div>
        <div className="sidebar-logo-sub">Professional Resume Builder</div>
      </div>

      {/* Dashboard Shortcut */}
      <div className="sidebar-dashboard-link-container">
        <button
          type="button"
          className="btn-dashboard-back"
          onClick={onGoDashboard}
        >
          <span>←</span> Back to Dashboard
        </button>
      </div>

      {/* Navigation split into Page 1 & Page 2 */}
      <nav className="sidebar-nav" aria-label="Resume Builder Sections">
        <div className="sidebar-nav-label">Sections</div>

        <div className="sidebar-page-tabs" role="tablist" aria-label="Builder pages">
          {BUILDER_PAGES.map(group => (
            <button
              key={group.page}
              type="button"
              role="tab"
              aria-selected={activePage === group.page}
              className={`sidebar-page-tab${activePage === group.page ? ' active' : ''}`}
              onClick={() => onPageChange?.(group.page)}
            >
              {group.shortTitle}
            </button>
          ))}
        </div>

        {BUILDER_PAGES.map(group => {
          const isGroupActive = activePage === group.page
          return (
            <div
              key={group.page}
              className={`sidebar-nav-group${isGroupActive ? ' active-page' : ''}`}
            >
              <button
                type="button"
                className={`sidebar-group-heading${isGroupActive ? ' active' : ''}`}
                onClick={() => onPageChange?.(group.page)}
              >
                <span>{group.shortTitle} · {group.title}</span>
                <span className="sidebar-group-badge">{group.items.length}</span>
              </button>

              {group.items.map(item => (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item${activeSection === item.id && isGroupActive ? ' active' : ''}`}
                  onClick={() => onNavigate(item.id)}
                >
                  <span className="nav-item-icon">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>
          )
        })}
      </nav>

      {/* User profile & backend health */}
      <div className="sidebar-footer">
        {user && (
          <div className="sidebar-user-block">
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">{user.fullName || 'User'}</span>
              <span className="sidebar-user-email">{user.email || ''}</span>
            </div>
            <button
              type="button"
              className="sidebar-logout-btn"
              onClick={logout}
              title="Log out"
            >
              Logout
            </button>
          </div>
        )}
        <SidebarHealth {...healthProps} />
      </div>
    </aside>
  )
}

function SidebarHealth({ status, loading, error }) {
  if (loading) {
    return (
      <span>
        <span className="health-dot loading" />
        Connecting to backend…
      </span>
    )
  }
  if (error) {
    return (
      <span>
        <span className="health-dot err" />
        Backend offline
      </span>
    )
  }
  return (
    <span>
      <span className="health-dot ok" />
      {status}
    </span>
  )
}
