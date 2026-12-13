import { STORAGE_KEYS } from '@/constants'

/** Reads the `exp` claim (seconds since epoch) from a JWT without verifying it. */
function getTokenExpiry(token: string): number | null {
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    const { exp } = JSON.parse(json) as { exp?: number }
    return typeof exp === 'number' ? exp : null
  } catch {
    return null
  }
}

/**
 * Stores the JWT access token. The server is the real authority (it verifies
 * the signature on every request); the expiry check here only avoids sending
 * a token we already know is dead.
 */
export const tokenStorage = {
  get(): string | null {
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
    if (!token) return null
    const exp = getTokenExpiry(token)
    if (exp !== null && exp * 1000 <= Date.now()) {
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN)
      return null
    }
    return token
  },
  set(token: string) {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token)
  },
  clear() {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN)
  },
}
