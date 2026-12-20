import { BookOpen, ChevronRight, Plus, School, UserRound, Users } from 'lucide-react'
import { useState } from 'react'
import { useRouteTab } from '@/hooks/use-route-tab'
import { Link, Navigate, useLocation } from 'react-router'
import { ROUTES, TABS } from '@/constants'
import { useAcademicYears, useClasses, useGrades } from '@/features/academics/hooks'
import { SetupNeeded } from '@/features/academics/SetupNeeded'
import { useIsAdmin } from '@/features/auth'
import { SectionDialog } from '@/features/classes/SectionDialog'
import type { ClassSection } from '@/types'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { PageHeader } from '@/ui/page-header'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select'
import { Skeleton } from '@/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/ui/tabs'
import { gradeLabel } from '@/lib/academics'

export function ClassesPage() {
  const isAdmin = useIsAdmin()
  const years = useAcademicYears()
  const grades = useGrades()
  const [yearId, setYearId] = useState<string | null>(null)
  const { pathname } = useLocation()
  const segment = pathname.split('/')[3]
  const { tab, setTab, redirectTo } = useRouteTab(ROUTES.MANAGE_CLASSES, TABS.CLASSES, 'mine', segment)
  // Admins see every section, so their page has no tabs.
  const mine = !isAdmin && tab === 'mine'
  const [adding, setAdding] = useState<{ gradeId?: string } | null>(null)

  const currentYear = years.data?.find((y) => y.isCurrent)
  const redirect = isAdmin ? (segment ? ROUTES.MANAGE_CLASSES : null) : redirectTo
  const year = years.data?.find((y) => y.id === yearId) ?? currentYear
  const classes = useClasses({ ...(year && { academicYearId: year.id }), ...(mine && { mine: true }) }, !!year)

  if (redirect) return <Navigate to={redirect} replace />

  const header = (
    <PageHeader
      title="Classes & sections"
      description="Sections of each class, their class teacher, subjects and students."
      actions={
        <>
          {(years.data?.length ?? 0) > 1 && year && (
            <Select value={year.id} onValueChange={setYearId}>
              <SelectTrigger className="w-36" aria-label="Academic year">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.data!.map((y) => (
                  <SelectItem key={y.id} value={y.id}>
                    {y.name}{y.isCurrent ? ' (current)' : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {isAdmin && (grades.data?.length ?? 0) > 0 && (
            <Button onClick={() => setAdding({})}>
              <Plus /> Add section
            </Button>
          )}
        </>
      }
    />
  )

  let body: React.ReactNode
  if (years.isError || grades.isError) body = <ErrorState error={years.error ?? grades.error} onRetry={() => { years.refetch(); grades.refetch() }} />
  else if (years.isPending || grades.isPending) body = <Skeleton className="h-40 w-full" />
  else if (!currentYear) body = <SetupNeeded step="year" />
  else if (grades.data.length === 0) body = <SetupNeeded step="grades" />
  else if (classes.isError) body = <ErrorState error={classes.error} onRetry={() => classes.refetch()} />
  else if (classes.isPending) body = <Skeleton className="h-40 w-full" />
  else {
    const byGrade = new Map<string, ClassSection[]>()
    for (const c of classes.data) byGrade.set(c.grade.id, [...(byGrade.get(c.grade.id) ?? []), c])
    const shownGrades = mine ? grades.data.filter((g) => byGrade.has(g.id)) : grades.data
    body =
      shownGrades.length === 0 ? (
        <div className="rounded-lg border bg-card">
          <EmptyState
            icon={School}
            title={mine ? 'You’re not assigned to any section yet' : 'No sections yet'}
            description={mine ? 'Your admin assigns class teachers and subject teachers.' : 'Add sections such as 5-A and 5-B.'}
          />
        </div>
      ) : (
        <div className="space-y-6">
          {shownGrades.map((g) => {
            const sections = byGrade.get(g.id) ?? []
            return (
              <section key={g.id}>
                <h2 className="mb-2 text-sm font-medium text-muted-foreground">{gradeLabel(g.name)}</h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {sections.map((c) => (
                    <SectionCard key={c.id} section={c} />
                  ))}
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setAdding({ gradeId: g.id })}
                      className="flex min-h-24 items-center justify-center gap-2 rounded-lg border border-dashed text-sm text-muted-foreground hover:border-primary/50 hover:bg-accent hover:text-foreground"
                    >
                      <Plus className="size-4" /> {sections.length === 0 ? `Add a section to ${gradeLabel(g.name)}` : 'Add section'}
                    </button>
                  )}
                </div>
              </section>
            )
          })}
        </div>
      )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {header}
      {!isAdmin && currentYear && (
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="mine">My sections</TabsTrigger>
            <TabsTrigger value="all">All sections</TabsTrigger>
          </TabsList>
        </Tabs>
      )}
      {body}
      {adding && year && (
        <SectionDialog section={null} academicYearId={year.id} defaultGradeId={adding.gradeId} onClose={() => setAdding(null)} />
      )}
    </div>
  )
}

function SectionCard({ section: c }: { section: ClassSection }) {
  return (
    <Link
      to={ROUTES.manageClass(c.id)}
      className="group rounded-lg border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/40"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-lg font-semibold">{c.name}</div>
          {c.room && <div className="text-xs text-muted-foreground">{c.room}</div>}
        </div>
        <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      </div>
      <div className="mt-3 flex items-center gap-1.5 text-sm">
        <UserRound className="size-3.5 text-muted-foreground" />
        {c.classTeacher ? c.classTeacher.name : <span className="text-muted-foreground italic">No class teacher</span>}
      </div>
      <div className="mt-2 flex gap-2">
        <Badge variant="secondary">
          <Users /> {c.studentCount} {c.studentCount === 1 ? 'student' : 'students'}
        </Badge>
        <Badge variant="outline">
          <BookOpen /> {c.subjectCount} {c.subjectCount === 1 ? 'subject' : 'subjects'}
        </Badge>
      </div>
    </Link>
  )
}
