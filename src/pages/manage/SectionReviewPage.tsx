import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { ROUTES } from '@/constants'
import { ExportMenu } from '@/features/exams/ExportMenu'
import { useSectionResult } from '@/features/exams/hooks'
import { SectionResultView } from '@/features/exams/SectionResultView'
import { ExamStatusBadge } from '@/features/exams/shared'
import { ErrorState } from '@/ui/error-state'
import { PageHeader } from '@/ui/page-header'
import { Skeleton } from '@/ui/skeleton'
import { Button } from '@/ui/button'

/** Class teacher's page: all subjects of their section, approve or send back, write remarks, export. */
export function SectionReviewPage() {
  const { examId, classId } = useParams()
  const result = useSectionResult(examId, classId)
  const d = result.data
  const allApproved = d?.subjects.every((s) => s.status === 'APPROVED')
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Button asChild variant="ghost" size="sm" className="-mb-4 -ml-2">
        <Link to={d ? ROUTES.manageExam(d.exam.id, 'progress') : ROUTES.MANAGE_EXAMS}>
          <ArrowLeft />
          {d?.exam.name ?? 'Exam'}
        </Link>
      </Button>
      {result.isError ? (
        <ErrorState error={result.error} onRetry={() => result.refetch()} />
      ) : !d ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <>
          <PageHeader
            title={`${d.class.name} · ${d.exam.name}`}
            description={`Class teacher: ${d.class.classTeacher?.name ?? 'not set'}. ${d.canReview && d.exam.status === 'OPEN' ? 'Check each subject’s marks, approve them or send them back, and add remarks for the report card.' : ''}`}
            actions={
              <div className="flex items-center gap-2">
                <ExamStatusBadge status={d.exam.status} />
                {d.canReview && (
                  <ExportMenu
                    examId={d.exam.id}
                    scopes={[{ label: `Section ${d.class.name}`, classId: d.class.id }]}
                    disabledReason={d.exam.status !== 'PUBLISHED' && !allApproved ? 'Approve every subject first' : null}
                  />
                )}
              </div>
            }
          />
          <SectionResultView data={d} review />
        </>
      )}
    </div>
  )
}
