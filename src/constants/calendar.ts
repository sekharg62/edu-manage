import type { CalendarEventType, DayStatus } from '@/types'

export const CALENDAR_EVENT_TYPES: CalendarEventType[] = ['HOLIDAY', 'EVENT_DAY', 'WORKING_DAY', 'INFO']

export const CALENDAR_EVENT_TYPE_LABELS: Record<CalendarEventType, string> = {
  HOLIDAY: 'Holiday',
  EVENT_DAY: 'Event day',
  WORKING_DAY: 'Extra working day',
  INFO: 'Note',
}

export const CALENDAR_EVENT_TYPE_HINTS: Record<CalendarEventType, string> = {
  HOLIDAY: 'School closed. No classes, no attendance.',
  EVENT_DAY: 'School open for a celebration. No regular periods; attendance can be taken.',
  WORKING_DAY: 'Opens a weekly off (e.g. a make-up Saturday) with another day’s timetable.',
  INFO: 'Classes as usual. Shown on the calendar only (exams, PTM).',
}

export const DAY_STATUS_LABELS: Record<DayStatus, string> = {
  WORKING: 'Working day',
  WEEKLY_OFF: 'Weekly off',
  HOLIDAY: 'Holiday',
  EVENT_DAY: 'Event day',
}

/**
 * Colours of the calendar. `cell` fills a day, `dot` marks a legend or list row, `badge` labels an entry.
 * Extra working days and notes don't change a day's colour, only add a marker.
 */
export const CALENDAR_TONES = {
  HOLIDAY: {
    cell: 'bg-rose-100 text-rose-900 dark:bg-rose-500/25 dark:text-rose-100',
    dot: 'bg-rose-500',
    badge: 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200',
  },
  EVENT_DAY: {
    cell: 'bg-amber-100 text-amber-900 dark:bg-amber-500/25 dark:text-amber-100',
    dot: 'bg-amber-500',
    badge: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200',
  },
  WEEKLY_OFF: {
    cell: 'bg-muted text-muted-foreground',
    dot: 'bg-muted-foreground/40',
    badge: 'border-border bg-muted text-muted-foreground',
  },
  WORKING_DAY: {
    cell: '',
    dot: 'bg-emerald-500',
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200',
  },
  INFO: {
    cell: '',
    dot: 'bg-sky-500',
    badge: 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-200',
  },
  WORKING: { cell: '', dot: 'bg-background ring-1 ring-border', badge: 'border-border' },
} as const

/** Days observed in every Indian school: offered as one-click entries. */
export const NATIONAL_DAYS = [
  { monthDay: '01-26', title: 'Republic Day', type: 'EVENT_DAY' },
  { monthDay: '08-15', title: 'Independence Day', type: 'EVENT_DAY' },
  { monthDay: '10-02', title: 'Gandhi Jayanti', type: 'EVENT_DAY' },
  { monthDay: '09-05', title: 'Teachers’ Day', type: 'EVENT_DAY' },
  { monthDay: '11-14', title: 'Children’s Day', type: 'EVENT_DAY' },
  { monthDay: '12-25', title: 'Christmas', type: 'HOLIDAY' },
] as const satisfies readonly { monthDay: string; title: string; type: CalendarEventType }[]

/** "2nd", "4th" … for Saturday weeks. */
export const ORDINALS = ['', '1st', '2nd', '3rd', '4th', '5th'] as const
