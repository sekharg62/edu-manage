import type { Weekday } from './academics'

/** How the school calendar treats a date. */
export type DayStatus = 'WORKING' | 'WEEKLY_OFF' | 'HOLIDAY' | 'EVENT_DAY'

export type CalendarEventType = 'HOLIDAY' | 'EVENT_DAY' | 'WORKING_DAY' | 'INFO'

/** A date that isn't a plain working day (plain days aren't sent). */
export interface CalendarDay {
  date: string
  status: DayStatus
  /** Whose timetable runs; null = no regular periods */
  timetableDay: Weekday | null
  title: string | null
  eventIds: string[]
}

export interface CalendarEvent {
  id: string
  title: string
  type: CalendarEventType
  startDate: string
  endDate: string
  /** Empty = whole school */
  gradeIds: string[]
  followsDay: Weekday | null
  description: string | null
}

export interface SchoolCalendar {
  academicYear: { id: string; name: string; startDate: string; endDate: string }
  from: string
  to: string
  days: CalendarDay[]
  events: CalendarEvent[]
  totals: Record<DayStatus, number>
}

export interface CalendarParams {
  academicYearId?: string
  from?: string
  to?: string
}

export interface CalendarEventRequest {
  academicYearId: string
  title: string
  type: CalendarEventType
  startDate: string
  endDate: string
  gradeIds: string[]
  followsDay: Weekday | null
  description: string | null
  /** Save even though attendance was already taken on a day this closes */
  confirm?: boolean
}

export type UpdateCalendarEventRequest = Partial<Omit<CalendarEventRequest, 'academicYearId'>>

export interface WeeklyOffRule {
  id: string
  effectiveFrom: string
  days: Weekday[]
  /** Saturdays off by week of the month, e.g. [2, 4] */
  saturdayWeeks: number[]
}

export interface SaveWeeklyOffRequest {
  academicYearId: string
  effectiveFrom: string
  days: Weekday[]
  saturdayWeeks: number[]
  confirm?: boolean
}

/** How the calendar treats one day, as sent with attendance (null = plain working day). */
export interface CalendarNote {
  status: DayStatus
  title: string | null
}

export interface MonthSpecialDay extends CalendarNote {
  /** Day of the month */
  day: number
}
