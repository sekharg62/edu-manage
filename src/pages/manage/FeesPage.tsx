import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { ROUTES, TABS } from '@/constants'
import { useClasses, useCurrentAcademicYear } from '@/features/academics/hooks'
import { SetupNeeded } from '@/features/academics/SetupNeeded'
import { CollectFees } from '@/features/fees/CollectFees'
import { Collections } from '@/features/fees/Collections'
import { DuesList } from '@/features/fees/DuesList'
import { FeeHeads } from '@/features/fees/setup/FeeHeads'
import { FeeStructureGrid } from '@/features/fees/setup/FeeStructureGrid'
import { GenerateDues } from '@/features/fees/setup/GenerateDues'
import { useRouteTab } from '@/hooks/use-route-tab'
import { todayString } from '@/lib/attendance'
import { ErrorState } from '@/ui/error-state'
import { PageHeader } from '@/ui/page-header'
import { Skeleton } from '@/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/ui/tabs'

/**
 * Fee collection (school admins). Tab, student, filters and month live in the URL:
 * /manage/fee-collection/collect?student=…, /dues?section=…&overdue=1, /collections?month=2026-12
 */
export function FeesPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const year = useCurrentAcademicYear()
  const { tab, redirectTo } = useRouteTab(ROUTES.MANAGE_FEE_COLLECTION, TABS.FEES, 'collect')
  const classes = useClasses({}, tab === 'dues')
  if (redirectTo) return <Navigate to={`${redirectTo}${params.size ? `?${params}` : ''}`} replace />

  const update = (next: Record<string, string | undefined>) =>
    setParams((p) => {
      const q = new URLSearchParams(p)
      for (const [k, v] of Object.entries(next)) {
        if (v === undefined) q.delete(k)
        else q.set(k, v)
      }
      return q
    })

  const thisMonth = todayString().slice(0, 7)
  const month = /^\d{4}-\d{2}$/.test(params.get('month') ?? '') && params.get('month')! <= thisMonth ? params.get('month')! : thisMonth

  let body: React.ReactNode
  if (year.isError) body = <ErrorState error={year.error} onRetry={() => year.refetch()} />
  else if (year.isPending) body = <Skeleton className="h-96 w-full" />
  else if (!year.data) body = <SetupNeeded step="year" />
  else
    body = (
      <Tabs value={tab} onValueChange={(t) => navigate(`${ROUTES.MANAGE_FEE_COLLECTION}/${t}`)}>
        <TabsList>
          <TabsTrigger value="collect">Collect</TabsTrigger>
          <TabsTrigger value="dues">Dues</TabsTrigger>
          <TabsTrigger value="collections">Collections</TabsTrigger>
          <TabsTrigger value="setup">Setup</TabsTrigger>
        </TabsList>

        <TabsContent value="collect" className="mt-4">
          <CollectFees studentId={params.get('student')} onStudent={(id) => update({ student: id ?? undefined })} />
        </TabsContent>
        <TabsContent value="dues" className="mt-4">
          <DuesList
            classes={classes.data ?? []}
            classId={params.get('section')}
            overdueOnly={params.get('overdue') === '1'}
            onFilters={(f) =>
              update({
                ...('classId' in f && { section: f.classId ?? undefined }),
                ...('overdueOnly' in f && { overdue: f.overdueOnly ? '1' : undefined }),
              })
            }
            onCollect={(id) => navigate(`${ROUTES.MANAGE_FEE_COLLECTION}/collect?student=${id}`)}
          />
        </TabsContent>
        <TabsContent value="collections" className="mt-4">
          <Collections month={month} onMonth={(m) => update({ month: m })} />
        </TabsContent>
        <TabsContent value="setup" className="mt-4 space-y-6">
          <FeeHeads />
          <FeeStructureGrid year={year.data} />
          <GenerateDues year={year.data} />
        </TabsContent>
      </Tabs>
    )

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="Fee collection" description="Collect fees and print receipts, follow up on dues, and set up what each class pays." />
      {body}
    </div>
  )
}
