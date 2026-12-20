import type { ClassSection, Ref } from '@/types'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/ui/select'
import { gradeLabel } from '@/lib/academics'

const NONE = '__none__'

/** Teacher dropdown with a "No teacher" option. `value` null = none. */
export function TeacherSelect({
  id,
  value,
  onChange,
  teachers,
  disabled,
  noneLabel = 'No teacher yet',
  className = 'w-full',
}: {
  id?: string
  value: string | null
  onChange: (teacherId: string | null) => void
  teachers: Ref[]
  disabled?: boolean
  noneLabel?: string
  className?: string
}) {
  return (
    <Select value={value ?? NONE} onValueChange={(v) => onChange(v === NONE ? null : v)} disabled={disabled}>
      <SelectTrigger id={id} className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NONE}>
          <span className="text-muted-foreground">{noneLabel}</span>
        </SelectItem>
        {teachers.map((t) => (
          <SelectItem key={t.id} value={t.id}>
            {t.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** Section dropdown grouped by class (Class 5 → 5-A, 5-B). */
export function ClassSelect({
  id,
  value,
  onChange,
  classes,
  placeholder = 'Choose a section',
  allLabel,
  disabled,
  className = 'w-full',
}: {
  id?: string
  value: string | null
  onChange: (classId: string | null) => void
  classes: ClassSection[]
  placeholder?: string
  /** Adds an "all sections" option that maps to null */
  allLabel?: string
  disabled?: boolean
  className?: string
}) {
  const groups = new Map<string, ClassSection[]>()
  for (const c of classes) groups.set(c.grade.name, [...(groups.get(c.grade.name) ?? []), c])
  return (
    <Select value={value ?? (allLabel ? NONE : '')} onValueChange={(v) => onChange(v === NONE ? null : v)} disabled={disabled}>
      <SelectTrigger id={id} className={className}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {allLabel && <SelectItem value={NONE}>{allLabel}</SelectItem>}
        {[...groups].map(([grade, sections]) => (
          <SelectGroup key={grade}>
            <SelectLabel>{gradeLabel(grade)}</SelectLabel>
            {sections.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  )
}
