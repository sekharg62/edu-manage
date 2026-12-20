import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { Navigate } from 'react-router'
import { useRouteTab } from '@/hooks/use-route-tab'
import { ROLES, ROUTES, TABS } from '@/constants'
import {
  useClass,
  useClasses,
  useClassTimetable,
  useCurrentAcademicYear,
  usePeriods,
  useTeacherOptions,
  useTeacherTimetable,
} from '@/features/academics/hooks'
import { ClassSelect, TeacherSelect } from '@/features/academics/pickers'
import { SetupNeeded } from '@/features/academics/SetupNeeded'
import { useAuth, useIsAdmin } from '@/features/auth'
import { SchoolOverview } from '@/features/timetable/SchoolOverview'
import { TimetableView } from '@/features/timetable/TimetableView'
import { TodayAgenda } from '@/features/timetable/TodayAgenda'
import type { Period } from '@/types'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { PageHeader } from '@/ui/page-header'
import { Skeleton } from '@/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/ui/tabs'

export function TimetablePage() {
  const isAdmin = useIsAdmin()
  const { user } = useAuth()
  const isTeacher = !!user?.roles.includes(ROLES.TEACHER)
  const year = useCurrentAcademicYear()
  const periods = usePeriods()
  // My week for anyone who teaches; By teacher for admins; By section and Whole school for everyone
  const tabs = TABS.TIMETABLE.filter((t) => (t === 'my-week' ? isTeacher : t === 'by-teacher' ? isAdmin : true))
  const { tab, setTab, redirectTo } = useRouteTab(ROUTES.MANAGE_TIMETABLE, tabs, tabs[0])
  if (redirectTo) return <Navigate to={redirectTo} replace />

  let body: React.ReactNode
  if (year.isError || periods.isError) body = <ErrorState error={year.error ?? periods.error} onRetry={() => { year.refetch(); periods.refetch() }} />
  else if (year.isPending || periods.isPending) body = <Skeleton className="h-64 w-full" />
  else if (!year.data) body = <SetupNeeded step="year" />
  else if (periods.data.length === 0) body = <SetupNeeded step="periods" />
  else
    body = (
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          {isTeacher && <TabsTrigger value="my-week">My week</TabsTrigger>}
          <TabsTrigger value="by-section">By section</TabsTrigger>
          {isAdmin && <TabsTrigger value="by-teacher">By teacher</TabsTrigger>}
          <TabsTrigger value="whole-school">Whole school</TabsTrigger>
        </TabsList>
        {isTeacher && (
          <TabsContent value="my-week" className="mt-4">
            <TeacherWeek teacherId="me" periods={periods.data} />
          </TabsContent>
        )}
        <TabsContent value="by-section" className="mt-4">
          <BySection periods={periods.data} isAdmin={isAdmin} />
        </TabsContent>
        {isAdmin && (
          <TabsContent value="by-teacher" className="mt-4">
            <ByTeacher periods={periods.data} />
          </TabsContent>
        )}
        <TabsContent value="whole-school" className="mt-4">
          <SchoolOverview periods={periods.data} />
        </TabsContent>
      </Tabs>
    )

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Timetable"
        description={
          isAdmin
            ? 'Each colour is a subject or teacher: click a colour to highlight it, or a period to set its subject.'
            : 'Your week at a glance. Click a period for details, or a colour to highlight it.'
        }
      />
      {body}
    </div>
  )
}

function BySection({ periods, isAdmin }: { periods: Period[]; isAdmin: boolean }) {
  const classes = useClasses()
  const [picked, setPicked] = useState<string | null>(null)
  const classId = picked ?? classes.data?.[0]?.id ?? null
  const section = useClass(isAdmin ? (classId ?? undefined) : undefined)
  const timetable = useClassTimetable(classId ?? undefined)

  if (classes.isSuccess && classes.data.length === 0) return <SetupNeeded step="sections" />
  return (
    <div className="space-y-3">
      <ClassSelect value={classId} onChange={setPicked} classes={classes.data ?? []} className="w-44" disabled={classes.isPending} />
      {timetable.isError ? (
        <ErrorState error={timetable.error} onRetry={() => timetable.refetch()} />
      ) : !timetable.data || (isAdmin && !section.data) ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <TimetableView
          periods={periods}
          entries={timetable.data}
          variant="class"
          edit={isAdmin && section.data ? { classId: section.data.id, subjects: section.data.subjects } : undefined}
        />
      )}
    </div>
  )
}

function ByTeacher({ periods }: { periods: Period[] }) {
  const teachers = useTeacherOptions()
  const [teacherId, setTeacherId] = useState<string | null>(null)
  const id = teacherId ?? teachers.data?.[0]?.id ?? null
  if (teachers.isSuccess && teachers.data.length === 0) {
    return (
      <div className="rounded-lg border bg-card">
        <EmptyState icon={CalendarDays} title="No teachers yet" description="Add teachers on the Teachers page." />
      </div>
    )
  }
  return (
    <div className="space-y-3">
      <TeacherSelect value={id} onChange={setTeacherId} teachers={teachers.data ?? []} className="w-56" noneLabel="Choose a teacher" disabled={teachers.isPending} />
      {id && <TeacherWeek teacherId={id} periods={periods} />}
    </div>
  )
}

function TeacherWeek({ teacherId, periods }: { teacherId: string; periods: Period[] }) {
  const timetable = useTeacherTimetable(teacherId)
  if (timetable.isError) return <ErrorState error={timetable.error} onRetry={() => timetable.refetch()} />
  if (timetable.isPending) return <Skeleton className="h-64 w-full" />
  if (timetable.data.length === 0) {
    return (
      <div className="rounded-lg border bg-card">
        <EmptyState
          icon={CalendarDays}
          title="No periods yet"
          description={teacherId === 'me' ? 'Periods appear here once the admin fills in the timetable for your subjects.' : 'This teacher has no periods in the timetable.'}
        />
      </div>
    )
  }
  const load = timetable.data.length
  const sections = new Set(timetable.data.map((e) => e.class.id)).size
  return (
    <div className="space-y-4">
      {teacherId === 'me' && <TodayAgenda periods={periods} entries={timetable.data} />}
      <p className="text-sm text-muted-foreground">
        <span className="font-semibold text-foreground tabular-nums">{load}</span> {load === 1 ? 'period' : 'periods'} a week across{' '}
        <span className="font-semibold text-foreground tabular-nums">{sections}</span> {sections === 1 ? 'section' : 'sections'}
      </p>
      <TimetableView key={teacherId} periods={periods} entries={timetable.data} variant="teacher" />
    </div>
  )
}
