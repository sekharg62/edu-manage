import { Plus } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { ROUTES, TABS } from '@/constants'
import { useCurrentAcademicYear } from '@/features/academics/hooks'
import { SetupNeeded } from '@/features/academics/SetupNeeded'
import { useHasRole, useIsAdmin } from '@/features/auth'
import { ExamDialog } from '@/features/exams/ExamDialog'
import { ExamList } from '@/features/exams/ExamList'
import { GradingScale } from '@/features/exams/GradingScale'
import { MyMarks } from '@/features/exams/MyMarks'
import { useRouteTab } from '@/hooks/use-route-tab'
import { Button } from '@/ui/button'
import { ErrorState } from '@/ui/error-state'
import { PageHeader } from '@/ui/page-header'
import { Skeleton } from '@/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/ui/tabs'

/**
 * Teachers: one to-do list (enter marks, approve your class, download results) — no tabs.
 * Admins: /manage/exams/all | my-marks (if they also teach) | grading.
 */
export function ExamsPage() {
  const isAdmin = useIsAdmin()
  const year = useCurrentAcademicYear()
  const body = year.isError ? (
    <ErrorState error={year.error} onRetry={() => year.refetch()} />
  ) : year.isPending ? (
    <Skeleton className="h-80 w-full" />
  ) : !year.data ? (
    <SetupNeeded step="year" />
  ) : null
  return isAdmin ? <AdminExams body={body} /> : <TeacherExams body={body} />
}

function TeacherExams({ body }: { body: ReactNode }) {
  const navigate = useNavigate()
  const [creating, setCreating] = useState(false)
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Exams"
        description="Your marks to enter, your class to approve, and results to download."
        actions={
          <Button variant="outline" onClick={() => setCreating(true)}>
            <Plus /> New class test
          </Button>
        }
      />
      {body ?? <MyMarks />}
      <ExamDialog
        key={String(creating)}
        open={creating}
        onOpenChange={setCreating}
        onCreated={(e) => navigate(ROUTES.manageExam(e.id, 'progress'))}
      />
    </div>
  )
}

function AdminExams({ body }: { body: ReactNode }) {
  const teaches = useHasRole(['TEACHER'])
  const tabs = TABS.EXAMS.filter((t) => t !== 'my-marks' || teaches)
  const { tab, setTab, redirectTo } = useRouteTab(ROUTES.MANAGE_EXAMS, tabs, 'all')
  if (redirectTo) return <Navigate to={redirectTo} replace />
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="Exams" description="Set exams and maximum marks, follow marks entry, and publish results." />
      {body ?? (
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="all">All exams</TabsTrigger>
            {teaches && <TabsTrigger value="my-marks">My marks</TabsTrigger>}
            <TabsTrigger value="grading">Grading scale</TabsTrigger>
          </TabsList>
          <TabsContent value="all" className="mt-4">
            <ExamList />
          </TabsContent>
          {teaches && (
            <TabsContent value="my-marks" className="mt-4">
              <MyMarks />
            </TabsContent>
          )}
          <TabsContent value="grading" className="mt-4">
            <GradingScale />
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
