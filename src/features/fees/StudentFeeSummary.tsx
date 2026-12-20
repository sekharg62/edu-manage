import { ReceiptIndianRupee } from 'lucide-react'
import { Link } from 'react-router'
import { ROUTES } from '@/constants'
import { formatRupees } from '@/lib/money'
import { Button } from '@/ui/button'
import { Skeleton } from '@/ui/skeleton'
import { cn } from 'cn'
import { useFeeSummary } from './hooks'

/** Three numbers for the student panel; one small request. */
export function StudentFeeSummary({ studentId }: { studentId: string }) {
  const s = useFeeSummary(studentId)
  if (s.isError) return <p className="text-sm text-muted-foreground">Couldn’t load fees.</p>
  if (!s.data) return <Skeleton className="h-16" />
  const { duePaise, overduePaise, paidPaise } = s.data
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 text-center">
        <Box label="Due" value={formatRupees(duePaise)} tone={duePaise ? 'text-red-700 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'} />
        <Box label="Overdue" value={formatRupees(overduePaise)} tone={overduePaise ? 'text-red-700 dark:text-red-400' : undefined} />
        <Box label="Paid this year" value={formatRupees(paidPaise)} />
      </div>
      <Button variant="outline" size="sm" className="w-full" asChild>
        <Link to={`${ROUTES.MANAGE_FEE_COLLECTION}/collect?student=${studentId}`}>
          <ReceiptIndianRupee /> {duePaise ? 'Collect fees' : 'Fee account'}
        </Link>
      </Button>
    </div>
  )
}

function Box({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-md border p-2">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className={cn('text-sm font-semibold tabular-nums', tone)}>{value}</p>
    </div>
  )
}
