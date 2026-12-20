import { CalendarRange, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { formatDateOnly } from '@/lib/format'
import { ApiError, getErrorMessage } from '@/services'
import type { AcademicYear } from '@/types'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/ui/card'
import { Checkbox } from '@/ui/checkbox'
import { ConfirmDialog } from '@/ui/confirm-dialog'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/ui/field'
import { FormDialog } from '@/ui/form-dialog'
import { Input } from '@/ui/input'
import { Skeleton } from '@/ui/skeleton'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/tooltip'
import { AddYearsDialog } from './AddYearsDialog'
import { useAcademicYearMutations, useAcademicYears } from './hooks'
import { DatePicker } from '@/ui/date-picker'

/** Suggests the Indian school year (April – March) that contains today. */
function suggestYear() {
  const now = new Date()
  const start = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1
  return { name: `${start}-${String(start + 1).slice(2)}`, startDate: `${start}-04-01`, endDate: `${start + 1}-03-31` }
}

export function AcademicYearsPanel() {
  const query = useAcademicYears()
  const { update, remove } = useAcademicYearMutations()
  const [editing, setEditing] = useState<AcademicYear | null>(null)
  const [adding, setAdding] = useState(false)
  const [toDelete, setToDelete] = useState<AcademicYear | null>(null)
  const years = query.data ?? []

  async function makeCurrent(y: AcademicYear) {
    try {
      await update.mutateAsync({ id: y.id, body: { isCurrent: true } })
      toast.success(`${y.name} is now the current year`)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Academic years</CardTitle>
        <CardDescription>Sections, students and the timetable belong to a year. New pages open the current year.</CardDescription>
        <CardAction>
          <Button size="sm" onClick={() => setAdding(true)}>
            <Plus /> Add years
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : query.isPending ? (
          <Skeleton className="h-24 w-full" />
        ) : years.length === 0 ? (
          <EmptyState
            icon={CalendarRange}
            title="No academic year yet"
            description="Start with the current school year. You can add the next one when it begins."
            action={
              <Button size="sm" onClick={() => setAdding(true)}>
                <Plus /> Add {suggestYear().name}
              </Button>
            }
          />
        ) : (
          <ul className="divide-y rounded-md border">
            {years.map((y) => (
              <li key={y.id} className="flex items-center gap-1.5 px-3 py-2.5">
                <div className="me-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{y.name}</span>
                    {y.isCurrent && <Badge>Current</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatDateOnly(y.startDate)} – {formatDateOnly(y.endDate)} · {y.classCount} {y.classCount === 1 ? 'section' : 'sections'}
                  </p>
                </div>
                {!y.isCurrent && (
                  <Button variant="outline" size="sm" onClick={() => makeCurrent(y)}>
                    <Star /> Make current
                  </Button>
                )}
                <Button variant="ghost" size="icon-sm" aria-label={`Edit ${y.name}`} onClick={() => setEditing(y)}>
                  <Pencil />
                </Button>
                {y.isCurrent ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      {/* span: a disabled button doesn't show a tooltip */}
                      <span tabIndex={0} aria-label={`${y.name} can't be deleted while it is the current year`}>
                        <Button variant="ghost" size="icon-sm" disabled aria-hidden tabIndex={-1}>
                          <Trash2 />
                        </Button>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>The current year can't be deleted</TooltipContent>
                  </Tooltip>
                ) : (
                  <Button variant="ghost" size="icon-sm" aria-label={`Delete ${y.name}`} onClick={() => setToDelete(y)}>
                    <Trash2 />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      {adding && <AddYearsDialog existing={years} onClose={() => setAdding(false)} />}
      {editing && <AcademicYearDialog key={editing.id} year={editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={`Delete ${toDelete?.name}?`}
        description="Only a year with no sections, exams or fees can be deleted."
        onConfirm={() => remove.mutateAsync(toDelete!.id)}
        successMessage={`${toDelete?.name} deleted`}
      />
    </Card>
  )
}

/** Edit one year. New years are added with AddYearsDialog. */
function AcademicYearDialog({ year, onClose }: { year: AcademicYear; onClose: () => void }) {
  const { update } = useAcademicYearMutations()
  const [form, setForm] = useState(() => ({ name: year.name, startDate: year.startDate.slice(0, 10), endDate: year.endDate.slice(0, 10), isCurrent: year.isCurrent }))
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [nameError, setNameError] = useState<string | null>(null)

  const errors = {
    name: form.name.trim().length < 2 ? 'Enter a name, e.g. 2026-27' : nameError,
    endDate: !form.startDate || !form.endDate ? 'Choose both dates' : form.endDate <= form.startDate ? 'End date must be after the start date' : null,
  }
  const show = (k: keyof typeof errors) => (submitted || (k === 'name' && nameError) ? errors[k] : null)

  async function submit() {
    setSubmitted(true)
    if (errors.name || errors.endDate) return
    const body = { name: form.name.trim(), startDate: form.startDate, endDate: form.endDate, ...(form.isCurrent && { isCurrent: true }) }
    try {
      await update.mutateAsync({ id: year.id, body })
      toast.success(`${body.name} updated`)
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
      title="Edit academic year"
      submitLabel="Save"
      pending={update.isPending}
      error={error}
      onSubmit={submit}
    >
      <Field data-invalid={!!show('name')}>
        <FieldLabel htmlFor="ay-name">Name</FieldLabel>
        <Input id="ay-name" autoFocus value={form.name} onChange={(e) => { setForm({ ...form, name: e.target.value }); setNameError(null) }} placeholder="2026-27" />
        {show('name') && <FieldError>{errors.name}</FieldError>}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="ay-start">Starts</FieldLabel>
          <DatePicker id="ay-start" value={form.startDate} onChange={(v) => setForm({ ...form, startDate: v })} yearsBack={5} yearsAhead={5} />
        </Field>
        <Field data-invalid={!!show('endDate')}>
          <FieldLabel htmlFor="ay-end">Ends</FieldLabel>
          <DatePicker id="ay-end" value={form.endDate} onChange={(v) => setForm({ ...form, endDate: v })} min={form.startDate || undefined} yearsBack={5} yearsAhead={6} aria-invalid={!!show('endDate')} />
          {show('endDate') && <FieldError>{errors.endDate}</FieldError>}
        </Field>
      </div>
      {!year.isCurrent && (
        <Field orientation="horizontal">
          <Checkbox id="ay-current" checked={form.isCurrent} onCheckedChange={(c) => setForm({ ...form, isCurrent: c === true })} />
          <div className="grid gap-0.5">
            <FieldLabel htmlFor="ay-current">Make this the current year</FieldLabel>
            <FieldDescription>Pages will open this year by default.</FieldDescription>
          </div>
        </Field>
      )}
    </FormDialog>
  )
}
