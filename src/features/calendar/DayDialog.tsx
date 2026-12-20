import { Pencil, Plus, Trash2 } from 'lucide-react'
import { cn } from 'cn'
import { DAY_STATUS_LABELS, WEEKDAY_LABELS } from '@/constants'
import { dayTone, entriesOn, formatRange, longDate, weekdayIndex, scopeLabel } from '@/lib/calendar'
import type { CalendarEvent, Grade, SchoolCalendar, Weekday } from '@/types'
import { Button } from '@/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/ui/dialog'
import { TypeBadge } from './shared'

const ORDER: Weekday[] = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']

/** Everything about one date; admins can edit, delete or add entries from here. */
export function DayDialog({
  date,
  calendar,
  grades,
  canEdit,
  onClose,
  onAdd,
  onEdit,
  onDelete,
}: {
  date: string
  calendar: SchoolCalendar
  grades: Grade[]
  canEdit: boolean
  onClose: () => void
  onAdd: (date: string) => void
  onEdit: (e: CalendarEvent) => void
  onDelete: (e: CalendarEvent) => void
}) {
  const day = calendar.days.find((d) => d.date === date)
  const entries = entriesOn(day, new Map(calendar.events.map((e) => [e.id, e])))
  const own = ORDER[weekdayIndex(date)]
  const extra = day?.status === 'WORKING' && day.title
  const status = extra ? 'Extra working day' : DAY_STATUS_LABELS[day?.status ?? 'WORKING']

  let detail: string
  if (!day || day.status === 'WORKING')
    detail =
      day?.timetableDay && day.timetableDay !== own
        ? `Classes follow ${WEEKDAY_LABELS[day.timetableDay].long}’s timetable.`
        : 'Classes as per the timetable. Attendance is taken.'
  else if (day.status === 'EVENT_DAY') detail = 'School is open, without regular periods. Attendance can be taken.'
  else if (day.status === 'HOLIDAY') detail = 'School closed. No classes and no attendance.'
  else detail = `Weekly off (${WEEKDAY_LABELS[own].long}). No classes and no attendance.`

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{longDate(date)}</DialogTitle>
          <DialogDescription asChild>
            <div className="space-y-1">
              <span className={cn('inline-flex rounded-sm border px-1.5 py-0.5 text-xs font-medium', dayTone(day).cell || 'bg-background')}>
                {status}
              </span>
              <p>{detail}</p>
            </div>
          </DialogDescription>
        </DialogHeader>

        {entries.length > 0 ? (
          <ul className="divide-y rounded-md border">
            {entries.map((e) => (
              <li key={e.id} className="flex items-start gap-2 p-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{e.title}</span>
                    <TypeBadge type={e.type} />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatRange(e.startDate, e.endDate, true)} · {scopeLabel(e, grades)}
                    {e.followsDay && ` · ${WEEKDAY_LABELS[e.followsDay].long}’s timetable`}
                  </p>
                  {e.description && <p className="text-sm">{e.description}</p>}
                </div>
                {canEdit && (
                  <div className="flex shrink-0">
                    <Button variant="ghost" size="icon-sm" aria-label={`Edit ${e.title}`} onClick={() => onEdit(e)}>
                      <Pencil />
                    </Button>
                    <Button variant="ghost" size="icon-sm" aria-label={`Delete ${e.title}`} onClick={() => onDelete(e)}>
                      <Trash2 />
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">Nothing on the calendar for this day.</p>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {canEdit && (
            <Button onClick={() => onAdd(date)}>
              <Plus /> Add entry on this day
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
