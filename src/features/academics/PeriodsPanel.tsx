import { BellRing, Coffee, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ApiError } from '@/services'
import type { Period } from '@/types'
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
import { AddPeriodsDialog } from './AddPeriodsDialog'
import { usePeriodMutations, usePeriods } from './hooks'
import { formatTime, TimePicker } from '@/ui/time-picker'

/** The school's bell timings: periods and breaks, in time order. */
export function PeriodsPanel() {
  const query = usePeriods()
  const { remove } = usePeriodMutations()
  const [editing, setEditing] = useState<Period | null>(null)
  const [adding, setAdding] = useState(false)
  const [toDelete, setToDelete] = useState<Period | null>(null)
  const periods = query.data ?? []

  return (
    <Card>
      <CardHeader>
        <CardTitle>Bell timings</CardTitle>
        <CardDescription>The periods of a school day. Breaks (lunch, recess) stay empty in the timetable.</CardDescription>
        {periods.length > 0 && (
          <CardAction>
            <Button size="sm" onClick={() => setAdding(true)}>
              <Plus /> Add periods
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : query.isPending ? (
          <Skeleton className="h-24 w-full" />
        ) : periods.length === 0 ? (
          <EmptyState
            icon={BellRing}
            title="No bell timings yet"
            description="Set up the whole school day at once: how many periods, how long, and where the breaks go."
            action={
              <Button size="sm" onClick={() => setAdding(true)}>
                <Plus /> Add periods
              </Button>
            }
          />
        ) : (
          <ul className="divide-y rounded-md border">
            {periods.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-3 py-2">
                <span className="w-40 shrink-0 text-sm tabular-nums">
                  {formatTime(p.startTime)} – {formatTime(p.endTime)}
                </span>
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  {p.isBreak && <Coffee className="size-4 text-muted-foreground" />}
                  <span className="truncate font-medium">{p.name}</span>
                  {p.isBreak && <Badge variant="secondary">Break</Badge>}
                </div>
                <Button variant="ghost" size="icon-sm" aria-label={`Edit ${p.name}`} onClick={() => setEditing(p)}>
                  <Pencil />
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label={`Delete ${p.name}`} onClick={() => setToDelete(p)}>
                  <Trash2 />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      {adding && <AddPeriodsDialog existing={periods} onClose={() => setAdding(false)} />}
      {editing && <PeriodDialog key={editing.id} period={editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={`Delete ${toDelete?.name}?`}
        description="Its slots are removed from every section’s timetable."
        onConfirm={() => remove.mutateAsync(toDelete!.id)}
        successMessage={`${toDelete?.name} deleted`}
      />
    </Card>
  )
}

/** Edit one period. New periods are added with AddPeriodsDialog. */
function PeriodDialog({ period, onClose }: { period: Period; onClose: () => void }) {
  const { update } = usePeriodMutations()
  const [form, setForm] = useState(() => ({ name: period.name, startTime: period.startTime, endTime: period.endTime, isBreak: period.isBreak }))
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const errors = {
    name: !form.name.trim() ? 'Enter a name' : null,
    endTime: !form.startTime || !form.endTime ? 'Choose both times' : form.endTime <= form.startTime ? 'End must be after start' : null,
  }

  async function submit() {
    setSubmitted(true)
    if (errors.name || errors.endTime) return
    const body = { ...form, name: form.name.trim() }
    try {
      await update.mutateAsync({ id: period.id, body })
      toast.success(`${body.name} updated`)
      onClose()
    } catch (e) {
      setError(ApiError.from(e).messages.join('. '))
    }
  }

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title="Edit period"
      submitLabel="Save"
      pending={update.isPending}
      error={error}
      onSubmit={submit}
      className="sm:max-w-md"
    >
      <Field data-invalid={submitted && !!errors.name}>
        <FieldLabel htmlFor="p-name">Name</FieldLabel>
        <Input id="p-name" autoFocus maxLength={30} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Period 1, Lunch…" />
        {submitted && errors.name && <FieldError>{errors.name}</FieldError>}
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field>
          <FieldLabel htmlFor="p-start">Starts</FieldLabel>
          <TimePicker id="p-start" value={form.startTime} onChange={(v) => setForm({ ...form, startTime: v })} />
        </Field>
        <Field data-invalid={submitted && !!errors.endTime}>
          <FieldLabel htmlFor="p-end">Ends</FieldLabel>
          <TimePicker id="p-end" value={form.endTime} onChange={(v) => setForm({ ...form, endTime: v })} aria-invalid={submitted && !!errors.endTime} />
          {submitted && errors.endTime && <FieldError>{errors.endTime}</FieldError>}
        </Field>
      </div>
      <Field orientation="horizontal">
        <Checkbox id="p-break" checked={form.isBreak} onCheckedChange={(c) => setForm({ ...form, isBreak: c === true })} />
        <div className="grid gap-0.5">
          <FieldLabel htmlFor="p-break">This is a break</FieldLabel>
          <FieldDescription>Lunch or recess: no subject is taught.</FieldDescription>
        </div>
      </Field>
    </FormDialog>
  )
}
