import { API_ENDPOINTS } from '@/constants'
import type {
  AcademicYear,
  AcademicYearRequest,
  AddClassSubjectRequest,
  ClassSection,
  ClassSectionDetail,
  ClassSubject,
  CopySubjectsRequest,
  CreateClassRequest,
  Grade,
  GradeRequest,
  ListClassesParams,
  ListStudentsParams,
  Paginated,
  Period,
  PeriodRequest,
  SetSlotRequest,
  Student,
  StudentRequest,
  Subject,
  SubjectRequest,
  TimetableEntry,
  UpdateClassRequest,
} from '@/types'
import { apiClient } from './api-client'

const E = API_ENDPOINTS

/** Academic years. Everyone can read; only admins change. */
export const academicYearService = {
  list: () => apiClient.get<AcademicYear[]>(E.ACADEMIC_YEARS.ROOT),
  current: () => apiClient.get<AcademicYear>(E.ACADEMIC_YEARS.CURRENT),
  create: (body: AcademicYearRequest) => apiClient.post<AcademicYear, AcademicYearRequest>(E.ACADEMIC_YEARS.ROOT, body),
  update: (id: string, body: Partial<AcademicYearRequest>) =>
    apiClient.patch<AcademicYear, Partial<AcademicYearRequest>>(E.ACADEMIC_YEARS.BY_ID(id), body),
  remove: (id: string) => apiClient.delete(E.ACADEMIC_YEARS.BY_ID(id)),
}

/** The classes a school offers (Nursery … 12). Called "grades" in the API. */
export const gradeService = {
  list: () => apiClient.get<Grade[]>(E.GRADES.ROOT),
  create: (body: GradeRequest) => apiClient.post<Grade, GradeRequest>(E.GRADES.ROOT, body),
  update: (id: string, body: Partial<GradeRequest>) => apiClient.patch<Grade, Partial<GradeRequest>>(E.GRADES.BY_ID(id), body),
  reorder: (ids: string[]) => apiClient.put<Grade[], { ids: string[] }>(E.GRADES.ORDER, { ids }),
  remove: (id: string) => apiClient.delete(E.GRADES.BY_ID(id)),
}

export const subjectService = {
  list: () => apiClient.get<Subject[]>(E.SUBJECTS.ROOT),
  create: (body: SubjectRequest) => apiClient.post<Subject, SubjectRequest>(E.SUBJECTS.ROOT, body),
  update: (id: string, body: Partial<SubjectRequest>) =>
    apiClient.patch<Subject, Partial<SubjectRequest>>(E.SUBJECTS.BY_ID(id), body),
  remove: (id: string) => apiClient.delete(E.SUBJECTS.BY_ID(id)),
}

/** Sections (5-A), their class teacher and subject teachers. */
export const classService = {
  list: (params?: ListClassesParams) => apiClient.get<ClassSection[]>(E.CLASSES.ROOT, { params }),
  getById: (id: string) => apiClient.get<ClassSectionDetail>(E.CLASSES.BY_ID(id)),
  create: (body: CreateClassRequest) => apiClient.post<ClassSectionDetail, CreateClassRequest>(E.CLASSES.ROOT, body),
  update: (id: string, body: UpdateClassRequest) =>
    apiClient.patch<ClassSectionDetail, UpdateClassRequest>(E.CLASSES.BY_ID(id), body),
  remove: (id: string) => apiClient.delete(E.CLASSES.BY_ID(id)),

  addSubject: (id: string, body: AddClassSubjectRequest) =>
    apiClient.post<ClassSubject, AddClassSubjectRequest>(E.CLASSES.SUBJECTS(id), body),
  setSubjectTeacher: (id: string, entryId: string, teacherId: string | null) =>
    apiClient.patch<ClassSubject, { teacherId: string | null }>(E.CLASSES.SUBJECT(id, entryId), { teacherId }),
  removeSubject: (id: string, entryId: string) => apiClient.delete(E.CLASSES.SUBJECT(id, entryId)),
  copySubjects: (id: string, body: CopySubjectsRequest) =>
    apiClient.post<ClassSectionDetail, CopySubjectsRequest>(E.CLASSES.COPY_SUBJECTS(id), body),
}

/** Students with their guardians. Sending `guardians` on update replaces the whole list. */
export const studentService = {
  list: (params?: ListStudentsParams) => apiClient.get<Paginated<Student>>(E.STUDENTS.ROOT, { params }),
  getById: (id: string) => apiClient.get<Student>(E.STUDENTS.BY_ID(id)),
  create: (body: StudentRequest) => apiClient.post<Student, StudentRequest>(E.STUDENTS.ROOT, body),
  update: (id: string, body: Partial<StudentRequest>) =>
    apiClient.patch<Student, Partial<StudentRequest>>(E.STUDENTS.BY_ID(id), body),
  remove: (id: string) => apiClient.delete(E.STUDENTS.BY_ID(id)),
}

/** Bell timings. */
export const periodService = {
  list: () => apiClient.get<Period[]>(E.PERIODS.ROOT),
  create: (body: PeriodRequest) => apiClient.post<Period, PeriodRequest>(E.PERIODS.ROOT, body),
  update: (id: string, body: Partial<PeriodRequest>) =>
    apiClient.patch<Period, Partial<PeriodRequest>>(E.PERIODS.BY_ID(id), body),
  remove: (id: string) => apiClient.delete(E.PERIODS.BY_ID(id)),
}

export const timetableService = {
  forClass: (classId: string) => apiClient.get<TimetableEntry[]>(E.TIMETABLE.ROOT, { params: { classId } }),
  mine: () => apiClient.get<TimetableEntry[]>(E.TIMETABLE.ME),
  /** Every section's week (current year) */
  forSchool: () => apiClient.get<TimetableEntry[]>(E.TIMETABLE.SCHOOL),
  forTeacher: (teacherId: string) => apiClient.get<TimetableEntry[]>(E.TIMETABLE.TEACHER(teacherId)),
  setSlot: (body: SetSlotRequest) => apiClient.put<TimetableEntry, SetSlotRequest>(E.TIMETABLE.SLOTS, body),
  clearSlot: (id: string) => apiClient.delete(E.TIMETABLE.SLOT(id)),
}
