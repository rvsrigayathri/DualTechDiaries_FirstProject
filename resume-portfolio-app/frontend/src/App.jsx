import { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import DashboardPage from './pages/DashboardPage'
import HomePage from './pages/HomePage'
import { clearStoredBackendId } from './api/resume'
import companyLogo from './assets/company-logo.jpg'

function AppContent() {
  const {
    isAuthenticated,
    loading,
    verificationError,
    retrySessionVerification,
    continueWithSavedSession,
    logout
  } = useAuth()

  // Routing based on hash (works seamlessly on Vercel without server rewrites)
  const getRouteFromHash = () => {
    const hash = window.location.hash || ''
    if (hash.startsWith('#/register')) return 'register'
    if (hash.startsWith('#/forgot-password')) return 'forgot-password'
    if (hash.startsWith('#/builder')) return 'builder'
    if (hash.startsWith('#/dashboard')) return 'dashboard'
    if (hash.startsWith('#/login')) return 'login'
    return isAuthenticated ? 'dashboard' : 'login'
  }

  // Parse resume ID & preview mode from hash query params if present, e.g. #/builder?id=12&mode=preview
  const getResumeIdFromHash = () => {
    const hash = window.location.hash || ''
    const match = hash.match(/\?id=(\d+)/)
    return match ? Number(match[1]) : null
  }
  const getPreviewModeFromHash = () => /[?&]mode=preview/.test(window.location.hash || '')

  const [route, setRoute] = useState(getRouteFromHash)
  const [activeResumeId, setActiveResumeId] = useState(getResumeIdFromHash)
  const [previewMode, setPreviewMode] = useState(getPreviewModeFromHash)
  const [mobileTab, setMobileTab] = useState(() => (getPreviewModeFromHash() ? 'preview' : 'form'))

  const checkHashParams = () => {
    setActiveResumeId(getResumeIdFromHash())
    const isPreview = getPreviewModeFromHash()
    setPreviewMode(isPreview)
    if (isPreview) setMobileTab('preview')
  }

  // Hash change listener
  useEffect(() => {
    const handleHashChange = () => {
      setRoute(getRouteFromHash())
      checkHashParams()
    }
    window.addEventListener('hashchange', handleHashChange)
    checkHashParams()
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [isAuthenticated])

  // Navigation helper
  const navigate = (destination, params = {}) => {
    if (destination === 'builder') {
      const isPreview = Boolean(params.preview)
      setPreviewMode(isPreview)
      if (params.id) {
        setActiveResumeId(params.id)
        window.location.hash = `#/builder?id=${params.id}${isPreview ? '&mode=preview' : ''}`
      } else {
        setActiveResumeId(null)
        window.location.hash = '#/builder'
      }
      setMobileTab(isPreview ? 'preview' : 'form')
    } else {
      setPreviewMode(false)
      window.location.hash = `#/${destination}`
    }
    setRoute(destination)
  }

  // Handle protected route redirects once session check completes cleanly
  useEffect(() => {
    if (!loading && !verificationError) {
      if (!isAuthenticated && (route === 'dashboard' || route === 'builder')) {
        window.location.hash = '#/login'
        setRoute('login')
      } else if (isAuthenticated && (route === 'login' || route === 'register')) {
        window.location.hash = '#/dashboard'
        setRoute('dashboard')
      }
    }
  }, [isAuthenticated, loading, verificationError, route])

  // Branded session verification loading & recovery screen
  if (loading || verificationError) {
    return (
      <div className="auth-splash-loader">
        <div className="auth-splash-card">
          <div className="auth-splash-brand">
            <div className="auth-splash-logo-frame">
              <img
                src={companyLogo}
                alt="DualTechDiaries - Bridging Heritage and Technology"
                className="auth-splash-logo"
              />
            </div>
            <div className="auth-splash-company">DualTechDiaries</div>
            <div className="auth-brand-badge">📄 ResumeCraft</div>
          </div>

          {loading ? (
            <div className="auth-splash-status" role="status" aria-live="polite">
              <div className="spinner" />
              <h2>Verifying secure session…</h2>
              <p>Connecting to the ResumeCraft server. This may take a few seconds while waking up.</p>
            </div>
          ) : (
            <div className="auth-splash-error" role="alert">
              <div className="auth-splash-error-icon">⚠️</div>
              <h2>Connection Delayed or Unavailable</h2>
              <p className="auth-splash-error-msg">{verificationError.message}</p>

              <div className="auth-splash-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={retrySessionVerification}
                >
                  🔄 Retry
                </button>

                {verificationError.canContinueOffline && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={continueWithSavedSession}
                  >
                    ⚡ Continue with Saved Session
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={logout}
                >
                  Sign In Again
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  // Unauthenticated routes
  if (!isAuthenticated) {
    if (route === 'register') {
      return <RegisterPage onNavigate={navigate} />
    }
    if (route === 'forgot-password') {
      return <ForgotPasswordPage onNavigate={navigate} />
    }
    return <LoginPage onNavigate={navigate} />
  }

  // Authenticated routes
  if (route === 'dashboard') {
    return (
      <DashboardPage
        onNavigate={navigate}
        onLoadResume={(id, preview = false) => {
          try {
            const rawDraft = localStorage.getItem('resumecraft_draft_v2')
            if (rawDraft) {
              const parsedDraft = JSON.parse(rawDraft)
              if (Number(parsedDraft._backendId) !== Number(id)) {
                localStorage.removeItem('resumecraft_draft_v2')
              }
            }
          } catch {
            localStorage.removeItem('resumecraft_draft_v2')
          }
          navigate('builder', { id, preview })
        }}
        onCreateNew={() => {
          clearStoredBackendId()
          setActiveResumeId(null)
          localStorage.removeItem('resumecraft_draft_v2')
          navigate('builder')
        }}
      />
    )
  }

  // Resume Builder route (HomePage)
  return (
    <HomePage
      key={activeResumeId ? `resume-${activeResumeId}` : 'resume-new'}
      onGoDashboard={() => navigate('dashboard')}
      resumeIdToLoad={activeResumeId}
      initialMobileTab={mobileTab}
      initialPreviewOnly={previewMode}
    />
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
