import { Navigate } from 'react-router'
import { ROUTES, TABS } from '@/constants'
import { AcademicYearsPanel } from '@/features/academics/AcademicYearsPanel'
import { GradesPanel } from '@/features/academics/GradesPanel'
import { PeriodsPanel } from '@/features/academics/PeriodsPanel'
import { useRouteTab } from '@/hooks/use-route-tab'
import { PageHeader } from '@/ui/page-header'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/ui/tabs'

const [YEARS, GRADES, PERIODS] = TABS.ACADEMIC_SETUP

/** One-time school setup: years, classes offered and bell timings. The tab is in the URL. */
export function AcademicSetupPage() {
  const { tab, setTab, redirectTo } = useRouteTab(ROUTES.MANAGE_ACADEMIC_SETUP, TABS.ACADEMIC_SETUP, YEARS)
  if (redirectTo) return <Navigate to={redirectTo} replace />

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="Academic setup" description="Set these up once. Then add sections on the Classes page." />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value={YEARS}>1. Academic year</TabsTrigger>
          <TabsTrigger value={GRADES}>2. Classes offered</TabsTrigger>
          <TabsTrigger value={PERIODS}>3. Bell timings</TabsTrigger>
        </TabsList>
        <TabsContent value={YEARS} className="mt-4">
          <AcademicYearsPanel />
        </TabsContent>
        <TabsContent value={GRADES} className="mt-4">
          <GradesPanel />
        </TabsContent>
        <TabsContent value={PERIODS} className="mt-4">
          <PeriodsPanel />
        </TabsContent>
      </Tabs>
    </div>
  )
}
