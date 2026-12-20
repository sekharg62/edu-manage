import { useMemo } from 'react'
import { useSchoolTimetable, useSubjects } from '@/features/academics/hooks'
import { colorScale, type Swatch } from '@/lib/colors'
import type { TimetableEntry } from '@/types'

/** What the colours mean: one colour per subject, per teacher, or per section. */
export type ColorBy = 'subject' | 'teacher' | 'class'

export const COLOR_BY_LABELS: Record<ColorBy, string> = { subject: 'Subject', teacher: 'Teacher', class: 'Section' }

/** A highlighted subject / teacher / section: matching periods stay bright, the rest fade. */
export type Focus = { kind: 'subject' | 'teacher' | 'class'; id: string; label: string } | null

export const NO_TEACHER = 'none'

export function colorKey(e: TimetableEntry, by: ColorBy) {
  if (by === 'subject') return e.subject.id
  if (by === 'class') return e.class.id
  return e.teacher?.id ?? NO_TEACHER
}

export function matchesFocus(e: TimetableEntry, focus: Focus) {
  if (!focus) return true
  if (focus.kind === 'subject') return e.subject.id === focus.id
  if (focus.kind === 'teacher') return (e.teacher?.id ?? NO_TEACHER) === focus.id
  return e.class.id === focus.id
}

export type SwatchOf = (e: TimetableEntry, by: ColorBy) => Swatch

/**
 * Colour lookups for a timetable view. Subjects use the school's subject list, so Mathematics
 * has the same colour on every page. Teachers and sections (too many for distinct colours school-wide)
 * are coloured from `entries`, the periods on screen, so they never share a colour within a view.
 */
export function useTimetableColors(entries?: TimetableEntry[]): SwatchOf {
  const subjects = useSubjects()
  const school = useSchoolTimetable()
  const pool = entries ?? school.data
  return useMemo(() => {
    const subjectScale = colorScale(subjects.data?.map((s) => s.id) ?? [])
    const teacherScale = colorScale(pool?.flatMap((e) => (e.teacher ? [e.teacher.id] : [])) ?? [])
    const classScale = colorScale(pool?.map((e) => e.class.id) ?? [])
    return (e: TimetableEntry, by: ColorBy): Swatch =>
      by === 'subject' ? subjectScale(e.subject.id) : by === 'class' ? classScale(e.class.id) : teacherScale(e.teacher?.id ?? NO_TEACHER)
  }, [subjects.data, pool])
}

export interface LegendItem {
  key: string
  label: string
  count: number
  swatch: Swatch
  focus: NonNullable<Focus>
}

/** One legend chip per subject (or teacher) in `entries`, busiest first. */
export function legendItems(entries: TimetableEntry[], by: ColorBy, swatchOf: SwatchOf): LegendItem[] {
  const map = new Map<string, LegendItem>()
  for (const e of entries) {
    const key = colorKey(e, by)
    const item = map.get(key)
    if (item) item.count++
    else {
      const label = by === 'subject' ? e.subject.name : by === 'class' ? e.class.name : (e.teacher?.name ?? 'No teacher')
      map.set(key, { key, label, count: 1, swatch: swatchOf(e, by), focus: { kind: by, id: key, label } })
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}
