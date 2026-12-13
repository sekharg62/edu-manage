import { Building2, CalendarDays, LogOut, Mail, Phone, School } from 'lucide-react'
import { useTheme } from 'next-themes'
import { type ReactNode, useState } from 'react'
import { ROLE_LABELS, THEMES, THEME_LABELS, type Theme } from '@/constants'
import { LogoutDialog, useAuth } from '@/features/auth'
import { useMySchool } from '@/features/school/use-my-school'
import { formatDate, formatMobile, initials } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/ui/avatar'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/ui/card'
import { Separator } from '@/ui/separator'
import { Skeleton } from '@/ui/skeleton'
import { THEME_ICONS } from '@/ui/theme-toggle'

export function SettingsPage() {
  const { user } = useAuth()
  const school = useMySchool()
  const [logoutOpen, setLogoutOpen] = useState(false)
  if (!user) return null

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">Your profile and app preferences</p>
      </div>

      {/* Profile */}
      <Card>
        <CardHeader>
          <CardTitle>My profile</CardTitle>
          <CardDescription>Your account details in this school</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar className="size-16">
              <AvatarFallback className="bg-muted text-xl font-semibold text-foreground">
                {initials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 space-y-1.5">
              <p className="truncate text-lg font-semibold">{user.name}</p>
              <div className="flex flex-wrap gap-1.5">
                {user.roles.map((role) => (
                  <Badge key={role} variant="secondary">
                    {ROLE_LABELS[role]}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
          <Separator />
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail icon={<Phone />} label="Mobile">
              {formatMobile(user.mobile)}
            </Detail>
            <Detail icon={<Mail />} label="Email">
              {user.email ?? <span className="text-muted-foreground">Not added</span>}
            </Detail>
            <Detail icon={<School />} label="School">
              {school.isPending ? <Skeleton className="h-4 w-36" /> : school.data?.name}
            </Detail>
            <Detail icon={<Building2 />} label="School code">
              {school.isPending ? <Skeleton className="h-4 w-20" /> : <span className="font-mono">{school.data?.code}</span>}
            </Detail>
            <Detail icon={<CalendarDays />} label="Member since">
              {formatDate(user.createdAt)}
            </Detail>
          </dl>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Choose light or dark, or follow your device setting</CardDescription>
        </CardHeader>
        <CardContent>
          <ThemePicker />
        </CardContent>
      </Card>

      {/* Session */}
      <Card>
        <CardHeader>
          <CardTitle>Log out</CardTitle>
          <CardDescription>Sign out of Edu Manage on this device</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={() => setLogoutOpen(true)}>
            <LogOut /> Log out
          </Button>
          <LogoutDialog open={logoutOpen} onOpenChange={setLogoutOpen} />
        </CardContent>
      </Card>
    </div>
  )
}

function Detail({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-muted-foreground [&_svg]:size-4">{icon}</span>
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="truncate text-sm font-medium">{children}</dd>
      </div>
    </div>
  )
}

function ThemePicker() {
  const { theme = THEMES.SYSTEM, setTheme } = useTheme()
  return (
    <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 gap-3">
      {(Object.values(THEMES) as Theme[]).map((t) => {
        const Icon = THEME_ICONS[t]
        const selected = theme === t
        return (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setTheme(t)}
            className={cn(
              'flex flex-col items-center gap-2 rounded-lg border p-4 text-sm font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50',
              selected && "border-primary text-foreground ring-1 ring-primary",
            )}
          >
            <Icon className="size-5" />
            {THEME_LABELS[t]}
          </button>
        )
      })}
    </div>
  )
}
