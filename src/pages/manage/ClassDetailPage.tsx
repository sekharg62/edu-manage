import { ArrowLeft, DoorOpen, Pencil, Trash2, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { ROUTES, TABS } from '@/constants'
import { useClass, useClassMutations, useClassTimetable, usePeriods } from '@/features/academics/hooks'
import { SetupNeeded } from '@/features/academics/SetupNeeded'
import { useIsAdmin } from '@/features/auth'
import { SectionDialog } from '@/features/classes/SectionDialog'
import { SectionStudents } from '@/features/classes/SectionStudents'
import { SectionSubjects } from '@/features/classes/SectionSubjects'
import { TimetableView } from '@/features/timetable/TimetableView'
import { ApiError } from '@/services'
import type { ClassSectionDetail } from '@/types'
import { Button } from '@/ui/button'
import { ConfirmDialog } from '@/ui/confirm-dialog'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Skeleton } from '@/ui/skeleton'
import { useRouteTab } from '@/hooks/use-route-tab'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/ui/tabs'
import { sectionTitle } from '@/lib/academics'

export function ClassDetailPage() {
  const { classId } = useParams()
  const isAdmin = useIsAdmin()
  const navigate = useNavigate()
  const query = useClass(classId)
  const { remove } = useClassMutations()
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const section = query.data
  const [SUBJECTS, STUDENTS, TIMETABLE] = TABS.CLASS_DETAIL
  const { tab, setTab, redirectTo } = useRouteTab(ROUTES.manageClass(classId ?? ''), TABS.CLASS_DETAIL, SUBJECTS)

  if (redirectTo) return <Navigate to={redirectTo} replace />

  const back = (
    <Button variant="ghost" size="sm" asChild className="-ms-2">
      <Link to={ROUTES.MANAGE_CLASSES}>
        <ArrowLeft /> Classes & sections
      </Link>
    </Button>
  )

  if (query.isPending) return <div className="mx-auto max-w-6xl space-y-4">{back}<Skeleton className="h-10 w-48" /><Skeleton className="h-64 w-full" /></div>
  if (query.isError || !section) {
    const notFound = ApiError.from(query.error).isNotFound
    return (
      <div className="mx-auto max-w-6xl space-y-4">
        {back}
        {notFound ? (
          <div className="rounded-lg border bg-card">
            <EmptyState icon={DoorOpen} title="Section not found" description="It may have been deleted." />
          </div>
        ) : (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="space-y-2">
        {back}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{sectionTitle(section)}</h1>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <UserRound className="size-3.5" />
                {section.classTeacher ? `Class teacher: ${section.classTeacher.name}` : 'No class teacher'}
              </span>
              {section.room && (
                <span className="flex items-center gap-1.5">
                  <DoorOpen className="size-3.5" /> {section.room}
                </span>
              )}
            </div>
          </div>
          {isAdmin && (
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setEditing(true)}>
                <Pencil /> Edit
              </Button>
              <Button variant="outline" onClick={() => setDeleting(true)} aria-label="Delete section">
                <Trash2 />
              </Button>
            </div>
          )}
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value={SUBJECTS}>Subjects & teachers ({section.subjectCount})</TabsTrigger>
          <TabsTrigger value={STUDENTS}>Students ({section.studentCount})</TabsTrigger>
          <TabsTrigger value={TIMETABLE}>Timetable</TabsTrigger>
        </TabsList>
        <TabsContent value={SUBJECTS} className="mt-4">
          <SectionSubjects section={section} isAdmin={isAdmin} />
        </TabsContent>
        <TabsContent value={STUDENTS} className="mt-4">
          <SectionStudents section={section} isAdmin={isAdmin} />
        </TabsContent>
        <TabsContent value={TIMETABLE} className="mt-4">
          <SectionTimetable section={section} isAdmin={isAdmin} />
        </TabsContent>
      </Tabs>

      {editing && <SectionDialog section={section} onClose={() => setEditing(false)} />}
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={`Delete section ${section.name}?`}
        description="Its subjects and timetable are deleted too. A section with students can’t be deleted."
        onConfirm={async () => {
          await remove.mutateAsync(section.id)
          navigate(ROUTES.MANAGE_CLASSES, { replace: true })
        }}
        successMessage={`Section ${section.name} deleted`}
      />
    </div>
  )
}

function SectionTimetable({ section, isAdmin }: { section: ClassSectionDetail; isAdmin: boolean }) {
  const periods = usePeriods()
  const timetable = useClassTimetable(section.id)
  if (periods.isError || timetable.isError)
    return <ErrorState error={periods.error ?? timetable.error} onRetry={() => { periods.refetch(); timetable.refetch() }} />
  if (periods.isPending || timetable.isPending) return <Skeleton className="h-64 w-full" />
  if (periods.data.length === 0) return <SetupNeeded step="periods" />
  return (
    <div className="space-y-2">
      {isAdmin && <p className="text-sm text-muted-foreground">Click a period to choose its subject. The subject’s teacher is filled in for you.</p>}
      <TimetableView
        periods={periods.data}
        entries={timetable.data}
        variant="class"
        edit={isAdmin ? { classId: section.id, subjects: section.subjects } : undefined}
      />
    </div>
  )
}
