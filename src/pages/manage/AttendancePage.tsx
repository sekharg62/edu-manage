import { CalendarCheck } from 'lucide-react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { ROUTES, TABS } from '@/constants'
import { DayOverview } from '@/features/attendance/DayOverview'
import { MonthlyRegister } from '@/features/attendance/MonthlyRegister'
import { TakeAttendance } from '@/features/attendance/TakeAttendance'
import { useClasses, useCurrentAcademicYear } from '@/features/academics/hooks'
import { SetupNeeded } from '@/features/academics/SetupNeeded'
import { useAuth, useIsAdmin } from '@/features/auth'
import { useRouteTab } from '@/hooks/use-route-tab'
import { todayString } from '@/lib/attendance'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { PageHeader } from '@/ui/page-header'
import { Skeleton } from '@/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/ui/tabs'

/**
 * Daily attendance. Section, date and month live in the URL
 * (/manage/attendance/take?section=…&date=…), so links and Back work.
 */
export function AttendancePage() {
  const isAdmin = useIsAdmin()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const year = useCurrentAcademicYear()
  const classes = useClasses()

  const tabs = TABS.ATTENDANCE.filter((t) => t !== 'today' || isAdmin)
  const { tab, redirectTo } = useRouteTab(ROUTES.MANAGE_ATTENDANCE, tabs, isAdmin ? 'today' : 'take')
  if (redirectTo) return <Navigate to={`${redirectTo}${params.size ? `?${params}` : ''}`} replace />

  // Admins take any section; teachers only the sections they are class teacher of.
  const sections = (classes.data ?? []).filter((c) => isAdmin || c.classTeacher?.id === user?.id)
  const today = todayString()
  const date = params.get('date') && params.get('date')! <= today ? params.get('date')! : today
  const month = /^\d{4}-\d{2}$/.test(params.get('month') ?? '') ? params.get('month')! : today.slice(0, 7)
  const picked = params.get('section')
  const classId = sections.some((s) => s.id === picked) ? picked : (sections[0]?.id ?? null)

  /** Changes the query string; keeps the other values. */
  const update = (next: Record<string, string | undefined>) =>
    setParams((p) => {
      const q = new URLSearchParams(p)
      for (const [k, v] of Object.entries(next)) {
        if (v === undefined) q.delete(k)
        else q.set(k, v)
      }
      return q
    })

  const go = (to: string, q: Record<string, string>) => navigate(`${ROUTES.MANAGE_ATTENDANCE}/${to}?${new URLSearchParams(q)}`)

  let body: React.ReactNode
  if (year.isError || classes.isError) body = <ErrorState error={year.error ?? classes.error} onRetry={() => { year.refetch(); classes.refetch() }} />
  else if (year.isPending || classes.isPending) body = <Skeleton className="h-96 w-full" />
  else if (!year.data) body = <SetupNeeded step="year" />
  else if (classes.data.length === 0) body = <SetupNeeded step="sections" />
  else
    body = (
      <Tabs value={tab} onValueChange={(t) => go(t, { ...(classId && t !== 'today' && { section: classId }), ...(t === 'monthly' ? { month } : { date }) })}>
        <TabsList>
          {isAdmin && <TabsTrigger value="today">Today</TabsTrigger>}
          <TabsTrigger value="take">Take attendance</TabsTrigger>
          <TabsTrigger value="monthly">Monthly register</TabsTrigger>
        </TabsList>

        {isAdmin && (
          <TabsContent value="today" className="mt-4">
            <DayOverview date={date} onDate={(d) => update({ date: d })} onTake={(id) => go('take', { section: id, date })} />
          </TabsContent>
        )}
        <TabsContent value="take" className="mt-4">
          {sections.length === 0 ? (
            <NotClassTeacher />
          ) : (
            <TakeAttendance
              sections={sections}
              classId={classId}
              date={date}
              onChange={(n) => update({ section: n.classId ?? classId ?? undefined, date: n.date ?? date })}
            />
          )}
        </TabsContent>
        <TabsContent value="monthly" className="mt-4">
          {sections.length === 0 ? (
            <NotClassTeacher />
          ) : (
            <MonthlyRegister
              sections={sections}
              classId={classId}
              month={month}
              onChange={(n) => update({ section: n.classId ?? classId ?? undefined, month: n.month ?? month })}
            />
          )}
        </TabsContent>
      </Tabs>
    )

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Attendance"
        description={isAdmin ? 'Take the daily register, see who is absent today, and check each section’s month.' : 'Take your class’s daily register and see its monthly record.'}
      />
      {body}
    </div>
  )
}

function NotClassTeacher() {
  return (
    <div className="rounded-lg border bg-card">
      <EmptyState
        icon={CalendarCheck}
        title="You’re not a class teacher"
        description="Class teachers take their section’s attendance. Ask a school admin to make you class teacher of a section."
      />
    </div>
  )
}
