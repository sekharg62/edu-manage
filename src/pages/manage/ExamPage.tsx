import { ArrowLeft, CheckCircle2, ClipboardList, DoorOpen, EyeOff, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { ROUTES, TABS } from '@/constants'
import { useAuth, useIsAdmin } from '@/features/auth'
import { ExamDialog } from '@/features/exams/ExamDialog'
import { ExportMenu } from '@/features/exams/ExportMenu'
import { useExam, useExamMutations, useExamProgress, useSectionResult } from '@/features/exams/hooks'
import { PapersEditor } from '@/features/exams/PapersEditor'
import { ProgressBoard } from '@/features/exams/ProgressBoard'
import { SectionResultView } from '@/features/exams/SectionResultView'
import { ExamStatusBadge, KindLabel } from '@/features/exams/shared'
import { examDates } from '@/lib/exams'
import { useRouteTab } from '@/hooks/use-route-tab'
import { getErrorMessage } from '@/services'
import type { ExamDetail } from '@/types'
import { Alert, AlertDescription, AlertTitle } from '@/ui/alert'
import { Button } from '@/ui/button'
import { ConfirmDialog } from '@/ui/confirm-dialog'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { PageHeader } from '@/ui/page-header'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select'
import { Skeleton } from '@/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/ui/tabs'

/** /manage/exam/:examId/papers | progress | results */
export function ExamPage() {
  const { examId } = useParams()
  const exam = useExam(examId)
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Button asChild variant="ghost" size="sm" className="-mb-4 -ml-2">
        <Link to={`${ROUTES.MANAGE_EXAMS}/all`}>
          <ArrowLeft />
          All exams
        </Link>
      </Button>
      {exam.isError ? (
        <ErrorState error={exam.error} onRetry={() => exam.refetch()} />
      ) : exam.isPending ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <ExamView exam={exam.data} />
      )}
    </div>
  )
}

function ExamView({ exam }: { exam: ExamDetail }) {
  const isAdmin = useIsAdmin()
  const navigate = useNavigate()
  const m = useExamMutations()
  const [editing, setEditing] = useState(false)
  const [confirm, setConfirm] = useState<'open' | 'publish' | 'unpublish' | 'delete' | null>(null)
  const isSchoolExam = exam.kind === 'SCHOOL_EXAM'
  const tabs = TABS.EXAM.filter((t) => t !== 'papers' || isSchoolExam)
  const fallback = exam.status === 'DRAFT' ? 'papers' : exam.status === 'PUBLISHED' ? 'results' : 'progress'
  const { tab, setTab, redirectTo } = useRouteTab(ROUTES.manageExam(exam.id), tabs, fallback)
  if (redirectTo) return <Navigate to={redirectTo} replace />

  const p = exam.progress
  const pending = p.total - p.APPROVED
  const canExport = isAdmin && exam.status !== 'DRAFT'
  const exportBlocked = exam.status !== 'PUBLISHED' && pending > 0 ? `${pending} of ${p.total} mark sheets aren’t approved yet` : null
  const grades = [...new Map(exam.papers.map((x) => [x.grade.id, x.grade.name])).entries()]

  const act = (action: 'open' | 'publish' | 'unpublish') => async () => {
    try {
      await m[action].mutateAsync(exam.id)
      if (action === 'open') navigate(ROUTES.manageExam(exam.id, 'progress'))
    } catch (e) {
      toast.error(getErrorMessage(e))
      throw e
    }
  }

  return (
    <>
      <PageHeader
        title={exam.name}
        description={
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <KindLabel kind={exam.kind} countsInResult={exam.countsInResult} />
            <span>·</span>
            <span>{examDates(exam.startDate, exam.endDate)}</span>
            <span>·</span>
            <span>Pass {exam.passPercent}%</span>
            {exam.kind === 'CLASS_TEST' && exam.createdBy && (
              <>
                <span>·</span>
                <span>Set by {exam.createdBy.name}</span>
              </>
            )}
          </span>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <ExamStatusBadge status={exam.status} />
            {exam.canManage && (
              <Button variant="ghost" size="icon" aria-label="Edit exam" onClick={() => setEditing(true)}>
                <Pencil />
              </Button>
            )}
            {exam.canManage && exam.status !== 'PUBLISHED' && (
              <Button variant="ghost" size="icon" aria-label="Delete exam" onClick={() => setConfirm('delete')}>
                <Trash2 />
              </Button>
            )}
            {canExport && (
              <ExportMenu
                examId={exam.id}
                disabledReason={exportBlocked}
                scopes={[
                  { label: 'Whole exam (every section)' },
                  ...grades.map(([id, name]) => ({ label: `Class ${name} (all sections)`, gradeId: id })),
                ]}
              />
            )}
            {isAdmin && exam.status === 'DRAFT' && (
              <Button onClick={() => setConfirm('open')} disabled={!exam.papers.length}>
                <DoorOpen />
                Open for marks
              </Button>
            )}
            {exam.canManage && exam.status === 'OPEN' && (
              <Button
                onClick={() => setConfirm('publish')}
                disabled={!p.total || pending > 0}
                title={pending ? `${pending} mark sheets aren’t approved yet` : undefined}
              >
                <CheckCircle2 />
                Publish results
              </Button>
            )}
            {isAdmin && exam.status === 'PUBLISHED' && (
              <Button variant="outline" onClick={() => setConfirm('unpublish')}>
                <EyeOff />
                Unpublish
              </Button>
            )}
          </div>
        }
      />

      {exam.status === 'DRAFT' && (
        <Alert>
          <ClipboardList />
          <AlertTitle>Draft: teachers can’t see this exam yet</AlertTitle>
          <AlertDescription>
            Tick the subjects each class writes and set their maximum marks, then press Open for marks. Teachers get their mark sheets then.
          </AlertDescription>
        </Alert>
      )}
      {exam.status === 'OPEN' && p.total > 0 && pending === 0 && exam.canManage && (
        <Alert>
          <CheckCircle2 />
          <AlertTitle>Every mark sheet is approved</AlertTitle>
          <AlertDescription>Publish the results to make them final and show them on each student’s page.</AlertDescription>
        </Alert>
      )}

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          {isSchoolExam && <TabsTrigger value="papers">Subjects & max marks</TabsTrigger>}
          <TabsTrigger value="progress">Marks progress</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
        </TabsList>
        {isSchoolExam && (
          <TabsContent value="papers" className="mt-4">
            {isAdmin ? <PapersEditor key={JSON.stringify(exam.papers)} exam={exam} /> : <PapersList exam={exam} />}
          </TabsContent>
        )}
        <TabsContent value="progress" className="mt-4">
          {exam.status === 'DRAFT' ? <NotOpen /> : <ProgressBoard examId={exam.id} />}
        </TabsContent>
        <TabsContent value="results" className="mt-4">
          {exam.status === 'DRAFT' ? <NotOpen /> : <ExamResults exam={exam} />}
        </TabsContent>
      </Tabs>

      <ExamDialog key={String(editing)} open={editing} onOpenChange={setEditing} exam={exam} />
      <ConfirmDialog
        open={confirm === 'open'}
        onOpenChange={(o) => !o && setConfirm(null)}
        title="Open for marks?"
        description="Each subject teacher gets a mark sheet for their sections, and the exam dates go on the school calendar. You can still change maximum marks later."
        confirmLabel="Open for marks"
        destructive={false}
        onConfirm={act('open')}
        successMessage="Marks entry is open"
      />
      <ConfirmDialog
        open={confirm === 'publish'}
        onOpenChange={(o) => !o && setConfirm(null)}
        title="Publish results?"
        description="Marks become final and show on each student’s page. A school admin can unpublish to correct something."
        confirmLabel="Publish"
        destructive={false}
        onConfirm={act('publish')}
        successMessage="Results published"
      />
      <ConfirmDialog
        open={confirm === 'unpublish'}
        onOpenChange={(o) => !o && setConfirm(null)}
        title="Unpublish results?"
        description="Results go back to draft so marks can be corrected (an admin reopens the subject that needs it). Publish again when done."
        confirmLabel="Unpublish"
        onConfirm={act('unpublish')}
        successMessage="Results unpublished"
      />
      <ConfirmDialog
        open={confirm === 'delete'}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={`Delete ${exam.name}?`}
        description={
          p.total ? 'Its mark sheets and every mark entered in them are deleted too. This can’t be undone.' : 'This can’t be undone.'
        }
        onConfirm={async () => {
          await m.remove.mutateAsync(exam.id)
          navigate(`${ROUTES.MANAGE_EXAMS}/all`, { replace: true })
        }}
        successMessage="Exam deleted"
      />
    </>
  )
}

function NotOpen() {
  return (
    <div className="rounded-lg border bg-card">
      <EmptyState
        icon={ClipboardList}
        title="Not open for marks yet"
        description="Set the subjects and maximum marks, then open the exam."
      />
    </div>
  )
}

function PapersList({ exam }: { exam: ExamDetail }) {
  return (
    <div className="rounded-lg border bg-card text-sm">
      {exam.papers.map((p) => (
        <div key={p.id} className="flex justify-between border-b px-4 py-2 last:border-0">
          <span>
            Class {p.grade.name} · {p.subject.name}
          </span>
          <span className="text-muted-foreground tabular-nums">
            {p.theoryMax}
            {p.practicalMax !== null && ` + ${p.practicalMax} practical`}
          </span>
        </div>
      ))}
    </div>
  )
}

/** Pick a section and see its result sheet. Section is kept in the URL (?section=). */
function ExamResults({ exam }: { exam: ExamDetail }) {
  const isAdmin = useIsAdmin()
  const { user } = useAuth()
  const progress = useExamProgress(exam.id)
  const [params, setParams] = useSearchParams()
  // Teachers only see sections they can open: their own class first, then sections where they teach a subject
  const all = progress.data?.sections ?? []
  const sections = isAdmin
    ? all
    : [
        ...all.filter((s) => s.classTeacher?.id === user?.id),
        ...all.filter((s) => s.classTeacher?.id !== user?.id && s.sheets.some((x) => x.teacher?.id === user?.id)),
      ]
  const classId = sections.some((s) => s.classId === params.get('section')) ? params.get('section')! : sections[0]?.classId
  const result = useSectionResult(exam.id, classId)
  const section = sections.find((s) => s.classId === classId)
  const sectionDone = section?.sheets.every((x) => x.status === 'APPROVED')

  if (progress.isError) return <ErrorState error={progress.error} onRetry={() => progress.refetch()} />
  if (progress.isPending) return <Skeleton className="h-80 w-full" />
  if (!all.length) return <NotOpen />
  if (!sections.length)
    return (
      <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        You don’t teach any section in this exam, so there are no results for you to see here.
      </p>
    )
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={classId} onValueChange={(v) => setParams({ section: v }, { replace: true })}>
          <SelectTrigger className="w-44" aria-label="Section">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sections.map((s) => (
              <SelectItem key={s.classId} value={s.classId}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {classId && (
          <Button asChild variant="ghost" size="sm">
            <Link to={ROUTES.examSection(exam.id, classId)}>Open review page</Link>
          </Button>
        )}
        {classId && (isAdmin || section?.classTeacher?.id === user?.id) && (
          <div className="ml-auto">
            <ExportMenu
              examId={exam.id}
              scopes={[{ label: `Section ${section?.name ?? ''}`, classId }]}
              disabledReason={exam.status !== 'PUBLISHED' && !sectionDone ? 'Every subject of this section must be approved first' : null}
            />
          </div>
        )}
      </div>
      {result.isError ? (
        <ErrorState error={result.error} onRetry={() => result.refetch()} />
      ) : result.isPending ? (
        <Skeleton className="h-80 w-full" />
      ) : (
        <SectionResultView data={result.data} />
      )}
    </div>
  )
}
