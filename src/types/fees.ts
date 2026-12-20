export type FeeSchedule = 'MONTHLY' | 'SELECTED_MONTHS' | 'ONE_TIME'
export type FeeDueStatus = 'UNPAID' | 'PARTIAL' | 'PAID' | 'WAIVED'
export type PaymentMode = 'CASH' | 'UPI' | 'CARD' | 'CHEQUE' | 'BANK_TRANSFER'

/** All amounts are in paise (₹1 = 100). */
export interface FeeHead {
  id: string
  name: string
  code: string
  schedule: FeeSchedule
  /** 1–12, for SELECTED_MONTHS */
  months: number[]
  dueDay: number
  optional: boolean
  active: boolean
  /** Has dues: can be turned off but not deleted */
  inUse: boolean
}

export interface FeeHeadRequest {
  name: string
  code: string
  schedule: FeeSchedule
  months?: number[]
  dueDay?: number
  optional?: boolean
  active?: boolean
}

export interface FeeStructureCell {
  gradeId: string
  feeHeadId: string
  amountPaise: number
}

export interface FeeStructure {
  academicYearId: string
  /** Only filled cells */
  cells: FeeStructureCell[]
}

export interface StudentFeeSetting {
  feeHeadId: string
  /** null = class amount, 0 = free */
  amountPaise: number | null
  note?: string | null
}

export interface GenerateDuesRequest {
  /** "YYYY-MM" */
  month: string
  gradeIds?: string[]
  preview?: boolean
}

export interface GenerateDuesResult {
  preview: boolean
  students: number
  dues: number
  totalPaise: number
  byHead: { name: string; dues: number; totalPaise: number }[]
  skipped: number
}

export interface FeeDue {
  id: string
  title: string
  dueDate: string
  amountPaise: number
  discountPaise: number
  paidPaise: number
  status: FeeDueStatus
  note: string | null
}

export type UpdateDueRequest =
  | { action: 'DISCOUNT'; discountPaise: number; note: string }
  | { action: 'WAIVE'; note: string }
  | { action: 'RESTORE' }

export interface FeeContact {
  name: string
  relation: string
  mobile: string
}

export interface OutstandingRow {
  id: string
  name: string
  admissionNo: string
  className: string
  rollNo: number | null
  duePaise: number
  overduePaise: number
  oldestDueDate: string
  guardian: FeeContact | null
}

export interface OutstandingParams {
  gradeId?: string
  classId?: string
  overdueOnly?: boolean
  search?: string
  page?: number
  limit?: number
}

export interface OutstandingList {
  data: OutstandingRow[]
  meta: { page: number; limit: number; total: number; totalPages: number }
  totals: { students: number; duePaise: number; overduePaise: number }
}

export interface FeeStudentHit {
  id: string
  name: string
  admissionNo: string
  className: string
  rollNo: number | null
  duePaise: number
}

export interface ReceiptRef {
  id: string
  receiptNo: string
  paidOn: string
  totalPaise: number
  mode: PaymentMode
  cancelled: boolean
}

export interface StudentFeeAccount {
  student: { id: string; name: string; admissionNo: string; className: string; rollNo: number | null; guardian: FeeContact | null }
  /** Unpaid and part-paid, oldest first */
  dues: FeeDue[]
  receipts: ReceiptRef[]
  paidThisYearPaise: number
}

export interface StudentFeeSummary {
  duePaise: number
  overduePaise: number
  paidPaise: number
}

export interface CreateReceiptRequest {
  studentId: string
  mode: PaymentMode
  reference?: string | null
  /** "YYYY-MM-DD" */
  paidOn: string
  note?: string | null
  /** New UUID per receipt; a repeat returns the first receipt */
  idempotencyKey: string
  lines: { dueId: string; amountPaise: number }[]
}

export interface FeeReceipt {
  id: string
  receiptNo: string
  paidOn: string
  mode: PaymentMode
  reference: string | null
  note: string | null
  totalPaise: number
  student: { name: string; admissionNo: string; className: string; rollNo: number | null }
  lines: { title: string; amountPaise: number }[]
  collectedBy: string | null
  createdAt: string
  cancelled: { at: string; by: string | null; reason: string } | null
}

export interface FeeCollections {
  totalPaise: number
  count: number
  byMode: { mode: PaymentMode; totalPaise: number; count: number }[]
  byDay: { date: string; totalPaise: number; count: number }[]
  receipts: {
    id: string
    receiptNo: string
    paidOn: string
    studentName: string
    className: string
    mode: PaymentMode
    totalPaise: number
    collectedBy: string | null
    cancelled: boolean
  }[]
}
