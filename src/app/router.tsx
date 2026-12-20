import { createBrowserRouter, Navigate, Outlet } from 'react-router'
import { ROUTES } from '@/constants'
import { AdminOnly, GuestRoute, ProtectedRoute } from '@/features/auth'
import { ManageLayout } from '@/layouts/manage/ManageLayout'
import { ALL_NAV_ITEMS } from '@/layouts/manage/nav-items'
import { LoginPage } from '@/pages/LoginPage'
import { ComingSoonPage } from '@/pages/manage/ComingSoonPage'
import { SettingsPage } from '@/pages/manage/SettingsPage'
import { TeachersPage } from '@/pages/manage/TeachersPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { RouteErrorPage } from '@/pages/RouteErrorPage'
import { PageLoader } from '@/ui/page-loader'

export const router = createBrowserRouter([
  {
    path: ROUTES.HOME,
    element: <Outlet />,
    errorElement: <RouteErrorPage />,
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
        children: [
          {
            path: ROUTES.MANAGE,
            element: <ManageLayout />,
            children: [
              { index: true, element: <Navigate to={ROUTES.MANAGE_DASHBOARD} replace /> },
              { path: ROUTES.MANAGE_SETTINGS, element: <SettingsPage /> },
              { path: ROUTES.MANAGE_TEACHERS, element: <AdminOnly pageTitle="Teachers"><TeachersPage /></AdminOnly> },
              // Every sidebar item that isn't built yet gets a "Coming soon" page
              ...ALL_NAV_ITEMS.filter((item) => !item.ready).map((item) => ({
                path: item.url,
                element: <ComingSoonPage item={item} />,
              })),
            ],
          },
        ],
      },
    ],
  },
  // Any unknown URL
  { path: '*', element: <NotFoundPage /> },
])
