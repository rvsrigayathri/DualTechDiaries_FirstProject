import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { fetchGoogleAuthConfig } from '../../api/auth'

const ENV_GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()
const GIS_SCRIPT_SRC = 'https://accounts.google.com/gsi/client'

function GoogleLogoSvg() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.73-2.46 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.14H1.03v3.14C3.05 21.14 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.03 14.01a7.2 7.2 0 0 1 0-4.02V6.85H1.03a11.99 11.99 0 0 0 0 10.3l4-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.85c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.86 1.03 6.85l4 3.14C6.01 7.04 8.76 4.85 12 4.85Z"
      />
    </svg>
  )
}

/**
 * Renders the Google Identity Services "Continue with Google" button using
 * VITE_GOOGLE_CLIENT_ID (or falling back to /api/auth/google/config from backend),
 * or an explicit configuration prompt if GOOGLE_CLIENT_ID is pending.
 */
export default function GoogleSignInButton({ onSuccess, onError, disabled = false }) {
  const { loginWithGoogle } = useAuth()
  const btnContainerRef = useRef(null)
  const [clientId, setClientId] = useState(ENV_GOOGLE_CLIENT_ID)
  const [checkingConfig, setCheckingConfig] = useState(!ENV_GOOGLE_CLIENT_ID)
  const [sdkReady, setSdkReady] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [configNotice, setConfigNotice] = useState('')

  useEffect(() => {
    if (ENV_GOOGLE_CLIENT_ID) return
    let cancelled = false
    fetchGoogleAuthConfig().then((cfg) => {
      if (cancelled) return
      if (cfg.configured && cfg.clientId) {
        setClientId(cfg.clientId)
      }
      setCheckingConfig(false)
    })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!clientId) return
    let cancelled = false

    const initGoogleButton = () => {
      if (cancelled || !window.google?.accounts?.id || !btnContainerRef.current) return
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            if (!response?.credential) {
              onError?.('Google did not return a valid credential.')
              return
            }
            setSubmitting(true)
            onError?.('')
            try {
              await loginWithGoogle(response.credential)
              onSuccess?.()
            } catch (err) {
              onError?.(err.message || 'Google Sign-In failed.')
            } finally {
              if (!cancelled) setSubmitting(false)
            }
          }
        })
        btnContainerRef.current.innerHTML = ''
        const width = Math.min(btnContainerRef.current.offsetWidth || 360, 396)
        window.google.accounts.id.renderButton(btnContainerRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          logo_alignment: 'left',
          width
        })
        setSdkReady(true)
      } catch {
        if (!cancelled) {
          onError?.('Unable to initialize Google Sign-In on this browser.')
        }
      }
    }

    if (window.google?.accounts?.id) {
      initGoogleButton()
      return () => { cancelled = true }
    }

    let script = document.querySelector(`script[src="${GIS_SCRIPT_SRC}"]`)
    if (!script) {
      script = document.createElement('script')
      script.src = GIS_SCRIPT_SRC
      script.async = true
      script.defer = true
      document.head.appendChild(script)
    }

    const handleLoad = () => initGoogleButton()
    const handleErr = () => {
      if (!cancelled) setConfigNotice('Unable to load Google Sign-In right now. Please sign in with email below.')
    }

    script.addEventListener('load', handleLoad)
    script.addEventListener('error', handleErr)

    return () => {
      cancelled = true
      script.removeEventListener('load', handleLoad)
      script.removeEventListener('error', handleErr)
    }
  }, [clientId, loginWithGoogle, onSuccess, onError])

  if (!clientId) {
    return (
      <div className="google-auth-wrapper">
        <button
          type="button"
          className="btn-google-continue"
          disabled={disabled || submitting || checkingConfig}
          onClick={() =>
            setConfigNotice(
              'Google Sign-In needs GOOGLE_CLIENT_ID added in Render Environment Variables (only one variable needed!). Until added, please use Sign In or Create Account below.'
            )
          }
        >
          <GoogleLogoSvg />
          <span>{checkingConfig ? 'Checking Google Sign-In…' : 'Continue with Google'}</span>
        </button>
        {configNotice && (
          <div className="google-auth-note" role="status">
            {configNotice}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="google-auth-wrapper">
      <div
        ref={btnContainerRef}
        className={`google-gis-slot${disabled || submitting ? ' disabled' : ''}`}
      />
      {!sdkReady && !configNotice && (
        <button type="button" className="btn-google-continue" disabled>
          <GoogleLogoSvg />
          <span>{submitting ? 'Signing in with Google…' : 'Loading Google Sign-In…'}</span>
        </button>
      )}
      {configNotice && (
        <div className="google-auth-note" role="status">
          {configNotice}
        </div>
      )}
    </div>
  )
}
