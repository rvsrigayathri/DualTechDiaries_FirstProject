import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react'
import {
  getAuthToken,
  setAuthToken,
  clearAuthToken,
  getStoredUser,
  setStoredUser,
  clearStoredUser,
  isRememberedSession,
  loginUser,
  loginWithGoogleToken,
  registerUser,
  fetchCurrentUser,
  requestPasswordReset,
  resetPassword
} from '../api/auth'
import { clearStoredBackendId } from '../api/resume'

const AuthContext = createContext(null)

function isValidCachedUser(cachedUser) {
  return Boolean(cachedUser && typeof cachedUser === 'object' && (cachedUser.email || cachedUser.id))
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser())
  const [token, setToken] = useState(() => getAuthToken())
  const [loading, setLoading] = useState(() => Boolean(getAuthToken()))
  const [verificationError, setVerificationError] = useState(null)

  const mountedRef = useRef(true)
  const verificationRunIdRef = useRef(0)

  const verifySession = useCallback(async () => {
    const runId = ++verificationRunIdRef.current
    const existingToken = getAuthToken()
    const cachedUser = getStoredUser()

    if (!existingToken) {
      if (mountedRef.current && runId === verificationRunIdRef.current) {
        if (cachedUser) {
          clearStoredUser()
        }
        setUser(null)
        setToken(null)
        setVerificationError(null)
        setLoading(false)
      }
      return
    }

    if (mountedRef.current && runId === verificationRunIdRef.current) {
      setLoading(true)
      setVerificationError(null)
    }

    try {
      const freshUser = await fetchCurrentUser(existingToken)
      if (!mountedRef.current || runId !== verificationRunIdRef.current) return

      if (freshUser) {
        const remember = isRememberedSession()
        setUser(freshUser)
        setToken(existingToken)
        setStoredUser(freshUser, remember)
        setVerificationError(null)
      } else {
        // HTTP 401 or invalid/expired token: clear invalid session and redirect to login
        setUser(null)
        setToken(null)
        clearAuthToken()
        clearStoredUser()
        setVerificationError(null)

        const currentHash = window.location.hash || ''
        if (!currentHash.startsWith('#/register') && !currentHash.startsWith('#/forgot-password')) {
          window.location.hash = '#/login'
        }
      }
    } catch (err) {
      if (!mountedRef.current || runId !== verificationRunIdRef.current) return

      // Preserve previously stored user & token when backend is temporarily unavailable or times out
      const hasValidCache = Boolean(existingToken && isValidCachedUser(cachedUser))
      if (hasValidCache) {
        setToken(existingToken)
        setUser(cachedUser)
      }

      setVerificationError({
        code: err?.code || 'NETWORK_ERROR',
        message: err?.message || 'Unable to verify your session right now. Please try again.',
        canContinueOffline: hasValidCache
      })
    } finally {
      if (mountedRef.current && runId === verificationRunIdRef.current) {
        setLoading(false)
      }
    }
  }, [])

  // Verify stored session on app load and prevent state updates after unmount
  useEffect(() => {
    mountedRef.current = true
    verifySession()
    return () => {
      mountedRef.current = false
    }
  }, [verifySession])

  const continueWithSavedSession = useCallback(() => {
    const existingToken = getAuthToken()
    const cachedUser = getStoredUser()
    if (existingToken && isValidCachedUser(cachedUser)) {
      setToken(existingToken)
      setUser(cachedUser)
      setVerificationError(null)
      setLoading(false)
    }
  }, [])

  const login = async (email, password, remember = true) => {
    const data = await loginUser({ email, password })
    if (data.token && data.user) {
      clearStoredBackendId()
      localStorage.removeItem('resumecraft_draft_v2')
      setToken(data.token)
      setUser(data.user)
      setAuthToken(data.token, remember)
      setStoredUser(data.user, remember)
      setVerificationError(null)
      setLoading(false)
    }
    return data
  }

  const loginWithGoogle = async (idToken) => {
    const data = await loginWithGoogleToken(idToken)
    if (data.token && data.user) {
      clearStoredBackendId()
      localStorage.removeItem('resumecraft_draft_v2')
      setToken(data.token)
      setUser(data.user)
      setAuthToken(data.token, true)
      setStoredUser(data.user, true)
      setVerificationError(null)
      setLoading(false)
    }
    return data
  }

  const register = async (fullName, email, password, confirmPassword) => {
    const data = await registerUser({ fullName, email, password, confirmPassword })
    if (data.token && data.user) {
      clearStoredBackendId()
      localStorage.removeItem('resumecraft_draft_v2')
      setToken(data.token)
      setUser(data.user)
      setAuthToken(data.token, true)
      setStoredUser(data.user, true)
      setVerificationError(null)
      setLoading(false)
    }
    return data
  }

  const logout = () => {
    verificationRunIdRef.current += 1
    setUser(null)
    setToken(null)
    setVerificationError(null)
    setLoading(false)
    clearAuthToken()
    clearStoredUser()
    clearStoredBackendId()
    localStorage.removeItem('resumecraft_draft_v2')
    window.location.hash = '#/login'
  }

  const value = {
    user,
    token,
    loading,
    verificationError,
    isAuthenticated: !!token && !!user,
    retrySessionVerification: verifySession,
    continueWithSavedSession,
    login,
    loginWithGoogle,
    register,
    logout,
    requestForgotPassword: requestPasswordReset,
    performPasswordReset: resetPassword
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
