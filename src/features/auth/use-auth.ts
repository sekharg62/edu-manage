import { useContext } from 'react'
import { ROLES } from '@/constants'
import { AuthContext } from './auth-context'

/** Current user and auth actions. Must be used inside <AuthProvider>. */
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}

/** True when the signed-in user is a school admin. */
export function useIsAdmin() {
  const { user } = useAuth()
  return !!user?.roles.includes(ROLES.SCHOOL_ADMIN)
}
