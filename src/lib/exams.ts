import { formatRange } from '@/lib/calendar'

/** "21 Sept – 30 Sept 2026", or "No dates set". */
export function examDates(start: string | null, end: string | null) {
  if (!start) return 'No dates set'
  return formatRange(start, end ?? start, true)
}

/** "42.5" / "AB" / "–" */
export function markText(value: number | null, absent = false) {
  if (absent) return 'AB'
  return value === null ? '–' : String(value)
}
