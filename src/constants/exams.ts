import type { ExamKind, ExamStatus, MarkSheetStatus } from '@/types'

/** Colours are written out in full so Tailwind keeps them. */
export const SHEET_STATUS: Record<MarkSheetStatus, { label: string; chip: string; dot: string; hint: string }> = {
  DRAFT: {
    label: 'Not submitted',
    chip: 'bg-muted text-muted-foreground',
    dot: 'bg-zinc-300 dark:bg-zinc-600',
    hint: 'The subject teacher is entering marks.',
  },
  SUBMITTED: {
    label: 'Waiting for approval',
    chip: 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
    dot: 'bg-amber-500',
    hint: 'Submitted: the class teacher checks and approves it.',
  },
  SENT_BACK: {
    label: 'Sent back',
    chip: 'bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-300',
    dot: 'bg-red-500',
    hint: 'The class teacher asked for a correction.',
  },
  APPROVED: {
    label: 'Approved',
    chip: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300',
    dot: 'bg-emerald-600',
    hint: 'Checked and approved by the class teacher.',
  },
}

export const EXAM_STATUS: Record<ExamStatus, { label: string; chip: string }> = {
  DRAFT: { label: 'Draft', chip: 'bg-muted text-muted-foreground' },
  OPEN: { label: 'Marks entry open', chip: 'bg-sky-50 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300' },
  PUBLISHED: { label: 'Results published', chip: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300' },
}

export const EXAM_KIND: Record<ExamKind, string> = {
  SCHOOL_EXAM: 'School exam',
  CLASS_TEST: 'Class test',
}

/** Typed into a marks cell to mark a student absent. */
export const ABSENT_CODE = 'AB'

export const DEFAULT_PASS_PERCENT = 33
