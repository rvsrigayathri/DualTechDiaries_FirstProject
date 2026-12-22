import { useState } from 'react'
import SideNav from './SideNav'
import TopBar from './TopBar'

/**
 * Root layout shell.
 * Props:
 *   activeSection  – string
 *   activePage     – 1 | 2
 *   onNavigate     – (id: string) => void
 *   onPageChange   – (page: 1 | 2) => void
 *   onGoDashboard  – () => void
 *   healthProps    – { status, loading, error }
 *   children       – main content
 */
export default function Layout({
  activeSection,
  activePage = 1,
  onNavigate,
  onPageChange,
  onGoDashboard,
  healthProps,
  children
}) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      <div
        className={`mobile-overlay${mobileOpen ? ' open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      {/* Sidebar */}
      <div className={mobileOpen ? 'sidebar mobile-open' : ''}>
        <SideNav
          activeSection={activeSection}
          activePage={activePage}
          onNavigate={(id) => { onNavigate(id); setMobileOpen(false) }}
          onPageChange={(page) => { onPageChange?.(page); setMobileOpen(false) }}
          onGoDashboard={onGoDashboard}
          healthProps={healthProps}
        />
      </div>

      {/* Main */}
      <div className="main-area">
        <TopBar
          onMenuToggle={() => setMobileOpen(o => !o)}
          onGoDashboard={onGoDashboard}
        />
        {children}
      </div>
    </div>
  )
}
