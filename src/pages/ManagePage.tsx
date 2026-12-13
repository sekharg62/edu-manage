import { useQuery } from '@tanstack/react-query'
import { CheckCircle2, LogOut } from 'lucide-react'
import { ROLE_LABELS } from '@/constants'
import { useAuth } from '@/features/auth'
import { Logo } from '@/layouts/AuthLayout'
import { schoolService } from '@/services'
import { Avatar, AvatarFallback } from '@/ui/avatar'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/ui/card'
import { Skeleton } from '@/ui/skeleton'

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function ManagePage() {
  const { user, logout } = useAuth()
  const school = useQuery({ queryKey: ['school', 'me'], queryFn: schoolService.getMine })

  if (!user) return null // ProtectedRoute guarantees a user; this keeps TypeScript happy

  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-10 border-b bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
          <Logo className="size-9 bg-primary text-primary-foreground" />
          <div className="min-w-0 leading-tight">
            {school.isPending ? (
              <Skeleton className="h-4 w-40" />
            ) : (
              <p className="truncate font-semibold">{school.data?.name ?? 'Edu Manage'}</p>
            )}
            <p className="text-xs text-muted-foreground">{school.data?.code}</p>
          </div>

          <div className="ms-auto flex items-center gap-3">
            <div className="hidden text-end leading-tight sm:block">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-muted-foreground">{user.roles.map((r) => ROLE_LABELS[r]).join(' · ')}</p>
            </div>
            <Avatar>
              <AvatarFallback className="bg-primary/10 text-primary">{initials(user.name)}</AvatarFallback>
            </Avatar>
            <Button variant="outline" onClick={logout}>
              <LogOut /> Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10">
        <Card className="mx-auto max-w-lg text-center">
          <CardHeader className="items-center">
            <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-green-100 text-green-700">
              <CheckCircle2 className="size-6" />
            </div>
            <CardTitle className="text-xl">You are logged in</CardTitle>
            <CardDescription>Welcome, {user.name}. Your dashboard will appear here.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-center gap-2">
              {user.roles.map((role) => (
                <Badge key={role}>{ROLE_LABELS[role]}</Badge>
              ))}
            </div>
            <p className="text-muted-foreground">
              Mobile: +91 {user.mobile.slice(0, 5)} {user.mobile.slice(5)}
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
