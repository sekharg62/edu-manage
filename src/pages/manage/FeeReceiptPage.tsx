import { ArrowLeft, Ban, Printer, ReceiptIndianRupee } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { PAYMENT_MODE_LABELS, ROUTES } from '@/constants'
import { useCancelReceipt, useFeeReceipt } from '@/features/fees/hooks'
import { useMySchool } from '@/features/school/use-my-school'
import { formatDate, formatDateOnly, formatMobile } from '@/lib/format'
import { formatRupees, rupeesInWords } from '@/lib/money'
import { ApiError, getErrorMessage } from '@/services'
import type { FeeReceipt, School } from '@/types'
import { Alert, AlertDescription } from '@/ui/alert'
import { Button } from '@/ui/button'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Field, FieldError, FieldLabel } from '@/ui/field'
import { FormDialog } from '@/ui/form-dialog'
import { Input } from '@/ui/input'
import { Skeleton } from '@/ui/skeleton'

/** Only the receipt is printed, on A5. */
const PRINT_CSS = `
@page { size: A5; margin: 10mm; }
@media print {
  body * { visibility: hidden !important; }
  #fee-receipt, #fee-receipt * { visibility: visible !important; }
  #fee-receipt { position: absolute; inset: 0 auto auto 0; width: 100%; border: 0 !important; box-shadow: none !important; background: white !important; color: black !important; }
}`

/** One receipt, ready to print. `?print=1` (after collecting) opens the print dialog once. */
export function FeeReceiptPage() {
  const { receiptId } = useParams()
  const [params, setParams] = useSearchParams()
  const receipt = useFeeReceipt(receiptId)
  const school = useMySchool()
  const [cancelOpen, setCancelOpen] = useState(false)
  const printed = useRef(false)

  const ready = !!receipt.data && !!school.data
  useEffect(() => {
    if (ready && params.get('print') === '1' && !printed.current) {
      printed.current = true
      setParams({}, { replace: true })
      // Let the page paint before the print dialog takes over
      requestAnimationFrame(() => window.print())
    }
  }, [ready, params, setParams])

  if (receipt.isError)
    return ApiError.from(receipt.error).isNotFound ? (
      <div className="mx-auto max-w-2xl rounded-lg border bg-card">
        <EmptyState icon={ReceiptIndianRupee} title="Receipt not found" action={<Button asChild variant="outline"><Link to={`${ROUTES.MANAGE_FEE_COLLECTION}/collections`}>All receipts</Link></Button>} />
      </div>
    ) : (
      <ErrorState error={receipt.error} onRetry={() => receipt.refetch()} />
    )
  if (!receipt.data || !school.data) return <Skeleton className="mx-auto h-[36rem] max-w-2xl" />

  const r = receipt.data
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <style>{PRINT_CSS}</style>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => history.back()}>
          <ArrowLeft /> Back
        </Button>
        <div className="ms-auto flex gap-2">
          {!r.cancelled && (
            <Button variant="outline" size="sm" onClick={() => setCancelOpen(true)}>
              <Ban /> Cancel receipt
            </Button>
          )}
          <Button size="sm" onClick={() => window.print()}>
            <Printer /> Print
          </Button>
        </div>
      </div>

      {r.cancelled && (
        <Alert variant="destructive">
          <Ban />
          <AlertDescription>
            Cancelled on {formatDate(r.cancelled.at)}
            {r.cancelled.by && ` by ${r.cancelled.by}`}: “{r.cancelled.reason}”. The fees were put back as due.
          </AlertDescription>
        </Alert>
      )}

      <ReceiptSheet r={r} school={school.data} />
      {cancelOpen && <CancelDialog receipt={r} onClose={() => setCancelOpen(false)} />}
    </div>
  )
}

function ReceiptSheet({ r, school }: { r: FeeReceipt; school: School }) {
  return (
    <article id="fee-receipt" className="relative overflow-hidden rounded-lg border bg-card p-6 text-sm shadow-sm sm:p-8">
      {r.cancelled && (
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="-rotate-12 rounded border-4 border-red-600/70 px-6 py-2 text-5xl font-black tracking-widest text-red-600/70">CANCELLED</span>
        </div>
      )}
      <header className="border-b pb-4 text-center">
        <h1 className="text-xl font-bold">{school.name}</h1>
        {school.address && <p className="text-xs text-muted-foreground">{school.address}</p>}
        {(school.phone || school.email) && (
          <p className="text-xs text-muted-foreground">{[school.phone && `Ph. ${formatMobile(school.phone)}`, school.email].filter(Boolean).join(' · ')}</p>
        )}
        <p className="mt-3 text-xs font-semibold tracking-[0.2em] uppercase">Fee receipt</p>
      </header>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-1.5 py-4">
        <Item label="Receipt no." value={<span className="font-mono">{r.receiptNo}</span>} />
        <Item label="Date" value={formatDateOnly(r.paidOn)} />
        <Item label="Student" value={r.student.name} />
        <Item label="Class" value={`${r.student.className}${r.student.rollNo != null ? ` · Roll ${r.student.rollNo}` : ''}`} />
        <Item label="Admission no." value={r.student.admissionNo} />
        <Item label="Paid by" value={`${PAYMENT_MODE_LABELS[r.mode]}${r.reference ? ` · ${r.reference}` : ''}`} />
      </dl>

      <table className="w-full border-y">
        <thead>
          <tr className="border-b text-xs text-muted-foreground">
            <th className="w-10 py-2 text-start font-medium">#</th>
            <th className="py-2 text-start font-medium">Particulars</th>
            <th className="py-2 text-end font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          {r.lines.map((l, i) => (
            <tr key={i} className="border-b border-dashed last:border-0">
              <td className="py-1.5 text-muted-foreground">{i + 1}</td>
              <td className="py-1.5">{l.title}</td>
              <td className="py-1.5 text-end tabular-nums">{formatRupees(l.amountPaise)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t font-semibold">
            <td />
            <td className="py-2">Total</td>
            <td className="py-2 text-end text-base tabular-nums">{formatRupees(r.totalPaise)}</td>
          </tr>
        </tfoot>
      </table>
      <p className="pt-2 text-xs italic">{rupeesInWords(r.totalPaise)}</p>
      {r.note && <p className="pt-1 text-xs text-muted-foreground">Note: {r.note}</p>}

      <footer className="mt-10 flex items-end justify-between text-xs text-muted-foreground">
        <span>
          Received by {r.collectedBy ?? '—'}
          <br />
          {formatDate(r.createdAt)}
        </span>
        <span className="border-t px-6 pt-1">Signature</span>
      </footer>
    </article>
  )
}

function Item({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <dt className="w-24 shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 font-medium">{value}</dd>
    </div>
  )
}

function CancelDialog({ receipt, onClose }: { receipt: FeeReceipt; onClose: () => void }) {
  const cancel = useCancelReceipt()
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)

  async function submit() {
    if (reason.trim().length < 3) return setError('Say why, e.g. “Wrong student” or “Cheque bounced”')
    try {
      await cancel.mutateAsync({ id: receipt.id, reason: reason.trim() })
      toast.success(`Receipt ${receipt.receiptNo} cancelled`)
      onClose()
    } catch (e) {
      setServerError(getErrorMessage(e))
    }
  }

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={`Cancel receipt ${receipt.receiptNo}?`}
      description={`${formatRupees(receipt.totalPaise)} from ${receipt.student.name}. The fees go back to unpaid. The receipt stays on record, marked cancelled.`}
      submitLabel="Cancel receipt"
      pending={cancel.isPending}
      error={serverError}
      onSubmit={submit}
    >
      <Field data-invalid={!!error}>
        <FieldLabel htmlFor="cancel-reason">Reason</FieldLabel>
        <Input id="cancel-reason" autoFocus value={reason} maxLength={200} onChange={(e) => (setReason(e.target.value), setError(null))} aria-invalid={!!error} />
        {error && <FieldError>{error}</FieldError>}
      </Field>
    </FormDialog>
  )
}
