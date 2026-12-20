import { useState } from 'react'
import { toast } from 'sonner'
import { paiseToInput, rupeesToPaise } from '@/lib/money'
import { getErrorMessage } from '@/services'
import type { FeeHead, StudentFeeSetting } from '@/types'
import { Alert, AlertDescription } from '@/ui/alert'
import { Checkbox } from '@/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/ui/dialog'
import { Button } from '@/ui/button'
import { Input } from '@/ui/input'
import { Skeleton } from '@/ui/skeleton'
import { Spinner } from '@/ui/spinner'
import { Info } from 'lucide-react'
import { useFeeHeads, useSaveStudentFeeSettings, useStudentFeeSettings } from './hooks'

interface Row {
  on: boolean
  amount: string
  note: string
}

/**
 * Per-student fees for this year: which optional fees they take (transport…) and any
 * fixed amount of their own (concession, or 0 = free). Used for dues generated from now on.
 */
export function StudentFeeSettingsDialog({ studentId, studentName, onClose }: { studentId: string; studentName: string; onClose: () => void }) {
  const heads = useFeeHeads()
  const settings = useStudentFeeSettings(studentId)
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Fee settings · {studentName}</DialogTitle>
          <DialogDescription>Optional fees this student takes, and any amount different from their class. Applies to dues generated from now on.</DialogDescription>
        </DialogHeader>
        {!heads.data || !settings.data ? (
          <Skeleton className="h-48" />
        ) : (
          <Form heads={heads.data.filter((h) => h.active)} saved={settings.data} studentId={studentId} onClose={onClose} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function Form({ heads, saved, studentId, onClose }: { heads: FeeHead[]; saved: StudentFeeSetting[]; studentId: string; onClose: () => void }) {
  const save = useSaveStudentFeeSettings()
  const [rows, setRows] = useState<Record<string, Row>>(() =>
    Object.fromEntries(
      heads.map((h) => {
        const s = saved.find((x) => x.feeHeadId === h.id)
        return [h.id, { on: !!s, amount: s?.amountPaise != null ? paiseToInput(s.amountPaise) : '', note: s?.note ?? '' }]
      }),
    ),
  )
  const set = (id: string, patch: Partial<Row>) => setRows((r) => ({ ...r, [id]: { ...r[id], ...patch } }))
  const bad = heads.filter((h) => rows[h.id].amount.trim() !== '' && rupeesToPaise(rows[h.id].amount) == null).map((h) => h.id)

  function submit() {
    if (bad.length) return
    const items: StudentFeeSetting[] = []
    for (const h of heads) {
      const r = rows[h.id]
      const amountPaise = r.amount.trim() === '' ? null : rupeesToPaise(r.amount)
      // Optional heads: kept when ticked. Others: kept only with an amount of their own.
      if (h.optional ? r.on : amountPaise != null) items.push({ feeHeadId: h.id, amountPaise, note: r.note.trim() || null })
    }
    save.mutate(
      { studentId, items },
      { onSuccess: () => (toast.success('Fee settings saved'), onClose()), onError: (e) => toast.error(getErrorMessage(e)) },
    )
  }

  if (heads.length === 0) return <p className="py-6 text-center text-sm text-muted-foreground">Add fee heads in Fees → Setup first.</p>

  return (
    <>
      <div className="divide-y rounded-md border">
        {heads.map((h) => {
          const r = rows[h.id]
          const enabled = !h.optional || r.on
          return (
            <div key={h.id} className="grid grid-cols-[1fr_7.5rem] items-center gap-x-3 gap-y-2 p-3 sm:grid-cols-[1fr_7.5rem_10rem]">
              <label className="flex items-center gap-2 text-sm font-medium">
                {h.optional ? <Checkbox checked={r.on} onCheckedChange={(c) => set(h.id, { on: c === true })} aria-label={`${h.name}: takes this`} /> : <span className="size-4" />}
                <span>
                  {h.name}
                  <span className="block text-xs font-normal text-muted-foreground">{h.optional ? 'Optional: tick if the student takes it' : 'Charged to everyone in the class'}</span>
                </span>
              </label>
              <div className="flex items-center rounded-md border bg-background focus-within:ring-2 focus-within:ring-ring/50" data-invalid={bad.includes(h.id) || undefined}>
                <span className="ps-2 text-xs text-muted-foreground">₹</span>
                <input
                  inputMode="decimal"
                  aria-label={`${h.name} amount`}
                  className="h-8 w-full min-w-0 bg-transparent px-1.5 text-end tabular-nums outline-none disabled:opacity-50"
                  placeholder="Class amt"
                  value={r.amount}
                  disabled={!enabled}
                  onChange={(e) => set(h.id, { amount: e.target.value.replace(/[^\d.,]/g, '') })}
                />
              </div>
              <Input className="col-span-2 h-8 sm:col-span-1" placeholder={h.optional ? 'e.g. Route 3' : 'Reason'} value={r.note} disabled={!enabled} maxLength={100} onChange={(e) => set(h.id, { note: e.target.value })} aria-label={`${h.name} note`} />
            </div>
          )
        })}
      </div>
      <Alert>
        <Info />
        <AlertDescription>Leave the amount empty to use the class amount. Enter 0 to make it free for this student.</AlertDescription>
      </Alert>
      <DialogFooter>
        <Button variant="outline" onClick={onClose} disabled={save.isPending}>
          Cancel
        </Button>
        <Button onClick={submit} disabled={save.isPending || bad.length > 0}>
          {save.isPending && <Spinner />} Save
        </Button>
      </DialogFooter>
    </>
  )
}
