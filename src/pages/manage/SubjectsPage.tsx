import { BookOpen, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { useSubjectMutations, useSubjects } from '@/features/academics/hooks'
import { useIsAdmin } from '@/features/auth'
import { ApiError } from '@/services'
import type { Subject } from '@/types'
import { Button } from '@/ui/button'
import { ConfirmDialog } from '@/ui/confirm-dialog'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/ui/field'
import { FormDialog } from '@/ui/form-dialog'
import { Input } from '@/ui/input'
import { PageHeader } from '@/ui/page-header'
import { Skeleton } from '@/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui/table'

export function SubjectsPage() {
  const isAdmin = useIsAdmin()
  const query = useSubjects()
  const { remove } = useSubjectMutations()
  const [editing, setEditing] = useState<Subject | 'new' | null>(null)
  const [toDelete, setToDelete] = useState<Subject | null>(null)
  const subjects = query.data ?? []

  const addButton = isAdmin && (
    <Button onClick={() => setEditing('new')}>
      <Plus /> Add subject
    </Button>
  )

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Subjects"
        description="All subjects taught in your school. Choose which sections study each one on the section’s page."
        actions={subjects.length > 0 && addButton}
      />

      {query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <div className="overflow-hidden rounded-lg border bg-card">
          {query.isPending ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-8 w-full" />)}
            </div>
          ) : subjects.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No subjects yet"
              description={isAdmin ? 'Add the subjects your school teaches, e.g. English, Mathematics, EVS.' : 'Your school admin hasn’t added subjects yet.'}
              action={addButton}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="ps-4">Subject</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Taught in</TableHead>
                  {isAdmin && <TableHead className="w-24 pe-4"><span className="sr-only">Actions</span></TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {subjects.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="ps-4 font-medium">{s.name}</TableCell>
                    <TableCell>{s.code ? <span className="font-mono text-xs">{s.code}</span> : '—'}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {s.classCount} {s.classCount === 1 ? 'section' : 'sections'}
                    </TableCell>
                    {isAdmin && (
                      <TableCell className="pe-4 text-end whitespace-nowrap">
                        <Button variant="ghost" size="icon-sm" aria-label={`Edit ${s.name}`} onClick={() => setEditing(s)}>
                          <Pencil />
                        </Button>
                        <Button variant="ghost" size="icon-sm" aria-label={`Delete ${s.name}`} onClick={() => setToDelete(s)}>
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
      )}

      {editing && <SubjectDialog key={editing === 'new' ? 'new' : editing.id} subject={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={`Delete ${toDelete?.name}?`}
        description="Only a subject that no section studies can be deleted."
        onConfirm={() => remove.mutateAsync(toDelete!.id)}
        successMessage={`${toDelete?.name} deleted`}
      />
    </div>
  )
}

function SubjectDialog({ subject, onClose }: { subject: Subject | null; onClose: () => void }) {
  const { create, update } = useSubjectMutations()
  const [form, setForm] = useState({ name: subject?.name ?? '', code: subject?.code ?? '' })
  const [submitted, setSubmitted] = useState(false)
  const [nameError, setNameError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const shownNameError = nameError ?? (submitted && !form.name.trim() ? 'Enter the subject name' : null)

  async function submit() {
    setSubmitted(true)
    if (!form.name.trim()) return
    const body = { name: form.name.trim(), code: form.code.trim() || null }
    try {
      if (subject) await update.mutateAsync({ id: subject.id, body })
      else await create.mutateAsync(body)
      toast.success(subject ? `${body.name} updated` : `${body.name} added`)
      onClose()
    } catch (e) {
      const err = ApiError.from(e)
      if (err.isConflict) setNameError(err.message)
      else setError(err.messages.join('. '))
    }
  }

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={subject ? 'Edit subject' : 'Add subject'}
      submitLabel={subject ? 'Save' : 'Add subject'}
      pending={create.isPending || update.isPending}
      error={error}
      onSubmit={submit}
      className="sm:max-w-md"
    >
      <Field data-invalid={!!shownNameError}>
        <FieldLabel htmlFor="sub-name">Name</FieldLabel>
        <Input id="sub-name" autoFocus maxLength={60} value={form.name} onChange={(e) => { setForm({ ...form, name: e.target.value }); setNameError(null) }} placeholder="e.g. Mathematics" />
        {shownNameError && <FieldError>{shownNameError}</FieldError>}
      </Field>
      <Field>
        <FieldLabel htmlFor="sub-code">Code <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel>
        <Input id="sub-code" maxLength={20} className="uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="e.g. MATH" />
        <FieldDescription>A short label shown in the timetable.</FieldDescription>
      </Field>
    </FormDialog>
  )
}
