import { CalendarCheck, CalendarOff, CheckCheck, ChevronLeft, ChevronRight, Lock, MessageSquare, PartyPopper, RotateCcw, UserX } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useBlocker } from 'react-router'
import { toast } from 'sonner'
import { ATTENDANCE_STATUSES, ROUTES, STATUS_BY_CODE, STATUS_META } from '@/constants'
import { ClassSelect } from '@/features/academics/pickers'
import { attendancePercent, emptyCounts, formatClock, formatDayLong, formatPercent, shiftDate, todayString } from '@/lib/attendance'
import { getErrorMessage } from '@/services'
import type { AttendanceRegister, AttendanceStatus, CalendarNote, ClassSection } from '@/types'
import { Alert, AlertDescription, AlertTitle } from '@/ui/alert'
import { Button } from '@/ui/button'
import { ConfirmDialog } from '@/ui/confirm-dialog'
import { DatePicker } from '@/ui/date-picker'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Input } from '@/ui/input'
import { Skeleton } from '@/ui/skeleton'
import { Spinner } from '@/ui/spinner'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/tooltip'
import { cn } from 'cn'
import { useRegister, useSaveRegister } from './hooks'

interface Mark {
  status: AttendanceStatus
  remark: string
}

/**
 * Pick a section and day, mark each student, save once.
 * Everyone starts Present, so a teacher only taps the absentees.
 */
export function TakeAttendance({
  sections,
  classId,
  date,
  onChange,
}: {
  sections: ClassSection[]
  classId: string | null
  date: string
  onChange: (next: { classId?: string; date?: string }) => void
}) {
  const today = todayString()
  const register = useRegister(classId, date)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <ClassSelect value={classId} onChange={(id) => id && onChange({ classId: id })} classes={sections} className="w-44" />
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" aria-label="Previous day" onClick={() => onChange({ date: shiftDate(date, -1) })}>
            <ChevronLeft />
          </Button>
          <DatePicker value={date} onChange={(d) => d && onChange({ date: d })} noFuture yearsBack={2} className="w-44" aria-label="Date" />
          <Button variant="outline" size="icon" aria-label="Next day" disabled={date >= today} onClick={() => onChange({ date: shiftDate(date, 1) })}>
            <ChevronRight />
          </Button>
        </div>
        {date !== today && (
          <Button variant="ghost" size="sm" onClick={() => onChange({ date: today })}>
            Today
          </Button>
        )}
        <span className="text-sm text-muted-foreground">{formatDayLong(date)}</span>
      </div>

      {!classId ? null : register.isError ? (
        <ErrorState error={register.error} onRetry={() => register.refetch()} />
      ) : register.isPending ? (
        <Skeleton className="h-96 w-full" />
      ) : isClosed(register.data.calendar) && !register.data.session ? (
        <div className="rounded-lg border bg-card">
          <EmptyState
            icon={CalendarOff}
            title={register.data.calendar!.status === 'HOLIDAY' ? `Holiday: ${register.data.calendar!.title}` : 'Weekly off'}
            description="The school is closed on this day, so attendance isn’t taken. Pick another date."
            action={
              <Button asChild variant="outline" size="sm">
                <Link to={`${ROUTES.MANAGE_CALENDAR}/month?month=${date.slice(0, 7)}`}>Open the school calendar</Link>
              </Button>
            }
          />
        </div>
      ) : register.data.students.length === 0 ? (
        <div className="rounded-lg border bg-card">
          <EmptyState icon={UserX} title="No students in this section" description="Register students on the Students page, then take attendance here." />
        </div>
      ) : (
        // Remount when the section or day changes, so the draft starts fresh from the server.
        <RegisterSheet key={`${classId}|${date}`} classId={classId} date={date} data={register.data} />
      )}
    </div>
  )
}

/** Holidays and weekly offs: no attendance. */
function isClosed(note: CalendarNote | null) {
  return note?.status === 'HOLIDAY' || note?.status === 'WEEKLY_OFF'
}

function RegisterSheet({ classId, date, data }: { classId: string; date: string; data: AttendanceRegister }) {
  const save = useSaveRegister()
  const taken = !!data.session
  const closed = isClosed(data.calendar)
  // A day made a holiday after its register was taken: kept for the record, no longer editable
  const readOnly = !data.canEdit || closed
  const initial = useMemo(
    () => new Map(data.students.map((s) => [s.id, { status: s.status ?? 'PRESENT', remark: s.remark ?? '' } satisfies Mark])),
    [data.students],
  )
  const [marks, setMarks] = useState(initial)
  const [openRemark, setOpenRemark] = useState<string | null>(null)
  const rowRefs = useRef<(HTMLDivElement | null)[]>([])

  const changed = data.students.some((s) => {
    const m = marks.get(s.id)!
    return m.status !== (s.status ?? 'PRESENT') || m.remark.trim() !== (s.remark ?? '')
  })
  const dirty = !readOnly && (!taken || changed)

  const counts = emptyCounts()
  for (const m of marks.values()) counts[m.status]++
  const percent = attendancePercent(counts)

  const set = (id: string, patch: Partial<Mark>) =>
    setMarks((prev) => new Map(prev).set(id, { ...prev.get(id)!, ...patch }))

  function markAll(status: AttendanceStatus) {
    setMarks((prev) => new Map([...prev].map(([id, m]) => [id, { ...m, status }])))
  }

  function onRowKey(e: React.KeyboardEvent, index: number, id: string) {
    if (readOnly || (e.target as HTMLElement).tagName === 'INPUT') return
    const meta = STATUS_BY_CODE[e.key.toUpperCase()]
    const focus = (i: number) => rowRefs.current[Math.max(0, Math.min(i, data.students.length - 1))]?.focus()
    if (meta) {
      e.preventDefault()
      set(id, { status: meta.value })
      focus(index + 1)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      focus(index + 1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      focus(index - 1)
    }
  }

  async function onSave() {
    try {
      await save.mutateAsync({
        classId,
        date,
        entries: data.students.map((s) => {
          const m = marks.get(s.id)!
          return { studentId: s.id, status: m.status, remark: m.remark.trim() || null }
        }),
      })
      toast.success(taken ? 'Attendance updated' : 'Attendance saved')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  // Leaving with unsaved marks (another tab, section or day) asks first.
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && changedLocation(currentLocation, nextLocation))
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  return (
    <div className="space-y-3">
      {closed ? (
        <Alert>
          <CalendarOff />
          <AlertTitle>{data.calendar!.status === 'HOLIDAY' ? `Now a holiday: ${data.calendar!.title}` : 'Now a weekly off'}</AlertTitle>
          <AlertDescription>
            This register was taken before the day was closed on the school calendar. It’s kept for the record but doesn’t count towards
            attendance %.
          </AlertDescription>
        </Alert>
      ) : readOnly ? (
        <Alert>
          <Lock />
          <AlertTitle>View only</AlertTitle>
          <AlertDescription>Teachers can change only today’s or yesterday’s attendance. Ask a school admin to correct older days.</AlertDescription>
        </Alert>
      ) : !taken ? (
        <Alert>
          <CalendarCheck />
          <AlertTitle>Not taken yet</AlertTitle>
          <AlertDescription>Everyone starts as Present: tap only the students who aren’t. Keys P, A, L, H and V work on a selected row.</AlertDescription>
        </Alert>
      ) : null}
      {data.calendar?.status === 'EVENT_DAY' && (
        <Alert className="border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-100">
          <PartyPopper />
          <AlertTitle>Event day: {data.calendar.title}</AlertTitle>
          <AlertDescription className="text-inherit">No regular periods today. Attendance is optional and counts as a school day.</AlertDescription>
        </Alert>
      )}
      {data.calendar?.status === 'WORKING' && data.calendar.title && (
        <Alert>
          <CalendarCheck />
          <AlertTitle>Extra working day: {data.calendar.title}</AlertTitle>
          <AlertDescription>The school is open today although it’s usually a weekly off.</AlertDescription>
        </Alert>
      )}

      {/* Summary */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-card p-3">
        {ATTENDANCE_STATUSES.map((s) => (
          <span key={s.value} className={cn('inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium', s.soft)}>
            {s.label}
            <span className="font-semibold tabular-nums">{counts[s.value]}</span>
          </span>
        ))}
        <span className="ms-auto text-sm">
          <span className="font-semibold tabular-nums">{formatPercent(percent)}</span>
          <span className="text-muted-foreground"> · {data.students.length} students</span>
        </span>
      </div>

      {!readOnly && (
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => markAll('PRESENT')}>
            <CheckCheck /> Mark all present
          </Button>
          {changed && taken && (
            <Button variant="ghost" size="sm" onClick={() => setMarks(initial)}>
              <RotateCcw /> Undo changes
            </Button>
          )}
        </div>
      )}

      {/* Register */}
      <div className="divide-y rounded-lg border bg-card" role="list" aria-label="Register">
        {data.students.map((s, i) => {
          const m = marks.get(s.id)!
          const showRemark = openRemark === s.id || !!m.remark
          return (
            <div
              key={s.id}
              ref={(el) => {
                rowRefs.current[i] = el
              }}
              role="listitem"
              tabIndex={readOnly ? -1 : 0}
              onKeyDown={(e) => onRowKey(e, i, s.id)}
              aria-label={`${s.name}: ${STATUS_META[m.status].label}`}
              className={cn(
                'flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2 outline-none focus-visible:bg-accent/60',
                m.status === 'ABSENT' && 'bg-red-50/60 dark:bg-red-950/20',
              )}
            >
              <span className="w-8 text-end text-xs text-muted-foreground tabular-nums">{s.rollNo ?? '—'}</span>
              <span className="min-w-[10rem] flex-1 truncate font-medium">{s.name}</span>

              <div className="ms-auto flex items-center gap-1" role="radiogroup" aria-label={`Attendance of ${s.name}`}>
                {ATTENDANCE_STATUSES.map((st) => {
                  const on = m.status === st.value
                  return (
                    <Tooltip key={st.value}>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          role="radio"
                          aria-checked={on}
                          aria-label={st.label}
                          tabIndex={-1}
                          disabled={readOnly}
                          onClick={() => set(s.id, { status: st.value })}
                          className={cn(
                            'size-8 rounded-md border text-xs font-semibold transition-colors disabled:cursor-not-allowed',
                            on ? st.solid : 'bg-background text-muted-foreground hover:bg-accent disabled:hover:bg-background',
                            readOnly && !on && 'opacity-40',
                          )}
                        >
                          {st.code}
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {st.label} ({st.code})
                      </TooltipContent>
                    </Tooltip>
                  )
                })}
                {!readOnly && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn('size-8', m.remark && 'text-primary')}
                    aria-label={`Remark for ${s.name}`}
                    tabIndex={-1}
                    onClick={() => setOpenRemark(openRemark === s.id ? null : s.id)}
                  >
                    <MessageSquare />
                  </Button>
                )}
              </div>

              {showRemark && (
                <div className="basis-full ps-11">
                  {readOnly ? (
                    <p className="text-sm text-muted-foreground">“{m.remark}”</p>
                  ) : (
                    <Input
                      autoFocus={openRemark === s.id && !m.remark}
                      value={m.remark}
                      maxLength={100}
                      placeholder="Remark, e.g. fever, came at 10 AM"
                      aria-label={`Remark for ${s.name}`}
                      className="h-8 max-w-md"
                      onChange={(e) => set(s.id, { remark: e.target.value })}
                      onKeyDown={(e) => e.key === 'Enter' && setOpenRemark(null)}
                    />
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Save bar */}
      <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center gap-3 rounded-lg border bg-background/95 px-4 py-3 shadow-sm backdrop-blur">
        <p className="min-w-0 flex-1 text-sm text-muted-foreground">
          {data.session ? (
            <>
              Taken by <span className="font-medium text-foreground">{data.session.markedBy ?? 'a former staff member'}</span> at {formatClock(data.session.markedAt)}
              {data.session.updatedBy && (
                <>
                  {' '}· edited by <span className="font-medium text-foreground">{data.session.updatedBy}</span> at {formatClock(data.session.updatedAt)}
                </>
              )}
            </>
          ) : (
            'Not saved yet'
          )}
          {dirty && taken && <span className="ms-2 font-medium text-amber-700 dark:text-amber-400">· Unsaved changes</span>}
        </p>
        {!readOnly && (
          <Button onClick={onSave} disabled={!dirty || save.isPending}>
            {save.isPending && <Spinner />}
            {taken ? 'Save changes' : 'Save attendance'}
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={blocker.state === 'blocked'}
        onOpenChange={(o) => !o && blocker.state === 'blocked' && blocker.reset()}
        title="Leave without saving?"
        description="The attendance you marked here hasn’t been saved."
        confirmLabel="Leave"
        destructive
        onConfirm={async () => blocker.state === 'blocked' && blocker.proceed()}
      />
    </div>
  )
}

const changedLocation = (a: { pathname: string; search: string }, b: { pathname: string; search: string }) =>
  a.pathname !== b.pathname || a.search !== b.search
