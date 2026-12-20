import { BookOpen, Copy, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { useClasses, useClassMutations, useSubjects, useTeacherOptions } from '@/features/academics/hooks'
import { ClassSelect, TeacherSelect } from '@/features/academics/pickers'
import { getErrorMessage } from '@/services'
import type { ClassSectionDetail, ClassSubject } from '@/types'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { ConfirmDialog } from '@/ui/confirm-dialog'
import { EmptyState } from '@/ui/empty-state'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/ui/field'
import { FormDialog } from '@/ui/form-dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui/table'

/** Subjects taught in a section and who teaches each. Admins edit; teachers read. */
export function SectionSubjects({ section, isAdmin }: { section: ClassSectionDetail; isAdmin: boolean }) {
  const teachers = useTeacherOptions(isAdmin)
  const { setSubjectTeacher, removeSubject } = useClassMutations()
  const [adding, setAdding] = useState(false)
  const [copying, setCopying] = useState(false)
  const [toRemove, setToRemove] = useState<ClassSubject | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)

  async function changeTeacher(entry: ClassSubject, teacherId: string | null) {
    setSavingId(entry.id)
    try {
      await setSubjectTeacher.mutateAsync({ classId: section.id, entryId: entry.id, teacherId })
      toast.success(teacherId ? `${entry.subject.name} assigned` : `${entry.subject.name} unassigned`)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSavingId(null)
    }
  }

  const actions = isAdmin && (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" onClick={() => setAdding(true)}>
        <Plus /> Add subject
      </Button>
      <Button size="sm" variant="outline" onClick={() => setCopying(true)}>
        <Copy /> Copy from another section
      </Button>
    </div>
  )

  return (
    <div className="space-y-4">
      {section.subjects.length > 0 && actions}
      <div className="overflow-hidden rounded-lg border bg-card">
        {section.subjects.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No subjects in this section"
            description={isAdmin ? 'Add subjects one by one, or copy them from another section.' : 'Your admin hasn’t added subjects yet.'}
            action={actions}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="ps-4">Subject</TableHead>
                <TableHead>Teacher</TableHead>
                {isAdmin && <TableHead className="w-12 pe-4"><span className="sr-only">Remove</span></TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {section.subjects.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="ps-4 font-medium">
                    {s.subject.name}
                    {s.subject.code && <span className="ms-2 font-mono text-xs text-muted-foreground">{s.subject.code}</span>}
                  </TableCell>
                  <TableCell>
                    {isAdmin ? (
                      <TeacherSelect
                        value={s.teacher?.id ?? null}
                        onChange={(id) => changeTeacher(s, id)}
                        teachers={teachers.data ?? (s.teacher ? [s.teacher] : [])}
                        disabled={savingId === s.id}
                        className="w-full max-w-64"
                      />
                    ) : (
                      s.teacher?.name ?? <span className="text-muted-foreground italic">Not assigned</span>
                    )}
                  </TableCell>
                  {isAdmin && (
                    <TableCell className="pe-4 text-end">
                      <Button variant="ghost" size="icon-sm" aria-label={`Remove ${s.subject.name}`} onClick={() => setToRemove(s)}>
                        <Trash2 />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {adding && <AddSubjectDialog section={section} onClose={() => setAdding(false)} />}
      {copying && <CopySubjectsDialog section={section} onClose={() => setCopying(false)} />}
      <ConfirmDialog
        open={!!toRemove}
        onOpenChange={(o) => !o && setToRemove(null)}
        title={`Remove ${toRemove?.subject.name} from ${section.name}?`}
        description="Its periods are cleared from this section’s timetable."
        confirmLabel="Remove"
        onConfirm={() => removeSubject.mutateAsync({ classId: section.id, entryId: toRemove!.id })}
        successMessage={`${toRemove?.subject.name} removed`}
      />
    </div>
  )
}

function AddSubjectDialog({ section, onClose }: { section: ClassSectionDetail; onClose: () => void }) {
  const subjects = useSubjects()
  const teachers = useTeacherOptions()
  const { addSubject } = useClassMutations()
  const taken = new Set(section.subjects.map((s) => s.subject.id))
  const available = (subjects.data ?? []).filter((s) => !taken.has(s.id))
  const [subjectId, setSubjectId] = useState('')
  const [teacherId, setTeacherId] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit() {
    setSubmitted(true)
    if (!subjectId) return
    try {
      const entry = await addSubject.mutateAsync({ classId: section.id, body: { subjectId, teacherId } })
      toast.success(`${entry.subject.name} added to ${section.name}`)
      onClose()
    } catch (e) {
      setError(getErrorMessage(e))
    }
  }

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={`Add subject to ${section.name}`}
      submitLabel="Add subject"
      pending={addSubject.isPending}
      error={error}
      onSubmit={submit}
      className="sm:max-w-md"
    >
      <Field data-invalid={submitted && !subjectId}>
        <FieldLabel htmlFor="cs-subject">Subject</FieldLabel>
        <Select value={subjectId} onValueChange={setSubjectId} disabled={subjects.isPending}>
          <SelectTrigger id="cs-subject" className="w-full">
            <SelectValue placeholder="Choose a subject" />
          </SelectTrigger>
          <SelectContent>
            {available.map((s) => (
              <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {submitted && !subjectId && <FieldError>Choose a subject</FieldError>}
        {subjects.isSuccess && available.length === 0 && (
          <FieldDescription>
            {subjects.data.length === 0 ? 'Add subjects on the Subjects page first.' : 'Every subject is already in this section.'}
          </FieldDescription>
        )}
      </Field>
      <Field>
        <FieldLabel htmlFor="cs-teacher">Teacher</FieldLabel>
        <TeacherSelect id="cs-teacher" value={teacherId} onChange={setTeacherId} teachers={teachers.data ?? []} disabled={teachers.isPending} />
      </Field>
    </FormDialog>
  )
}

function CopySubjectsDialog({ section, onClose }: { section: ClassSectionDetail; onClose: () => void }) {
  const classes = useClasses({ academicYearId: section.academicYearId })
  const { copySubjects } = useClassMutations()
  const others = (classes.data ?? []).filter((c) => c.id !== section.id && c.subjectCount > 0)
  const [fromClassId, setFromClassId] = useState<string | null>(null)
  const [withTeachers, setWithTeachers] = useState(true)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit() {
    setSubmitted(true)
    if (!fromClassId) return
    try {
      const before = section.subjects.length
      const updated = await copySubjects.mutateAsync({ classId: section.id, body: { fromClassId, withTeachers } })
      const added = updated.subjects.length - before
      toast.success(added > 0 ? `Copied ${added} ${added === 1 ? 'subject' : 'subjects'}` : 'Nothing new to copy')
      onClose()
    } catch (e) {
      setError(getErrorMessage(e))
    }
  }

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={`Copy subjects into ${section.name}`}
      description="Subjects already in this section are kept as they are."
      submitLabel="Copy subjects"
      pending={copySubjects.isPending}
      error={error}
      onSubmit={submit}
      className="sm:max-w-md"
    >
      <Field data-invalid={submitted && !fromClassId}>
        <FieldLabel htmlFor="copy-from">Copy from</FieldLabel>
        <ClassSelect id="copy-from" value={fromClassId} onChange={setFromClassId} classes={others} disabled={classes.isPending} />
        {submitted && !fromClassId && <FieldError>Choose a section</FieldError>}
        {classes.isSuccess && others.length === 0 && <FieldDescription>No other section has subjects yet.</FieldDescription>}
      </Field>
      <Field orientation="horizontal">
        <Checkbox id="copy-teachers" checked={withTeachers} onCheckedChange={(c) => setWithTeachers(c === true)} />
        <div className="grid gap-0.5">
          <FieldLabel htmlFor="copy-teachers">Also copy the teachers</FieldLabel>
          <FieldDescription>Useful when the same teachers take parallel sections.</FieldDescription>
        </div>
      </Field>
    </FormDialog>
  )
}
