import type { AttendanceStatus } from '@/types'

export interface StatusMeta {
  value: AttendanceStatus
  label: string
  /** Letter used in month strings and on buttons; also the keyboard shortcut */
  code: 'P' | 'A' | 'L' | 'H' | 'V'
  /** Selected button / grid cell */
  solid: string
  /** Soft chip */
  soft: string
}

/** Order shown in the register. Colours are written out in full so Tailwind keeps them. */
export const ATTENDANCE_STATUSES: StatusMeta[] = [
  { value: 'PRESENT', label: 'Present', code: 'P', solid: 'bg-emerald-600 text-white border-emerald-600', soft: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300' },
  { value: 'ABSENT', label: 'Absent', code: 'A', solid: 'bg-red-600 text-white border-red-600', soft: 'bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-300' },
  { value: 'LATE', label: 'Late', code: 'L', solid: 'bg-amber-500 text-white border-amber-500', soft: 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300' },
  { value: 'HALF_DAY', label: 'Half day', code: 'H', solid: 'bg-sky-600 text-white border-sky-600', soft: 'bg-sky-50 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300' },
  { value: 'LEAVE', label: 'Leave', code: 'V', solid: 'bg-violet-600 text-white border-violet-600', soft: 'bg-violet-50 text-violet-800 dark:bg-violet-950/50 dark:text-violet-300' },
]

export const STATUS_META = Object.fromEntries(ATTENDANCE_STATUSES.map((s) => [s.value, s])) as Record<AttendanceStatus, StatusMeta>
export const STATUS_BY_CODE = Object.fromEntries(ATTENDANCE_STATUSES.map((s) => [s.code, s])) as Record<string, StatusMeta | undefined>

/** Below this attendance % a student is flagged. */
export const LOW_ATTENDANCE_PERCENT = 75
