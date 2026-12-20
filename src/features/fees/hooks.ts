import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/constants'
import { feesService } from '@/services'
import type {
  CreateReceiptRequest,
  FeeHeadRequest,
  FeeStructureCell,
  GenerateDuesRequest,
  OutstandingParams,
  StudentFeeSetting,
  UpdateDueRequest,
} from '@/types'

const K = QUERY_KEYS

/**
 * Anything that moves money or changes dues makes every fee screen stale.
 * Only screens on view refetch; the rest reload when next opened.
 */
function useInvalidateFees() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: K.FEES, refetchType: 'active' })
}

// ── Setup ─────────────────────────────────────────────────

export const useFeeHeads = (enabled = true) => useQuery({ queryKey: K.FEE_HEADS, queryFn: feesService.heads, enabled })

export function useFeeHeadMutations() {
  const invalidate = useInvalidateFees()
  const opts = { onSuccess: invalidate }
  return {
    create: useMutation({ mutationFn: (b: FeeHeadRequest) => feesService.createHead(b), ...opts }),
    update: useMutation({ mutationFn: ({ id, body }: { id: string; body: Partial<FeeHeadRequest> }) => feesService.updateHead(id, body), ...opts }),
    remove: useMutation({ mutationFn: (id: string) => feesService.deleteHead(id), ...opts }),
  }
}

export function useFeeStructure(yearId: string | undefined) {
  return useQuery({ queryKey: K.FEE_STRUCTURE(yearId ?? ''), queryFn: () => feesService.structure(yearId!), enabled: !!yearId })
}

export function useSaveFeeStructure() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ yearId, cells }: { yearId: string; cells: FeeStructureCell[] }) => feesService.saveStructure(yearId, cells),
    onSuccess: (data, { yearId }) => qc.setQueryData(K.FEE_STRUCTURE(yearId), data),
  })
}

export function useGenerateDues() {
  const invalidate = useInvalidateFees()
  return useMutation({
    mutationFn: (b: GenerateDuesRequest) => feesService.generate(b),
    onSuccess: (r) => {
      if (!r.preview) void invalidate()
    },
  })
}

// ── Student ───────────────────────────────────────────────

export function useFeeStudentSearch(q: string) {
  const term = q.trim()
  return useQuery({
    queryKey: K.FEE_STUDENT_SEARCH(term),
    queryFn: () => feesService.searchStudents(term),
    enabled: term.length >= 2,
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  })
}

export function useFeeAccount(studentId: string | null) {
  return useQuery({ queryKey: K.FEE_ACCOUNT(studentId ?? ''), queryFn: () => feesService.account(studentId!), enabled: !!studentId })
}

export function useFeeSummary(studentId: string | undefined, enabled = true) {
  return useQuery({ queryKey: K.FEE_SUMMARY(studentId ?? ''), queryFn: () => feesService.summary(studentId!), enabled: !!studentId && enabled })
}

export function useStudentFeeSettings(studentId: string | null, enabled = true) {
  return useQuery({ queryKey: K.FEE_SETTINGS(studentId ?? ''), queryFn: () => feesService.settings(studentId!), enabled: !!studentId && enabled })
}

export function useSaveStudentFeeSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ studentId, items }: { studentId: string; items: StudentFeeSetting[] }) => feesService.saveSettings(studentId, items),
    onSuccess: (data, { studentId }) => qc.setQueryData(K.FEE_SETTINGS(studentId), data),
  })
}

export function useDueMutations() {
  const invalidate = useInvalidateFees()
  return {
    update: useMutation({ mutationFn: ({ id, body }: { id: string; body: UpdateDueRequest }) => feesService.updateDue(id, body), onSuccess: invalidate }),
    remove: useMutation({ mutationFn: (id: string) => feesService.deleteDue(id), onSuccess: invalidate }),
  }
}

// ── Money ─────────────────────────────────────────────────

export function useCreateReceipt() {
  const qc = useQueryClient()
  const invalidate = useInvalidateFees()
  return useMutation({
    mutationFn: (b: CreateReceiptRequest) => feesService.createReceipt(b),
    onSuccess: (receipt) => {
      // The receipt page opens next: hand it the data so it needs no request
      qc.setQueryData(K.FEE_RECEIPT(receipt.id), receipt)
      void invalidate()
    },
  })
}

export function useFeeReceipt(id: string | undefined) {
  return useQuery({ queryKey: K.FEE_RECEIPT(id ?? ''), queryFn: () => feesService.receipt(id!), enabled: !!id })
}

export function useCancelReceipt() {
  const qc = useQueryClient()
  const invalidate = useInvalidateFees()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => feesService.cancelReceipt(id, reason),
    onSuccess: (receipt) => {
      qc.setQueryData(K.FEE_RECEIPT(receipt.id), receipt)
      void invalidate()
    },
  })
}

export function useOutstanding(params: OutstandingParams) {
  return useQuery({ queryKey: K.FEE_OUTSTANDING(params), queryFn: () => feesService.outstanding(params), placeholderData: keepPreviousData })
}

export function useCollections(from: string, to: string) {
  return useQuery({ queryKey: K.FEE_COLLECTIONS(from, to), queryFn: () => feesService.collections(from, to), placeholderData: keepPreviousData })
}
