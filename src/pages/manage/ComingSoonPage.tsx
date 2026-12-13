import { ArrowLeft, Lock } from 'lucide-react'
import { Link } from 'react-router'
import { ROUTES } from '@/constants'
import { useAuth } from '@/features/auth'
import { canSee, type NavItem } from '@/layouts/manage/nav-items'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'

/** Placeholder for sidebar pages that are not built yet. */
export function ComingSoonPage({ item }: { item: NavItem }) {
  const { user } = useAuth()
  const allowed = !!user && canSee(item, user.roles)
  const Icon = allowed ? item.icon : Lock

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{item.title}</h1>
          <p className="text-sm text-muted-foreground">{item.description}</p>
        </div>
        {allowed && <Badge variant="outline">Coming soon</Badge>}
      </div>

      <div className="flex min-h-80 flex-col items-center justify-center rounded-lg border border-dashed bg-card px-6 py-16 text-center">
        <div className="mb-4 flex size-11 items-center justify-center rounded-md border bg-muted text-muted-foreground">
          <Icon className="size-5" />
        </div>
        {allowed ? (
          <>
            <h2 className="text-base font-semibold">{item.title} is coming soon</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              We’re building this page. It will be available here as soon as it’s ready.
            </p>
          </>
        ) : (
          <>
            <h2 className="text-base font-semibold">You don’t have access</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Only school admins can open {item.title.toLowerCase()}. Ask your admin if you need it.
            </p>
          </>
        )}
        {item.url !== ROUTES.MANAGE_DASHBOARD && (
          <Button variant="outline" size="sm" className="mt-6" asChild>
            <Link to={ROUTES.MANAGE_DASHBOARD}>
              <ArrowLeft /> Back to dashboard
            </Link>
          </Button>
        )}
      </div>
    </div>
  )
}
