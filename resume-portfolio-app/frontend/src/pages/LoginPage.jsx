import { useState, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import AuthSplitLayout from '../components/auth/AuthSplitLayout'
import GoogleSignInButton from '../components/ui/GoogleSignInButton'
import companyLogo from '../assets/company-logo.jpg'

export default function LoginPage({ onNavigate }) {
  const { login } = useAuth()
  const handleGoogleSuccess = useCallback(() => onNavigate('dashboard'), [onNavigate])

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.')
      return
    }

    setLoading(true)
    try {
      await login(email.trim(), password, rememberMe)
      onNavigate('dashboard')
    } catch (err) {
      setError(err.message || 'Login failed. Please verify your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthSplitLayout>
      <div className="split-form-header">
        <div className="split-mobile-logo">
          <img src={companyLogo} alt="DualTechDiaries" className="split-mobile-logo-img" />
        </div>
        <h2>Sign In</h2>
        <p>Welcome back! Sign in with Google or your registered email.</p>
      </div>

      <div className="auth-mode-tabs" role="tablist" aria-label="Account access mode">
        <button
          type="button"
          role="tab"
          aria-selected="true"
          className="auth-mode-tab active"
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected="false"
          className="auth-mode-tab"
          onClick={() => onNavigate('register')}
        >
          Create Account
        </button>
      </div>

      {error && (
        <div className="auth-alert auth-alert-error" role="alert" style={{ flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <span className="auth-alert-icon">⚠️</span>
            <span>{error}</span>
          </div>
          <div className="auth-alert-help">
            <span>First time here? Register once before signing in:</span>
            <div className="auth-alert-actions">
              <button
                type="button"
                className="auth-alert-action-btn primary"
                onClick={() => onNavigate('register')}
              >
                Create an Account →
              </button>
              <button
                type="button"
                className="auth-alert-action-btn"
                onClick={() => onNavigate('forgot-password')}
              >
                Forgot Password?
              </button>
            </div>
          </div>
        </div>
      )}

      <GoogleSignInButton
        onSuccess={handleGoogleSuccess}
        onError={setError}
        disabled={loading}
      />

      <div className="auth-divider split-or-divider">
        <span>- OR -</span>
      </div>

      <form onSubmit={handleSubmit} className="split-auth-form" noValidate>
        <div className="split-input-field">
          <label htmlFor="login-email">Email Address</label>
          <input
            id="login-email"
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div className="split-input-field">
          <div className="auth-label-row">
            <label htmlFor="login-password">Password</label>
            <button
              type="button"
              className="auth-link-subtle"
              onClick={() => onNavigate('forgot-password')}
            >
              Forgot password?
            </button>
          </div>
          <div className="split-password-wrap">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="split-eye-btn"
              onClick={() => setShowPassword(s => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? '👁️' : '🔒'}
            </button>
          </div>
        </div>

        <div className="auth-remember-row">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember me on this device</span>
          </label>
        </div>

        <button
          type="submit"
          className="split-submit-btn"
          disabled={loading}
        >
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <div className="split-form-footer">
        <span>Don&apos;t have an account?</span>{' '}
        <button
          type="button"
          className="split-footer-link"
          onClick={() => onNavigate('register')}
        >
          Create Account
        </button>
      </div>
    </AuthSplitLayout>
  )
}
