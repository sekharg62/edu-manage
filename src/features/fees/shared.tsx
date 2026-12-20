import type { ReactNode } from 'react'
import type { FeeDueStatus } from '@/types'
import { Badge } from '@/ui/badge'
import { cn } from 'cn'

export function Stat({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: ReactNode; tone?: string }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className={cn('mt-1 text-2xl font-semibold tabular-nums', tone)}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

const STATUS: Record<FeeDueStatus, { label: string; className: string }> = {
  UNPAID: { label: 'Unpaid', className: 'border-transparent bg-red-500/10 text-red-700 dark:text-red-400' },
  PARTIAL: { label: 'Part paid', className: 'border-transparent bg-amber-500/15 text-amber-800 dark:text-amber-300' },
  PAID: { label: 'Paid', className: 'border-transparent bg-emerald-500/15 text-emerald-800 dark:text-emerald-300' },
  WAIVED: { label: 'Waived', className: 'border-transparent bg-muted text-muted-foreground' },
}

export function DueStatusBadge({ status, overdue }: { status: FeeDueStatus; overdue?: boolean }) {
  const s = STATUS[status]
  return (
    <Badge variant="outline" className={cn(s.className, overdue && status !== 'PAID' && status !== 'WAIVED' && 'bg-red-600 text-white dark:bg-red-600 dark:text-white')}>
      {overdue && (status === 'UNPAID' || status === 'PARTIAL') ? 'Overdue' : s.label}
    </Badge>
  )
}

export function SectionCard({ title, description, actions, children, className }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('rounded-lg border bg-card', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b px-4 py-3">
        <div className="min-w-0">
          <h3 className="font-semibold">{title}</h3>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  )
}
