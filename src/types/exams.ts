export type ExamKind = 'SCHOOL_EXAM' | 'CLASS_TEST'
export type ExamStatus = 'DRAFT' | 'OPEN' | 'PUBLISHED'
export type MarkSheetStatus = 'DRAFT' | 'SUBMITTED' | 'SENT_BACK' | 'APPROVED'
export type ResultStatus = 'PASS' | 'FAIL'

type Person = { id: string; name: string }

export type SheetCounts = Record<MarkSheetStatus, number> & { total: number }

export interface ExamSummary {
  id: string
  academicYearId: string
  name: string
  kind: ExamKind
  status: ExamStatus
  countsInResult: boolean
  passPercent: number
  startDate: string | null
  endDate: string | null
  publishedAt: string | null
  createdBy: Person | null
  canManage: boolean
  /** Class tests: the subject */
  subjects: string[]
  progress: SheetCounts
}

export interface ExamPaper {
  id: string
  grade: { id: string; name: string }
  subject: { id: string; name: string }
  theoryMax: number
  practicalMax: number | null
  date: string | null
  sections: number
  hasMarks: boolean
}

export interface ExamDetail extends ExamSummary {
  papers: ExamPaper[]
}

export interface ExamProgress {
  subjects: { id: string; name: string }[]
  sections: {
    classId: string
    name: string
    classTeacher: Person | null
    students: number
    sheets: { id: string; subjectId: string; status: MarkSheetStatus; note: string | null; teacher: Person | null; entered: number }[]
  }[]
}

export interface TestOption {
  subject: { id: string; name: string }
  class: { id: string; name: string; gradeId: string }
}

export interface ListExamsParams {
  academicYearId?: string
  kind?: ExamKind
  status?: ExamStatus
}

export interface CreateExamRequest {
  kind: ExamKind
  name: string
  startDate?: string | null
  endDate?: string | null
  passPercent?: number
  countsInResult?: boolean
  subjectId?: string
  classIds?: string[]
  theoryMax?: number
  practicalMax?: number | null
}

export type UpdateExamRequest = Partial<Omit<CreateExamRequest, 'kind' | 'subjectId' | 'classIds'>>

export interface PaperInput {
  gradeId: string
  subjectId: string
  theoryMax: number
  practicalMax: number | null
  date: string | null
}

export interface SheetListItem {
  id: string
  status: MarkSheetStatus
  note: string | null
  exam: { id: string; name: string; kind: ExamKind; status: ExamStatus; startDate: string | null }
  class: { id: string; name: string }
  subject: { id: string; name: string }
  paperDate: string | null
  entered: number
  students: number
  updatedAt: string
}

export interface ReviewListItem {
  exam: { id: string; name: string; kind: ExamKind; status: ExamStatus }
  class: { id: string; name: string }
  counts: SheetCounts
}

export interface MySheets {
  entry: SheetListItem[]
  review: ReviewListItem[]
}

export interface SheetStudent {
  id: string
  rollNo: number | null
  name: string
  admissionNo: string
  theory: number | null
  practical: number | null
  isAbsent: boolean
}

export interface MarkSheet {
  id: string
  status: MarkSheetStatus
  note: string | null
  exam: { id: string; name: string; kind: ExamKind; status: ExamStatus; passPercent: number }
  class: { id: string; name: string }
  subject: { id: string; name: string }
  paper: { theoryMax: number; practicalMax: number | null; date: string | null }
  teacher: Person | null
  classTeacher: Person | null
  submittedBy: Person | null
  submittedAt: string | null
  reviewedBy: Person | null
  reviewedAt: string | null
  canEdit: boolean
  canReview: boolean
  students: SheetStudent[]
}

export interface MarkInput {
  studentId: string
  theory: number | null
  practical: number | null
  isAbsent: boolean
}

export interface UploadPreview {
  rows: {
    row: number
    admissionNo: string | null
    rollNo: number | null
    name: string | null
    studentId: string | null
    theory: number | null
    practical: number | null
    isAbsent: boolean
    blank: boolean
    errors: string[]
  }[]
  missing: { id: string; rollNo: number | null; name: string }[]
  fileErrors: string[]
}

export interface GradeBand {
  label: string
  minPercent: number
}

export interface GradeBands {
  bands: GradeBand[]
  isDefault: boolean
}

export interface SectionResult {
  exam: { id: string; name: string; kind: ExamKind; status: ExamStatus; passPercent: number; countsInResult: boolean }
  class: { id: string; name: string; gradeId: string; classTeacher: Person | null }
  canReview: boolean
  bands: GradeBand[]
  subjects: {
    sheetId: string
    subjectId: string
    name: string
    theoryMax: number
    practicalMax: number | null
    max: number
    status: MarkSheetStatus
    note: string | null
    teacher: Person | null
  }[]
  students: {
    id: string
    rollNo: number | null
    name: string
    admissionNo: string
    marks: ({ theory: number | null; practical: number | null; isAbsent: boolean; total: number | null; grade: string | null } | null)[]
    total: number
    max: number
    percent: number | null
    grade: string | null
    result: ResultStatus | null
    rank: number | null
    remark: string | null
  }[]
  summary: { students: number; complete: number; passed: number; failed: number; average: number | null; highest: number | null }
}

export interface StudentExamResult {
  exam: { id: string; name: string; kind: ExamKind; countsInResult: boolean; startDate: string | null; publishedAt: string | null }
  class: { id: string; name: string }
  subjects: { name: string; total: number | null; max: number; grade: string | null; isAbsent: boolean }[]
  total: number
  max: number
  percent: number | null
  grade: string | null
  result: ResultStatus | null
  rank: number | null
  outOf: number
  remark: string | null
}

export type FileFormat = 'xlsx' | 'csv'
