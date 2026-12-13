import { useQueryClient } from '@tanstack/react-query'
import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { STORAGE_KEYS } from '@/constants'
import { tokenStorage } from '@/lib/token-storage'
import { ApiError, authService, schoolService, setUnauthorizedHandler } from '@/services'
import type { LoginRequest, RegisterSchoolRequest, User } from '@/types'
import { AuthContext, type AuthContextValue, type AuthStatus } from './auth-context'

/**
 * JWT session for the whole app.
 * - On start, a stored (unexpired) token is checked with GET /auth/me.
 * - login / registerSchool store the token and the user.
 * - logout, or any 401 on a signed-in request, clears everything.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>(() => (tokenStorage.get() ? 'loading' : 'guest'))

  const clearSession = useCallback(() => {
    tokenStorage.clear()
    setUser(null)
    setStatus('guest')
    queryClient.clear()
  }, [queryClient])

  // Restore the session from a stored token
  useEffect(() => {
    if (status !== 'loading') return
    let cancelled = false
    authService
      .me()
      .then((me) => {
        if (cancelled) return
        setUser(me)
        setStatus('authenticated')
      })
      .catch((error: unknown) => {
        if (cancelled) return
        // Expired/invalid token → sign out. Server unreachable → also show login, keep the token for a retry.
        if (ApiError.from(error).isUnauthorized) tokenStorage.clear()
        setUser(null)
        setStatus('guest')
      })
    return () => {
      cancelled = true
    }
  }, [status])

  // A signed-in request came back 401: the token expired or the user was removed
  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession()
      toast.error('Your session has expired. Please log in again.')
    })
    return () => setUnauthorizedHandler(null)
  }, [clearSession])

  const startSession = useCallback((token: string, me: User) => {
    tokenStorage.set(token)
    setUser(me)
    setStatus('authenticated')
  }, [])

  const login = useCallback(
    async (body: LoginRequest) => {
      const res = await authService.login(body)
      localStorage.setItem(STORAGE_KEYS.LAST_SCHOOL_CODE, body.schoolCode)
      startSession(res.accessToken, res.user)
      return res.user
    },
    [startSession],
  )

  const registerSchool = useCallback(
    async (body: RegisterSchoolRequest) => {
      const res = await schoolService.register(body)
      localStorage.setItem(STORAGE_KEYS.LAST_SCHOOL_CODE, res.school.code)
      startSession(res.accessToken, res.user)
      return res.user
    },
    [startSession],
  )

  const logout = useCallback(() => {
    clearSession()
    toast.success('You have been logged out')
  }, [clearSession])

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, login, registerSchool, logout }),
    [status, user, login, registerSchool, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
