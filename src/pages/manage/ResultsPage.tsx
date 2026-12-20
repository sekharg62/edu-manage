import { Trophy } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { ROUTES } from '@/constants'
import { useClasses } from '@/features/academics/hooks'
import { useAuth, useIsAdmin } from '@/features/auth'
import { ExportMenu } from '@/features/exams/ExportMenu'
import { useExamProgress, useExams, useSectionResult } from '@/features/exams/hooks'
import { SectionResultView } from '@/features/exams/SectionResultView'
import { KindLabel } from '@/features/exams/shared'
import { examDates } from '@/lib/exams'
import { Button } from '@/ui/button'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { PageHeader } from '@/ui/page-header'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select'
import { Skeleton } from '@/ui/skeleton'

/**
 * Published results: pick an exam and a section. Teachers see the sections they teach.
 * Exam and section are kept in the URL (?exam=…&section=…).
 */
export function ResultsPage() {
  const isAdmin = useIsAdmin()
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const exams = useExams({ status: 'PUBLISHED' })
  const list = exams.data ?? []
  const examId = list.some((e) => e.id === params.get('exam')) ? params.get('exam')! : list[0]?.id
  const exam = list.find((e) => e.id === examId)
  const progress = useExamProgress(examId)
  const mine = useClasses({ mine: true }, !isAdmin)
  const visible = (progress.data?.sections ?? []).filter((s) => isAdmin || mine.data?.some((c) => c.id === s.classId))
  const classId = visible.some((s) => s.classId === params.get('section')) ? params.get('section')! : visible[0]?.classId
  const section = visible.find((s) => s.classId === classId)
  const result = useSectionResult(examId, classId)

  const pick = (next: { exam?: string; section?: string }) =>
    setParams(
      { ...((next.exam ?? examId) ? { exam: next.exam ?? examId! } : {}), ...(next.section && { section: next.section }) },
      { replace: true },
    )

  let body: React.ReactNode
  if (exams.isError) body = <ErrorState error={exams.error} onRetry={() => exams.refetch()} />
  else if (exams.isPending) body = <Skeleton className="h-96 w-full" />
  else if (!list.length)
    body = (
      <div className="rounded-lg border bg-card">
        <EmptyState
          icon={Trophy}
          title="No published results yet"
          description="Results show here once every subject of an exam is approved and the exam is published."
          action={
            <Button asChild variant="outline" size="sm">
              <Link to={ROUTES.MANAGE_EXAMS}>Go to Exams</Link>
            </Button>
          }
        />
      </div>
    )
  else
    body = (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Select value={examId} onValueChange={(v) => pick({ exam: v })}>
            <SelectTrigger className="w-64" aria-label="Exam">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {list.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={classId ?? ''} onValueChange={(v) => pick({ section: v })} disabled={!visible.length}>
            <SelectTrigger className="w-40" aria-label="Section">
              <SelectValue placeholder={progress.isPending ? 'Loading…' : 'No sections'} />
            </SelectTrigger>
            <SelectContent>
              {visible.map((s) => (
                <SelectItem key={s.classId} value={s.classId}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {exam && (
            <span className="text-sm text-muted-foreground">
              <KindLabel kind={exam.kind} countsInResult={exam.countsInResult} /> · {examDates(exam.startDate, exam.endDate)}
            </span>
          )}
          {exam && classId && (isAdmin || section?.classTeacher?.id === user?.id) && (
            <div className="ml-auto">
              <ExportMenu
                examId={exam.id}
                scopes={[
                  { label: `Section ${section?.name ?? ''}`, classId },
                  ...(isAdmin ? [{ label: 'Whole exam (every section)' }] : []),
                ]}
              />
            </div>
          )}
        </div>
        {!classId ? (
          progress.isPending ? (
            <Skeleton className="h-80 w-full" />
          ) : (
            <div className="rounded-lg border bg-card">
              <EmptyState icon={Trophy} title="None of your sections wrote this exam" />
            </div>
          )
        ) : result.isError ? (
          <ErrorState error={result.error} onRetry={() => result.refetch()} />
        ) : result.isPending ? (
          <Skeleton className="h-80 w-full" />
        ) : (
          <SectionResultView data={result.data} />
        )}
      </div>
    )

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Results"
        description="Published results by section: totals, grades, rank and remarks. Export them as Excel or CSV for the print shop."
      />
      {body}
    </div>
  )
}
