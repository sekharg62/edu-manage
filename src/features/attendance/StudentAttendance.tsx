import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { LOW_ATTENDANCE_PERCENT, STATUS_BY_CODE } from '@/constants'
import { attendancePercent, closedDays, countsFromMarks, daysInMonth, specialDayClass, specialDayLabel, formatMonth, formatPercent, shiftMonth, todayString, weekdayOf } from '@/lib/attendance'
import { Button } from '@/ui/button'
import { Skeleton } from '@/ui/skeleton'
import { cn } from 'cn'
import { useStudentMonth } from './hooks'

const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** Year % and a month calendar, for the student details panel. */
export function StudentAttendance({ studentId }: { studentId: string }) {
  const thisMonth = todayString().slice(0, 7)
  const [month, setMonth] = useState(thisMonth)
  const q = useStudentMonth(studentId, month)

  if (!q.data) return <Skeleton className="h-56 w-full" />
  const yearPct = attendancePercent(q.data.year)
  const closed = closedDays(q.data.specialDays)
  const special = new Map(q.data.specialDays.map((d) => [d.day, d]))
  const monthCounts = countsFromMarks(q.data.marks, closed)
  const days = daysInMonth(month)
  const lead = (weekdayOf(month, 1) + 6) % 7 // Monday-first calendar

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <p className="text-sm text-muted-foreground">This academic year</p>
        <p className={cn('text-lg font-semibold tabular-nums', yearPct != null && yearPct < LOW_ATTENDANCE_PERCENT && 'text-red-700 dark:text-red-400')}>
          {formatPercent(yearPct)}
        </p>
      </div>
      <p className="text-xs text-muted-foreground">
        {q.data.year.PRESENT + q.data.year.LATE} present · {q.data.year.ABSENT} absent · {q.data.year.HALF_DAY} half day · {q.data.year.LEAVE} leave
      </p>

      <div className="rounded-lg border p-3">
        <div className="mb-2 flex items-center justify-between">
          <Button variant="ghost" size="icon" className="size-7" aria-label="Previous month" onClick={() => setMonth(shiftMonth(month, -1))}>
            <ChevronLeft />
          </Button>
          <span className="text-sm font-medium">
            {formatMonth(month)} · {formatPercent(attendancePercent(monthCounts))}
          </span>
          <Button variant="ghost" size="icon" className="size-7" aria-label="Next month" disabled={month >= thisMonth} onClick={() => setMonth(shiftMonth(month, 1))}>
            <ChevronRight />
          </Button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
          {WEEK.map((d) => (
            <span key={d} className="text-muted-foreground">
              {d}
            </span>
          ))}
          {Array.from({ length: lead }, (_, i) => (
            <span key={`x${i}`} />
          ))}
          {Array.from({ length: days }, (_, i) => {
            const meta = STATUS_BY_CODE[q.data.marks[i]]
            const sp = special.get(i + 1)
            const label = [meta?.label, sp && specialDayLabel(sp)].filter(Boolean).join(' · ')
            return (
              <span
                key={i}
                title={label || undefined}
                className={cn(
                  'flex aspect-square items-center justify-center rounded tabular-nums',
                  meta && !closed.has(i + 1) ? meta.solid : cn('text-muted-foreground', specialDayClass(sp)),
                )}
              >
                {i + 1}
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
}
