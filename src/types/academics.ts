import type { Gender } from '@/constants'
import type { PaginationParams } from './api'

/** A small { id, name } reference to another record. */
export interface Ref {
  id: string
  name: string
}

// ── Academic years ─────────────────────────────────────────

export interface AcademicYear {
  id: string
  name: string
  /** ISO date at UTC midnight */
  startDate: string
  endDate: string
  isCurrent: boolean
  classCount: number
}

export interface AcademicYearRequest {
  name: string
  /** YYYY-MM-DD */
  startDate: string
  endDate: string
  isCurrent?: boolean
}

// ── Grades: the classes a school offers (Nursery, LKG, 1 … 12) ──

export interface Grade {
  id: string
  name: string
  displayOrder: number
  /** Sections of this class across all years */
  classCount: number
}

export interface GradeRequest {
  name: string
  displayOrder?: number
}

// ── Subjects ───────────────────────────────────────────────

export interface Subject {
  id: string
  name: string
  code: string | null
  /** Sections that study it */
  classCount: number
}

export interface SubjectRequest {
  name: string
  code?: string | null
}

// ── Sections (e.g. 5-A) ────────────────────────────────────

export interface ClassSubject {
  /** Id of the subject-in-section entry (not the subject) */
  id: string
  subject: { id: string; name: string; code: string | null }
  teacher: Ref | null
}

export interface ClassSection {
  id: string
  /** Display name, e.g. "5-A" */
  name: string
  academicYearId: string
  section: string
  room: string | null
  grade: { id: string; name: string; displayOrder: number }
  classTeacher: Ref | null
  studentCount: number
  subjectCount: number
}

export interface ClassSectionDetail extends ClassSection {
  subjects: ClassSubject[]
}

export interface ListClassesParams {
  academicYearId?: string
  gradeId?: string
  /** Only sections where I am class teacher or take a subject */
  mine?: boolean
}

export interface CreateClassRequest {
  academicYearId?: string
  gradeId: string
  section?: string
  classTeacherId?: string | null
  room?: string | null
}

export type UpdateClassRequest = Partial<Pick<CreateClassRequest, 'section' | 'classTeacherId' | 'room'>>

export interface AddClassSubjectRequest {
  subjectId: string
  teacherId?: string | null
}

export interface CopySubjectsRequest {
  fromClassId: string
  withTeachers?: boolean
}

// ── Bell timings & timetable ───────────────────────────────

export interface Period {
  id: string
  name: string
  /** HH:mm */
  startTime: string
  endTime: string
  displayOrder: number
  /** Lunch / recess: no subject can be placed */
  isBreak: boolean
}

export interface PeriodRequest {
  name: string
  startTime: string
  endTime: string
  isBreak?: boolean
}

export type Weekday = 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT' | 'SUN'

export interface TimetableEntry {
  id: string
  day: Weekday
  periodId: string
  class: Ref
  subject: { id: string; name: string; code: string | null }
  teacher: Ref | null
  room: string | null
}

export interface SetSlotRequest {
  classId: string
  day: Weekday
  periodId: string
  subjectId: string
  room?: string | null
}

// ── Students & guardians ───────────────────────────────────

export type GuardianRelation = 'FATHER' | 'MOTHER' | 'GUARDIAN' | 'OTHER'
export type StudentStatus = 'ACTIVE' | 'LEFT' | 'PASSED_OUT'

export interface Guardian {
  id: string
  relation: GuardianRelation
  name: string
  mobile: string
  email: string | null
  occupation: string | null
  isPrimary: boolean
}

export type GuardianInput = Omit<Guardian, 'id'>

export interface Student {
  id: string
  admissionNo: string
  name: string
  gender: Gender
  dob: string | null
  bloodGroup: string | null
  photoUrl: string | null
  rollNo: number | null
  address: string | null
  previousSchool: string | null
  status: StudentStatus
  admissionDate: string
  class: { id: string; name: string; academicYearId: string }
  /** Primary guardian first */
  guardians: Guardian[]
}

export interface StudentRequest {
  admissionNo: string
  name: string
  gender: Gender
  dob?: string | null
  bloodGroup?: string | null
  classId: string
  rollNo?: number | null
  address?: string | null
  previousSchool?: string | null
  admissionDate?: string | null
  status?: StudentStatus
  guardians: GuardianInput[]
}

export interface ListStudentsParams extends PaginationParams {
  academicYearId?: string
  gradeId?: string
  classId?: string
  status?: StudentStatus
  search?: string
}
