import type { FeeSchedule, PaymentMode } from '@/types'

export const FEE_SCHEDULE_LABELS: Record<FeeSchedule, string> = {
  MONTHLY: 'Every month',
  SELECTED_MONTHS: 'Chosen months',
  ONE_TIME: 'One time (at admission)',
}

export const PAYMENT_MODES: PaymentMode[] = ['CASH', 'UPI', 'CARD', 'CHEQUE', 'BANK_TRANSFER']

export const PAYMENT_MODE_LABELS: Record<PaymentMode, string> = {
  CASH: 'Cash',
  UPI: 'UPI',
  CARD: 'Card',
  CHEQUE: 'Cheque',
  BANK_TRANSFER: 'Bank transfer',
}

/** What the reference field asks for, per mode. Cash needs none. */
export const PAYMENT_REFERENCE_LABELS: Record<PaymentMode, string | null> = {
  CASH: null,
  UPI: 'UPI transaction ID',
  CARD: 'Card slip / approval no.',
  CHEQUE: 'Cheque no. and bank',
  BANK_TRANSFER: 'UTR / reference no.',
}

/** Calendar months in academic order (April first). */
export const ACADEMIC_MONTHS = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3] as const

export const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const

/** One-click starting set on an empty Fee heads list; schools rename or delete freely. */
export const SUGGESTED_FEE_HEADS = [
  { name: 'Tuition fee', code: 'TUI', schedule: 'MONTHLY', months: [], optional: false },
  { name: 'Development fee', code: 'DEV', schedule: 'SELECTED_MONTHS', months: [4], optional: false },
  { name: 'Exam fee', code: 'EXAM', schedule: 'SELECTED_MONTHS', months: [9, 2], optional: false },
  { name: 'Admission fee', code: 'ADM', schedule: 'ONE_TIME', months: [], optional: false },
  { name: 'Transport fee', code: 'BUS', schedule: 'MONTHLY', months: [], optional: true },
] as const satisfies readonly { name: string; code: string; schedule: FeeSchedule; months: readonly number[]; optional: boolean }[]
