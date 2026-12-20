import { ArrowDown, ArrowUp, Layers, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { GRADE_PRESETS } from '@/constants'
import { ApiError, getErrorMessage } from '@/services'
import type { Grade } from '@/types'
import { Button } from '@/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/ui/card'
import { ConfirmDialog } from '@/ui/confirm-dialog'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Field, FieldError, FieldLabel } from '@/ui/field'
import { FormDialog } from '@/ui/form-dialog'
import { Input } from '@/ui/input'
import { Skeleton } from '@/ui/skeleton'
import { AddGradesDialog } from './AddGradesDialog'
import { useGradeMutations, useGrades } from './hooks'
import { gradeLabel } from '@/lib/academics'

/** The classes the school offers (Nursery, LKG … 12), in order. */
export function GradesPanel() {
  const query = useGrades()
  const { reorder, remove } = useGradeMutations()
  const [editing, setEditing] = useState<Grade | null>(null)
  /** Open "Add classes", optionally pre-filled from a quick-fill range */
  const [adding, setAdding] = useState<{ preset?: readonly string[] } | null>(null)
  const [toDelete, setToDelete] = useState<Grade | null>(null)
  const grades = query.data ?? []

  async function move(index: number, by: -1 | 1) {
    const ids = grades.map((g) => g.id)
    ;[ids[index], ids[index + by]] = [ids[index + by], ids[index]]
    try {
      await reorder.mutateAsync(ids)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Classes offered</CardTitle>
        <CardDescription>The classes your school teaches, lowest first. Sections (5-A, 5-B) are added on the Classes page.</CardDescription>
        {grades.length > 0 && (
          <CardAction>
            <Button size="sm" onClick={() => setAdding({})}>
              <Plus /> Add classes
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : query.isPending ? (
          <Skeleton className="h-24 w-full" />
        ) : grades.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="Which classes does your school have?"
            description="Pick a common range or set how many. You can review and edit every name before adding."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                {Object.entries(GRADE_PRESETS).map(([label, names]) => (
                  <Button key={label} variant="outline" size="sm" onClick={() => setAdding({ preset: names })}>
                    {label}
                  </Button>
                ))}
                <Button size="sm" onClick={() => setAdding({})}>
                  <Plus /> Add classes
                </Button>
              </div>
            }
          />
        ) : (
          <ul className="divide-y rounded-md border">
            {grades.map((g, i) => (
              <li key={g.id} className="flex items-center gap-2 px-3 py-2">
                <span className="w-6 text-xs tabular-nums text-muted-foreground">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <span className="font-medium">{gradeLabel(g.name)}</span>
                  <span className="ms-2 text-xs text-muted-foreground">
                    {g.classCount} {g.classCount === 1 ? 'section' : 'sections'}
                  </span>
                </div>
                <Button variant="ghost" size="icon-sm" aria-label={`Move ${g.name} up`} disabled={i === 0 || reorder.isPending} onClick={() => move(i, -1)}>
                  <ArrowUp />
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label={`Move ${g.name} down`} disabled={i === grades.length - 1 || reorder.isPending} onClick={() => move(i, 1)}>
                  <ArrowDown />
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label={`Rename ${g.name}`} onClick={() => setEditing(g)}>
                  <Pencil />
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label={`Delete ${g.name}`} onClick={() => setToDelete(g)}>
                  <Trash2 />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      {adding && <AddGradesDialog existing={grades} preset={adding.preset} onClose={() => setAdding(null)} />}
      {editing && <GradeDialog key={editing.id} grade={editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={`Delete ${gradeLabel(toDelete?.name ?? '')}?`}
        description="Only a class with no sections can be deleted."
        onConfirm={() => remove.mutateAsync(toDelete!.id)}
        successMessage={`${gradeLabel(toDelete?.name ?? '')} deleted`}
      />
    </Card>
  )
}

/** Rename one class. New classes are added with AddGradesDialog. */
function GradeDialog({ grade, onClose }: { grade: Grade; onClose: () => void }) {
  const { update } = useGradeMutations()
  const [name, setName] = useState(grade.name)
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const error = serverError ?? (submitted && !name.trim() ? 'Enter a class name' : null)

  async function submit() {
    setSubmitted(true)
    if (!name.trim()) return
    try {
      await update.mutateAsync({ id: grade.id, body: { name: name.trim() } })
      toast.success('Class renamed')
      onClose()
    } catch (e) {
      setServerError(ApiError.from(e).message)
    }
  }

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title="Rename class"
      submitLabel="Save"
      pending={update.isPending}
      onSubmit={submit}
      className="sm:max-w-sm"
    >
      <Field data-invalid={!!error}>
        <FieldLabel htmlFor="grade-name">Class name</FieldLabel>
        <Input id="grade-name" autoFocus value={name} maxLength={30} onChange={(e) => { setName(e.target.value); setServerError(null) }} placeholder="e.g. LKG or 5" />
        {error && <FieldError>{error}</FieldError>}
      </Field>
    </FormDialog>
  )
}
