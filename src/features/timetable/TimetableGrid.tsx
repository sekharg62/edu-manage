import { CalendarRange, Coffee, Plus, X } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { SCHOOL_DAYS, WEEKDAY_LABELS } from '@/constants'
import { useTimetableMutations } from '@/features/academics/hooks'
import { useNow } from '@/hooks/use-now'
import { currentPeriod, nowInSchool } from '@/lib/school-day'
import { getErrorMessage } from '@/services'
import type { ClassSubject, Period, Ref, TimetableEntry, Weekday } from '@/types'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/ui/popover'
import { formatTime } from '@/ui/time-picker'
import { type ColorBy, type Focus, matchesFocus, type SwatchOf, useTimetableColors } from './colors'

interface TimetableGridProps {
  periods: Period[]
  entries: TimetableEntry[]
  /** "class": cells show subject + teacher. "teacher": cells show section + subject. */
  variant: 'class' | 'teacher'
  /** Lets an admin fill and clear the cells of this section */
  edit?: { classId: string; subjects: ClassSubject[] }
  days?: Weekday[]
  /** Colour cells by subject (default) or by teacher */
  colorBy?: ColorBy
  /** Highlight one subject / teacher / section; other periods fade */
  focus?: Focus
  /** View mode: what a click on a period shows. `close` hides it. */
  renderDetails?: (entry: TimetableEntry, period: Period, close: () => void) => ReactNode
  /** Colours to use (from the parent view); defaults to colours for these entries */
  swatchOf?: SwatchOf
  /** Edit mode: adds "View <teacher>'s week" to a period's menu */
  onOpenTeacherWeek?: (teacher: Ref) => void
}

/**
 * Colourful week grid: periods down the side, days across the top. Scrolls sideways on phones.
 * Today's column and the period running now are marked.
 */
export function TimetableGrid({
  periods,
  entries,
  variant,
  edit,
  days = SCHOOL_DAYS,
  colorBy = 'subject',
  focus = null,
  renderDetails,
  onOpenTeacherWeek,
  swatchOf: swatchFromParent,
}: TimetableGridProps) {
  const { setSlot, clearSlot } = useTimetableMutations()
  const ownSwatch = useTimetableColors(entries)
  const swatchOf = swatchFromParent ?? ownSwatch
  const now = nowInSchool(useNow())
  const nowPeriod = currentPeriod(periods, now.minutes)
  const [openCell, setOpenCell] = useState<string | null>(null)
  const byCell = new Map(entries.map((e) => [`${e.day}|${e.periodId}`, e]))
  const busy = setSlot.isPending || clearSlot.isPending

  async function choose(day: Weekday, period: Period, subjectId: string) {
    if (!edit) return
    try {
      await setSlot.mutateAsync({ classId: edit.classId, day, periodId: period.id, subjectId })
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  async function clear(entry: TimetableEntry) {
    try {
      await clearSlot.mutateAsync(entry.id)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <div className="overflow-x-auto rounded-lg border bg-card">
      <table className="w-full min-w-[720px] table-fixed border-collapse text-sm">
        <thead>
          <tr className="border-b bg-muted/40">
            <th className="w-32 px-3 py-2 text-start text-xs font-medium text-muted-foreground">Period</th>
            {days.map((d) => (
              <th
                key={d}
                className={cn('px-2 py-2 text-start text-xs font-medium text-muted-foreground', d === now.day && 'bg-primary/10 text-primary')}
                aria-current={d === now.day ? 'date' : undefined}
              >
                {WEEKDAY_LABELS[d].short}
                {d === now.day && <span className="ms-1.5 rounded bg-primary px-1 py-px text-[10px] font-semibold text-primary-foreground">Today</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {periods.map((p) => {
            const isNowRow = nowPeriod?.id === p.id && days.includes(now.day)
            if (p.isBreak) {
              return (
                <tr key={p.id} className="border-b last:border-0">
                  <td className="px-3 py-1.5 text-xs tabular-nums text-muted-foreground">
                    {formatTime(p.startTime)} – {formatTime(p.endTime)}
                  </td>
                  <td colSpan={days.length} className="bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
                    <Coffee className="me-1.5 inline size-3.5 align-[-2px]" />
                    {p.name}
                    {isNowRow && <NowBadge className="ms-2" />}
                  </td>
                </tr>
              )
            }
            return (
              <tr key={p.id} className="border-b last:border-0">
                <td className={cn('px-3 py-2 align-top', isNowRow && 'bg-primary/5')}>
                  <div className="flex items-center gap-1.5 font-medium">
                    {p.name}
                    {isNowRow && <NowBadge />}
                  </div>
                  <div className="text-xs tabular-nums text-muted-foreground">
                    {formatTime(p.startTime)} – {formatTime(p.endTime)}
                  </div>
                </td>
                {days.map((d) => {
                  const entry = byCell.get(`${d}|${p.id}`)
                  const cell = (
                    <Cell
                      entry={entry}
                      variant={variant}
                      editable={!!edit}
                      swatch={entry ? swatchOf(entry, colorBy) : undefined}
                      dim={!!entry && !matchesFocus(entry, focus)}
                      live={d === now.day && isNowRow}
                    />
                  )
                  const tdClass = cn('p-1 align-top', d === now.day && 'bg-primary/[0.04]')
                  const label = `${WEEKDAY_LABELS[d].long}, ${p.name}: ${entry ? `${entry.subject.name}${variant === 'teacher' ? `, ${entry.class.name}` : entry.teacher ? `, ${entry.teacher.name}` : ''}` : 'free'}`

                  if (edit) {
                    return (
                      <td key={d} className={tdClass}>
                        <DropdownMenu>
                          <DropdownMenuTrigger disabled={busy} className="block w-full rounded-md text-start outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={label}>
                            {cell}
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start" className="w-60">
                            <DropdownMenuLabel>
                              {WEEKDAY_LABELS[d].long} · {p.name}
                            </DropdownMenuLabel>
                            {edit.subjects.length === 0 ? (
                              <DropdownMenuItem disabled>Add subjects to this section first</DropdownMenuItem>
                            ) : (
                              edit.subjects.map((s) => (
                                <DropdownMenuItem key={s.id} onSelect={() => choose(d, p, s.subject.id)}>
                                  <div className="min-w-0">
                                    <div className={cn('truncate', entry?.subject.id === s.subject.id && 'font-semibold')}>{s.subject.name}</div>
                                    <div className="truncate text-xs text-muted-foreground">{s.teacher?.name ?? 'No teacher assigned'}</div>
                                  </div>
                                </DropdownMenuItem>
                              ))
                            )}
                            {entry && (
                              <>
                                <DropdownMenuSeparator />
                                {entry.teacher && onOpenTeacherWeek && (
                                  <DropdownMenuItem onSelect={() => onOpenTeacherWeek(entry.teacher!)}>
                                    <CalendarRange /> {entry.teacher.name}’s week
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem variant="destructive" onSelect={() => clear(entry)}>
                                  <X /> Clear
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    )
                  }
                  if (entry && renderDetails) {
                    return (
                      <td key={d} className={tdClass}>
                        <Popover open={openCell === entry.id} onOpenChange={(o) => setOpenCell(o ? entry.id : null)}>
                          <PopoverTrigger className="block w-full rounded-md text-start outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={label}>
                            {cell}
                          </PopoverTrigger>
                          <PopoverContent align="start" className="w-72 p-0">
                            {renderDetails(entry, p, () => setOpenCell(null))}
                          </PopoverContent>
                        </Popover>
                      </td>
                    )
                  }
                  return (
                    <td key={d} className={tdClass} aria-label={label}>
                      {cell}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function NowBadge({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded bg-primary px-1 py-px text-[10px] font-semibold text-primary-foreground', className)}>
      <span className="size-1.5 animate-pulse rounded-full bg-primary-foreground" /> Now
    </span>
  )
}

function Cell({
  entry,
  variant,
  editable,
  swatch,
  dim,
  live,
}: {
  entry?: TimetableEntry
  variant: 'class' | 'teacher'
  editable: boolean
  swatch?: { cell: string; accent: string }
  dim: boolean
  live: boolean
}) {
  if (!entry || !swatch) {
    return (
      <div
        className={cn(
          'flex h-14 items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground/60',
          editable && 'hover:border-primary/50 hover:bg-accent hover:text-muted-foreground',
          live && 'ring-2 ring-primary/60',
        )}
      >
        {editable ? <Plus className="size-4" /> : 'Free'}
      </div>
    )
  }
  const title = variant === 'class' ? entry.subject.name : entry.class.name
  const subtitle = variant === 'class' ? (entry.teacher?.name ?? 'No teacher') : entry.subject.name
  return (
    <div
      className={cn(
        'h-14 rounded-md border border-l-4 px-2 py-1.5 transition-[opacity,filter] duration-200',
        swatch.cell,
        swatch.accent,
        'hover:brightness-95 dark:hover:brightness-125',
        dim && 'opacity-25 saturate-50',
        live && 'ring-2 ring-primary ring-offset-1 ring-offset-background',
      )}
    >
      <div className="truncate text-sm font-semibold" title={entry.subject.name}>
        {title}
      </div>
      <div className={cn('truncate text-xs opacity-75', variant === 'class' && !entry.teacher && 'italic')}>{subtitle}</div>
    </div>
  )
}
