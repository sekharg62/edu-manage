import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from 'cn'
import { CALENDAR_TONES, DAY_STATUS_LABELS } from '@/constants'
import { dayTone, entriesOn, longDate, monthName, monthsBetween, monthWeeks } from '@/lib/calendar'
import type { CalendarDay, CalendarEvent, SchoolCalendar } from '@/types'
import { Button } from '@/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select'

const WEEK_HEAD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export interface GridProps {
  calendar: SchoolCalendar
  today: string
  onDay: (date: string) => void
}

/** Lookups shared by both grids. */
function calendarMaps(calendar: SchoolCalendar) {
  const days = new Map(calendar.days.map((d) => [d.date, d]))
  const events = new Map(calendar.events.map((e) => [e.id, e]))
  return { days, events }
}

/** Screen-reader and hover text for a date. */
function describe(date: string, day: CalendarDay | undefined, entries: CalendarEvent[]) {
  const status = day?.title && day.status === 'WORKING' ? 'Extra working day' : DAY_STATUS_LABELS[day?.status ?? 'WORKING']
  const names = entries.map((e) => e.title).join(', ')
  return `${longDate(date)}: ${status}${names ? ` · ${names}` : ''}`
}

/** True when the date has a note or extra working day (they don't colour the day). */
function marker(entries: CalendarEvent[]) {
  if (entries.some((e) => e.type === 'WORKING_DAY')) return CALENDAR_TONES.WORKING_DAY.dot
  // Notes, and entries for only some classes (they don't change the school-wide colour)
  if (entries.some((e) => e.type === 'INFO' || e.gradeIds.length > 0)) return CALENDAR_TONES.INFO.dot
  return null
}

// ───────────── Year ─────────────

/** Every month of the academic year as a small grid, coloured by kind of day. */
export function YearView({ calendar, today, onDay }: GridProps) {
  const { days, events } = calendarMaps(calendar)
  const { startDate, endDate } = calendar.academicYear
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {monthsBetween(startDate, endDate).map((month) => {
        const weeks = monthWeeks(month)
        let working = 0
        let off = 0
        for (const d of weeks.flat()) {
          if (!d || d < startDate || d > endDate) continue
          const s = days.get(d)?.status ?? 'WORKING'
          if (s === 'WORKING' || s === 'EVENT_DAY') working++
          else off++
        }
        return (
          <section key={month} aria-label={monthName(month)} className="rounded-md border bg-card p-3">
            <header className="mb-2 flex items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold">{monthName(month)}</h3>
              <p className="text-xs text-muted-foreground tabular-nums">
                {working} school · {off} off
              </p>
            </header>
            <div className="grid grid-cols-7 gap-0.5 text-center" role="grid">
              {WEEK_HEAD.map((h) => (
                <div key={h} className="pb-1 text-[10px] font-medium text-muted-foreground uppercase" role="columnheader">
                  {h.slice(0, 2)}
                </div>
              ))}
              {weeks.flat().map((date, i) => {
                if (!date || date < startDate || date > endDate) return <div key={i} aria-hidden />
                const day = days.get(date)
                const entries = entriesOn(day, events)
                const dot = marker(entries)
                const label = describe(date, day, entries)
                return (
                  <button
                    key={date}
                    type="button"
                    onClick={() => onDay(date)}
                    title={label}
                    aria-label={label}
                    className={cn(
                      'relative mx-auto flex size-8 items-center justify-center rounded-sm text-sm tabular-nums transition-colors hover:ring-1 hover:ring-foreground/30 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                      dayTone(day).cell,
                      date === today && 'font-bold ring-2 ring-primary hover:ring-primary',
                      date < today && !day && 'text-muted-foreground',
                    )}
                  >
                    {Number(date.slice(8))}
                    {dot && <span className={cn('absolute bottom-0.5 size-1 rounded-full', dot)} aria-hidden />}
                  </button>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}

// ───────────── Month ─────────────

/** One month, large, with the names of holidays and events in each day. */
export function MonthView({ calendar, today, onDay, month, onMonth }: GridProps & { month: string; onMonth: (m: string) => void }) {
  const { days, events } = calendarMaps(calendar)
  const { startDate, endDate } = calendar.academicYear
  const months = monthsBetween(startDate, endDate)
  const index = months.indexOf(month)

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Previous month"
          disabled={index <= 0}
          onClick={() => onMonth(months[index - 1])}
        >
          <ChevronLeft />
        </Button>
        <Select value={month} onValueChange={onMonth}>
          <SelectTrigger className="w-44" aria-label="Month">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {months.map((m) => (
              <SelectItem key={m} value={m}>
                {monthName(m)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Next month"
          disabled={index >= months.length - 1}
          onClick={() => onMonth(months[index + 1])}
        >
          <ChevronRight />
        </Button>
        {months.includes(today.slice(0, 7)) && month !== today.slice(0, 7) && (
          <Button variant="ghost" size="sm" onClick={() => onMonth(today.slice(0, 7))}>
            This month
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-md border" role="grid" aria-label={monthName(month)}>
        <div className="grid grid-cols-7 border-b bg-muted/50 text-sm font-medium text-muted-foreground" role="row">
          {WEEK_HEAD.map((h) => (
            <div key={h} className="px-2 py-2" role="columnheader">
              {h}
            </div>
          ))}
        </div>
        {monthWeeks(month).map((week, w) => (
          <div key={w} className="grid grid-cols-7 border-b last:border-b-0" role="row">
            {week.map((date, i) => {
              if (!date || date < startDate || date > endDate)
                return <div key={i} className="min-h-20 border-e bg-muted/20 last:border-e-0 sm:min-h-28" aria-hidden />
              const day = days.get(date)
              const entries = entriesOn(day, events)
              const label = describe(date, day, entries)
              return (
                <button
                  key={date}
                  type="button"
                  role="gridcell"
                  onClick={() => onDay(date)}
                  aria-label={label}
                  className={cn(
                    'flex min-h-20 flex-col gap-1.5 border-e p-2 text-start align-top transition-colors last:border-e-0 hover:bg-muted/60 focus-visible:z-10 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none sm:min-h-28',
                    dayTone(day).cell,
                  )}
                >
                  <span
                    className={cn(
                      'flex size-8 items-center justify-center rounded-sm text-base font-semibold tabular-nums',
                      date === today && 'bg-primary font-bold text-primary-foreground',
                    )}
                  >
                    {Number(date.slice(8))}
                  </span>
                  {day?.status === 'WEEKLY_OFF' && entries.length === 0 && <span className="hidden text-sm sm:block">Weekly off</span>}
                  <span className="hidden min-w-0 flex-col gap-0.5 sm:flex">
                    {entries.slice(0, 3).map((e) => (
                      <span key={e.id} className="flex min-w-0 items-center gap-1.5 text-sm leading-snug">
                        <span className={cn('size-2 shrink-0 rounded-full', CALENDAR_TONES[e.type].dot)} aria-hidden />
                        <span className="truncate">{e.title}</span>
                      </span>
                    ))}
                    {entries.length > 3 && <span className="text-xs text-muted-foreground">+{entries.length - 3} more</span>}
                  </span>
                  {entries.length > 0 && (
                    <span className="flex gap-0.5 sm:hidden" aria-hidden>
                      {entries.slice(0, 3).map((e) => (
                        <span key={e.id} className={cn('size-2 rounded-full', CALENDAR_TONES[e.type].dot)} />
                      ))}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
