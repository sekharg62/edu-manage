import { CalendarRange, Clock, DoorOpen, Highlighter, School, User } from 'lucide-react'
import { cn } from 'cn'
import { WEEKDAY_LABELS } from '@/constants'
import type { Period, Ref, TimetableEntry } from '@/types'
import { Button } from '@/ui/button'
import { formatTime } from '@/ui/time-picker'
import type { Focus } from './colors'
import type { Swatch } from '@/lib/colors'

/** What a click on a period shows: who, where, when, and shortcuts to related schedules. */
export function SlotDetails({
  entry,
  period,
  swatch,
  onFocus,
  onTeacherWeek,
  onSectionWeek,
}: {
  entry: TimetableEntry
  period: Period
  swatch: Swatch
  onFocus: (focus: Focus) => void
  onTeacherWeek?: (teacher: Ref) => void
  onSectionWeek?: (section: Ref) => void
}) {
  return (
    <div>
      <div className={cn('rounded-t-md border-b border-l-4 px-3 py-2.5', swatch.cell, swatch.accent)}>
        <div className="font-semibold">{entry.subject.name}</div>
        <div className="text-xs opacity-75">{entry.subject.code ?? 'Subject'}</div>
      </div>
      <dl className="grid gap-1.5 px-3 py-2.5 text-sm">
        <Row icon={Clock}>
          {WEEKDAY_LABELS[entry.day].long}, {period.name} · {formatTime(period.startTime)} – {formatTime(period.endTime)}
        </Row>
        <Row icon={School}>Section {entry.class.name}</Row>
        <Row icon={User}>{entry.teacher?.name ?? <span className="italic text-muted-foreground">No teacher assigned</span>}</Row>
        {entry.room && <Row icon={DoorOpen}>Room {entry.room}</Row>}
      </dl>
      <div className="grid gap-1 border-t p-1.5">
        <Action icon={Highlighter} onClick={() => onFocus({ kind: 'subject', id: entry.subject.id, label: entry.subject.name })}>
          Highlight {entry.subject.name}
        </Action>
        {entry.teacher && (
          <Action icon={Highlighter} onClick={() => onFocus({ kind: 'teacher', id: entry.teacher!.id, label: entry.teacher!.name })}>
            Highlight {entry.teacher.name}
          </Action>
        )}
        {entry.teacher && onTeacherWeek && (
          <Action icon={CalendarRange} onClick={() => onTeacherWeek(entry.teacher!)}>
            {entry.teacher.name}’s week
          </Action>
        )}
        {onSectionWeek && (
          <Action icon={CalendarRange} onClick={() => onSectionWeek(entry.class)}>
            {entry.class.name}’s week
          </Action>
        )}
      </div>
    </div>
  )
}

function Row({ icon: Icon, children }: { icon: typeof Clock; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
      <dd className="min-w-0">{children}</dd>
    </div>
  )
}

function Action({ icon: Icon, onClick, children }: { icon: typeof Clock; onClick: () => void; children: React.ReactNode }) {
  return (
    <Button variant="ghost" size="sm" className="h-8 justify-start font-normal" onClick={onClick}>
      <Icon /> <span className="truncate">{children}</span>
    </Button>
  )
}
