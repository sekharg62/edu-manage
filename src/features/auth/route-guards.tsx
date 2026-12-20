import type { ReactNode } from 'react'
import { Navigate, Outlet } from 'react-router'
import { ADMIN_ROLES, FINANCE_ROLES, hasAnyRole, ROUTES, TEACHING_ROLES, type Role } from '@/constants'
import { PageLoader } from '@/ui/page-loader'
import { AccessDenied } from './AccessDenied'
import { useAuth } from './use-auth'

/** Only signed-in users; everyone else goes to /login. */
export function ProtectedRoute() {
  const { status } = useAuth()
  if (status === 'loading') return <PageLoader />
  if (status === 'guest') return <Navigate to={ROUTES.LOGIN} replace />
  return <Outlet />
}

/** Only signed-out users (login, register); signed-in users go to /manage. */
export function GuestRoute() {
  const { status } = useAuth()
  if (status === 'loading') return <PageLoader />
  if (status === 'authenticated') return <Navigate to={ROUTES.MANAGE} replace />
  return <Outlet />
}

/** Renders children only for users holding one of `roles`; everyone else sees "You don't have access". */
export function RequireRoles({ roles, children, pageTitle }: { roles: readonly Role[]; children: ReactNode; pageTitle?: string }) {
  const { user } = useAuth()
  if (!hasAnyRole(user?.roles, roles)) return <AccessDenied pageTitle={pageTitle} />
  return children
}

/** Renders children only for school admins. */
export function AdminOnly({ children, pageTitle }: { children: ReactNode; pageTitle?: string }) {
  return (
    <RequireRoles roles={ADMIN_ROLES} pageTitle={pageTitle}>
      {children}
    </RequireRoles>
  )
}

/**
 * /manage opens the most useful page for the user's role: admins see Students, teachers
 * their Timetable (today's classes), and finance-only users (an accountant) Fee collection.
 */
export function ManageHome() {
  const { user } = useAuth()
  const to = hasAnyRole(user?.roles, ADMIN_ROLES)
    ? ROUTES.MANAGE_STUDENTS
    : hasAnyRole(user?.roles, TEACHING_ROLES)
      ? ROUTES.MANAGE_TIMETABLE
      : hasAnyRole(user?.roles, FINANCE_ROLES)
        ? `${ROUTES.MANAGE_FEE_COLLECTION}/collect`
        : ROUTES.MANAGE_SETTINGS
  return <Navigate to={to} replace />
}
