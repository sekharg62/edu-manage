import { ArrowLeft, BookOpen, CalendarRange, School, User } from 'lucide-react'
import { useState } from 'react'
import { SCHOOL_DAYS, WEEKDAY_LABELS } from '@/constants'
import { useSchoolTimetable } from '@/features/academics/hooks'
import type { Period, Ref } from '@/types'
import { Button } from '@/ui/button'
import { ErrorState } from '@/ui/error-state'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/ui/sheet'
import { Skeleton } from '@/ui/skeleton'
import { type ColorBy, type Focus, legendItems, useTimetableColors } from './colors'
import { SlotDetails } from './SlotDetails'
import { TimetableGrid } from './TimetableGrid'
import { TimetableLegend } from './TimetableLegend'

/** Whose week the side panel shows. */
export type WeekTarget = { kind: 'teacher' | 'class'; ref: Ref }

/**
 * Side panel with one teacher's or one section's full week, opened from any timetable.
 * Clicking a period inside it can jump to another teacher's or section's week; "Back" returns.
 */
export function WeekSheet({ target, onTarget, periods }: { target: WeekTarget | null; onTarget: (t: WeekTarget | null) => void; periods: Period[] }) {
  const [history, setHistory] = useState<WeekTarget[]>([])

  function go(next: WeekTarget) {
    if (target) setHistory((h) => [...h, target])
    onTarget(next)
  }
  function back() {
    const prev = history.at(-1)
    setHistory((h) => h.slice(0, -1))
    onTarget(prev ?? null)
  }
  function close() {
    setHistory([])
    onTarget(null)
  }

  return (
    <Sheet open={!!target} onOpenChange={(o) => !o && close()}>
      <SheetContent className="w-full overflow-y-auto data-[side=right]:sm:max-w-4xl">
        {target && <WeekBody key={`${target.kind}:${target.ref.id}`} target={target} periods={periods} onGo={go} onBack={history.length ? back : undefined} />}
      </SheetContent>
    </Sheet>
  )
}

function WeekBody({ target, periods, onGo, onBack }: { target: WeekTarget; periods: Period[]; onGo: (t: WeekTarget) => void; onBack?: () => void }) {
  const school = useSchoolTimetable()
  const isTeacher = target.kind === 'teacher'
  const [colorBy, setColorBy] = useState<ColorBy>(isTeacher ? 'class' : 'subject')
  const [focus, setFocus] = useState<Focus>(null)

  const entries = (school.data ?? []).filter((e) => (isTeacher ? e.teacher?.id === target.ref.id : e.class.id === target.ref.id))
  const swatchOf = useTimetableColors(entries)
  const teaching = periods.filter((p) => !p.isBreak).length
  const sections = new Set(entries.map((e) => e.class.id)).size
  const subjects = new Set(entries.map((e) => e.subject.id)).size
  const teachers = new Set(entries.flatMap((e) => (e.teacher ? [e.teacher.id] : []))).size
  const perDay = SCHOOL_DAYS.map((d) => ({ day: d, count: entries.filter((e) => e.day === d).length }))

  return (
    <>
      <SheetHeader className="border-b">
        {onBack && (
          <Button variant="ghost" size="sm" className="-ms-2 mb-1 w-fit" onClick={onBack}>
            <ArrowLeft /> Back
          </Button>
        )}
        <SheetTitle className="flex items-center gap-2 text-lg">
          {isTeacher ? <User className="size-5" /> : <School className="size-5" />}
          {isTeacher ? `${target.ref.name}’s week` : `Section ${target.ref.name} · week`}
        </SheetTitle>
        <SheetDescription>Click a period for details, or a colour to highlight it.</SheetDescription>
      </SheetHeader>

      <div className="space-y-4 px-4 pb-6">
        {school.isError ? (
          <ErrorState error={school.error} onRetry={() => school.refetch()} />
        ) : school.isPending ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Stat icon={CalendarRange} label="Periods a week" value={`${entries.length}${isTeacher ? '' : ` / ${teaching * SCHOOL_DAYS.length}`}`} />
              <Stat icon={BookOpen} label="Subjects" value={subjects} />
              {isTeacher ? <Stat icon={School} label="Sections" value={sections} /> : <Stat icon={User} label="Teachers" value={teachers} />}
              <Stat icon={CalendarRange} label={isTeacher ? 'Free periods' : 'Empty periods'} value={teaching * SCHOOL_DAYS.length - entries.length} />
            </div>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {perDay.map(({ day, count }) => (
                <span key={day} className="rounded border bg-muted/40 px-2 py-1">
                  {WEEKDAY_LABELS[day].short} <span className="font-semibold tabular-nums">{count}</span>
                </span>
              ))}
            </div>
            <TimetableLegend
              items={legendItems(entries, colorBy, swatchOf)}
              focus={focus}
              onFocus={setFocus}
              colorBy={colorBy}
              onColorBy={(by) => {
                setColorBy(by)
                setFocus(null)
              }}
              colorOptions={isTeacher ? ['class', 'subject'] : ['subject', 'teacher']}
            />
            <TimetableGrid
              periods={periods}
              entries={entries}
              variant={isTeacher ? 'teacher' : 'class'}
              colorBy={colorBy}
              focus={focus}
              swatchOf={swatchOf}
              renderDetails={(entry, period, close) => (
                <SlotDetails
                  entry={entry}
                  period={period}
                  swatch={swatchOf(entry, colorBy)}
                  onFocus={(f) => {
                    setFocus(f)
                    close()
                  }}
                  onTeacherWeek={isTeacher ? undefined : (t) => onGo({ kind: 'teacher', ref: t })}
                  onSectionWeek={isTeacher ? (c) => onGo({ kind: 'class', ref: c }) : undefined}
                />
              )}
            />
          </>
        )}
      </div>
    </>
  )
}

function Stat({ icon: Icon, label, value }: { icon: typeof User; label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-md border bg-card px-3 py-2">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="size-3.5" /> {label}
      </div>
      <div className="text-lg font-semibold tabular-nums">{value}</div>
    </div>
  )
}
