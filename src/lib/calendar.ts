import { CALENDAR_TONES, ORDINALS, WEEKDAY_LABELS } from '@/constants'
import type { CalendarDay, CalendarEvent, Grade, Weekday, WeeklyOffRule } from '@/types'

const MS_DAY = 86_400_000
const UTC = (date: string) => new Date(`${date}T00:00:00Z`)

/** 0 = Monday … 6 = Sunday. */
export function weekdayIndex(date: string) {
  return (UTC(date).getUTCDay() + 6) % 7
}

export function addDaysTo(date: string, n: number) {
  return new Date(UTC(date).getTime() + n * MS_DAY).toISOString().slice(0, 10)
}

export function daysBetween(from: string, to: string) {
  return Math.round((UTC(to).getTime() - UTC(from).getTime()) / MS_DAY) + 1
}

/** "YYYY-MM" of every month from `from` to `to`. */
export function monthsBetween(from: string, to: string) {
  const out: string[] = []
  let [y, m] = from.slice(0, 7).split('-').map(Number)
  const end = to.slice(0, 7)
  for (;;) {
    const key = `${y}-${String(m).padStart(2, '0')}`
    out.push(key)
    if (key >= end) return out
    m += 1
    if (m > 12) {
      m = 1
      y += 1
    }
  }
}

/** Weeks (Monday first) of a month; null pads the first and last week. */
export function monthWeeks(month: string): (string | null)[][] {
  const first = `${month}-01`
  const [y, m] = month.split('-').map(Number)
  const length = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const cells: (string | null)[] = Array<null>(weekdayIndex(first)).fill(null)
  for (let d = 1; d <= length; d++) cells.push(`${month}-${String(d).padStart(2, '0')}`)
  while (cells.length % 7) cells.push(null)
  const weeks: (string | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

export function monthName(month: string, style: 'long' | 'short' = 'long') {
  return UTC(`${month}-01`).toLocaleDateString('en-IN', {
    month: style,
    year: 'numeric',
    timeZone: 'UTC',
  })
}

/** "Sat, 15 Aug 2026". */
export function longDate(date: string) {
  return UTC(date).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

/** "15 Aug" or "16 – 31 Oct" or "28 Dec – 2 Jan". */
export function formatRange(start: string, end: string, withYear = false) {
  const opts: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
    ...(withYear && { year: 'numeric' }),
  }
  const a = UTC(start).toLocaleDateString('en-IN', opts)
  if (start === end) return a
  const sameMonth = start.slice(0, 7) === end.slice(0, 7)
  const b = UTC(end).toLocaleDateString('en-IN', opts)
  return sameMonth ? `${Number(start.slice(8))} – ${b}` : `${UTC(start).toLocaleDateString('en-IN', { ...opts, year: undefined })} – ${b}`
}

/** "Sunday · 2nd & 4th Saturday". */
export function describeRule(rule: Pick<WeeklyOffRule, 'days' | 'saturdayWeeks'>) {
  const parts = rule.days.map((d: Weekday) => WEEKDAY_LABELS[d].long)
  if (rule.saturdayWeeks.length && !rule.days.includes('SAT')) {
    const weeks = rule.saturdayWeeks.map((w) => ORDINALS[w])
    parts.push(`${weeks.length > 1 ? `${weeks.slice(0, -1).join(', ')} & ${weeks.at(-1)}` : weeks[0]} Saturday`)
  }
  return parts.length ? parts.join(' · ') : 'No weekly off'
}

/** Which colour a day gets: its status, or the extra-working-day marker. */
export function dayTone(day: CalendarDay | undefined) {
  if (!day) return CALENDAR_TONES.WORKING
  if (day.status === 'WORKING' && day.title) return CALENDAR_TONES.WORKING_DAY
  return CALENDAR_TONES[day.status]
}

/** Entries on a date, holidays first. */
export function entriesOn(day: CalendarDay | undefined, byId: Map<string, CalendarEvent>) {
  const order = { HOLIDAY: 0, EVENT_DAY: 1, WORKING_DAY: 2, INFO: 3 }
  return (day?.eventIds ?? [])
    .map((id) => byId.get(id))
    .filter((e): e is CalendarEvent => !!e)
    .sort((a, b) => order[a.type] - order[b.type])
}

/** "Whole school" or "Classes 1, 2, 3, 4". */
export function scopeLabel(event: Pick<CalendarEvent, 'gradeIds'>, grades: Grade[]) {
  if (event.gradeIds.length === 0) return 'Whole school'
  const names = grades.filter((g) => event.gradeIds.includes(g.id)).map((g) => g.name)
  if (names.length === 0) return 'Some classes'
  return `${names.length === 1 ? 'Class' : 'Classes'} ${names.join(', ')}`
}
