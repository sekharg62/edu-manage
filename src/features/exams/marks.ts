import { ABSENT_CODE } from '@/constants'
import type { MarkInput, SheetStudent } from '@/types'

/** One row as typed: text so "4", "42." and "AB" can be typed naturally. */
export interface Cell {
  theory: string
  practical: string
  absent: boolean
}

export const toCell = (s: Pick<SheetStudent, 'theory' | 'practical' | 'isAbsent'>): Cell => ({
  theory: s.isAbsent || s.theory === null ? '' : String(s.theory),
  practical: s.isAbsent || s.practical === null ? '' : String(s.practical),
  absent: s.isAbsent,
})

export const sameCell = (a: Cell, b: Cell) =>
  a.absent === b.absent && a.theory.trim() === b.theory.trim() && a.practical.trim() === b.practical.trim()

/** Error for one typed value, or null. Empty is fine (not entered yet). */
export function cellError(text: string, max: number | null): string | null {
  const t = text.trim()
  if (!t || t.toUpperCase() === ABSENT_CODE) return null
  const n = Number(t)
  if (!Number.isFinite(n)) return 'Enter a number or AB'
  if (max === null) return 'No marks for this part'
  if (n < 0) return 'Can’t be negative'
  if (n > max) return `Max ${max}`
  if (Math.round(n * 2) !== n * 2) return 'Whole or half marks only'
  return null
}

const num = (t: string) => (t.trim() === '' ? null : Number(t.trim()))

/** A typed row as the API expects it. "AB" in either box marks the student absent. */
export function toInput(studentId: string, c: Cell): MarkInput {
  const absent = c.absent || c.theory.trim().toUpperCase() === ABSENT_CODE || c.practical.trim().toUpperCase() === ABSENT_CODE
  return absent
    ? { studentId, theory: null, practical: null, isAbsent: true }
    : { studentId, theory: num(c.theory), practical: num(c.practical), isAbsent: false }
}

/** Total of a typed row, or null while nothing valid is entered. */
export function cellTotal(c: Cell, practical: boolean): number | null {
  const m = toInput('', c)
  if (m.isAbsent) return 0
  if (m.theory === null && m.practical === null) return null
  const sum = (m.theory ?? 0) + (practical ? (m.practical ?? 0) : 0)
  return Number.isFinite(sum) ? Math.round(sum * 10) / 10 : null
}

/** Has a mark for every part, or is absent. */
export function cellComplete(c: Cell, practical: boolean) {
  const m = toInput('', c)
  return m.isAbsent || (m.theory !== null && (!practical || m.practical !== null))
}
