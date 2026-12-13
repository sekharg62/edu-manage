import { createBrowserRouter, Navigate, Outlet } from 'react-router'
import { ROUTES } from '@/constants'
import { GuestRoute, ProtectedRoute } from '@/features/auth'
import { LoginPage } from '@/pages/LoginPage'
import { ManagePage } from '@/pages/ManagePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { PageLoader } from '@/ui/page-loader'

export const router = createBrowserRouter([
  {
    path: ROUTES.HOME,
    element: <Outlet />,
    errorElement: <NotFoundPage />,
    hydrateFallbackElement: <PageLoader />,
    children: [
      { index: true, element: <Navigate to={ROUTES.MANAGE} replace /> },

      // Signed-out only
      {
        element: <GuestRoute />,
        children: [
          { path: ROUTES.LOGIN, element: <LoginPage /> },
          { path: ROUTES.REGISTER, element: <RegisterPage /> },
        ],
      },

      // Signed-in only
      {
        element: <ProtectedRoute />,
        children: [{ path: ROUTES.MANAGE, element: <ManagePage /> }],
      },

      // Component showcase (lazy-loaded so it never adds to the main bundle)
      {
        path: ROUTES.COMPONENTS,
        lazy: async () => ({ Component: (await import('@/pages/components/ComponentsPage')).default }),
      },
    ],
  },
  // Any unknown URL
  { path: '*', element: <NotFoundPage /> },
])
