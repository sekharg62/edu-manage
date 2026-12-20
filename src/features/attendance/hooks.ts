import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/constants'
import { attendanceService } from '@/services'
import type { AttendanceRegister, SaveRegisterRequest } from '@/types'

const K = QUERY_KEYS

export function useRegister(classId: string | null, date: string) {
  return useQuery({
    queryKey: K.ATTENDANCE_REGISTER(classId ?? '', date),
    queryFn: () => attendanceService.register(classId!, date),
    enabled: !!classId && !!date,
  })
}

/**
 * Saves a register. The saved register is written straight into the cache (no refetch);
 * day and month summaries are marked stale so they reload only when next shown.
 */
export function useSaveRegister() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: SaveRegisterRequest) => attendanceService.save(body),
    onSuccess: (session, body) => {
      const byId = new Map(body.entries.map((e) => [e.studentId, e]))
      qc.setQueryData<AttendanceRegister>(K.ATTENDANCE_REGISTER(body.classId, body.date), (old) =>
        old && {
          ...old,
          session,
          students: old.students.map((s) => {
            const e = byId.get(s.id)
            return e ? { ...s, status: e.status, remark: e.remark ?? null } : s
          }),
        },
      )
      void qc.invalidateQueries({
        queryKey: K.ATTENDANCE,
        predicate: (q) => q.queryKey[1] !== 'register',
        refetchType: 'active',
      })
    },
  })
}

export function useAttendanceDay(date: string, enabled = true) {
  return useQuery({ queryKey: K.ATTENDANCE_DAY(date), queryFn: () => attendanceService.day(date), enabled, placeholderData: keepPreviousData })
}

export function useClassMonth(classId: string | null, month: string) {
  return useQuery({
    queryKey: K.ATTENDANCE_CLASS_MONTH(classId ?? '', month),
    queryFn: () => attendanceService.classMonth(classId!, month),
    enabled: !!classId,
    placeholderData: keepPreviousData,
  })
}

export function useStudentMonth(studentId: string | undefined, month: string) {
  return useQuery({
    queryKey: K.ATTENDANCE_STUDENT_MONTH(studentId ?? '', month),
    queryFn: () => attendanceService.studentMonth(studentId!, month),
    enabled: !!studentId,
    placeholderData: keepPreviousData,
  })
}
