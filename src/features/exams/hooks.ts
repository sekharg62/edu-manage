import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/constants'
import { examService, markSheetService } from '@/services'
import type { CreateExamRequest, GradeBand, ListExamsParams, MarkInput, MarkSheet, PaperInput, UpdateExamRequest } from '@/types'

const K = QUERY_KEYS

export const useExams = (params: ListExamsParams = {}) =>
  useQuery({ queryKey: K.EXAM_LIST(params), queryFn: () => examService.list(params), placeholderData: keepPreviousData })

export const useExam = (id: string | undefined) =>
  useQuery({ queryKey: K.EXAM(id ?? ''), queryFn: () => examService.get(id!), enabled: !!id })

export const useExamProgress = (id: string | undefined, enabled = true) =>
  useQuery({ queryKey: K.EXAM_PROGRESS(id ?? ''), queryFn: () => examService.progress(id!), enabled: !!id && enabled })

export const useSectionResult = (examId: string | undefined, classId: string | undefined) =>
  useQuery({
    queryKey: K.EXAM_SECTION(examId ?? '', classId ?? ''),
    queryFn: () => examService.section(examId!, classId!),
    enabled: !!examId && !!classId,
    placeholderData: keepPreviousData,
  })

export const useTestOptions = (enabled = true) =>
  useQuery({ queryKey: K.EXAM_TEST_OPTIONS, queryFn: examService.testOptions, enabled, staleTime: 5 * 60_000 })

export const useMySheets = () => useQuery({ queryKey: K.MARK_SHEETS_MINE, queryFn: markSheetService.mine })

export const useMarkSheet = (id: string | undefined) =>
  useQuery({ queryKey: K.MARK_SHEET(id ?? ''), queryFn: () => markSheetService.get(id!), enabled: !!id })

export const useGradeBands = () => useQuery({ queryKey: K.GRADE_BANDS, queryFn: examService.gradeBands, staleTime: 10 * 60_000 })

export const useStudentResults = (studentId: string | undefined) =>
  useQuery({ queryKey: K.STUDENT_RESULTS(studentId ?? ''), queryFn: () => examService.studentResults(studentId!), enabled: !!studentId })

/** Exam-level changes. Everything under ['exams'] is marked stale; only what's on screen reloads. */
export function useExamMutations() {
  const qc = useQueryClient()
  const onSuccess = () => qc.invalidateQueries({ queryKey: K.EXAMS })
  // Exam dates go on the school calendar
  const withCalendar = () => Promise.all([onSuccess(), qc.invalidateQueries({ queryKey: K.CALENDAR })])
  return {
    create: useMutation({ mutationFn: (b: CreateExamRequest) => examService.create(b), onSuccess }),
    update: useMutation({
      mutationFn: ({ id, body }: { id: string; body: UpdateExamRequest }) => examService.update(id, body),
      onSuccess: withCalendar,
    }),
    remove: useMutation({ mutationFn: (id: string) => examService.remove(id), onSuccess: withCalendar }),
    savePapers: useMutation({
      mutationFn: ({ id, papers }: { id: string; papers: PaperInput[] }) => examService.savePapers(id, papers),
      onSuccess,
    }),
    open: useMutation({ mutationFn: (id: string) => examService.open(id), onSuccess: withCalendar }),
    publish: useMutation({ mutationFn: (id: string) => examService.publish(id), onSuccess }),
    unpublish: useMutation({ mutationFn: (id: string) => examService.unpublish(id), onSuccess }),
    saveBands: useMutation({ mutationFn: (bands: GradeBand[]) => examService.saveGradeBands(bands), onSuccess }),
  }
}

/** Marks entry and review. A changed sheet is written into the cache; summaries reload when shown. */
export function useSheetMutations(sheetId: string) {
  const qc = useQueryClient()
  const put = (sheet: MarkSheet) => {
    qc.setQueryData(K.MARK_SHEET(sheetId), sheet)
    return qc.invalidateQueries({ queryKey: K.EXAMS, predicate: (q) => !(q.queryKey[1] === 'sheets' && q.queryKey[2] === sheetId) })
  }
  return {
    /** Reloads the sheet (after saving marks) so the saved values become the baseline. */
    refetchSheet: () => qc.refetchQueries({ queryKey: K.MARK_SHEET(sheetId), exact: true }),
    save: useMutation({
      mutationFn: (marks: MarkInput[]) => markSheetService.saveMarks(sheetId, marks),
      // The sheet itself is reloaded by refetchSheet(); everything else reloads when next shown
      onSuccess: () =>
        qc.invalidateQueries({ queryKey: K.EXAMS, predicate: (q) => !(q.queryKey[1] === 'sheets' && q.queryKey[2] === sheetId) }),
    }),
    submit: useMutation({ mutationFn: () => markSheetService.submit(sheetId), onSuccess: put }),
    approve: useMutation({ mutationFn: () => markSheetService.approve(sheetId), onSuccess: put }),
    sendBack: useMutation({ mutationFn: (note: string) => markSheetService.sendBack(sheetId, note), onSuccess: put }),
  }
}

/** Review actions on a whole section. */
export function useSectionMutations(examId: string, classId: string) {
  const qc = useQueryClient()
  const onSuccess = () => qc.invalidateQueries({ queryKey: K.EXAMS })
  return {
    approveAll: useMutation({ mutationFn: () => examService.approveAll(examId, classId), onSuccess }),
    saveRemarks: useMutation({
      mutationFn: (remarks: { studentId: string; remark: string | null }[]) => examService.saveRemarks(examId, classId, remarks),
      onSuccess,
    }),
  }
}
