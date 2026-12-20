import type { GuardianRelation, StudentStatus, Weekday } from '@/types'

export const GUARDIAN_RELATIONS: GuardianRelation[] = ['FATHER', 'MOTHER', 'GUARDIAN', 'OTHER']
export const STUDENT_STATUSES: StudentStatus[] = ['ACTIVE', 'LEFT', 'PASSED_OUT']
export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const

export const GUARDIAN_RELATION_LABELS: Record<GuardianRelation, string> = {
  FATHER: 'Father',
  MOTHER: 'Mother',
  GUARDIAN: 'Guardian',
  OTHER: 'Other',
}

export const STUDENT_STATUS_LABELS: Record<StudentStatus, string> = {
  ACTIVE: 'Active',
  LEFT: 'Left',
  PASSED_OUT: 'Passed out',
}

export const WEEKDAY_LABELS: Record<Weekday, { short: string; long: string }> = {
  MON: { short: 'Mon', long: 'Monday' },
  TUE: { short: 'Tue', long: 'Tuesday' },
  WED: { short: 'Wed', long: 'Wednesday' },
  THU: { short: 'Thu', long: 'Thursday' },
  FRI: { short: 'Fri', long: 'Friday' },
  SAT: { short: 'Sat', long: 'Saturday' },
  SUN: { short: 'Sun', long: 'Sunday' },
}

/** Days shown in the timetable. Most Indian schools run Monday to Saturday. */
export const SCHOOL_DAYS: Weekday[] = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

/** Common class names offered as one-click suggestions in Academic setup. */
export const GRADE_PRESETS = {
  'Nursery – 5': ['Nursery', 'LKG', 'UKG', '1', '2', '3', '4', '5'],
  '1 – 10': ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
  'Nursery – 12': ['Nursery', 'LKG', 'UKG', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
} as const
