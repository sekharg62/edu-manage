import { Navigate, Outlet } from 'react-router'
import { ROUTES } from '@/constants'
import { PageLoader } from '@/ui/page-loader'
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
