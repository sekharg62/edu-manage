import { Link } from 'react-router'
import { ROUTES } from '@/constants'
import type { StudentExamResult } from '@/types'
import { ErrorState } from '@/ui/error-state'
import { Skeleton } from '@/ui/skeleton'
import { cn } from 'cn'
import { useStudentResults } from './hooks'

/** Published results of one student, newest first; practice tests listed separately. */
export function StudentResults({ studentId }: { studentId: string }) {
  const results = useStudentResults(studentId)
  if (results.isError) return <ErrorState error={results.error} onRetry={() => results.refetch()} />
  if (results.isPending) return <Skeleton className="h-24 w-full" />
  if (!results.data.length) return <p className="text-sm text-muted-foreground">No published results yet.</p>
  const real = results.data.filter((r) => r.exam.countsInResult)
  const practice = results.data.filter((r) => !r.exam.countsInResult)
  return (
    <div className="space-y-3">
      {real.map((r) => (
        <ResultCard key={r.exam.id} r={r} />
      ))}
      {practice.length > 0 && (
        <>
          <p className="pt-1 text-xs text-muted-foreground">Practice tests (not counted)</p>
          {practice.map((r) => (
            <ResultCard key={r.exam.id} r={r} />
          ))}
        </>
      )}
    </div>
  )
}

function ResultCard({ r }: { r: StudentExamResult }) {
  return (
    <div className="rounded-lg border">
      <div className="flex items-start justify-between gap-3 border-b px-3 py-2">
        <div>
          <Link to={`${ROUTES.MANAGE_RESULTS}?exam=${r.exam.id}&section=${r.class.id}`} className="text-sm font-medium hover:underline">
            {r.exam.name}
          </Link>
          <p className="text-xs text-muted-foreground">
            {r.class.name}
            {r.rank && ` · Rank ${r.rank} of ${r.outOf}`}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold tabular-nums">
            {r.percent ?? '–'}% <span className="text-muted-foreground">{r.grade}</span>
          </p>
          <p className={cn('text-xs', r.result === 'FAIL' ? 'font-medium text-destructive' : 'text-emerald-700 dark:text-emerald-400')}>
            {r.result === 'PASS' ? 'Pass' : r.result === 'FAIL' ? 'Fail' : ''}
          </p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 px-3 py-2 text-xs">
        {r.subjects.map((s) => (
          <div key={s.name} className="flex justify-between gap-2">
            <dt className="truncate text-muted-foreground">{s.name}</dt>
            <dd className="tabular-nums">
              {s.isAbsent ? 'AB' : (s.total ?? '–')}/{s.max} {s.grade && <span className="text-muted-foreground">{s.grade}</span>}
            </dd>
          </div>
        ))}
      </dl>
      {r.remark && <p className="border-t px-3 py-2 text-xs text-muted-foreground">“{r.remark}”</p>}
    </div>
  )
}
