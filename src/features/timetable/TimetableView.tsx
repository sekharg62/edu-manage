import { useState } from 'react'
import type { ClassSubject, Period, TimetableEntry } from '@/types'
import { type ColorBy, type Focus, legendItems, useTimetableColors } from './colors'
import { SlotDetails } from './SlotDetails'
import { TimetableGrid } from './TimetableGrid'
import { TimetableLegend } from './TimetableLegend'
import { type WeekTarget, WeekSheet } from './WeekSheet'

/**
 * A colourful timetable with its colour key: click a colour to highlight it, click a period for
 * details, and open any teacher's or section's whole week in a side panel.
 */
export function TimetableView({
  periods,
  entries,
  variant,
  edit,
}: {
  periods: Period[]
  entries: TimetableEntry[]
  /** "class": a section's week. "teacher": a teacher's week. */
  variant: 'class' | 'teacher'
  edit?: { classId: string; subjects: ClassSubject[] }
}) {
  const swatchOf = useTimetableColors(entries)
  const [colorBy, setColorBy] = useState<ColorBy>(variant === 'teacher' ? 'class' : 'subject')
  const [focus, setFocus] = useState<Focus>(null)
  const [week, setWeek] = useState<WeekTarget | null>(null)

  return (
    <div className="space-y-3">
      <TimetableLegend
        items={legendItems(entries, colorBy, swatchOf)}
        focus={focus}
        onFocus={setFocus}
        colorBy={colorBy}
        onColorBy={(by) => {
          setColorBy(by)
          setFocus(null)
        }}
        colorOptions={variant === 'teacher' ? ['class', 'subject'] : ['subject', 'teacher']}
      />
      <TimetableGrid
        periods={periods}
        entries={entries}
        variant={variant}
        edit={edit}
        colorBy={colorBy}
        focus={focus}
        swatchOf={swatchOf}
        onOpenTeacherWeek={(t) => setWeek({ kind: 'teacher', ref: t })}
        renderDetails={(entry, period, close) => (
          <SlotDetails
            entry={entry}
            period={period}
            swatch={swatchOf(entry, colorBy)}
            onFocus={(f) => {
              setFocus(f)
              close()
            }}
            onTeacherWeek={variant === 'class' ? (t) => setWeek({ kind: 'teacher', ref: t }) : undefined}
            onSectionWeek={variant === 'teacher' ? (c) => setWeek({ kind: 'class', ref: c }) : undefined}
          />
        )}
      />
      <WeekSheet target={week} onTarget={setWeek} periods={periods} />
    </div>
  )
}
