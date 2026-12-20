import { AlertCircle, ListPlus, Pencil, Plus, Power, Trash2, Wallet } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ACADEMIC_MONTHS, FEE_SCHEDULE_LABELS, MONTH_SHORT, SUGGESTED_FEE_HEADS } from '@/constants'
import { ApiError, getErrorMessage } from '@/services'
import type { FeeHead, FeeHeadRequest, FeeSchedule } from '@/types'
import { Alert, AlertDescription } from '@/ui/alert'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { ConfirmDialog } from '@/ui/confirm-dialog'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/ui/field'
import { FormDialog } from '@/ui/form-dialog'
import { Input } from '@/ui/input'
import { NumberStepper } from '@/ui/number-stepper'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select'
import { Skeleton } from '@/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/tooltip'
import { cn } from 'cn'
import { useFeeHeadMutations, useFeeHeads } from '../hooks'
import { SectionCard } from '../shared'

function whenCharged(h: Pick<FeeHead, 'schedule' | 'months'>) {
  if (h.schedule === 'MONTHLY') return 'Every month'
  if (h.schedule === 'ONE_TIME') return 'Once, at admission'
  const months = ACADEMIC_MONTHS.filter((m) => h.months.includes(m)).map((m) => MONTH_SHORT[m - 1])
  return months.join(', ')
}

/** The kinds of fee the school charges. Every school makes its own list. */
export function FeeHeads() {
  const heads = useFeeHeads()
  const { create, update, remove } = useFeeHeadMutations()
  const [editing, setEditing] = useState<FeeHead | 'new' | null>(null)
  const [deleting, setDeleting] = useState<FeeHead | null>(null)
  const [seeding, setSeeding] = useState(false)

  async function addSuggested() {
    setSeeding(true)
    let added = 0
    for (const h of SUGGESTED_FEE_HEADS) {
      try {
        await create.mutateAsync({ ...h, months: [...h.months] })
        added++
      } catch (e) {
        toast.error(`${h.name}: ${getErrorMessage(e)}`)
        break
      }
    }
    setSeeding(false)
    if (added) toast.success(`${added} fee heads added. Rename or remove any you don’t use.`)
  }

  const toggleActive = (h: FeeHead) =>
    update.mutate(
      { id: h.id, body: { active: !h.active } },
      { onSuccess: () => toast.success(h.active ? `${h.name} turned off` : `${h.name} turned on`), onError: (e) => toast.error(getErrorMessage(e)) },
    )

  return (
    <SectionCard
      title="Fee heads"
      description="The kinds of fee your school charges, and when each is charged."
      actions={
        heads.data?.length ? (
          <Button size="sm" onClick={() => setEditing('new')}>
            <Plus /> Add fee head
          </Button>
        ) : undefined
      }
    >
      {heads.isError ? (
        <ErrorState error={heads.error} onRetry={() => heads.refetch()} />
      ) : !heads.data ? (
        <Skeleton className="m-4 h-40" />
      ) : heads.data.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No fee heads yet"
          description="Start with the usual ones (tuition, development, exam, admission, transport) and change them to suit your school."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={addSuggested} disabled={seeding}>
                <ListPlus /> {seeding ? 'Adding…' : 'Add suggested heads'}
              </Button>
              <Button variant="outline" onClick={() => setEditing('new')}>
                <Plus /> Add my own
              </Button>
            </div>
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fee head</TableHead>
                <TableHead>Charged</TableHead>
                <TableHead className="text-end">Due day</TableHead>
                <TableHead>Who pays</TableHead>
                <TableHead className="w-32 text-end">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {heads.data.map((h) => (
                <TableRow key={h.id} className={cn(!h.active && 'opacity-60')}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{h.name}</span>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {h.code}
                      </Badge>
                      {!h.active && <Badge variant="secondary">Off</Badge>}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{whenCharged(h)}</TableCell>
                  <TableCell className="text-end tabular-nums">{h.schedule === 'ONE_TIME' ? '—' : h.dueDay}</TableCell>
                  <TableCell className="text-muted-foreground">{h.optional ? 'Only students it’s assigned to' : 'Every student in the class'}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <IconButton label="Edit" onClick={() => setEditing(h)}>
                        <Pencil />
                      </IconButton>
                      <IconButton label={h.active ? 'Turn off (stop charging)' : 'Turn on'} onClick={() => toggleActive(h)}>
                        <Power className={cn(h.active ? 'text-emerald-600' : 'text-muted-foreground')} />
                      </IconButton>
                      <IconButton
                        label={h.inUse ? 'Already charged to students: turn it off instead' : 'Delete'}
                        onClick={() => setDeleting(h)}
                        disabled={h.inUse}
                      >
                        <Trash2 />
                      </IconButton>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {editing && <FeeHeadDialog head={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${deleting?.name}?`}
        description="Its amounts in the class grid are removed too."
        confirmLabel="Delete"
        destructive
        onConfirm={() => remove.mutateAsync(deleting!.id)}
        successMessage="Fee head deleted"
      />
    </SectionCard>
  )
}

function IconButton({ label, children, onClick, disabled }: { label: string; children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {/* span keeps the tooltip working on a disabled button */}
        <span tabIndex={disabled ? 0 : -1}>
          <Button variant="ghost" size="icon" className="size-8" aria-label={label} onClick={onClick} disabled={disabled}>
            {children}
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

type Errors = Partial<Record<'name' | 'code' | 'months', string>>

function FeeHeadDialog({ head, onClose }: { head: FeeHead | null; onClose: () => void }) {
  const { create, update } = useFeeHeadMutations()
  const [form, setForm] = useState<Required<Omit<FeeHeadRequest, 'active'>>>({
    name: head?.name ?? '',
    code: head?.code ?? '',
    schedule: head?.schedule ?? 'MONTHLY',
    months: head?.months ?? [],
    dueDay: head?.dueDay ?? 10,
    optional: head?.optional ?? false,
  })
  const [codeTouched, setCodeTouched] = useState(!!head)
  const [errors, setErrors] = useState<Errors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const saving = create.isPending || update.isPending

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => {
    setForm((f) => ({ ...f, [k]: v }))
    setErrors((e) => {
      const { [k as keyof Errors]: _drop, ...rest } = e
      return rest
    })
  }

  function onName(name: string) {
    set('name', name)
    // Suggest a code from the name until the user edits the code
    if (!codeTouched) {
      const words = name.toUpperCase().replace(/[^A-Z0-9 ]/g, '').split(/\s+/).filter((w) => w && w !== 'FEE' && w !== 'FEES')
      const code = words.length > 1 ? words.map((w) => w[0]).join('') : (words[0] ?? '').slice(0, 4)
      setForm((f) => ({ ...f, code: code.slice(0, 8) }))
    }
  }

  function validate(): Errors {
    const e: Errors = {}
    if (form.name.trim().length < 2) e.name = 'Enter a name'
    if (!/^[A-Z0-9]{2,8}$/.test(form.code)) e.code = '2–8 letters or digits'
    if (form.schedule === 'SELECTED_MONTHS' && form.months.length === 0) e.months = 'Pick at least one month'
    return e
  }

  async function submit() {
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return
    setServerError(null)
    const body: FeeHeadRequest = { ...form, name: form.name.trim(), months: form.schedule === 'SELECTED_MONTHS' ? form.months : [] }
    try {
      if (head) await update.mutateAsync({ id: head.id, body })
      else await create.mutateAsync(body)
      toast.success(head ? 'Fee head saved' : `${body.name} added`)
      onClose()
    } catch (err) {
      const msg = getErrorMessage(err)
      if (ApiError.from(err).isConflict && /code/i.test(msg)) setErrors({ code: msg })
      else if (ApiError.from(err).isConflict) setErrors({ name: msg })
      else setServerError(msg)
    }
  }

  const toggleMonth = (m: number) => set('months', form.months.includes(m) ? form.months.filter((x) => x !== m) : [...form.months, m])

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={head ? `Edit ${head.name}` : 'Add fee head'}
      description="Amounts per class are set in the grid below."
      submitLabel={head ? 'Save' : 'Add fee head'}
      pending={saving}
      error={serverError}
      onSubmit={submit}
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="fh-name">Name</FieldLabel>
          <Input id="fh-name" autoFocus value={form.name} onChange={(e) => onName(e.target.value)} placeholder="e.g. Development fee" aria-invalid={!!errors.name} disabled={saving} />
          {errors.name && <FieldError>{errors.name}</FieldError>}
        </Field>
        <Field data-invalid={!!errors.code}>
          <FieldLabel htmlFor="fh-code">Short code</FieldLabel>
          <Input
            id="fh-code"
            value={form.code}
            onChange={(e) => {
              setCodeTouched(true)
              set('code', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8))
            }}
            placeholder="DEV"
            className="font-mono uppercase"
            aria-invalid={!!errors.code}
            disabled={saving}
          />
          {errors.code && <FieldError>{errors.code}</FieldError>}
        </Field>
      </div>

      <Field>
        <FieldLabel htmlFor="fh-schedule">When is it charged?</FieldLabel>
        <Select value={form.schedule} onValueChange={(v) => set('schedule', v as FeeSchedule)} disabled={saving}>
          <SelectTrigger id="fh-schedule" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(FEE_SCHEDULE_LABELS) as FeeSchedule[]).map((s) => (
              <SelectItem key={s} value={s}>
                {FEE_SCHEDULE_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {form.schedule === 'ONE_TIME' && <FieldDescription>Charged once to students admitted this academic year.</FieldDescription>}
      </Field>

      {form.schedule === 'SELECTED_MONTHS' && (
        <Field data-invalid={!!errors.months}>
          <FieldLabel>Months</FieldLabel>
          <div className="grid grid-cols-6 gap-1.5" role="group" aria-label="Months">
            {ACADEMIC_MONTHS.map((m) => {
              const on = form.months.includes(m)
              return (
                <Button key={m} type="button" size="sm" variant={on ? 'default' : 'outline'} aria-pressed={on} onClick={() => toggleMonth(m)} disabled={saving}>
                  {MONTH_SHORT[m - 1]}
                </Button>
              )
            })}
          </div>
          {errors.months ? <FieldError>{errors.months}</FieldError> : <FieldDescription>E.g. April only for a yearly fee, or Sep + Feb for exams.</FieldDescription>}
        </Field>
      )}

      {form.schedule !== 'ONE_TIME' && (
        <Field>
          <FieldLabel htmlFor="fh-due">Due by day of the month</FieldLabel>
          <NumberStepper id="fh-due" value={form.dueDay} onChange={(v) => set('dueDay', v)} min={1} max={28} className="w-40" disabled={saving} />
          <FieldDescription>After this day an unpaid fee shows as overdue.</FieldDescription>
        </Field>
      )}

      <Field orientation="horizontal">
        <Checkbox id="fh-optional" checked={form.optional} onCheckedChange={(c) => set('optional', c === true)} disabled={saving} />
        <div>
          <FieldLabel htmlFor="fh-optional">Optional (only some students)</FieldLabel>
          <FieldDescription>For transport, hostel, computer and the like. Assign it per student when collecting.</FieldDescription>
        </div>
      </Field>

      {head?.inUse && (
        <Alert>
          <AlertCircle />
          <AlertDescription>Dues already charged keep their old amount and title. Changes apply to dues generated from now on.</AlertDescription>
        </Alert>
      )}
    </FormDialog>
  )
}
