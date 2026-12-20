import type { CalendarNote, MonthSpecialDay } from './calendar'
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY' | 'LEAVE'

/** Who took a register and when. */
export interface AttendanceSession {
  markedBy: string | null
  markedAt: string
  updatedBy: string | null
  updatedAt: string
}

export interface RegisterStudent {
  id: string
  name: string
  rollNo: number | null
  /** null = not marked yet */
  status: AttendanceStatus | null
  remark: string | null
}

export interface AttendanceRegister {
  date: string
  canEdit: boolean
  /** null = register not taken yet */
  session: AttendanceSession | null
  students: RegisterStudent[]
  /** How the school calendar treats this day for the section; null = plain working day */
  calendar: CalendarNote | null
}

export interface SaveRegisterRequest {
  classId: string
  date: string
  entries: { studentId: string; status: AttendanceStatus; remark?: string | null }[]
}

export type StatusCounts = Record<AttendanceStatus, number>

export interface DaySection {
  id: string
  name: string
  classTeacher: string | null
  strength: number
  session: AttendanceSession | null
  counts: StatusCounts
}

export interface Absentee {
  id: string
  name: string
  rollNo: number | null
  classId: string
  remark: string | null
  guardian: { name: string; relation: string; mobile: string } | null
}

export interface AttendanceDay {
  date: string
  sections: DaySection[]
  absentees: Absentee[]
  /** School-wide; null = plain working day */
  calendar: CalendarNote | null
}

/** One character per day of the month: P, A, L, H (half day), V (leave), "-" (not marked). */
export type MonthMarks = string

export interface ClassMonth {
  month: string
  markedDays: number[]
  /** Holidays, weekly offs and events this month */
  specialDays: MonthSpecialDay[]
  students: { id: string; name: string; rollNo: number | null; marks: MonthMarks }[]
}

export interface StudentMonth {
  month: string
  marks: MonthMarks
  /** Totals for the current academic year, not counting holidays and weekly offs */
  year: StatusCounts
  specialDays: MonthSpecialDay[]
}
