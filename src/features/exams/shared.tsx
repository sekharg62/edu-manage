import { EXAM_KIND, EXAM_STATUS, SHEET_STATUS } from '@/constants'
import { cn } from 'cn'
import type { ExamKind, ExamStatus, MarkSheetStatus, SheetCounts } from '@/types'

export function SheetStatusBadge({ status, className }: { status: MarkSheetStatus; className?: string }) {
  const s = SHEET_STATUS[status]
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 text-xs font-medium whitespace-nowrap', s.chip, className)}
    >
      <span className={cn('size-1.5 rounded-full', s.dot)} />
      {s.label}
    </span>
  )
}

export function ExamStatusBadge({ status }: { status: ExamStatus }) {
  const s = EXAM_STATUS[status]
  return <span className={cn('inline-flex rounded-sm px-2 py-0.5 text-xs font-medium whitespace-nowrap', s.chip)}>{s.label}</span>
}

export function KindLabel({ kind, countsInResult }: { kind: ExamKind; countsInResult: boolean }) {
  return (
    <span className="text-xs text-muted-foreground">
      {EXAM_KIND[kind]}
      {!countsInResult && ' · practice'}
    </span>
  )
}

/** A thin bar split by sheet status, with "12 / 40 approved". */
export function SheetProgress({ counts, className }: { counts: SheetCounts; className?: string }) {
  if (!counts.total) return <span className="text-xs text-muted-foreground">No mark sheets yet</span>
  const part = (s: MarkSheetStatus) => `${(counts[s] / counts.total) * 100}%`
  return (
    <div className={cn('min-w-32 space-y-1', className)}>
      <div className="flex h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div className={SHEET_STATUS.APPROVED.dot} style={{ width: part('APPROVED') }} />
        <div className={SHEET_STATUS.SUBMITTED.dot} style={{ width: part('SUBMITTED') }} />
        <div className={SHEET_STATUS.SENT_BACK.dot} style={{ width: part('SENT_BACK') }} />
      </div>
      <p className="text-xs text-muted-foreground tabular-nums">
        {counts.APPROVED} / {counts.total} approved
        {counts.SUBMITTED > 0 && ` · ${counts.SUBMITTED} waiting`}
        {counts.SENT_BACK > 0 && ` · ${counts.SENT_BACK} sent back`}
      </p>
    </div>
  )
}
