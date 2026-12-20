import { AlertTriangle } from 'lucide-react'
import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { ROUTES } from '@/constants'
import { Button } from '@/ui/button'
import { NotFoundPage } from './NotFoundPage'

/**
 * Router error boundary. A real "not found" shows the 404 page; anything else
 * (a page that crashed while rendering) shows "Something went wrong" instead of
 * pretending the page doesn't exist.
 */
export function RouteErrorPage() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />

  const message = error instanceof Error ? error.message : isRouteErrorResponse(error) ? error.statusText : String(error)

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-md border bg-muted text-destructive">
          <AlertTriangle className="size-6" />
        </div>
        <h1 className="text-2xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This page hit an unexpected error. Reloading usually fixes it.
        </p>
        {import.meta.env.DEV && (
          <pre className="mt-4 overflow-x-auto rounded-md border bg-muted p-3 text-start font-mono text-xs whitespace-pre-wrap text-destructive">
            {message}
          </pre>
        )}
        <div className="mt-8 flex items-center justify-center gap-3">
          <Button variant="outline" onClick={() => window.location.reload()}>
            Reload page
          </Button>
          <Button asChild>
            <Link to={ROUTES.HOME}>Go home</Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
