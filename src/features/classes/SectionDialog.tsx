import { useState } from 'react'
import { toast } from 'sonner'
import { useClassMutations, useGrades, useTeacherOptions } from '@/features/academics/hooks'
import { TeacherSelect } from '@/features/academics/pickers'
import { ApiError } from '@/services'
import type { ClassSection } from '@/types'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/ui/field'
import { FormDialog } from '@/ui/form-dialog'
import { Input } from '@/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select'

/** Add a section (class + letter) to a year, or edit its letter, class teacher and room. */
export function SectionDialog({
  section,
  academicYearId,
  defaultGradeId,
  onClose,
  onCreated,
}: {
  section: ClassSection | null
  academicYearId?: string
  defaultGradeId?: string
  onClose: () => void
  onCreated?: (id: string) => void
}) {
  const grades = useGrades()
  const teachers = useTeacherOptions()
  const { create, update } = useClassMutations()
  const [form, setForm] = useState({
    gradeId: section?.grade.id ?? defaultGradeId ?? '',
    section: section?.section ?? 'A',
    classTeacherId: section?.classTeacher?.id ?? null,
    room: section?.room ?? '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [sectionError, setSectionError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const errors = {
    gradeId: !form.gradeId ? 'Choose a class' : null,
    section: sectionError ?? (!form.section.trim() ? 'Enter a section, e.g. A' : null),
  }

  async function submit() {
    setSubmitted(true)
    if (errors.gradeId || errors.section) return
    const body = { section: form.section.trim().toUpperCase(), classTeacherId: form.classTeacherId, room: form.room.trim() || null }
    try {
      if (section) {
        await update.mutateAsync({ id: section.id, body })
        toast.success('Section updated')
      } else {
        const created = await create.mutateAsync({ ...body, gradeId: form.gradeId, academicYearId })
        toast.success(`Section ${created.name} added`)
        onCreated?.(created.id)
      }
      onClose()
    } catch (e) {
      const err = ApiError.from(e)
      if (err.isConflict) setSectionError(err.message)
      else setError(err.messages.join('. '))
    }
  }

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={section ? `Edit section ${section.name}` : 'Add section'}
      submitLabel={section ? 'Save' : 'Add section'}
      pending={create.isPending || update.isPending}
      error={error}
      onSubmit={submit}
      className="sm:max-w-md"
    >
      <div className="grid grid-cols-2 gap-4">
        <Field data-invalid={submitted && !!errors.gradeId}>
          <FieldLabel htmlFor="sec-grade">Class</FieldLabel>
          <Select value={form.gradeId} onValueChange={(v) => setForm({ ...form, gradeId: v })} disabled={!!section}>
            <SelectTrigger id="sec-grade" className="w-full">
              <SelectValue placeholder="Choose" />
            </SelectTrigger>
            <SelectContent>
              {(grades.data ?? []).map((g) => (
                <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {submitted && errors.gradeId && <FieldError>{errors.gradeId}</FieldError>}
        </Field>
        <Field data-invalid={(submitted || !!sectionError) && !!errors.section}>
          <FieldLabel htmlFor="sec-letter">Section</FieldLabel>
          <Input
            id="sec-letter"
            autoFocus
            maxLength={10}
            className="uppercase"
            value={form.section}
            onChange={(e) => { setForm({ ...form, section: e.target.value }); setSectionError(null) }}
          />
        </Field>
      </div>
      {(submitted || sectionError) && errors.section && <FieldError className="-mt-3">{errors.section}</FieldError>}
      <Field>
        <FieldLabel htmlFor="sec-teacher">Class teacher</FieldLabel>
        <TeacherSelect id="sec-teacher" value={form.classTeacherId} onChange={(v) => setForm({ ...form, classTeacherId: v })} teachers={teachers.data ?? []} disabled={teachers.isPending} />
        {teachers.data?.length === 0 && <FieldDescription>Add teachers on the Teachers page to choose one.</FieldDescription>}
      </Field>
      <Field>
        <FieldLabel htmlFor="sec-room">Room <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel>
        <Input id="sec-room" maxLength={30} value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} placeholder="e.g. Room 12" />
      </Field>
    </FormDialog>
  )
}
