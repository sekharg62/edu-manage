import { CalendarPlus } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { ROUTES, TABS } from '@/constants'
import { useAcademicYears, useGrades } from '@/features/academics/hooks'
import { SetupNeeded } from '@/features/academics/SetupNeeded'
import { useIsAdmin } from '@/features/auth'
import { AddEntriesDialog } from '@/features/calendar/AddEntriesDialog'
import { MonthView, YearView } from '@/features/calendar/CalendarGrids'
import { CalendarSummary } from '@/features/calendar/CalendarSummary'
import { DayDialog } from '@/features/calendar/DayDialog'
import { EntriesList } from '@/features/calendar/EntriesList'
import { EventDialog } from '@/features/calendar/EventDialog'
import { useCalendar, useCalendarMutations } from '@/features/calendar/hooks'
import { CalendarLegend } from '@/features/calendar/shared'
import { WeeklyOffs } from '@/features/calendar/WeeklyOffs'
import { useRouteTab } from '@/hooks/use-route-tab'
import { todayString } from '@/lib/attendance'
import { formatRange, monthsBetween } from '@/lib/calendar'
import type { CalendarEvent } from '@/types'
import { Button } from '@/ui/button'
import { ConfirmDialog } from '@/ui/confirm-dialog'
import { ErrorState } from '@/ui/error-state'
import { PageHeader } from '@/ui/page-header'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select'
import { Skeleton } from '@/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/ui/tabs'

/**
 * School calendar: holidays, event days and weekly offs for the year.
 * Everyone can read it; school admins edit. Tab, year and month live in the URL:
 * /manage/calendar/year?year=…, /manage/calendar/month?month=2026-10, /list, /weekly-offs
 */
export function CalendarPage() {
  const isAdmin = useIsAdmin()
  const today = todayString()
  const [params, setParams] = useSearchParams()
  const { tab, setTab, redirectTo } = useRouteTab(ROUTES.MANAGE_CALENDAR, TABS.CALENDAR, 'year')
  const years = useAcademicYears()
  const grades = useGrades()
  const chosen = years.data?.find((y) => y.id === params.get('year')) ?? years.data?.find((y) => y.isCurrent) ?? years.data?.[0]
  const calendar = useCalendar({ academicYearId: chosen?.id }, !!chosen)
  const { removeEvent } = useCalendarMutations()

  const [day, setDay] = useState<string | null>(null)
  const [editing, setEditing] = useState<CalendarEvent | null>(null)
  const [adding, setAdding] = useState<string | null>(null)
  const [bulk, setBulk] = useState(false)
  const [toDelete, setToDelete] = useState<CalendarEvent | null>(null)

  if (redirectTo) return <Navigate to={`${redirectTo}${params.size ? `?${params}` : ''}`} replace />

  const set = (key: string, value: string | null) =>
    setParams((p) => {
      const q = new URLSearchParams(p)
      if (value) q.set(key, value)
      else q.delete(key)
      return q
    })

  const data = calendar.data && calendar.data.academicYear.id === chosen?.id ? calendar.data : undefined
  const year = data?.academicYear
  const months = year ? monthsBetween(year.startDate, year.endDate) : []
  const month = months.includes(params.get('month') ?? '')
    ? params.get('month')!
    : months.includes(today.slice(0, 7))
      ? today.slice(0, 7)
      : (months[0] ?? today.slice(0, 7))
  const clampToYear = (d: string) => (!year ? d : d < year.startDate ? year.startDate : d > year.endDate ? year.endDate : d)

  let body: React.ReactNode
  if (years.isError) body = <ErrorState error={years.error} onRetry={() => years.refetch()} />
  else if (years.isPending) body = <Skeleton className="h-96 w-full" />
  else if (!chosen) body = <SetupNeeded step="year" />
  else if (calendar.isError) body = <ErrorState error={calendar.error} onRetry={() => calendar.refetch()} />
  else if (!data || !year) body = <Skeleton className="h-96 w-full" />
  else
    body = (
      <div className="space-y-5">
        <CalendarSummary calendar={data} today={today} />
        <Tabs value={tab} onValueChange={setTab}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <TabsList>
              <TabsTrigger value="year">Year</TabsTrigger>
              <TabsTrigger value="month">Month</TabsTrigger>
              <TabsTrigger value="list">All entries</TabsTrigger>
              <TabsTrigger value="weekly-offs">Weekly offs</TabsTrigger>
            </TabsList>
            {(tab === 'year' || tab === 'month') && <CalendarLegend />}
          </div>

          <TabsContent value="year" className="mt-4">
            <YearView calendar={data} today={today} onDay={setDay} />
          </TabsContent>
          <TabsContent value="month" className="mt-4">
            <MonthView calendar={data} today={today} onDay={setDay} month={month} onMonth={(m) => set('month', m)} />
          </TabsContent>
          <TabsContent value="list" className="mt-4">
            <EntriesList
              events={data.events}
              grades={grades.data ?? []}
              today={today}
              canEdit={isAdmin}
              onEdit={setEditing}
              onDelete={setToDelete}
            />
          </TabsContent>
          <TabsContent value="weekly-offs" className="mt-4">
            <WeeklyOffs year={year} today={today} canEdit={isAdmin} />
          </TabsContent>
        </Tabs>
      </div>
    )

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="School calendar"
        description={
          year
            ? `${year.name} · ${formatRange(year.startDate, year.endDate, true)}. Holidays and weekly offs stop classes and attendance; event days keep the school open without regular periods.`
            : 'Holidays, celebrations and weekly offs for the year.'
        }
        actions={
          <>
            {(years.data?.length ?? 0) > 1 && chosen && (
              <Select value={chosen.id} onValueChange={(id) => set('year', id)}>
                <SelectTrigger className="w-44" aria-label="Academic year">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.data!.map((y) => (
                    <SelectItem key={y.id} value={y.id}>
                      {y.name}
                      {y.isCurrent ? ' (current)' : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {isAdmin && year && (
              <Button onClick={() => setBulk(true)}>
                <CalendarPlus /> Add holidays & events
              </Button>
            )}
          </>
        }
      />
      {body}

      {data && year && day && (
        <DayDialog
          date={day}
          calendar={data}
          grades={grades.data ?? []}
          canEdit={isAdmin}
          onClose={() => setDay(null)}
          onAdd={(d) => {
            setDay(null)
            setAdding(d)
          }}
          onEdit={(e) => {
            setDay(null)
            setEditing(e)
          }}
          onDelete={(e) => {
            setDay(null)
            setToDelete(e)
          }}
        />
      )}
      {year && (editing || adding) && (
        <EventDialog
          key={editing?.id ?? adding}
          year={year}
          event={editing ?? undefined}
          date={adding ?? undefined}
          grades={grades.data ?? []}
          onClose={() => {
            setEditing(null)
            setAdding(null)
          }}
        />
      )}
      {year && data && bulk && (
        <AddEntriesDialog year={year} existing={data.events} date={clampToYear(today)} onClose={() => setBulk(false)} />
      )}
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={`Delete ${toDelete?.title}?`}
        description={
          toDelete &&
          `${formatRange(toDelete.startDate, toDelete.endDate, true)} becomes a normal day again${toDelete.type === 'HOLIDAY' || toDelete.type === 'EVENT_DAY' ? ': classes run as per the timetable' : ''}.`
        }
        onConfirm={() => removeEvent.mutateAsync(toDelete!.id)}
        successMessage={`${toDelete?.title} deleted`}
      />
    </div>
  )
}
