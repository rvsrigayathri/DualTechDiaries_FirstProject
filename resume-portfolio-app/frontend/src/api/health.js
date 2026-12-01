/**
 * Fetches the health status from the Spring Boot backend.
 * Uses VITE_API_BASE_URL in production and Vite proxy in local development.
 */
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')

export async function fetchHealth(timeoutMs = 8000) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(`${API_BASE_URL}/api/health`, {
      signal: controller.signal
    })
    if (!response.ok) {
      throw new Error(`Health check failed: ${response.status}`)
    }
    return response.json()
  } finally {
    clearTimeout(timeoutId)
  }
}
