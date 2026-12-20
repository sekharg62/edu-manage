import { CheckCircle2, ChevronDown, ClipboardCheck, ClipboardPen, Eye, RotateCcw, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '@/constants'
import type { ExamStatus, ReviewListItem, SheetListItem } from '@/types'
import { Button } from '@/ui/button'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Skeleton } from '@/ui/skeleton'
import { cn } from 'cn'
import { ExportMenu } from './ExportMenu'
import { useMySheets } from './hooks'
import { ExamStatusBadge, SheetProgress, SheetStatusBadge } from './shared'

type ExamGroup = {
  exam: { id: string; name: string; status: ExamStatus }
  sheets: SheetListItem[]
  classes: ReviewListItem[]
}

const needsWork = (s: SheetListItem) => s.status === 'DRAFT' || s.status === 'SENT_BACK'

/**
 * A teacher's exams as a to-do list: one card per exam with only what's left to do —
 * enter marks for their subjects, approve their class (class teachers) and download results.
 */
export function MyMarks() {
  const mine = useMySheets()
  if (mine.isError) return <ErrorState error={mine.error} onRetry={() => mine.refetch()} />
  if (mine.isPending) return <Skeleton className="h-80 w-full" />

  const groups = new Map<string, ExamGroup>()
  const group = (exam: ExamGroup['exam']) => {
    if (!groups.has(exam.id)) groups.set(exam.id, { exam, sheets: [], classes: [] })
    return groups.get(exam.id)!
  }
  for (const s of mine.data.entry) group(s.exam).sheets.push(s)
  for (const r of mine.data.review) group(r.exam).classes.push(r)
  const all = [...groups.values()]
  const open = all.filter((g) => g.exam.status === 'OPEN')
  const published = all.filter((g) => g.exam.status === 'PUBLISHED')

  if (!all.length)
    return (
      <div className="rounded-lg border bg-card">
        <EmptyState
          icon={ClipboardCheck}
          title="No exams for you yet"
          description="When an exam opens for marks, the subjects you teach show up here."
        />
      </div>
    )

  return (
    <div className="space-y-8">
      {open.length > 0 && (
        <section className="space-y-3">
          {open.map((g) => (
            <ExamCard key={g.exam.id} group={g} />
          ))}
        </section>
      )}
      {published.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground">Published results</h2>
          {published.map((g) => (
            <ExamCard key={g.exam.id} group={g} />
          ))}
        </section>
      )}
    </div>
  )
}

function ExamCard({ group }: { group: ExamGroup }) {
  const { exam, sheets, classes } = group
  const isOpen = exam.status === 'OPEN'
  const todo = sheets.filter(needsWork)
  const done = sheets.filter((s) => !needsWork(s))
  const toApprove = classes.reduce((a, c) => a + c.counts.SUBMITTED, 0)
  const [showDone, setShowDone] = useState(false)

  const next = !isOpen
    ? 'Results are published.'
    : todo.length && toApprove
      ? `Enter marks for ${todo.length} subject${todo.length === 1 ? '' : 's'}, then approve ${toApprove} in your class.`
      : todo.length
        ? `Enter marks for ${todo.length} subject${todo.length === 1 ? '' : 's'}.`
        : toApprove
          ? `Approve ${toApprove} subject${toApprove === 1 ? '' : 's'} in your class.`
          : classes.length && classes.every((c) => c.counts.total > 0 && c.counts.APPROVED === c.counts.total)
            ? 'All done. Your class’s results are ready to download.'
            : 'All done for now. Waiting for other teachers.'

  return (
    <div className="rounded-lg border bg-card">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b px-4 py-3">
        <h3 className="font-semibold">{exam.name}</h3>
        <ExamStatusBadge status={exam.status} />
        <p className={cn('w-full text-sm', isOpen && (todo.length || toApprove) ? 'font-medium text-foreground' : 'text-muted-foreground')}>
          {next}
        </p>
      </div>

      {/* Class teacher: one row per class, with approve and download right here */}
      {classes.map((c) => {
        const allApproved = c.counts.total > 0 && c.counts.APPROVED === c.counts.total
        return (
          <div key={c.class.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-3 last:border-0">
            <ShieldCheck className="size-4 text-muted-foreground" />
            <div className="min-w-48 flex-1 space-y-1.5">
              <p className="text-sm font-medium">Your class {c.class.name}</p>
              <SheetProgress counts={c.counts} />
            </div>
            <Button asChild size="sm" variant={isOpen && c.counts.SUBMITTED > 0 ? 'default' : 'outline'}>
              <Link to={ROUTES.examSection(exam.id, c.class.id)}>
                {isOpen && c.counts.SUBMITTED > 0 ? (
                  <>
                    <CheckCircle2 /> Approve {c.counts.SUBMITTED}
                  </>
                ) : (
                  <>
                    <Eye /> View results
                  </>
                )}
              </Link>
            </Button>
            <ExportMenu
              examId={exam.id}
              scopes={[{ label: `Class ${c.class.name}`, classId: c.class.id }]}
              disabledReason={
                exam.status === 'PUBLISHED' || allApproved
                  ? null
                  : `Approve every subject first (${c.counts.APPROVED} of ${c.counts.total} done)`
              }
            />
          </div>
        )
      })}

      {/* Published, and not a class teacher: one link to the results of the sections they teach */}
      {!isOpen && !classes.length && (
        <div className="flex items-center gap-4 px-4 py-3">
          <p className="flex-1 text-sm text-muted-foreground">{[...new Set(sheets.map((s) => s.class.name))].join(', ')}</p>
          <Button asChild size="sm" variant="outline">
            <Link to={ROUTES.manageExam(exam.id, 'results')}>
              <Eye /> View results
            </Link>
          </Button>
        </div>
      )}

      {/* Subject teacher: only what still needs marks; the rest folds away */}
      {isOpen &&
        todo.map((s) => (
          <div key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-3 last:border-0">
            <ClipboardPen className="size-4 text-muted-foreground" />
            <div className="min-w-48 flex-1">
              <p className="text-sm font-medium">
                {s.subject.name} · {s.class.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {s.entered} of {s.students} students entered
              </p>
              {s.status === 'SENT_BACK' && (
                <p className="mt-1 flex items-start gap-1.5 text-sm text-destructive">
                  <RotateCcw className="mt-0.5 size-3.5 shrink-0" />
                  Sent back{s.note ? `: “${s.note}”` : ''}
                </p>
              )}
            </div>
            <Button asChild size="sm">
              <Link to={ROUTES.markSheet(s.id)}>{s.status === 'SENT_BACK' ? 'Correct marks' : s.entered ? 'Continue' : 'Enter marks'}</Link>
            </Button>
          </div>
        ))}

      {isOpen && done.length > 0 && (
        <div className="px-4 py-2">
          <button
            type="button"
            onClick={() => setShowDone((v) => !v)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ChevronDown className={cn('size-3.5 transition-transform', showDone && 'rotate-180')} />
            {done.length} subject{done.length === 1 ? '' : 's'} submitted
          </button>
          {showDone && (
            <div className="mt-2 divide-y rounded-md border">
              {done.map((s) => (
                <Link key={s.id} to={ROUTES.markSheet(s.id)} className="flex items-center gap-3 px-3 py-2 text-sm hover:bg-muted/40">
                  <span className="flex-1">
                    {s.subject.name} · {s.class.name}
                  </span>
                  <SheetStatusBadge status={s.status} />
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
