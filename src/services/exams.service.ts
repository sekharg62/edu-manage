import { API_ENDPOINTS } from '@/constants'
import type {
  CreateExamRequest,
  ExamDetail,
  ExamProgress,
  ExamSummary,
  FileFormat,
  GradeBand,
  GradeBands,
  ListExamsParams,
  MarkInput,
  MarkSheet,
  MySheets,
  PaperInput,
  SectionResult,
  StudentExamResult,
  TestOption,
  UpdateExamRequest,
  UploadPreview,
} from '@/types'
import { apiClient } from './api-client'

const E = API_ENDPOINTS.EXAMS
const M = API_ENDPOINTS.MARK_SHEETS

/** Exams, class tests, marks entry and results. */
export const examService = {
  list: (params: ListExamsParams = {}) => apiClient.get<ExamSummary[]>(E.ROOT, { params }),
  get: (id: string) => apiClient.get<ExamDetail>(E.BY_ID(id)),
  testOptions: () => apiClient.get<TestOption[]>(E.TEST_OPTIONS),
  create: (body: CreateExamRequest) => apiClient.post<ExamDetail, CreateExamRequest>(E.ROOT, body),
  update: (id: string, body: UpdateExamRequest) => apiClient.patch<ExamDetail, UpdateExamRequest>(E.BY_ID(id), body),
  remove: (id: string) => apiClient.delete(E.BY_ID(id)),
  savePapers: (id: string, papers: PaperInput[]) => apiClient.put<ExamDetail>(E.PAPERS(id), { papers }),
  open: (id: string) => apiClient.post<ExamDetail>(E.OPEN(id)),
  publish: (id: string) => apiClient.post<ExamDetail>(E.PUBLISH(id)),
  unpublish: (id: string) => apiClient.post<ExamDetail>(E.UNPUBLISH(id)),
  progress: (id: string) => apiClient.get<ExamProgress>(E.PROGRESS(id)),
  section: (id: string, classId: string) => apiClient.get<SectionResult>(E.SECTION(id, classId)),
  saveRemarks: (id: string, classId: string, remarks: { studentId: string; remark: string | null }[]) =>
    apiClient.put<{ saved: number }>(E.REMARKS(id, classId), { remarks }),
  approveAll: (id: string, classId: string) => apiClient.post<{ approved: number }>(E.APPROVE_ALL(id, classId)),
  /** Saves the results file (.xlsx or .csv) for one section, one class or the whole exam */
  export: (id: string, format: FileFormat, scope: { classId?: string; gradeId?: string } = {}) =>
    // Send only the ids: the scope objects in the UI also carry a display label the API doesn't accept
    apiClient.download(E.EXPORT(id), { format, classId: scope.classId, gradeId: scope.gradeId }),
  gradeBands: () => apiClient.get<GradeBands>(E.GRADE_BANDS),
  saveGradeBands: (bands: GradeBand[]) => apiClient.put<GradeBands>(E.GRADE_BANDS, { bands }),
  studentResults: (studentId: string) => apiClient.get<StudentExamResult[]>(E.STUDENT_RESULTS(studentId)),
}

export const markSheetService = {
  mine: () => apiClient.get<MySheets>(M.MINE),
  get: (id: string) => apiClient.get<MarkSheet>(M.BY_ID(id)),
  saveMarks: (id: string, marks: MarkInput[]) => apiClient.put<{ saved: number }>(M.MARKS(id), { marks }),
  submit: (id: string) => apiClient.post<MarkSheet>(M.SUBMIT(id)),
  approve: (id: string) => apiClient.post<MarkSheet>(M.APPROVE(id)),
  sendBack: (id: string, note: string) => apiClient.post<MarkSheet>(M.SEND_BACK(id), { note }),
  template: (id: string, format: FileFormat) => apiClient.download(M.TEMPLATE(id), { format }),
  /** Checks a filled template; saves nothing */
  upload: (id: string, file: File) => apiClient.upload<UploadPreview>(M.UPLOAD(id), file),
}
