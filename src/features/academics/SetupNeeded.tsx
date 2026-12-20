import { Settings2 } from 'lucide-react'
import { Link } from 'react-router'
import { ROUTES, TABS } from '@/constants'
import { useIsAdmin } from '@/features/auth'
import { Button } from '@/ui/button'
import { EmptyState } from '@/ui/empty-state'

const [YEARS, GRADES, PERIODS] = TABS.ACADEMIC_SETUP

/** What's missing, and where the admin sets it up. */
const STEPS = {
  year: { what: 'the academic year', to: `${ROUTES.MANAGE_ACADEMIC_SETUP}/${YEARS}`, label: 'Add academic year' },
  grades: { what: 'the classes your school offers', to: `${ROUTES.MANAGE_ACADEMIC_SETUP}/${GRADES}`, label: 'Add classes' },
  periods: { what: 'bell timings', to: `${ROUTES.MANAGE_ACADEMIC_SETUP}/${PERIODS}`, label: 'Add bell timings' },
  sections: { what: 'sections', to: ROUTES.MANAGE_CLASSES, label: 'Open Classes & sections' },
} as const

/** Shown when the school hasn't finished setup. The button opens the exact tab that fixes it. */
export function SetupNeeded({ step }: { step: keyof typeof STEPS }) {
  const isAdmin = useIsAdmin()
  const { what, to, label } = STEPS[step]
  return (
    <div className="rounded-lg border bg-card">
      <EmptyState
        icon={Settings2}
        title={`Set up ${what} first`}
        description={isAdmin ? 'It takes a minute and is done once.' : 'Ask your school admin to finish Academic setup.'}
        action={
          isAdmin && (
            <Button asChild size="sm">
              <Link to={to}>{label}</Link>
            </Button>
          )
        }
      />
    </div>
  )
}
