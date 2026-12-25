/**
 * Authentication API client and token storage for ResumeCraft.
 */

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')

const TOKEN_KEY = 'resumecraft_auth_token'
const USER_KEY = 'resumecraft_auth_user'

export const SESSION_VERIFY_TIMEOUT_MS = 9000

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || null
  } catch {
    return null
  }
}

export function isRememberedSession() {
  try {
    return Boolean(localStorage.getItem(TOKEN_KEY))
  } catch {
    return true
  }
}

export function setAuthToken(token, remember = true) {
  try {
    if (token) {
      if (remember) {
        localStorage.setItem(TOKEN_KEY, token)
        sessionStorage.removeItem(TOKEN_KEY)
      } else {
        sessionStorage.setItem(TOKEN_KEY, token)
        localStorage.removeItem(TOKEN_KEY)
      }
    }
  } catch {}
}

export function clearAuthToken() {
  try {
    localStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
  } catch {}
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setStoredUser(user, remember = true) {
  try {
    if (user) {
      const serialized = JSON.stringify(user)
      if (remember) {
        localStorage.setItem(USER_KEY, serialized)
        sessionStorage.removeItem(USER_KEY)
      } else {
        sessionStorage.setItem(USER_KEY, serialized)
        localStorage.removeItem(USER_KEY)
      }
    }
  } catch {}
}

export function clearStoredUser() {
  try {
    localStorage.removeItem(USER_KEY)
    sessionStorage.removeItem(USER_KEY)
  } catch {}
}

/**
 * Helper to sanitize error creation without exposing sensitive tokens.
 */
function createAuthError(message, code, status = null) {
  const err = new Error(message)
  err.code = code
  if (status !== null) err.status = status
  return err
}

/**
 * Register a new user account.
 */
export async function registerUser({ fullName, email, password, confirmPassword }) {
  const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fullName, email, password, confirmPassword })
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.message || `Registration failed (HTTP ${res.status})`)
  }
  return data
}

/**
 * Login with email and password.
 */
export async function loginUser({ email, password }) {
  const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.message || 'Invalid email or password.')
  }
  return data
}

/**
 * Authenticate or register via Google Identity Services ID token.
 */
export async function loginWithGoogleToken(idToken) {
  const res = await fetch(`${API_BASE_URL}/api/auth/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken })
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.message || 'Google authentication failed.')
  }
  return data
}

/**
 * Fetch public Google Sign-In configuration from backend when VITE_GOOGLE_CLIENT_ID is not set at build time.
 */
export async function fetchGoogleAuthConfig(timeoutMs = 6000) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/google/config`, {
      method: 'GET',
      signal: controller.signal
    })
    if (!res.ok) return { configured: false, clientId: '' }
    const data = await res.json().catch(() => ({}))
    return {
      configured: Boolean(data?.configured && data?.clientId),
      clientId: typeof data?.clientId === 'string' ? data.clientId.trim() : ''
    }
  } catch {
    return { configured: false, clientId: '' }
  } finally {
    clearTimeout(timeoutId)
  }
}

/**
 * Verify current session and retrieve user data with AbortController timeout.
 * Preserves Bearer JWT header and never exposes the token in errors or logs.
 */
export async function fetchCurrentUser(token, timeoutMs = SESSION_VERIFY_TIMEOUT_MS) {
  const authToken = token || getAuthToken()
  if (!authToken) return null

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authToken}`
      },
      signal: controller.signal
    })

    if (res.status === 401) {
      clearAuthToken()
      clearStoredUser()
      return null
    }

    if (!res.ok) {
      throw createAuthError(
        `Session verification failed (HTTP ${res.status}). The server may be temporarily unavailable.`,
        'SERVER_ERROR',
        res.status
      )
    }

    const data = await res.json().catch(() => {
      throw createAuthError(
        'Received an unexpected response from the authentication server.',
        'SERVER_ERROR',
        res.status
      )
    })
    return data?.user || null
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw createAuthError(
        'Connection timed out while verifying your session. The server may be waking up or unreachable.',
        'TIMEOUT'
      )
    }
    if (err?.code === 'SERVER_ERROR') {
      throw err
    }
    throw createAuthError(
      'Unable to reach the authentication server. Please check your network connection.',
      'NETWORK_ERROR'
    )
  } finally {
    clearTimeout(timeoutId)
  }
}

/**
 * Request password reset token.
 */
export async function requestPasswordReset(email) {
  const res = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.message || 'Failed to initiate password reset.')
  }
  return data
}

/**
 * Reset password using token.
 */
export async function resetPassword({ token, newPassword, confirmPassword }) {
  const res = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, newPassword, confirmPassword })
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.message || 'Failed to reset password.')
  }
  return data
}
