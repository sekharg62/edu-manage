import { ChevronLeft, ChevronRight, UserX } from 'lucide-react'
import { ATTENDANCE_STATUSES, LOW_ATTENDANCE_PERCENT, STATUS_BY_CODE } from '@/constants'
import { ClassSelect } from '@/features/academics/pickers'
import { attendancePercent, closedDays, countsFromMarks, daysInMonth, specialDayClass, specialDayLabel, formatMonth, formatPercent, shiftMonth, todayString, weekdayOf } from '@/lib/attendance'
import type { ClassMonth, ClassSection } from '@/types'
import { Button } from '@/ui/button'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Skeleton } from '@/ui/skeleton'
import { cn } from 'cn'
import { useClassMonth } from './hooks'

const WEEKDAY_LETTER = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

/** Section × days grid for a month, like the paper register, with each student's %. */
export function MonthlyRegister({
  sections,
  classId,
  month,
  onChange,
}: {
  sections: ClassSection[]
  classId: string | null
  month: string
  onChange: (next: { classId?: string; month?: string }) => void
}) {
  const thisMonth = todayString().slice(0, 7)
  const data = useClassMonth(classId, month)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <ClassSelect value={classId} onChange={(id) => id && onChange({ classId: id })} classes={sections} className="w-44" />
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" aria-label="Previous month" onClick={() => onChange({ month: shiftMonth(month, -1) })}>
            <ChevronLeft />
          </Button>
          <span className="w-36 text-center text-sm font-medium">{formatMonth(month)}</span>
          <Button variant="outline" size="icon" aria-label="Next month" disabled={month >= thisMonth} onClick={() => onChange({ month: shiftMonth(month, 1) })}>
            <ChevronRight />
          </Button>
        </div>
        <Legend />
      </div>

      {!classId ? null : data.isError ? (
        <ErrorState error={data.error} onRetry={() => data.refetch()} />
      ) : !data.data ? (
        <Skeleton className="h-96 w-full" />
      ) : data.data.students.length === 0 ? (
        <div className="rounded-lg border bg-card">
          <EmptyState icon={UserX} title="No students" description="This section has no students for this month." />
        </div>
      ) : (
        <Grid data={data.data} month={month} />
      )}
    </div>
  )
}

function Grid({ data, month }: { data: ClassMonth; month: string }) {
  const days = daysInMonth(month)
  const marked = new Set(data.markedDays)
  const special = new Map(data.specialDays.map((d) => [d.day, d]))
  const closed = closedDays(data.specialDays)
  const dayList = Array.from({ length: days }, (_, i) => i + 1)
  const presentByDay = dayList.map((d) => data.students.filter((s) => s.marks[d - 1] === 'P' || s.marks[d - 1] === 'L').length)

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">
        Register taken on <span className="font-semibold text-foreground tabular-nums">{marked.size}</span> {marked.size === 1 ? 'day' : 'days'} this month.
        Rows below {LOW_ATTENDANCE_PERCENT}% are highlighted. Holidays (red) and weekly offs (grey) don’t count; event days are amber.
      </p>
      <div className="overflow-x-auto rounded-lg border bg-card">
        <table className="w-full border-collapse text-xs" style={{ minWidth: 260 + days * 26 }}>
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="sticky left-0 z-10 min-w-48 bg-muted px-3 py-2 text-start font-medium text-muted-foreground">Student</th>
              {dayList.map((d) => {
                const wd = weekdayOf(month, d)
                const sp = special.get(d)
                return (
                  <th
                    key={d}
                    title={sp ? `${d} ${formatMonth(month)} · ${specialDayLabel(sp)}` : undefined}
                    className={cn('w-[26px] px-0 py-1 text-center font-medium text-muted-foreground', specialDayClass(sp))}
                  >
                    <div className="tabular-nums">{d}</div>
                    <div className="text-[10px] font-normal opacity-70">{WEEKDAY_LETTER[wd]}</div>
                  </th>
                )
              })}
              <th className="px-2 py-2 text-end font-medium text-muted-foreground">P</th>
              <th className="px-2 py-2 text-end font-medium text-muted-foreground">A</th>
              <th className="px-3 py-2 text-end font-medium text-muted-foreground">%</th>
            </tr>
          </thead>
          <tbody>
            {data.students.map((s) => {
              const c = countsFromMarks(s.marks, closed)
              const pct = attendancePercent(c)
              const low = pct != null && pct < LOW_ATTENDANCE_PERCENT
              return (
                <tr key={s.id} className={cn('border-b last:border-0', low && 'bg-red-50/60 dark:bg-red-950/20')}>
                  <th scope="row" className={cn('sticky left-0 z-10 bg-card px-3 py-1 text-start font-normal', low && 'bg-red-50 dark:bg-red-950/40')}>
                    <span className="me-2 inline-block w-5 text-end text-muted-foreground tabular-nums">{s.rollNo ?? ''}</span>
                    <span className="font-medium">{s.name}</span>
                  </th>
                  {dayList.map((d) => {
                    const meta = STATUS_BY_CODE[s.marks[d - 1]]
                    const sp = special.get(d)
                    return (
                      <td
                        key={d}
                        className={cn('p-0.5 text-center', specialDayClass(sp), closed.has(d) && meta && 'opacity-50')}
                        title={meta ? `${d} ${formatMonth(month)}: ${meta.label}${sp ? ` · ${specialDayLabel(sp)}` : ''}` : sp ? specialDayLabel(sp) : undefined}
                      >
                        {meta ? (
                          <span className={cn('inline-flex size-[22px] items-center justify-center rounded text-[11px] font-semibold', meta.code === 'P' ? 'text-emerald-700 dark:text-emerald-400' : meta.solid)}>
                            {meta.code}
                          </span>
                        ) : (
                          <span className="text-muted-foreground/40">{marked.has(d) ? '·' : ''}</span>
                        )}
                      </td>
                    )
                  })}
                  <td className="px-2 text-end tabular-nums">{c.PRESENT + c.LATE}</td>
                  <td className={cn('px-2 text-end tabular-nums', c.ABSENT > 0 && 'text-red-700 dark:text-red-400')}>{c.ABSENT}</td>
                  <td className={cn('px-3 text-end font-semibold tabular-nums', low && 'text-red-700 dark:text-red-400')}>{formatPercent(pct)}</td>
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr className="border-t bg-muted/40">
              <th scope="row" className="sticky left-0 z-10 bg-muted px-3 py-2 text-start font-medium text-muted-foreground">
                Present
              </th>
              {dayList.map((d, i) => (
                <td key={d} className="py-2 text-center text-[11px] text-muted-foreground tabular-nums">
                  {marked.has(d) ? presentByDay[i] : ''}
                </td>
              ))}
              <td colSpan={3} />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}

function Legend() {
  return (
    <div className="ms-auto flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      {ATTENDANCE_STATUSES.map((s) => (
        <span key={s.value} className="inline-flex items-center gap-1">
          <span className={cn('inline-flex size-4 items-center justify-center rounded text-[10px] font-semibold', s.code === 'P' ? 'text-emerald-700 dark:text-emerald-400' : s.solid)}>
            {s.code}
          </span>
          {s.label}
        </span>
      ))}
    </div>
  )
}
