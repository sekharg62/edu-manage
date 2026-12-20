import { CalendarX2, Pencil, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { cn } from 'cn'
import { CALENDAR_EVENT_TYPE_LABELS, CALENDAR_EVENT_TYPES, CALENDAR_TONES, WEEKDAY_LABELS } from '@/constants'
import { daysBetween, formatRange, monthName, scopeLabel } from '@/lib/calendar'
import type { CalendarEvent, CalendarEventType, Grade } from '@/types'
import { Button } from '@/ui/button'
import { EmptyState } from '@/ui/empty-state'
import { Input } from '@/ui/input'
import { TypeBadge } from './shared'

/** Every entry of the year, by month, with Edit and Delete on each row. */
export function EntriesList({
  events,
  grades,
  today,
  canEdit,
  onEdit,
  onDelete,
}: {
  events: CalendarEvent[]
  grades: Grade[]
  today: string
  canEdit: boolean
  onEdit: (e: CalendarEvent) => void
  onDelete: (e: CalendarEvent) => void
}) {
  const [types, setTypes] = useState<CalendarEventType[]>([])
  const [q, setQ] = useState('')
  const shown = events.filter(
    (e) => (types.length === 0 || types.includes(e.type)) && (!q.trim() || e.title.toLowerCase().includes(q.trim().toLowerCase())),
  )
  const byMonth = new Map<string, CalendarEvent[]>()
  for (const e of shown) byMonth.set(e.startDate.slice(0, 7), [...(byMonth.get(e.startDate.slice(0, 7)) ?? []), e])

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search entries"
            className="ps-8"
            aria-label="Search entries"
          />
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by kind">
          {CALENDAR_EVENT_TYPES.map((t) => {
            const on = types.includes(t)
            const count = events.filter((e) => e.type === t).length
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => setTypes(on ? types.filter((x) => x !== t) : [...types, t])}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-sm border px-2 py-1 text-xs transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                  on ? 'border-primary bg-primary/10 text-foreground' : 'text-muted-foreground hover:bg-muted',
                )}
              >
                <span className={cn('size-2 rounded-sm', CALENDAR_TONES[t].dot)} aria-hidden />
                {CALENDAR_EVENT_TYPE_LABELS[t]}
                <span className="tabular-nums">{count}</span>
              </button>
            )
          })}
        </div>
      </div>

      {shown.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title={events.length ? 'Nothing matches' : 'No holidays or events yet'}
          description={events.length ? 'Try another search or filter.' : 'Add holidays, celebrations and exam dates for the year.'}
        />
      ) : (
        <div className="space-y-4">
          {[...byMonth].map(([month, list]) => (
            <section key={month} aria-label={monthName(month)}>
              <h3 className="mb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{monthName(month)}</h3>
              <ul className="divide-y rounded-md border">
                {list.map((e) => {
                  const past = e.endDate < today
                  const days = daysBetween(e.startDate, e.endDate)
                  return (
                    <li key={e.id} className={cn('flex items-center gap-3 px-3 py-2.5', past && 'opacity-60')}>
                      <div className="w-24 shrink-0 text-sm font-medium tabular-nums sm:w-32">
                        {formatRange(e.startDate, e.endDate)}
                        {days > 1 && <span className="block text-xs font-normal text-muted-foreground">{days} days</span>}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-medium">{e.title}</span>
                          <TypeBadge type={e.type} />
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                          {scopeLabel(e, grades)}
                          {e.followsDay && ` · ${WEEKDAY_LABELS[e.followsDay].long}’s timetable`}
                          {e.description && ` · ${e.description}`}
                        </p>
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
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
