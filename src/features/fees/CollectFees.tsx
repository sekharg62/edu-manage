import { BadgePercent, Ban, CheckCircle2, Phone, Printer, ReceiptIndianRupee, Settings2, Trash2, Undo2, Wallet, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { GUARDIAN_RELATION_LABELS, PAYMENT_MODE_LABELS, PAYMENT_MODES, PAYMENT_REFERENCE_LABELS, ROUTES } from '@/constants'
import { todayString } from '@/lib/attendance'
import { formatDateOnly, formatMobile } from '@/lib/format'
import { formatRupees, paiseToInput, rupeesToPaise } from '@/lib/money'
import { getErrorMessage } from '@/services'
import type { FeeDue, PaymentMode, StudentFeeAccount } from '@/types'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { ConfirmDialog } from '@/ui/confirm-dialog'
import { DatePicker } from '@/ui/date-picker'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Field, FieldError, FieldLabel } from '@/ui/field'
import { Input } from '@/ui/input'
import { Skeleton } from '@/ui/skeleton'
import { Spinner } from '@/ui/spinner'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/tooltip'
import { cn } from 'cn'
import { DueActionDialog } from './DueActionDialog'
import { useCreateReceipt, useDueMutations, useFeeAccount } from './hooks'
import { DueStatusBadge, SectionCard } from './shared'
import { StudentFeeSettingsDialog } from './StudentFeeSettingsDialog'
import { StudentPicker } from './StudentPicker'

const balance = (d: FeeDue) => d.amountPaise - d.discountPaise - d.paidPaise

/** The counter: find a student, tick the dues being paid, take the money, print the receipt. */
export function CollectFees({ studentId, onStudent }: { studentId: string | null; onStudent: (id: string | null) => void }) {
  const account = useFeeAccount(studentId)

  return (
    <div className="space-y-4">
      <StudentPicker autoFocus={!studentId} onPick={(s) => onStudent(s.id)} />
      {!studentId ? (
        <div className="rounded-lg border bg-card">
          <EmptyState
            icon={ReceiptIndianRupee}
            title="Find a student to collect fees"
            description="Search by name, admission number, or the parent’s mobile number. Their unpaid fees show here, oldest first."
          />
        </div>
      ) : account.isError ? (
        <ErrorState error={account.error} onRetry={() => account.refetch()} />
      ) : !account.data ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <Account key={studentId} data={account.data} onClose={() => onStudent(null)} />
      )}
    </div>
  )
}

function Account({ data, onClose }: { data: StudentFeeAccount; onClose: () => void }) {
  const { student, dues, receipts } = data
  const today = todayString()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const totalDue = dues.reduce((s, d) => s + balance(d), 0)
  const overdue = dues.filter((d) => d.dueDate.slice(0, 10) < today && balance(d) > 0).reduce((s, d) => s + balance(d), 0)
  const g = student.guardian

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 rounded-lg border bg-card p-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold">{student.name}</h2>
          <p className="text-sm text-muted-foreground">
            {student.className}
            {student.rollNo != null && ` · Roll ${student.rollNo}`} · Adm. {student.admissionNo}
          </p>
        </div>
        <div className="flex flex-wrap gap-6 text-sm">
          <Figure label="Due now" value={formatRupees(totalDue)} tone={totalDue ? 'text-red-700 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'} />
          {overdue > 0 && <Figure label="Overdue" value={formatRupees(overdue)} tone="text-red-700 dark:text-red-400" />}
          <Figure label="Paid this year" value={formatRupees(data.paidThisYearPaise)} />
        </div>
        <div className="flex flex-wrap gap-2">
          {g && (
            <Button variant="outline" size="sm" asChild>
              <a href={`tel:+91${g.mobile}`} title={formatMobile(g.mobile)}>
                <Phone /> {GUARDIAN_RELATION_LABELS[g.relation as keyof typeof GUARDIAN_RELATION_LABELS] ?? g.relation}
              </a>
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => setSettingsOpen(true)}>
            <Settings2 /> Fee settings
          </Button>
          <Button variant="ghost" size="icon" className="size-8" aria-label="Close student" onClick={onClose}>
            <X />
          </Button>
        </div>
      </div>

      {dues.length === 0 ? (
        <div className="rounded-lg border bg-card">
          <EmptyState icon={CheckCircle2} title="Nothing due" description="All generated fees are paid. New dues appear after you generate a month in Setup." />
        </div>
      ) : (
        <Payment key={dues.map((d) => `${d.id}:${balance(d)}`).join()} studentId={student.id} dues={dues} today={today} />
      )}

      {receipts.length > 0 && (
        <SectionCard title="Receipts this year">
          <ul className="divide-y">
            {receipts.map((r) => (
              <li key={r.id}>
                <Link to={ROUTES.feeReceipt(r.id)} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-muted/50">
                  <span className={cn('font-mono', r.cancelled && 'line-through opacity-60')}>{r.receiptNo}</span>
                  <span className="text-muted-foreground">{formatDateOnly(r.paidOn)}</span>
                  <span className="text-muted-foreground">{PAYMENT_MODE_LABELS[r.mode]}</span>
                  {r.cancelled && <span className="text-xs font-medium text-destructive">Cancelled</span>}
                  <span className={cn('ms-auto font-medium tabular-nums', r.cancelled && 'line-through opacity-60')}>{formatRupees(r.totalPaise)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      {settingsOpen && <StudentFeeSettingsDialog studentId={student.id} studentName={student.name} onClose={() => setSettingsOpen(false)} />}
    </div>
  )
}

function Figure({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn('text-base font-semibold tabular-nums', tone)}>{value}</p>
    </div>
  )
}

function Payment({ studentId, dues, today }: { studentId: string; dues: FeeDue[]; today: string }) {
  const navigate = useNavigate()
  const create = useCreateReceipt()
  const { update, remove } = useDueMutations()
  // Amount typed per due, in rupees. All dues are ticked with their full balance to start.
  const [pay, setPay] = useState<Record<string, string>>(() => Object.fromEntries(dues.map((d) => [d.id, paiseToInput(balance(d))])))
  const [received, setReceived] = useState('')
  const [mode, setMode] = useState<PaymentMode>('CASH')
  const [reference, setReference] = useState('')
  const [paidOn, setPaidOn] = useState(today)
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [refError, setRefError] = useState<string | null>(null)
  // One key per receipt being written: a double click or a retry after a timeout can't charge twice
  const [idempotencyKey] = useState(() => crypto.randomUUID())
  const [action, setAction] = useState<{ due: FeeDue; kind: 'DISCOUNT' | 'WAIVE' } | null>(null)
  const [deleting, setDeleting] = useState<FeeDue | null>(null)

  const lines = useMemo(
    () => dues.map((d) => ({ due: d, paise: rupeesToPaise(pay[d.id] ?? '') ?? 0, raw: pay[d.id] ?? '' })).filter((l) => l.raw !== '' || l.paise > 0),
    [dues, pay],
  )
  const total = lines.reduce((s, l) => s + l.paise, 0)
  const badLines = dues.filter((d) => {
    const raw = pay[d.id] ?? ''
    if (raw.trim() === '') return false
    const p = rupeesToPaise(raw)
    return p == null || p > balance(d)
  })

  /** Spreads an amount over the dues, oldest first (the list is already oldest first). */
  function allocate(text: string) {
    setReceived(text)
    let left = rupeesToPaise(text)
    if (left == null) return
    const next: Record<string, string> = {}
    for (const d of dues) {
      const take = Math.min(left, balance(d))
      next[d.id] = take > 0 ? paiseToInput(take) : ''
      left -= take
    }
    setPay(next)
  }

  function toggle(d: FeeDue, on: boolean) {
    setReceived('')
    setPay((p) => ({ ...p, [d.id]: on ? paiseToInput(balance(d)) : '' }))
  }

  const refLabel = PAYMENT_REFERENCE_LABELS[mode]

  async function submit() {
    setError(null)
    if (badLines.length) return setError(`Check the amount for ${badLines[0].title}: it can’t be more than what’s due.`)
    const payLines = lines.filter((l) => l.paise > 0)
    if (!payLines.length) return setError('Tick at least one fee or type the amount received.')
    if (refLabel && reference.trim().length < 2) return setRefError(`Enter the ${refLabel}`)
    try {
      const receipt = await create.mutateAsync({
        studentId,
        mode,
        reference: refLabel ? reference.trim() : null,
        paidOn,
        note: note.trim() || null,
        idempotencyKey,
        lines: payLines.map((l) => ({ dueId: l.due.id, amountPaise: l.paise })),
      })
      toast.success(`Receipt ${receipt.receiptNo} saved`)
      navigate(`${ROUTES.feeReceipt(receipt.id)}?print=1`)
    } catch (e) {
      setError(getErrorMessage(e))
    }
  }

  const someOn = lines.some((l) => l.paise > 0)
  const allOn = dues.every((d) => (rupeesToPaise(pay[d.id] ?? '') ?? 0) > 0)

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
      <SectionCard title="Unpaid fees" description="Oldest first. Untick or change an amount for a part payment.">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-xs text-muted-foreground">
                <th className="w-10 px-3 py-2">
                  <Checkbox
                    aria-label="Pay all"
                    checked={allOn ? true : someOn ? 'indeterminate' : false}
                    onCheckedChange={(c) => {
                      setReceived('')
                      setPay(Object.fromEntries(dues.map((d) => [d.id, c === true ? paiseToInput(balance(d)) : ''])))
                    }}
                  />
                </th>
                <th className="px-2 py-2 text-start font-medium">Fee</th>
                <th className="px-2 py-2 text-end font-medium">Due</th>
                <th className="w-32 px-2 py-2 text-end font-medium">Paying now</th>
                <th className="w-24 px-2 py-2 text-end font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {dues.map((d) => {
                const b = balance(d)
                const isOverdue = d.dueDate.slice(0, 10) < today
                const value = pay[d.id] ?? ''
                const on = (rupeesToPaise(value) ?? 0) > 0
                const bad = badLines.includes(d)
                return (
                  <tr key={d.id} className={cn('border-b last:border-0', on && 'bg-primary/5')}>
                    <td className="px-3 py-2">
                      <Checkbox checked={on} onCheckedChange={(c) => toggle(d, c === true)} aria-label={`Pay ${d.title}`} />
                    </td>
                    <td className="px-2 py-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{d.title}</span>
                        <DueStatusBadge status={d.status} overdue={isOverdue} />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Due {formatDateOnly(d.dueDate)}
                        {d.discountPaise > 0 && ` · ${formatRupees(d.discountPaise)} concession`}
                        {d.paidPaise > 0 && ` · ${formatRupees(d.paidPaise)} paid`}
                        {d.note && ` · ${d.note}`}
                      </p>
                    </td>
                    <td className="px-2 py-2 text-end font-medium tabular-nums">{formatRupees(b)}</td>
                    <td className="px-2 py-2">
                      <div className={cn('flex items-center rounded-md border bg-background focus-within:ring-2 focus-within:ring-ring/50', bad && 'border-destructive')}>
                        <span className="ps-2 text-xs text-muted-foreground">₹</span>
                        <input
                          inputMode="decimal"
                          aria-label={`Amount for ${d.title}`}
                          aria-invalid={bad}
                          className="h-8 w-full min-w-0 bg-transparent px-1.5 text-end tabular-nums outline-none"
                          value={value}
                          placeholder="0"
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => {
                            setReceived('')
                            setPay((p) => ({ ...p, [d.id]: e.target.value.replace(/[^\d.,]/g, '') }))
                          }}
                        />
                      </div>
                    </td>
                    <td className="px-2 py-2">
                      <div className="flex justify-end gap-0.5">
                        {d.status === 'WAIVED' || d.discountPaise > 0 ? (
                          <RowButton label="Remove concession" onClick={() => update.mutate({ id: d.id, body: { action: 'RESTORE' } }, { onSuccess: () => toast.success('Concession removed'), onError: (e) => toast.error(getErrorMessage(e)) })}>
                            <Undo2 />
                          </RowButton>
                        ) : (
                          <RowButton label="Give a concession" onClick={() => setAction({ due: d, kind: 'DISCOUNT' })}>
                            <BadgePercent />
                          </RowButton>
                        )}
                        <RowButton label={d.paidPaise ? 'Part paid: can’t waive' : 'Waive this fee'} disabled={d.paidPaise > 0} onClick={() => setAction({ due: d, kind: 'WAIVE' })}>
                          <Ban />
                        </RowButton>
                        <RowButton label={d.paidPaise ? 'Part paid: can’t delete' : 'Delete (charged by mistake)'} disabled={d.paidPaise > 0} onClick={() => setDeleting(d)}>
                          <Trash2 />
                        </RowButton>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard title="Payment" className="h-fit lg:sticky lg:top-4">
        <form
          className="space-y-4 p-4"
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            void submit()
          }}
        >
          <Field>
            <FieldLabel htmlFor="pay-received">Amount received (optional)</FieldLabel>
            <Input id="pay-received" inputMode="decimal" placeholder="Type to fill the oldest fees first" value={received} onChange={(e) => allocate(e.target.value.replace(/[^\d.,]/g, ''))} />
          </Field>

          <Field>
            <FieldLabel>Paid by</FieldLabel>
            <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Payment mode">
              {PAYMENT_MODES.map((m) => (
                <Button
                  key={m}
                  type="button"
                  size="sm"
                  role="radio"
                  aria-checked={mode === m}
                  variant={mode === m ? 'default' : 'outline'}
                  className={cn(m === 'BANK_TRANSFER' && 'col-span-2')}
                  onClick={() => {
                    setMode(m)
                    setRefError(null)
                  }}
                >
                  {PAYMENT_MODE_LABELS[m]}
                </Button>
              ))}
            </div>
          </Field>

          {refLabel && (
            <Field data-invalid={!!refError}>
              <FieldLabel htmlFor="pay-ref">{refLabel}</FieldLabel>
              <Input id="pay-ref" value={reference} maxLength={100} onChange={(e) => (setReference(e.target.value), setRefError(null))} aria-invalid={!!refError} />
              {refError && <FieldError>{refError}</FieldError>}
            </Field>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Field>
              <FieldLabel htmlFor="pay-date">Date</FieldLabel>
              <DatePicker id="pay-date" value={paidOn} onChange={(d) => d && setPaidOn(d)} noFuture yearsBack={1} />
            </Field>
            <Field>
              <FieldLabel htmlFor="pay-note">Note</FieldLabel>
              <Input id="pay-note" value={note} maxLength={200} placeholder="Optional" onChange={(e) => setNote(e.target.value)} />
            </Field>
          </div>

          <div className="flex items-baseline justify-between border-t pt-4">
            <span className="text-sm text-muted-foreground">
              Total · {lines.filter((l) => l.paise > 0).length} {lines.filter((l) => l.paise > 0).length === 1 ? 'fee' : 'fees'}
            </span>
            <span className="text-2xl font-semibold tabular-nums">{formatRupees(total)}</span>
          </div>

          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}

          <Button type="submit" size="lg" className="w-full" disabled={create.isPending || total === 0}>
            {create.isPending ? <Spinner /> : <Printer />} Save &amp; print receipt
          </Button>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Wallet className="size-3.5" /> A receipt can be cancelled later but never edited or deleted.
          </p>
        </form>
      </SectionCard>

      {action && <DueActionDialog due={action.due} action={action.kind} onClose={() => setAction(null)} />}
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${deleting?.title}?`}
        description="Use this only for a fee charged by mistake. To excuse a fee, waive it instead so the record stays."
        confirmLabel="Delete"
        destructive
        onConfirm={() => remove.mutateAsync(deleting!.id)}
        successMessage="Due deleted"
      />
    </div>
  )
}

function RowButton({ label, children, onClick, disabled }: { label: string; children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={disabled ? 0 : -1}>
          <Button type="button" variant="ghost" size="icon" className="size-7" aria-label={label} onClick={onClick} disabled={disabled}>
            {children}
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
