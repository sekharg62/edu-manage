import { keepPreviousData, type QueryKey, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/constants'
import {
  ApiError,
  academicYearService,
  classService,
  gradeService,
  periodService,
  studentService,
  subjectService,
  teacherService,
  timetableService,
} from '@/services'
import type {
  AcademicYearRequest,
  AddClassSubjectRequest,
  CopySubjectsRequest,
  CreateClassRequest,
  GradeRequest,
  ListClassesParams,
  ListStudentsParams,
  PeriodRequest,
  SetSlotRequest,
  StudentRequest,
  SubjectRequest,
  UpdateClassRequest,
} from '@/types'

const K = QUERY_KEYS

/** Mutation that refreshes the given caches on success. */
function useMutationWithRefresh<TArgs, TResult>(fn: (args: TArgs) => Promise<TResult>, refresh: QueryKey[]) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => Promise.all(refresh.map((queryKey) => queryClient.invalidateQueries({ queryKey }))),
  })
}

/**
 * Adds items one by one, in order, with the single-create API.
 * Stops at the first failure and reports how many were added; lists are refreshed either way.
 */
function useCreateInOrder<T>(create: (body: T) => Promise<unknown>, refresh: QueryKey[]) {
  return useMutationWithRefresh(async (list: T[]) => {
    let added = 0
    for (const body of list) {
      try {
        await create(body)
        added++
      } catch (error) {
        return { added, error }
      }
    }
    return { added, error: null as unknown }
  }, refresh)
}

// ── Academic years ─────────────────────────────────────────

export const useAcademicYears = () => useQuery({ queryKey: K.ACADEMIC_YEARS, queryFn: academicYearService.list })

/** The current year, or null when the school hasn't set one up (404). */
export function useCurrentAcademicYear() {
  return useQuery({
    queryKey: K.CURRENT_ACADEMIC_YEAR,
    queryFn: () =>
      academicYearService.current().catch((error: unknown) => {
        if (ApiError.from(error).isNotFound) return null
        throw error
      }),
  })
}

export function useAcademicYearMutations() {
  const refresh = [K.ACADEMIC_YEARS, K.CLASSES, K.STUDENTS, K.TIMETABLE]
  return {
    create: useMutationWithRefresh((b: AcademicYearRequest) => academicYearService.create(b), refresh),
    createInOrder: useCreateInOrder((b: AcademicYearRequest) => academicYearService.create(b), refresh),
    update: useMutationWithRefresh(
      ({ id, body }: { id: string; body: Partial<AcademicYearRequest> }) => academicYearService.update(id, body),
      refresh,
    ),
    remove: useMutationWithRefresh((id: string) => academicYearService.remove(id), refresh),
  }
}

// ── Grades (classes offered) ───────────────────────────────

export const useGrades = () => useQuery({ queryKey: K.GRADES, queryFn: gradeService.list })

export function useGradeMutations() {
  const refresh = [K.GRADES, K.CLASSES, K.STUDENTS]
  return {
    create: useMutationWithRefresh((b: GradeRequest) => gradeService.create(b), refresh),
    createInOrder: useCreateInOrder((b: GradeRequest) => gradeService.create(b), refresh),
    update: useMutationWithRefresh(({ id, body }: { id: string; body: Partial<GradeRequest> }) => gradeService.update(id, body), refresh),
    reorder: useMutationWithRefresh((ids: string[]) => gradeService.reorder(ids), refresh),
    remove: useMutationWithRefresh((id: string) => gradeService.remove(id), refresh),
  }
}

// ── Subjects ───────────────────────────────────────────────

export const useSubjects = () => useQuery({ queryKey: K.SUBJECTS, queryFn: subjectService.list })

export function useSubjectMutations() {
  const refresh = [K.SUBJECTS, K.CLASSES, K.TIMETABLE]
  return {
    create: useMutationWithRefresh((b: SubjectRequest) => subjectService.create(b), refresh),
    update: useMutationWithRefresh(({ id, body }: { id: string; body: Partial<SubjectRequest> }) => subjectService.update(id, body), refresh),
    remove: useMutationWithRefresh((id: string) => subjectService.remove(id), refresh),
  }
}

// ── Periods (bell timings) ─────────────────────────────────

export const usePeriods = () => useQuery({ queryKey: K.PERIODS, queryFn: periodService.list })

export function usePeriodMutations() {
  const refresh = [K.PERIODS, K.TIMETABLE]
  return {
    create: useMutationWithRefresh((b: PeriodRequest) => periodService.create(b), refresh),
    createInOrder: useCreateInOrder((b: PeriodRequest) => periodService.create(b), refresh),
    update: useMutationWithRefresh(({ id, body }: { id: string; body: Partial<PeriodRequest> }) => periodService.update(id, body), refresh),
    remove: useMutationWithRefresh((id: string) => periodService.remove(id), refresh),
  }
}

// ── Sections ───────────────────────────────────────────────

export function useClasses(params: ListClassesParams = {}, enabled = true) {
  return useQuery({ queryKey: K.CLASS_LIST(params), queryFn: () => classService.list(params), enabled })
}

export function useClass(id: string | undefined) {
  return useQuery({ queryKey: K.CLASS_DETAIL(id ?? ''), queryFn: () => classService.getById(id!), enabled: !!id })
}

export function useClassMutations() {
  const refresh = [K.CLASSES, K.GRADES, K.SUBJECTS, K.STUDENTS, K.TIMETABLE, K.ATTENDANCE]
  return {
    create: useMutationWithRefresh((b: CreateClassRequest) => classService.create(b), refresh),
    update: useMutationWithRefresh(({ id, body }: { id: string; body: UpdateClassRequest }) => classService.update(id, body), refresh),
    remove: useMutationWithRefresh((id: string) => classService.remove(id), refresh),
    addSubject: useMutationWithRefresh(
      ({ classId, body }: { classId: string; body: AddClassSubjectRequest }) => classService.addSubject(classId, body),
      refresh,
    ),
    setSubjectTeacher: useMutationWithRefresh(
      ({ classId, entryId, teacherId }: { classId: string; entryId: string; teacherId: string | null }) =>
        classService.setSubjectTeacher(classId, entryId, teacherId),
      refresh,
    ),
    removeSubject: useMutationWithRefresh(
      ({ classId, entryId }: { classId: string; entryId: string }) => classService.removeSubject(classId, entryId),
      refresh,
    ),
    copySubjects: useMutationWithRefresh(
      ({ classId, body }: { classId: string; body: CopySubjectsRequest }) => classService.copySubjects(classId, body),
      refresh,
    ),
  }
}

// ── Students ───────────────────────────────────────────────

export function useStudents(params: ListStudentsParams, enabled = true) {
  return useQuery({
    queryKey: K.STUDENT_LIST(params),
    queryFn: () => studentService.list(params),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function useStudentMutations() {
  const refresh = [K.STUDENTS, K.CLASSES, K.ATTENDANCE]
  return {
    create: useMutationWithRefresh((b: StudentRequest) => studentService.create(b), refresh),
    update: useMutationWithRefresh(({ id, body }: { id: string; body: Partial<StudentRequest> }) => studentService.update(id, body), refresh),
    remove: useMutationWithRefresh((id: string) => studentService.remove(id), refresh),
  }
}

// ── Timetable ──────────────────────────────────────────────

export function useClassTimetable(classId: string | undefined) {
  return useQuery({
    queryKey: K.CLASS_TIMETABLE(classId ?? ''),
    queryFn: () => timetableService.forClass(classId!),
    enabled: !!classId,
  })
}

/** Every section's week: powers the whole-school view and the "teacher's / section's week" panels. */
export const useSchoolTimetable = () => useQuery({ queryKey: K.SCHOOL_TIMETABLE, queryFn: timetableService.forSchool })

export function useTeacherTimetable(teacherId: string | 'me' | undefined) {
  return useQuery({
    queryKey: teacherId === 'me' ? K.MY_TIMETABLE : K.TEACHER_TIMETABLE(teacherId ?? ''),
    queryFn: () => (teacherId === 'me' ? timetableService.mine() : timetableService.forTeacher(teacherId!)),
    enabled: !!teacherId,
  })
}

export function useTimetableMutations() {
  const refresh = [K.TIMETABLE]
  return {
    setSlot: useMutationWithRefresh((b: SetSlotRequest) => timetableService.setSlot(b), refresh),
    clearSlot: useMutationWithRefresh((id: string) => timetableService.clearSlot(id), refresh),
  }
}

// ── Teachers, for pickers (admins only) ────────────────────

/** Every teacher of the school, for "choose a teacher" dropdowns. */
export function useTeacherOptions(enabled = true) {
  return useQuery({
    queryKey: [...K.TEACHERS, 'options'],
    queryFn: () => teacherService.list({ limit: 100 }).then((r) => r.data.map((t) => ({ id: t.id, name: t.name }))),
    enabled,
    staleTime: 60_000,
  })
}
