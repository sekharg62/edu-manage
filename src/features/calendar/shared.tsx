import { cn } from 'cn'
import { CALENDAR_EVENT_TYPE_LABELS, CALENDAR_TONES } from '@/constants'
import type { CalendarEventType } from '@/types'

export interface CalendarYear {
  id: string
  name: string
  startDate: string
  endDate: string
}

export function TypeBadge({ type, className }: { type: CalendarEventType; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-sm border px-1.5 py-0.5 text-xs font-medium whitespace-nowrap',
        CALENDAR_TONES[type].badge,
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', CALENDAR_TONES[type].dot)} aria-hidden />
      {CALENDAR_EVENT_TYPE_LABELS[type]}
    </span>
  )
}

const LEGEND = [
  { label: 'Holiday', dot: CALENDAR_TONES.HOLIDAY.dot },
  { label: 'Event day', dot: CALENDAR_TONES.EVENT_DAY.dot },
  { label: 'Weekly off', dot: CALENDAR_TONES.WEEKLY_OFF.dot },
  { label: 'Extra working day', dot: CALENDAR_TONES.WORKING_DAY.dot },
  { label: 'Note (classes as usual)', dot: CALENDAR_TONES.INFO.dot },
]

export function CalendarLegend({ className }: { className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground', className)} aria-label="Legend">
      {LEGEND.map((l) => (
        <li key={l.label} className="flex items-center gap-1.5">
          <span className={cn('size-2.5 rounded-sm', l.dot)} aria-hidden />
          {l.label}
        </li>
      ))}
      <li className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-sm ring-2 ring-primary" aria-hidden />
        Today
      </li>
    </ul>
  )
}
