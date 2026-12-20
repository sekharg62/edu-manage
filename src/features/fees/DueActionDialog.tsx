import { useState } from 'react'
import { toast } from 'sonner'
import { formatRupees, paiseToInput, rupeesToPaise } from '@/lib/money'
import { getErrorMessage } from '@/services'
import type { FeeDue } from '@/types'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/ui/field'
import { FormDialog } from '@/ui/form-dialog'
import { Input } from '@/ui/input'
import { useDueMutations } from './hooks'

/** Give a concession on a due, or waive it completely. A reason is always recorded. */
export function DueActionDialog({ due, action, onClose }: { due: FeeDue; action: 'DISCOUNT' | 'WAIVE'; onClose: () => void }) {
  const { update } = useDueMutations()
  const maxDiscount = due.amountPaise - due.paidPaise
  const [amount, setAmount] = useState(due.discountPaise ? paiseToInput(due.discountPaise) : '')
  const [note, setNote] = useState(due.note ?? '')
  const [errors, setErrors] = useState<{ amount?: string; note?: string }>({})
  const [serverError, setServerError] = useState<string | null>(null)

  async function submit() {
    const e: typeof errors = {}
    const paise = rupeesToPaise(amount)
    if (action === 'DISCOUNT' && (paise == null || paise > maxDiscount)) e.amount = `Enter up to ${formatRupees(maxDiscount)}`
    if (note.trim().length < 2) e.note = 'Say why, e.g. “Sibling concession”'
    setErrors(e)
    if (Object.keys(e).length) return
    try {
      await update.mutateAsync({
        id: due.id,
        body: action === 'DISCOUNT' ? { action, discountPaise: paise!, note: note.trim() } : { action, note: note.trim() },
      })
      toast.success(action === 'DISCOUNT' ? 'Concession saved' : `${due.title} waived`)
      onClose()
    } catch (err) {
      setServerError(getErrorMessage(err))
    }
  }

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={action === 'DISCOUNT' ? `Concession on ${due.title}` : `Waive ${due.title}?`}
      description={
        action === 'DISCOUNT'
          ? `Fee ${formatRupees(due.amountPaise)}${due.paidPaise ? `, ${formatRupees(due.paidPaise)} already paid` : ''}. The concession is taken off what’s due.`
          : `The student won’t owe this ${formatRupees(due.amountPaise)}. It can be restored later.`
      }
      submitLabel={action === 'DISCOUNT' ? 'Save concession' : 'Waive'}
      pending={update.isPending}
      error={serverError}
      onSubmit={submit}
    >
      {action === 'DISCOUNT' && (
        <Field data-invalid={!!errors.amount}>
          <FieldLabel htmlFor="due-discount">Concession (₹)</FieldLabel>
          <Input id="due-discount" autoFocus inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 500" aria-invalid={!!errors.amount} />
          {errors.amount ? <FieldError>{errors.amount}</FieldError> : <FieldDescription>Set 0 to remove the concession.</FieldDescription>}
        </Field>
      )}
      <Field data-invalid={!!errors.note}>
        <FieldLabel htmlFor="due-note">Reason</FieldLabel>
        <Input id="due-note" autoFocus={action === 'WAIVE'} value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="e.g. Staff child, sibling, scholarship" aria-invalid={!!errors.note} />
        {errors.note && <FieldError>{errors.note}</FieldError>}
      </Field>
    </FormDialog>
  )
}
