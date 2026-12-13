import { createBrowserRouter, Outlet } from 'react-router'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { Spinner } from '@/ui/spinner'

const PageLoader = () => (
  <div className="flex min-h-screen items-center justify-center">
    <Spinner className="size-6" />
  </div>
)

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Outlet />,
    errorElement: <NotFoundPage />,
    hydrateFallbackElement: <PageLoader />,
    children: [
      // Component showcase (lazy-loaded so it never adds to the main bundle)
      {
        path: 'components',
        lazy: async () => ({ Component: (await import('@/pages/components/ComponentsPage')).default }),
      },
      { path: 'login', element: <LoginPage /> },
      // Add your routes here, e.g.
      // { path: 'students', element: <StudentsPage /> }
    ],
  },
  // Any unknown URL
  { path: '*', element: <NotFoundPage /> },
])
