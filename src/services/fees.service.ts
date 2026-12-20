import { API_ENDPOINTS } from '@/constants'
import type {
  CreateReceiptRequest,
  FeeCollections,
  FeeDue,
  FeeHead,
  FeeHeadRequest,
  FeeReceipt,
  FeeStructure,
  FeeStructureCell,
  FeeStudentHit,
  GenerateDuesRequest,
  GenerateDuesResult,
  OutstandingList,
  OutstandingParams,
  StudentFeeAccount,
  StudentFeeSetting,
  StudentFeeSummary,
  UpdateDueRequest,
} from '@/types'
import { apiClient } from './api-client'

const E = API_ENDPOINTS.FEES

/** Fees (school admins only). Amounts are paise. */
export const feesService = {
  heads: () => apiClient.get<FeeHead[]>(E.HEADS),
  createHead: (body: FeeHeadRequest) => apiClient.post<FeeHead, FeeHeadRequest>(E.HEADS, body),
  updateHead: (id: string, body: Partial<FeeHeadRequest>) => apiClient.patch<FeeHead>(E.HEAD(id), body),
  deleteHead: (id: string) => apiClient.delete(E.HEAD(id)),

  structure: (academicYearId: string) => apiClient.get<FeeStructure>(E.STRUCTURE, { params: { academicYearId } }),
  /** Saves the whole grid; cells left out are cleared */
  saveStructure: (academicYearId: string, cells: FeeStructureCell[]) =>
    apiClient.put<FeeStructure>(E.STRUCTURE, { academicYearId, cells }),

  searchStudents: (q: string) => apiClient.get<FeeStudentHit[]>(E.STUDENT_SEARCH, { params: { q } }),
  account: (studentId: string) => apiClient.get<StudentFeeAccount>(E.STUDENT_ACCOUNT(studentId)),
  summary: (studentId: string) => apiClient.get<StudentFeeSummary>(E.STUDENT_SUMMARY(studentId)),
  settings: (studentId: string) => apiClient.get<StudentFeeSetting[]>(E.STUDENT_SETTINGS(studentId)),
  saveSettings: (studentId: string, items: StudentFeeSetting[]) =>
    apiClient.put<StudentFeeSetting[]>(E.STUDENT_SETTINGS(studentId), { items }),

  generate: (body: GenerateDuesRequest) => apiClient.post<GenerateDuesResult, GenerateDuesRequest>(E.GENERATE, body),
  updateDue: (id: string, body: UpdateDueRequest) => apiClient.patch<FeeDue, UpdateDueRequest>(E.DUE(id), body),
  deleteDue: (id: string) => apiClient.delete(E.DUE(id)),

  outstanding: (params: OutstandingParams) => apiClient.get<OutstandingList>(E.OUTSTANDING, { params }),

  createReceipt: (body: CreateReceiptRequest) => apiClient.post<FeeReceipt, CreateReceiptRequest>(E.RECEIPTS, body),
  receipt: (id: string) => apiClient.get<FeeReceipt>(E.RECEIPT(id)),
  cancelReceipt: (id: string, reason: string) => apiClient.post<FeeReceipt>(E.RECEIPT_CANCEL(id), { reason }),
  collections: (from: string, to: string) => apiClient.get<FeeCollections>(E.COLLECTIONS, { params: { from, to } }),
}
