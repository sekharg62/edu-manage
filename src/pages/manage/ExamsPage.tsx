import { Navigate } from 'react-router'
import { ROUTES, TABS } from '@/constants'
import { useCurrentAcademicYear } from '@/features/academics/hooks'
import { SetupNeeded } from '@/features/academics/SetupNeeded'
import { useHasRole, useIsAdmin } from '@/features/auth'
import { ExamList } from '@/features/exams/ExamList'
import { GradingScale } from '@/features/exams/GradingScale'
import { MyMarks } from '@/features/exams/MyMarks'
import { useRouteTab } from '@/hooks/use-route-tab'
import { ErrorState } from '@/ui/error-state'
import { PageHeader } from '@/ui/page-header'
import { Skeleton } from '@/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/ui/tabs'

/** /manage/exams/my-marks | all | grading */
export function ExamsPage() {
  const isAdmin = useIsAdmin()
  const teaches = useHasRole(['TEACHER'])
  const year = useCurrentAcademicYear()
  const tabs = TABS.EXAMS.filter((t) => (t !== 'grading' || isAdmin) && (t !== 'my-marks' || teaches))
  const { tab, setTab, redirectTo } = useRouteTab(ROUTES.MANAGE_EXAMS, tabs, teaches ? 'my-marks' : 'all')
  if (redirectTo) return <Navigate to={redirectTo} replace />

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Exams"
        description={
          isAdmin
            ? 'Set exams and maximum marks, follow marks entry, and publish results.'
            : 'Enter marks for your subjects, approve your class’s marks, and set class tests.'
        }
      />
      {year.isError ? (
        <ErrorState error={year.error} onRetry={() => year.refetch()} />
      ) : year.isPending ? (
        <Skeleton className="h-80 w-full" />
      ) : !year.data ? (
        <SetupNeeded step="year" />
      ) : (
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            {teaches && <TabsTrigger value="my-marks">My marks entry</TabsTrigger>}
            <TabsTrigger value="all">All exams</TabsTrigger>
            {isAdmin && <TabsTrigger value="grading">Grading scale</TabsTrigger>}
          </TabsList>
          {teaches && (
            <TabsContent value="my-marks" className="mt-4">
              <MyMarks />
            </TabsContent>
          )}
          <TabsContent value="all" className="mt-4">
            <ExamList />
          </TabsContent>
          {isAdmin && (
            <TabsContent value="grading" className="mt-4">
              <GradingScale />
            </TabsContent>
          )}
        </Tabs>
      )}
    </div>
  )
}
