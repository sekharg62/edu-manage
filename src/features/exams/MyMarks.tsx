import { ArrowRight, ClipboardCheck, ClipboardPen, RotateCcw } from 'lucide-react'
import { Link } from 'react-router'
import { ROUTES } from '@/constants'
import { longDate } from '@/lib/calendar'
import { Button } from '@/ui/button'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Skeleton } from '@/ui/skeleton'
import { cn } from 'cn'
import { useMySheets } from './hooks'
import { SheetProgress, SheetStatusBadge } from './shared'

/** A teacher's to-do: subjects to fill in, and (class teachers) sections to approve. */
export function MyMarks() {
  const mine = useMySheets()
  if (mine.isError) return <ErrorState error={mine.error} onRetry={() => mine.refetch()} />
  if (mine.isPending) return <Skeleton className="h-80 w-full" />
  const { entry, review } = mine.data
  const open = entry.filter((s) => s.exam.status === 'OPEN')
  const done = entry.filter((s) => s.exam.status !== 'OPEN')
  const waiting = review.reduce((a, r) => a + r.counts.SUBMITTED, 0)

  return (
    <div className="space-y-6">
      {review.length > 0 && (
        <section className="space-y-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            Sections to approve
            {waiting > 0 && (
              <span className="rounded-sm bg-amber-100 px-1.5 text-xs text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                {waiting} waiting
              </span>
            )}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {review.map((r) => (
              <Link
                key={`${r.exam.id}:${r.class.id}`}
                to={ROUTES.examSection(r.exam.id, r.class.id)}
                className={cn(
                  'group flex items-center gap-4 rounded-lg border bg-card p-4 transition-colors hover:bg-muted/40',
                  r.counts.SUBMITTED > 0 && 'border-amber-300 dark:border-amber-800',
                )}
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <p className="font-medium">
                      {r.class.name} · {r.exam.name}
                    </p>
                    <p className="text-xs text-muted-foreground">You are the class teacher</p>
                  </div>
                  <SheetProgress counts={r.counts} />
                </div>
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Marks to enter</h2>
        {open.length === 0 ? (
          <div className="rounded-lg border bg-card">
            <EmptyState
              icon={ClipboardCheck}
              title="Nothing to enter right now"
              description="When an exam opens for marks, the subjects you teach show up here. You can also set a class test from All exams."
            />
          </div>
        ) : (
          <div className="divide-y rounded-lg border bg-card">
            {open.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {s.subject.name} · {s.class.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {s.exam.name}
                    {s.paperDate && ` · ${longDate(s.paperDate)}`} · {s.entered} of {s.students} entered
                  </p>
                  {s.status === 'SENT_BACK' && s.note && (
                    <p className="mt-1 flex items-start gap-1.5 text-sm text-destructive">
                      <RotateCcw className="mt-0.5 size-3.5 shrink-0" />“{s.note}”
                    </p>
                  )}
                </div>
                <SheetStatusBadge status={s.status} />
                <Button asChild size="sm" variant={s.status === 'DRAFT' || s.status === 'SENT_BACK' ? 'default' : 'outline'}>
                  <Link to={ROUTES.markSheet(s.id)}>
                    {s.status === 'DRAFT' || s.status === 'SENT_BACK' ? <ClipboardPen /> : null}
                    {s.status === 'DRAFT' ? (s.entered ? 'Continue' : 'Enter marks') : s.status === 'SENT_BACK' ? 'Correct' : 'View'}
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>

      {done.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-muted-foreground">Published</h2>
          <div className="divide-y rounded-lg border bg-card">
            {done.slice(0, 10).map((s) => (
              <Link key={s.id} to={ROUTES.markSheet(s.id)} className="flex items-center gap-4 p-3 text-sm hover:bg-muted/40">
                <span className="flex-1">
                  {s.subject.name} · {s.class.name} <span className="text-muted-foreground">· {s.exam.name}</span>
                </span>
                <ArrowRight className="size-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
