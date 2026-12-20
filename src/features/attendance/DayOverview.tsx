import { CalendarOff, ChevronLeft, ChevronRight, ClipboardList, PartyPopper, Phone, UserX } from 'lucide-react'
import { ATTENDANCE_STATUSES, GUARDIAN_RELATION_LABELS, LOW_ATTENDANCE_PERCENT } from '@/constants'
import { attendancePercent, emptyCounts, formatClock, formatDayLong, formatPercent, shiftDate, todayString } from '@/lib/attendance'
import { formatMobile } from '@/lib/format'
import type { AttendanceDay, DaySection } from '@/types'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { DatePicker } from '@/ui/date-picker'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Skeleton } from '@/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui/table'
import { cn } from 'cn'
import { useAttendanceDay } from './hooks'

/** Admin's view of one day: which sections are done, the school-wide figure, and who is absent. */
export function DayOverview({ date, onDate, onTake }: { date: string; onDate: (d: string) => void; onTake: (classId: string) => void }) {
  const today = todayString()
  const day = useAttendanceDay(date)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="icon" aria-label="Previous day" onClick={() => onDate(shiftDate(date, -1))}>
          <ChevronLeft />
        </Button>
        <DatePicker value={date} onChange={(d) => d && onDate(d)} noFuture yearsBack={2} className="w-44" aria-label="Date" />
        <Button variant="outline" size="icon" aria-label="Next day" disabled={date >= today} onClick={() => onDate(shiftDate(date, 1))}>
          <ChevronRight />
        </Button>
        {date !== today && (
          <Button variant="ghost" size="sm" onClick={() => onDate(today)}>
            Today
          </Button>
        )}
        <span className="text-sm text-muted-foreground">{formatDayLong(date)}</span>
      </div>

      {day.isError ? (
        <ErrorState error={day.error} onRetry={() => day.refetch()} />
      ) : !day.data ? (
        <Skeleton className="h-96 w-full" />
      ) : day.data.sections.length === 0 ? (
        <div className="rounded-lg border bg-card">
          <EmptyState icon={ClipboardList} title="No sections this year" description="Add sections on the Classes & sections page." />
        </div>
      ) : day.data.calendar && (day.data.calendar.status === 'HOLIDAY' || day.data.calendar.status === 'WEEKLY_OFF') && !day.data.sections.some((s) => s.session) ? (
        <div className="rounded-lg border bg-card">
          <EmptyState
            icon={CalendarOff}
            title={day.data.calendar.status === 'HOLIDAY' ? `School closed: ${day.data.calendar.title}` : 'School closed: weekly off'}
            description="No attendance is taken on this day."
          />
        </div>
      ) : (
        <>
          {day.data.calendar?.status === 'EVENT_DAY' && (
            <p className="flex items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-100">
              <PartyPopper className="size-4 shrink-0" />
              <span>
                <span className="font-medium">Event day: {day.data.calendar.title}.</span> No regular periods; attendance is optional.
              </span>
            </p>
          )}
          <DayBody data={day.data} onTake={onTake} />
        </>
      )}
    </div>
  )
}

function DayBody({ data, onTake }: { data: AttendanceDay; onTake: (classId: string) => void }) {
  const total = emptyCounts()
  for (const s of data.sections) for (const st of ATTENDANCE_STATUSES) total[st.value] += s.counts[st.value]
  const marked = data.sections.filter((s) => s.session).length
  const pending = data.sections.length - marked
  const sectionName = new Map(data.sections.map((s) => [s.id, s.name]))
  // Sections still to be taken first, then the rest in class order.
  const rows = [...data.sections].sort((a, b) => Number(!!a.session) - Number(!!b.session))

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Attendance" value={formatPercent(attendancePercent(total))} hint={`${marked} of ${data.sections.length} sections taken`} />
        <Stat label="Present" value={total.PRESENT + total.LATE} hint={total.LATE ? `incl. ${total.LATE} late` : undefined} tone="text-emerald-700 dark:text-emerald-400" />
        <Stat label="Absent" value={total.ABSENT} hint={total.HALF_DAY || total.LEAVE ? `${total.HALF_DAY} half day · ${total.LEAVE} leave` : undefined} tone="text-red-700 dark:text-red-400" />
        <Stat label="Not taken" value={pending} hint={pending ? 'sections still to mark' : 'all sections done'} tone={pending ? 'text-amber-700 dark:text-amber-400' : undefined} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
        <div className="overflow-x-auto rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Section</TableHead>
                <TableHead>Class teacher</TableHead>
                <TableHead className="text-end">Present</TableHead>
                <TableHead className="text-end">Absent</TableHead>
                <TableHead className="text-end">%</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((s) => (
                <SectionRow key={s.id} s={s} onTake={onTake} />
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="rounded-lg border bg-card">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h3 className="font-semibold">Absent today</h3>
            <Badge variant="secondary">{data.absentees.length}</Badge>
          </div>
          {data.absentees.length === 0 ? (
            <EmptyState icon={UserX} title="No absentees" description={marked ? 'Everyone marked so far is in school.' : 'Absentees show here as sections are taken.'} />
          ) : (
            <ul className="max-h-[32rem] divide-y overflow-y-auto">
              {data.absentees.map((a) => (
                <li key={a.id} className="flex items-center gap-3 px-4 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{a.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {sectionName.get(a.classId)}
                      {a.rollNo != null && ` · Roll ${a.rollNo}`}
                      {a.remark && ` · “${a.remark}”`}
                    </p>
                  </div>
                  {a.guardian && (
                    <Button variant="outline" size="sm" asChild title={`Call ${a.guardian.name}`}>
                      <a href={`tel:+91${a.guardian.mobile}`}>
                        <Phone />
                        <span className="hidden sm:inline">
                          {GUARDIAN_RELATION_LABELS[a.guardian.relation as keyof typeof GUARDIAN_RELATION_LABELS] ?? a.guardian.relation}
                        </span>
                        <span className="sr-only">{formatMobile(a.guardian.mobile)}</span>
                      </a>
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

function SectionRow({ s, onTake }: { s: DaySection; onTake: (classId: string) => void }) {
  const pct = attendancePercent(s.counts)
  return (
    <TableRow>
      <TableCell className="font-medium">{s.name}</TableCell>
      <TableCell className="text-muted-foreground">{s.classTeacher ?? '—'}</TableCell>
      <TableCell className="text-end tabular-nums">{s.session ? `${s.counts.PRESENT + s.counts.LATE}/${s.strength}` : '—'}</TableCell>
      <TableCell className={cn('text-end tabular-nums', s.counts.ABSENT > 0 && 'font-medium text-red-700 dark:text-red-400')}>
        {s.session ? s.counts.ABSENT : '—'}
      </TableCell>
      <TableCell className={cn('text-end tabular-nums', pct != null && pct < LOW_ATTENDANCE_PERCENT && 'font-semibold text-red-700 dark:text-red-400')}>
        {s.session ? formatPercent(pct) : '—'}
      </TableCell>
      <TableCell>
        {s.session ? (
          <button type="button" className="text-start text-xs text-muted-foreground hover:underline" onClick={() => onTake(s.id)}>
            ✓ {s.session.markedBy ?? 'Taken'} · {formatClock(s.session.markedAt)}
          </button>
        ) : (
          <Button size="sm" variant="outline" onClick={() => onTake(s.id)} disabled={s.strength === 0}>
            {s.strength === 0 ? 'No students' : 'Take now'}
          </Button>
        )}
      </TableCell>
    </TableRow>
  )
}

function Stat({ label, value, hint, tone }: { label: string; value: React.ReactNode; hint?: string; tone?: string }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className={cn('mt-1 text-2xl font-semibold tabular-nums', tone)}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}
