import { ArrowRight, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { ApiError } from '@/services'
import type { AcademicYear } from '@/types'
import { Button } from '@/ui/button'
import { DatePicker, parseDate, toDateString } from '@/ui/date-picker'
import { Field, FieldLabel } from '@/ui/field'
import { Input } from '@/ui/input'
import { NumberStepper } from '@/ui/number-stepper'
import { BulkAddDialog, FixRows } from './BulkAddDialog'
import { useAcademicYearMutations } from './hooks'

const MAX_ROWS = 10

interface Row {
  key: number
  /** null = automatic from the start date ("2026-27") */
  name: string | null
  startDate: string
  endDate: string
}

const yearName = (startDate: string) => {
  const y = Number(startDate.slice(0, 4))
  return y ? `${y}-${String((y + 1) % 100).padStart(2, '0')}` : ''
}
const addDays = (date: string, days: number) => {
  const d = parseDate(date)!
  d.setDate(d.getDate() + days)
  return toDateString(d)
}
/** One school year starting on `start`: ends the day before the same date next year. */
const yearFrom = (start: string) => addDays(`${Number(start.slice(0, 4)) + 1}${start.slice(4)}`, -1)

let nextKey = 1
function rowFrom(start: string): Row {
  return { key: nextKey++, name: null, startDate: start, endDate: yearFrom(start) }
}

/** April – March year that contains today. */
function thisSchoolYearStart() {
  const now = new Date()
  return `${now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1}-04-01`
}

/** Add several academic years at once. Each is saved with the normal create call, in order. */
export function AddYearsDialog({ existing, onClose }: { existing: AcademicYear[]; onClose: () => void }) {
  const { createInOrder } = useAcademicYearMutations()
  const latestEnd = existing.map((y) => y.endDate.slice(0, 10)).sort().at(-1)
  const [rows, setRows] = useState<Row[]>(() => [rowFrom(latestEnd ? addDays(latestEnd, 1) : thisSchoolYearStart())])
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const checked = useMemo(() => {
    const all = rows.map((r) => ({ row: r, name: (r.name ?? yearName(r.startDate)).trim() }))
    const taken = new Set(existing.map((y) => y.name.toLowerCase()))
    return all.map(({ row: r, name }, i) => {
      const overlapsExisting = existing.find((y) => r.startDate <= y.endDate.slice(0, 10) && y.startDate.slice(0, 10) <= r.endDate)
      const overlapsRow = all.find((o, j) => j !== i && r.startDate <= o.row.endDate && o.row.startDate <= r.endDate)
      const error =
        name.length < 2
          ? 'Enter a name, e.g. 2026-27'
          : taken.has(name.toLowerCase())
            ? 'This name is already used'
            : all.some((o, j) => j !== i && o.name.toLowerCase() === name.toLowerCase())
              ? 'Same name twice'
              : !r.startDate || !r.endDate
                ? 'Choose both dates'
                : r.endDate <= r.startDate
                  ? 'End date must be after the start date'
                  : overlapsExisting
                    ? `Overlaps ${overlapsExisting.name}`
                    : overlapsRow
                      ? `Overlaps ${overlapsRow.name}`
                      : null
      return { row: r, name, error }
    })
  }, [rows, existing])
  const errorCount = checked.filter((c) => c.error).length

  function setCount(n: number) {
    setRows((current) => {
      if (n < current.length) return current.slice(0, n)
      const next = [...current]
      while (next.length < n) next.push(rowFrom(addDays(next.at(-1)!.endDate, 1)))
      return next
    })
  }
  const update = (key: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)))

  async function submit() {
    setSubmitted(true)
    setServerError(null)
    if (errorCount || !rows.length) return
    const body = checked.map((c) => ({ name: c.name, startDate: c.row.startDate, endDate: c.row.endDate }))
    const { added, error } = await createInOrder.mutateAsync(body)
    if (!error) {
      toast.success(`${added} ${added === 1 ? 'academic year' : 'academic years'} added`)
      onClose()
      return
    }
    if (added > 0) {
      setRows((rs) => rs.slice(added))
      toast.success(`${added} of ${body.length} added`)
    }
    setServerError(`${body[added].name}: ${ApiError.from(error).messages.join('. ')}`)
  }

  const first = checked[0]
  const last = checked.at(-1)
  return (
    <BulkAddDialog
      title="Add academic years"
      description="Each year follows the one before it (April – March). Change any name or date before adding."
      singleLabel="Add year"
      count={rows.length}
      pending={createInOrder.isPending}
      error={serverError}
      onSubmit={submit}
      onClose={onClose}
      summary={
        <>
          {first && last && `${rows.length} ${rows.length === 1 ? 'year' : 'years'} · ${first.name}${rows.length > 1 ? ` to ${last.name}` : ''}`}
          {submitted && <FixRows count={errorCount} />}
        </>
      }
      settings={
        <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
          <Field>
            <FieldLabel htmlFor="ay-count">Number of years</FieldLabel>
            <NumberStepper id="ay-count" value={rows.length} onChange={setCount} min={1} max={MAX_ROWS} className="w-full" />
          </Field>
          <Field>
            <FieldLabel htmlFor="ay-first-start">First year starts</FieldLabel>
            <DatePicker
              id="ay-first-start"
              value={rows[0]?.startDate ?? ''}
              yearsBack={5}
              yearsAhead={5}
              onChange={(start) => {
                if (!start) return
                // Re-plan the whole run from the new first date.
                setRows((rs) => {
                  const next: Row[] = []
                  for (const r of rs) {
                    const s = next.length ? addDays(next.at(-1)!.endDate, 1) : start
                    next.push({ ...r, startDate: s, endDate: yearFrom(s) })
                  }
                  return next
                })
              }}
            />
          </Field>
        </div>
      }
    >
      <ol className="grid gap-2" aria-label="Academic years to add">
        {checked.map(({ row: r, name, error }, i) => {
          const show = !!error && (submitted || !error.startsWith('Enter'))
          return (
            <li key={r.key} className="grid grid-cols-[minmax(0,7rem)_1fr_auto] items-center gap-2 rounded-md border px-2 py-1.5 sm:grid-cols-[7rem_1fr_auto_1fr_auto]">
              <Input
                aria-label={`Year ${i + 1} name`}
                value={r.name ?? name}
                maxLength={20}
                aria-invalid={(show && /name/i.test(error!)) || undefined}
                onChange={(e) => update(r.key, { name: e.target.value === yearName(r.startDate) ? null : e.target.value })}
                className="h-8"
              />
              <DatePicker aria-label={`Year ${i + 1} starts`} value={r.startDate} onChange={(v) => v && update(r.key, { startDate: v })} yearsBack={5} yearsAhead={10} />
              <ArrowRight className="hidden size-4 text-muted-foreground sm:block" aria-hidden />
              <DatePicker
                aria-label={`Year ${i + 1} ends`}
                value={r.endDate}
                min={r.startDate}
                onChange={(v) => v && update(r.key, { endDate: v })}
                yearsBack={5}
                yearsAhead={11}
                className="col-start-2 sm:col-start-auto"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove ${name || `year ${i + 1}`}`}
                disabled={rows.length === 1}
                onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}
                className="col-start-3 row-start-1 sm:col-start-auto sm:row-start-auto"
              >
                <X />
              </Button>
              {show && <p className="col-span-full text-xs text-destructive">{error}</p>}
            </li>
          )
        })}
      </ol>
    </BulkAddDialog>
  )
}
