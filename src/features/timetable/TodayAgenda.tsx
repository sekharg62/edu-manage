import { CalendarOff, Coffee, PartyPopper } from 'lucide-react'
import { cn } from 'cn'
import { WEEKDAY_LABELS } from '@/constants'
import { useCalendar } from '@/features/calendar/hooks'
import { useNow } from '@/hooks/use-now'
import { todayString } from '@/lib/attendance'
import { addDaysTo, weekdayIndex } from '@/lib/calendar'
import { nowInSchool, toMinutes } from '@/lib/school-day'
import type { CalendarDay, Period, TimetableEntry, Weekday } from '@/types'
import { formatTime } from '@/ui/time-picker'
import { useTimetableColors } from './colors'

const WEEK: Weekday[] = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
/** How far ahead "Next class" looks (covers a long vacation). */
const LOOK_AHEAD_DAYS = 45

/**
 * A teacher's day at a glance: today's periods in order, with "Now" and "Next" marked.
 * Follows the school calendar: holidays and event days have no periods, an extra working day uses another day's timetable.
 */
export function TodayAgenda({ periods, entries }: { periods: Period[]; entries: TimetableEntry[] }) {
  const now = nowInSchool(useNow())
  const swatchOf = useTimetableColors()
  const date = todayString()
  const calendar = useCalendar({ from: date, to: addDaysTo(date, LOOK_AHEAD_DAYS) })
  const special = new Map((calendar.data?.days ?? []).map((d) => [d.date, d]))
  const info = special.get(date)
  const noPeriods = info && info.timetableDay === null
  const runs = info?.timetableDay ?? now.day
  const today = new Map(noPeriods ? [] : entries.filter((e) => e.day === runs).map((e) => [e.periodId, e]))
  const classes = periods.filter((p) => !p.isBreak && today.has(p.id))
  const next = classes.find((p) => toMinutes(p.startTime) > now.minutes)
  const current = periods.find((p) => toMinutes(p.startTime) <= now.minutes && now.minutes < toMinutes(p.endTime))
  const left = classes.filter((p) => toMinutes(p.endTime) > now.minutes).length

  let headline: string
  if (classes.length === 0) {
    const upcoming = nextSchoolDay(date, special, periods, entries)
    const why = info?.status === 'HOLIDAY' ? `Holiday: ${info.title}` : info?.status === 'WEEKLY_OFF' ? 'Weekly off' : info?.status === 'EVENT_DAY' ? `${info.title}: no regular periods` : 'No classes today'
    headline = upcoming
      ? `${why} · Next: ${upcoming.label}, ${upcoming.entry.subject.name} in ${upcoming.entry.class.name} at ${formatTime(upcoming.period.startTime)}`
      : why
  }
  else if (current && today.has(current.id)) headline = `Now: ${today.get(current.id)!.subject.name} in ${today.get(current.id)!.class.name}`
  else if (next) {
    const mins = toMinutes(next.startTime) - now.minutes
    headline = `Next: ${today.get(next.id)!.subject.name} in ${today.get(next.id)!.class.name} · in ${mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)} h ${mins % 60} min`}`
  } else headline = 'All classes done for today'

  return (
    <section className="rounded-lg border bg-card" aria-label="Today">
      <header className="flex flex-wrap items-baseline justify-between gap-2 border-b px-4 py-3">
        <div>
          <h2 className="font-semibold">
            Today · {WEEKDAY_LABELS[now.day].long}
            {info?.status === 'WORKING' && info.title && runs !== now.day && (
              <span className="font-normal text-muted-foreground"> · {info.title}, {WEEKDAY_LABELS[runs].long}’s timetable</span>
            )}
          </h2>
          <p className="text-sm text-muted-foreground">{headline}</p>
        </div>
        {classes.length > 0 && (
          <span className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground tabular-nums">{classes.length}</span> classes ·{' '}
            <span className="font-semibold text-foreground tabular-nums">{left}</span> left
          </span>
        )}
      </header>
      {classes.length === 0 ? (
        <div className="flex items-center gap-2 px-4 py-6 text-sm text-muted-foreground">
          {info?.status === 'HOLIDAY' || info?.status === 'WEEKLY_OFF' ? (
            <>
              <CalendarOff className="size-4" /> School is closed today.
            </>
          ) : info?.status === 'EVENT_DAY' ? (
            <>
              <PartyPopper className="size-4" /> {info.title}: the school is open for the celebration, without regular periods.
            </>
          ) : (
            <>
              <PartyPopper className="size-4" /> Nothing scheduled. Enjoy the free day.
            </>
          )}
        </div>
      ) : (
        <ol className="flex gap-2 overflow-x-auto p-3">
          {periods.map((p) => {
            const entry = today.get(p.id)
            const done = toMinutes(p.endTime) <= now.minutes
            const isNow = current?.id === p.id
            const isNext = next?.id === p.id && !(current && today.has(current.id))
            if (p.isBreak) {
              return (
                <li key={p.id} className={cn('flex w-16 shrink-0 flex-col items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground', done && 'opacity-50')}>
                  <Coffee className="size-4" />
                  {p.name}
                </li>
              )
            }
            const swatch = entry ? swatchOf(entry, 'subject') : undefined
            return (
              <li
                key={p.id}
                className={cn(
                  'w-40 shrink-0 rounded-md border px-3 py-2',
                  swatch ? cn('border-l-4', swatch.cell, swatch.accent) : 'border-dashed text-muted-foreground',
                  done && 'opacity-50',
                  isNow && 'ring-2 ring-primary ring-offset-2 ring-offset-background',
                )}
              >
                <div className="flex items-center justify-between gap-1 text-xs tabular-nums opacity-80">
                  {formatTime(p.startTime)}
                  {isNow && <span className="rounded bg-primary px-1 text-[10px] font-semibold text-primary-foreground">Now</span>}
                  {isNext && <span className="rounded bg-foreground px-1 text-[10px] font-semibold text-background">Next</span>}
                  {done && <span className="text-[10px]">Done</span>}
                </div>
                <div className="truncate font-semibold">{entry ? entry.subject.name : 'Free'}</div>
                <div className="truncate text-xs opacity-75">{entry ? `${entry.class.name}${entry.room ? ` · Room ${entry.room}` : ''}` : p.name}</div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

/** The first class after today, skipping holidays, weekly offs and event days on the school calendar. */
function nextSchoolDay(today: string, special: Map<string, CalendarDay>, periods: Period[], entries: TimetableEntry[]) {
  const order = periods.filter((p) => !p.isBreak)
  for (let i = 1; i <= LOOK_AHEAD_DAYS; i++) {
    const date = addDaysTo(today, i)
    const info = special.get(date)
    if (info && info.timetableDay === null) continue
    const day = info?.timetableDay ?? WEEK[weekdayIndex(date)]
    for (const period of order) {
      const entry = entries.find((e) => e.day === day && e.periodId === period.id)
      if (entry) {
        const label =
          i === 1
            ? 'tomorrow'
            : new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' })
        return { entry, period, label }
      }
    }
  }
  return null
}
