import { ArrowLeft, Lock } from 'lucide-react'
import { Link } from 'react-router'
import { ROUTES } from '@/constants'
import { Button } from '@/ui/button'

/** Shown when a signed-in user opens a page their role can't use. */
export function AccessDenied({ pageTitle }: { pageTitle?: string }) {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex min-h-80 flex-col items-center justify-center rounded-lg border border-dashed bg-card px-6 py-16 text-center">
        <div className="mb-4 flex size-11 items-center justify-center rounded-md border bg-muted text-muted-foreground">
          <Lock className="size-5" />
        </div>
        <h2 className="text-base font-semibold">You don’t have access</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Only school admins can open {pageTitle ? pageTitle.toLowerCase() : 'this page'}. Ask your admin if you need it.
        </p>
        <Button variant="outline" size="sm" className="mt-6" asChild>
          <Link to={ROUTES.MANAGE_DASHBOARD}>
            <ArrowLeft /> Back to dashboard
          </Link>
        </Button>
      </div>
    </div>
  )
}
