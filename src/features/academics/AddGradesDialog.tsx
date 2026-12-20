import { X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { GRADE_PRESETS } from '@/constants'
import { ApiError } from '@/services'
import type { Grade } from '@/types'
import { Button } from '@/ui/button'
import { Field, FieldLabel } from '@/ui/field'
import { Input } from '@/ui/input'
import { NumberStepper } from '@/ui/number-stepper'
import { BulkAddDialog, FixRows } from './BulkAddDialog'
import { useGradeMutations } from './hooks'

const MAX_ROWS = 20
const PRE_PRIMARY = ['Nursery', 'LKG', 'UKG']

/** Suggests the class after `prev`: Nursery → LKG → UKG → 1 → 2 … 12, else blank. */
function nextName(prev: string | undefined): string {
  if (!prev) return '1'
  const i = PRE_PRIMARY.findIndex((p) => p.toLowerCase() === prev.trim().toLowerCase())
  if (i >= 0) return i < PRE_PRIMARY.length - 1 ? PRE_PRIMARY[i + 1] : '1'
  const n = Number(prev.trim())
  return Number.isInteger(n) && n > 0 && n < 12 ? String(n + 1) : ''
}

interface Row {
  key: number
  name: string
}
let nextKey = 1
const row = (name: string): Row => ({ key: nextKey++, name })

/** Add several classes at once (Nursery, LKG, 1, 2 …). Each is saved with the normal create call, in order. */
export function AddGradesDialog({ existing, preset, onClose }: { existing: Grade[]; preset?: readonly string[]; onClose: () => void }) {
  const { createInOrder } = useGradeMutations()
  const [rows, setRows] = useState<Row[]>(() => (preset ? preset.map(row) : [row(nextName(existing.at(-1)?.name))]))
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const checked = useMemo(() => {
    const taken = new Set(existing.map((g) => g.name.toLowerCase()))
    const seen = new Map<string, number>()
    for (const r of rows) seen.set(r.name.trim().toLowerCase(), (seen.get(r.name.trim().toLowerCase()) ?? 0) + 1)
    return rows.map((r) => {
      const key = r.name.trim().toLowerCase()
      const error = !key ? 'Enter a name' : taken.has(key) ? 'Already added' : (seen.get(key) ?? 0) > 1 ? 'Same name twice' : null
      return { row: r, error }
    })
  }, [rows, existing])
  const errorCount = checked.filter((c) => c.error).length

  function setCount(n: number) {
    setRows((current) => {
      if (n < current.length) return current.slice(0, n)
      const next = [...current]
      while (next.length < n) next.push(row(nextName(next.at(-1)?.name ?? existing.at(-1)?.name)))
      return next
    })
  }

  async function submit() {
    setSubmitted(true)
    setServerError(null)
    if (errorCount || !rows.length) return
    const names = rows.map((r) => r.name.trim())
    const { added, error } = await createInOrder.mutateAsync(names.map((name) => ({ name })))
    if (!error) {
      toast.success(`${added} ${added === 1 ? 'class' : 'classes'} added`)
      onClose()
      return
    }
    if (added > 0) {
      setRows((rs) => rs.slice(added))
      toast.success(`${added} of ${names.length} added`)
    }
    setServerError(`${names[added]}: ${ApiError.from(error).messages.join('. ')}`)
  }

  return (
    <BulkAddDialog
      title="Add classes"
      description="The classes your school teaches, lowest first. Use a quick fill or set how many, then edit any name."
      className="sm:max-w-xl"
      singleLabel="Add class"
      count={rows.length}
      pending={createInOrder.isPending}
      error={serverError}
      onSubmit={submit}
      onClose={onClose}
      summary={
        <>
          {rows.length > 0 && `${rows.length} ${rows.length === 1 ? 'class' : 'classes'}`}
          {submitted && <FixRows count={errorCount} />}
        </>
      }
      settings={
        <div className="flex flex-wrap items-end gap-4">
          <Field className="w-40">
            <FieldLabel htmlFor="ag-count">Number of classes</FieldLabel>
            <NumberStepper id="ag-count" value={rows.length} onChange={setCount} min={0} max={MAX_ROWS} className="w-full" />
          </Field>
          {existing.length === 0 && (
            <div className="grid gap-2">
              <span className="text-sm font-medium">Quick fill</span>
              <div className="flex flex-wrap gap-2">
                {Object.entries(GRADE_PRESETS).map(([label, names]) => (
                  <Button key={label} type="button" variant="outline" size="sm" onClick={() => setRows(names.map(row))}>
                    {label}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      }
    >
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Set the number of classes above to start.</p>
      ) : (
        <ol className="grid gap-x-4 gap-y-2 sm:grid-cols-2" aria-label="Classes to add">
          {checked.map(({ row: r, error }, i) => {
            const show = !!error && (submitted || (error !== 'Enter a name'))
            return (
              <li key={r.key} className="grid grid-cols-[1.5rem_1fr_auto] items-center gap-x-2">
                <span className="text-center text-xs text-muted-foreground tabular-nums">{existing.length + i + 1}</span>
                <Input
                  aria-label={`Class ${i + 1} name`}
                  value={r.name}
                  maxLength={30}
                  placeholder="e.g. 6 or LKG"
                  autoFocus={i === rows.length - 1 && !preset}
                  aria-invalid={show || undefined}
                  onChange={(e) => setRows((rs) => rs.map((x) => (x.key === r.key ? { ...x, name: e.target.value } : x)))}
                  className={cn('h-8')}
                />
                <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${r.name || `class ${i + 1}`}`} onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}>
                  <X />
                </Button>
                {show && <p className="col-start-2 text-xs text-destructive">{error}</p>}
              </li>
            )
          })}
        </ol>
      )}
    </BulkAddDialog>
  )
}
