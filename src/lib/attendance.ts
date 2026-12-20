import { STATUS_BY_CODE } from '@/constants'
import type { MonthMarks, MonthSpecialDay, StatusCounts } from '@/types'

export const emptyCounts = (): StatusCounts => ({ PRESENT: 0, ABSENT: 0, LATE: 0, HALF_DAY: 0, LEAVE: 0 })

/**
 * Attendance %: present and late count fully, half day as half, absent as zero;
 * leave days are left out of the total. null when nothing counts yet.
 */
export function attendancePercent(c: StatusCounts): number | null {
  const total = c.PRESENT + c.LATE + c.HALF_DAY + c.ABSENT
  if (!total) return null
  return Math.round(((c.PRESENT + c.LATE + c.HALF_DAY / 2) / total) * 1000) / 10
}

/** Counts from a month string such as "PPA-L". Days in `skip` (1-based: holidays, weekly offs) don't count. */
export function countsFromMarks(marks: MonthMarks, skip?: Set<number>): StatusCounts {
  const c = emptyCounts()
  for (let i = 0; i < marks.length; i++) {
    if (skip?.has(i + 1)) continue
    const meta = STATUS_BY_CODE[marks[i]]
    if (meta) c[meta.value]++
  }
  return c
}

/** Days of the month (1-based) the school was closed: holidays and weekly offs. */
export function closedDays(special: MonthSpecialDay[]) {
  return new Set(special.filter((d) => d.status === 'HOLIDAY' || d.status === 'WEEKLY_OFF').map((d) => d.day))
}

/** Background for a special day in attendance grids. */
export function specialDayClass(d: MonthSpecialDay | undefined) {
  if (!d) return ''
  if (d.status === 'HOLIDAY') return 'bg-rose-50 dark:bg-rose-500/10'
  if (d.status === 'WEEKLY_OFF') return 'bg-muted/70'
  if (d.status === 'EVENT_DAY') return 'bg-amber-50 dark:bg-amber-500/10'
  return ''
}

/** "Holiday: Diwali", "Weekly off", "Event day: Independence Day", "Extra working day: …". */
export function specialDayLabel(d: MonthSpecialDay) {
  if (d.status === 'HOLIDAY') return `Holiday: ${d.title}`
  if (d.status === 'WEEKLY_OFF') return 'Weekly off'
  if (d.status === 'EVENT_DAY') return `Event day: ${d.title}`
  return d.title ? `Extra working day: ${d.title}` : 'Working day'
}

export const formatPercent = (p: number | null) => (p == null ? '—' : `${p % 1 === 0 ? p : p.toFixed(1)}%`)

/** Today in the browser's calendar, "YYYY-MM-DD". */
export function todayString(now = new Date()) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** "2026-12-20" ± n days. */
export function shiftDate(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** "2026-12" ± n months. */
export function shiftMonth(month: string, n: number) {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(Date.UTC(y, m - 1 + n, 1))
  return d.toISOString().slice(0, 7)
}

export const daysInMonth = (month: string) => {
  const [y, m] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m, 0)).getUTCDate()
}

/** 0 = Sunday … 6 = Saturday, for day `day` of `month`. */
export const weekdayOf = (month: string, day: number) => new Date(`${month}-${String(day).padStart(2, '0')}T00:00:00Z`).getUTCDay()

export const formatMonth = (month: string) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export const formatDayLong = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export const formatClock = (iso: string) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
