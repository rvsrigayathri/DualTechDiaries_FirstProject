import { useState, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import AuthSplitLayout from '../components/auth/AuthSplitLayout'
import GoogleSignInButton from '../components/ui/GoogleSignInButton'
import companyLogo from '../assets/company-logo.jpg'

export default function RegisterPage({ onNavigate }) {
  const { register } = useAuth()
  const handleGoogleSuccess = useCallback(() => onNavigate('dashboard'), [onNavigate])

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!fullName.trim()) {
      setError('Please enter your full name.')
      return
    }

    if (!email.trim() || !email.includes('@')) {
      setError('Please provide a valid email address.')
      return
    }

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      await register(fullName.trim(), email.trim(), password, confirmPassword)
      onNavigate('dashboard')
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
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
        <h2>Create Account</h2>
        <p>Start building ATS-optimized, professional resumes today.</p>
      </div>

      <div className="auth-mode-tabs" role="tablist" aria-label="Account access mode">
        <button
          type="button"
          role="tab"
          aria-selected="false"
          className="auth-mode-tab"
          onClick={() => onNavigate('login')}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected="true"
          className="auth-mode-tab active"
        >
          Create Account
        </button>
      </div>

      {error && (
        <div className="auth-alert auth-alert-error" role="alert">
          <span className="auth-alert-icon">⚠️</span>
          <span>{error}</span>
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
          <label htmlFor="reg-name">Full Name</label>
          <input
            id="reg-name"
            type="text"
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoComplete="name"
            required
          />
        </div>

        <div className="split-input-field">
          <label htmlFor="reg-email">Email Address</label>
          <input
            id="reg-email"
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div className="split-input-field">
          <label htmlFor="reg-password">Password (min. 6 characters)</label>
          <div className="split-password-wrap">
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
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

        <div className="split-input-field">
          <label htmlFor="reg-confirm">Confirm Password</label>
          <input
            id="reg-confirm"
            type={showPassword ? 'text' : 'password'}
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
        </div>

        <button
          type="submit"
          className="split-submit-btn"
          disabled={loading}
        >
          {loading ? 'Creating Account…' : 'Create Account'}
        </button>
      </form>

      <div className="split-form-footer">
        <span>Already have an account?</span>{' '}
        <button
          type="button"
          className="split-footer-link"
          onClick={() => onNavigate('login')}
        >
          Log In
        </button>
      </div>
    </AuthSplitLayout>
  )
}
