import { CalendarCheck2, CalendarHeart, CalendarOff, PartyPopper } from 'lucide-react'
import { cn } from 'cn'
import { CALENDAR_TONES } from '@/constants'
import { daysBetween, formatRange } from '@/lib/calendar'
import type { SchoolCalendar } from '@/types'
import { TypeBadge } from './shared'

/** Totals of the year and what's coming up next. */
export function CalendarSummary({ calendar, today }: { calendar: SchoolCalendar; today: string }) {
  const { totals, academicYear: year } = calendar
  const schoolDays = totals.WORKING + totals.EVENT_DAY

  // School days up to today: every date so far minus the closed ones
  let done = 0
  if (today >= year.startDate) {
    const last = today < year.endDate ? today : year.endDate
    const closed = calendar.days.filter((d) => d.date <= last && (d.status === 'HOLIDAY' || d.status === 'WEEKLY_OFF')).length
    done = daysBetween(year.startDate, last) - closed
  }

  const upcoming = calendar.events
    .filter((e) => e.endDate >= today && e.type !== 'INFO')
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 4)

  const tiles = [
    {
      label: 'School days',
      value: schoolDays,
      note: today >= year.startDate ? `${done} done so far` : 'in the year',
      icon: CalendarCheck2,
      tone: 'text-primary',
    },
    {
      label: 'Holidays',
      value: totals.HOLIDAY,
      note: 'school closed',
      icon: CalendarHeart,
      tone: 'text-rose-600 dark:text-rose-400',
    },
    {
      label: 'Event days',
      value: totals.EVENT_DAY,
      note: 'open, no regular classes',
      icon: PartyPopper,
      tone: 'text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Weekly offs',
      value: totals.WEEKLY_OFF,
      note: 'outside holidays',
      icon: CalendarOff,
      tone: 'text-muted-foreground',
    },
  ]

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-md border bg-card p-3">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <t.icon className={cn('size-3.5', t.tone)} aria-hidden />
              {t.label}
            </dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{t.value}</dd>
            <dd className="text-xs text-muted-foreground">{t.note}</dd>
          </div>
        ))}
      </dl>
      <section className="rounded-md border bg-card p-3" aria-label="Coming up">
        <h2 className="mb-2 text-xs font-medium text-muted-foreground">Coming up</h2>
        {upcoming.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing else this year.</p>
        ) : (
          <ul className="space-y-1.5">
            {upcoming.map((e) => {
              const now = e.startDate <= today
              const inDays = daysBetween(today, e.startDate) - 1
              return (
                <li key={e.id} className="flex items-center gap-2 text-sm">
                  <span className={cn('size-2 shrink-0 rounded-sm', CALENDAR_TONES[e.type].dot)} aria-hidden />
                  <span className="min-w-0 flex-1 truncate">
                    <span className="font-medium">{e.title}</span>
                    <span className="text-muted-foreground"> · {formatRange(e.startDate, e.endDate)}</span>
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    {now ? (e.startDate === today ? 'Today' : 'Now') : inDays === 1 ? 'Tomorrow' : `in ${inDays} days`}
                  </span>
                  <TypeBadge type={e.type} className="hidden sm:inline-flex" />
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
