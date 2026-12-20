import { CalendarDays, Coffee } from 'lucide-react'
import { useState } from 'react'
import { cn } from 'cn'
import { SCHOOL_DAYS, WEEKDAY_LABELS } from '@/constants'
import { useClasses, useSchoolTimetable } from '@/features/academics/hooks'
import { useNow } from '@/hooks/use-now'
import { currentPeriod, nowInSchool } from '@/lib/school-day'
import type { Period, TimetableEntry, Weekday } from '@/types'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Popover, PopoverContent, PopoverTrigger } from '@/ui/popover'
import { Skeleton } from '@/ui/skeleton'
import { formatTime } from '@/ui/time-picker'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/tooltip'
import { type ColorBy, type Focus, legendItems, matchesFocus, useTimetableColors } from './colors'
import { SlotDetails } from './SlotDetails'
import { TimetableLegend } from './TimetableLegend'
import { type WeekTarget, WeekSheet } from './WeekSheet'

/**
 * The whole school for one day: every section down the side, every period across.
 * Highlight a subject or teacher to see where they are all day; the bottom row shows who is free.
 */
export function SchoolOverview({ periods }: { periods: Period[] }) {
  const school = useSchoolTimetable()
  const classes = useClasses()
  const swatchOf = useTimetableColors()
  const now = nowInSchool(useNow())
  const [day, setDay] = useState<Weekday>(SCHOOL_DAYS.includes(now.day) ? now.day : SCHOOL_DAYS[0])
  const [colorBy, setColorBy] = useState<ColorBy>('subject')
  const [focus, setFocus] = useState<Focus>(null)
  const [week, setWeek] = useState<WeekTarget | null>(null)
  const [openCell, setOpenCell] = useState<string | null>(null)

  if (school.isError || classes.isError) return <ErrorState error={school.error ?? classes.error} onRetry={() => { school.refetch(); classes.refetch() }} />
  if (school.isPending || classes.isPending) return <Skeleton className="h-96 w-full" />
  if (school.data.length === 0) {
    return (
      <div className="rounded-lg border bg-card">
        <EmptyState icon={CalendarDays} title="No timetable yet" description="Fill in each section’s timetable on the By section tab." />
      </div>
    )
  }

  const teaching = periods.filter((p) => !p.isBreak)
  const breakCount = periods.length - teaching.length
  const dayEntries = school.data.filter((e) => e.day === day)
  const byCell = new Map(dayEntries.map((e) => [`${e.class.id}|${e.periodId}`, e]))
  const allTeachers = new Map(school.data.flatMap((e) => (e.teacher ? [[e.teacher.id, e.teacher.name] as const] : [])))
  const nowCol = day === now.day ? currentPeriod(periods, now.minutes)?.id : undefined
  const sections = classes.data

  function freeTeachers(periodId: string) {
    const busy = new Set(dayEntries.filter((e) => e.periodId === periodId && e.teacher).map((e) => e.teacher!.id))
    return [...allTeachers].filter(([id]) => !busy.has(id)).map(([, name]) => name).sort()
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1" role="radiogroup" aria-label="Day">
        {SCHOOL_DAYS.map((d) => (
          <button
            key={d}
            type="button"
            role="radio"
            aria-checked={day === d}
            onClick={() => setDay(d)}
            className={cn('rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-accent', day === d && 'border-primary bg-primary text-primary-foreground hover:bg-primary')}
          >
            {WEEKDAY_LABELS[d].short}
            {d === now.day && <span className="ms-1 text-[10px] opacity-80">(today)</span>}
          </button>
        ))}
      </div>

      <TimetableLegend
        items={legendItems(school.data, colorBy, swatchOf)}
        focus={focus}
        onFocus={setFocus}
        colorBy={colorBy}
        onColorBy={(by) => {
          setColorBy(by)
          setFocus(null)
        }}
      />

      <div className="overflow-x-auto rounded-lg border bg-card">
        <table className="w-full border-collapse text-xs" style={{ minWidth: 120 + teaching.length * 110 + breakCount * 64 }}>
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="sticky left-0 z-10 w-24 bg-muted px-3 py-2 text-start font-medium text-muted-foreground">Section</th>
              {periods.map((p) =>
                p.isBreak ? (
                  <th
                    key={p.id}
                    title={`${p.name}, ${formatTime(p.startTime)} – ${formatTime(p.endTime)}`}
                    className={cn('w-16 bg-amber-50 px-1 py-2 text-center font-medium text-amber-800 dark:bg-amber-950/40 dark:text-amber-300', nowCol === p.id && 'ring-2 ring-inset ring-primary')}
                  >
                    <Coffee className="mx-auto size-3.5" aria-hidden />
                    <div className="mt-0.5 font-normal whitespace-nowrap tabular-nums opacity-80">{formatTime(p.startTime)}</div>
                  </th>
                ) : (
                  <th key={p.id} className={cn('px-1.5 py-2 text-start font-medium text-muted-foreground', nowCol === p.id && 'bg-primary/10 text-primary')}>
                    <div>{p.name}</div>
                    <div className="font-normal tabular-nums opacity-80">{formatTime(p.startTime)}</div>
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {sections.map((c, rowIndex) => (
              <tr key={c.id} className="border-b last:border-0">
                <th scope="row" className="sticky left-0 z-10 bg-card px-3 py-1 text-start">
                  <button type="button" className="font-semibold hover:underline" onClick={() => setWeek({ kind: 'class', ref: { id: c.id, name: c.name } })}>
                    {c.name}
                  </button>
                </th>
                {periods.map((p) => {
                  if (p.isBreak) {
                    // One tall cell spanning every section, like the band on a printed timetable.
                    return rowIndex === 0 ? (
                      <td
                        key={p.id}
                        rowSpan={sections.length}
                        className={cn('border-x bg-amber-50/70 p-0 align-top dark:bg-amber-950/25', nowCol === p.id && 'bg-primary/10')}
                      >
                        <div
                          aria-label={p.name}
                          className="flex flex-col items-center gap-0.5 px-1 pt-3 pb-3 text-[11px] leading-none font-semibold text-amber-800 uppercase dark:text-amber-300"
                        >
                          {[...p.name].map((ch, i) => (
                            <span key={i} aria-hidden>
                              {ch === ' ' ? '\u00a0' : ch}
                            </span>
                          ))}
                        </div>
                      </td>
                    ) : null
                  }
                  const entry = byCell.get(`${c.id}|${p.id}`)
                  return (
                    <td key={p.id} className={cn('p-0.5', nowCol === p.id && 'bg-primary/[0.04]')}>
                      {entry ? (
                        <Popover open={openCell === entry.id} onOpenChange={(o) => setOpenCell(o ? entry.id : null)}>
                          <PopoverTrigger
                            className="block w-full rounded text-start outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            aria-label={`${c.name}, ${p.name}: ${entry.subject.name}${entry.teacher ? `, ${entry.teacher.name}` : ''}`}
                          >
                            <MiniCell entry={entry} swatch={swatchOf(entry, colorBy)} dim={!matchesFocus(entry, focus)} />
                          </PopoverTrigger>
                          <PopoverContent align="start" className="w-72 p-0">
                            <SlotDetails
                              entry={entry}
                              period={p}
                              swatch={swatchOf(entry, colorBy)}
                              onFocus={(f) => {
                                setFocus(f)
                                setOpenCell(null)
                              }}
                              onTeacherWeek={(t) => {
                                setOpenCell(null)
                                setWeek({ kind: 'teacher', ref: t })
                              }}
                              onSectionWeek={(s) => {
                                setOpenCell(null)
                                setWeek({ kind: 'class', ref: s })
                              }}
                            />
                          </PopoverContent>
                        </Popover>
                      ) : (
                        <div className="flex h-10 items-center justify-center rounded border border-dashed text-muted-foreground/50">—</div>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t bg-muted/40">
              <th scope="row" className="sticky left-0 z-10 bg-muted px-3 py-2 text-start font-medium text-muted-foreground">
                Free teachers
              </th>
              {periods.map((p) => {
                if (p.isBreak) return <td key={p.id} className="bg-amber-50/70 dark:bg-amber-950/25" />
                const free = freeTeachers(p.id)
                return (
                  <td key={p.id} className="px-1.5 py-2">
                    <Tooltip>
                      <TooltipTrigger className="rounded px-1 font-semibold tabular-nums text-emerald-700 underline decoration-dotted underline-offset-2 dark:text-emerald-400">
                        {free.length} free
                      </TooltipTrigger>
                      <TooltipContent className="max-w-64">{free.length ? free.join(', ') : 'Everyone is teaching'}</TooltipContent>
                    </Tooltip>
                  </td>
                )
              })}
            </tr>
          </tfoot>
        </table>
      </div>

      <WeekSheet target={week} onTarget={setWeek} periods={periods} />
    </div>
  )
}

function MiniCell({ entry, swatch, dim }: { entry: TimetableEntry; swatch: { cell: string; accent: string }; dim: boolean }) {
  return (
    <div className={cn('h-10 rounded border border-l-[3px] px-1.5 py-1 leading-tight transition-opacity hover:brightness-95 dark:hover:brightness-125', swatch.cell, swatch.accent, dim && 'opacity-20 saturate-50')}>
      <div className="truncate font-semibold">{entry.subject.code ?? entry.subject.name}</div>
      <div className="truncate opacity-75">{entry.teacher?.name ?? '—'}</div>
    </div>
  )
}
