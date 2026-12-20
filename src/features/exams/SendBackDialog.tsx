import { useState } from 'react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/services'
import { Field, FieldDescription, FieldLabel } from '@/ui/field'
import { FormDialog } from '@/ui/form-dialog'
import { Textarea } from '@/ui/textarea'

/** Ask for a correction: the note goes to the subject teacher with the sheet. */
export function SendBackDialog({
  open,
  onOpenChange,
  subject,
  reopen = false,
  onSend,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** "Maths, 5-A" */
  subject: string
  /** An admin reopening an approved sheet */
  reopen?: boolean
  onSend: (note: string) => Promise<unknown>
}) {
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  return (
    <FormDialog
      open={open}
      onOpenChange={(o) => {
        if (!o) {
          setNote('')
          setError(null)
        }
        onOpenChange(o)
      }}
      title={reopen ? `Reopen ${subject}` : `Send back ${subject}`}
      description="The subject teacher sees your note, corrects the marks and submits again."
      submitLabel={reopen ? 'Reopen' : 'Send back'}
      pending={pending}
      error={error}
      onSubmit={async () => {
        if (!note.trim()) return setError('Write what needs to change')
        setPending(true)
        try {
          await onSend(note.trim())
          toast.success(reopen ? 'Reopened for changes' : 'Sent back to the subject teacher')
          setNote('')
          onOpenChange(false)
        } catch (e) {
          setError(getErrorMessage(e))
        } finally {
          setPending(false)
        }
      }}
    >
      <Field>
        <FieldLabel htmlFor="send-back-note">What should be corrected?</FieldLabel>
        <Textarea
          id="send-back-note"
          value={note}
          maxLength={500}
          rows={3}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Roll 12 was present on the exam day"
          autoFocus
        />
        <FieldDescription>{500 - note.length} characters left</FieldDescription>
      </Field>
    </FormDialog>
  )
}
