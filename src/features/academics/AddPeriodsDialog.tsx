import { Coffee, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { ApiError } from '@/services'
import type { Period, PeriodRequest } from '@/types'
import { Button } from '@/ui/button'
import { Field, FieldLabel } from '@/ui/field'
import { Input } from '@/ui/input'
import { NumberStepper } from '@/ui/number-stepper'
import { formatTime, TimePicker } from '@/ui/time-picker'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/tooltip'
import { BulkAddDialog, FixRows } from './BulkAddDialog'
import { usePeriodMutations } from './hooks'

const DEFAULT_LENGTH = 40
const BREAK_LENGTH = 20
const MAX_ROWS = 20
const DAY_END = 24 * 60

interface Row {
  key: number
  isBreak: boolean
  /** null = automatic ("Period 3", "Break") */
  name: string | null
  /** null = follow the default length */
  minutes: number | null
}

const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}
const toTime = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`

let nextKey = 1
const periodRow = (): Row => ({ key: nextKey++, isBreak: false, name: null, minutes: null })
const breakRow = (): Row => ({ key: nextKey++, isBreak: true, name: null, minutes: BREAK_LENGTH })

/**
 * Add several periods at once: pick how many and how long, adjust any row, add them all with one click.
 * Times are worked out from the day's start, so changing one row moves every row after it.
 */
export function AddPeriodsDialog({ existing, onClose }: { existing: Period[]; onClose: () => void }) {
  const { createInOrder } = usePeriodMutations()
  const teachingBefore = existing.filter((p) => !p.isBreak).length
  const [startTime, setStartTime] = useState(() => existing.at(-1)?.endTime ?? '08:00')
  const [length, setLength] = useState(DEFAULT_LENGTH)
  const [rows, setRows] = useState<Row[]>(() => Array.from({ length: existing.length ? 1 : 8 }, periodRow))
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const count = rows.filter((r) => !r.isBreak).length
  const breaks = rows.filter((r) => r.isBreak).length

  // Work out names and times for every row.
  const plan = useMemo(() => {
    let clock = toMinutes(startTime)
    let periodNo = teachingBefore
    let breakNo = 0
    const taken = new Set(existing.map((p) => p.name.toLowerCase()))
    const seen = new Map<string, number>()
    const list = rows.map((row) => {
      const minutes = row.minutes ?? length
      const autoName = row.isBreak ? (++breakNo === 1 ? 'Break' : `Break ${breakNo}`) : `Period ${++periodNo}`
      const name = (row.name ?? autoName).trim()
      const start = clock
      const end = clock + minutes
      clock = end
      seen.set(name.toLowerCase(), (seen.get(name.toLowerCase()) ?? 0) + 1)
      const clash = existing.find((p) => start < toMinutes(p.endTime) && toMinutes(p.startTime) < end)
      return { row, name, autoName, minutes, start, end, clash }
    })
    return list.map((r) => ({
      ...r,
      error: !r.name
        ? 'Enter a name'
        : taken.has(r.name.toLowerCase())
          ? 'This name is already used'
          : (seen.get(r.name.toLowerCase()) ?? 0) > 1
            ? 'Same name twice'
            : r.end > DAY_END
              ? 'Goes past midnight'
              : r.clash
                ? `Overlaps ${r.clash.name} (${formatTime(r.clash.startTime)}–${formatTime(r.clash.endTime)})`
                : null,
    }))
  }, [rows, startTime, length, existing, teachingBefore])

  const errorCount = plan.filter((p) => p.error).length
  const dayEnd = plan.at(-1)?.end

  function setCount(n: number) {
    setRows((current) => {
      const diff = n - current.filter((r) => !r.isBreak).length
      if (diff > 0) return [...current, ...Array.from({ length: Math.min(diff, MAX_ROWS - current.length) }, periodRow)]
      // Remove periods from the end; breaks stay where they are.
      const next = [...current]
      for (let i = next.length - 1, left = -diff; i >= 0 && left > 0; i--) {
        if (!next[i].isBreak) {
          next.splice(i, 1)
          left--
        }
      }
      return next
    })
  }

  const update = (key: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)))
  const remove = (key: number) => setRows((rs) => rs.filter((r) => r.key !== key))
  const insertBreakAfter = (key: number) =>
    setRows((rs) => {
      const i = rs.findIndex((r) => r.key === key)
      return [...rs.slice(0, i + 1), breakRow(), ...rs.slice(i + 1)]
    })

  async function submit() {
    setSubmitted(true)
    setServerError(null)
    if (errorCount || !plan.length) return
    const body: PeriodRequest[] = plan.map((p) => ({ name: p.name, startTime: toTime(p.start), endTime: toTime(p.end), isBreak: p.row.isBreak }))
    const { added, error } = await createInOrder.mutateAsync(body)
    if (!error) {
      toast.success(`${added} ${added === 1 ? 'period' : 'periods'} added`)
      onClose()
      return
    }
    // Keep only the rows that weren't saved, starting where the saved ones ended.
    if (added > 0) {
      setStartTime(toTime(plan[added].start))
      setRows((rs) => rs.slice(added))
      toast.success(`${added} of ${body.length} added`)
    }
    setServerError(`${plan[added].name}: ${ApiError.from(error).messages.join('. ')}`)
  }

  const total = rows.length

  return (
    <BulkAddDialog
      title="Add periods"
      description="Choose how many and how long. Rename, resize or add a break in any row, then add them all at once."
      singleLabel="Add period"
      count={plan.length}
      pending={createInOrder.isPending}
      error={serverError}
      onSubmit={submit}
      onClose={onClose}
      summary={
        <>
          {plan.length > 0 && dayEnd !== undefined && dayEnd <= DAY_END
            ? `${count} ${count === 1 ? 'period' : 'periods'}${breaks > 0 ? ` · ${breaks} ${breaks === 1 ? 'break' : 'breaks'}` : ''} · ${formatTime(startTime)} – ${formatTime(toTime(dayEnd))}`
            : null}
          {submitted && <FixRows count={errorCount} />}
        </>
      }
      settings={
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field>
            <FieldLabel htmlFor="ap-start">Day starts at</FieldLabel>
            <TimePicker id="ap-start" value={startTime} onChange={setStartTime} />
          </Field>
          <Field>
            <FieldLabel htmlFor="ap-count">Number of periods</FieldLabel>
            <NumberStepper id="ap-count" value={count} onChange={setCount} min={0} max={MAX_ROWS - breaks} className="w-full" />
          </Field>
          <Field>
            <FieldLabel htmlFor="ap-length">Period length</FieldLabel>
            <NumberStepper id="ap-length" value={length} onChange={setLength} min={5} max={180} step={5} suffix="min" className="w-full" />
          </Field>
        </div>
      }
    >
      {plan.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Set the number of periods above to start.</p>
      ) : (
        <ol className="grid gap-1.5" aria-label="Periods to add">
          {plan.map(({ row, name, autoName, minutes, start, end, error }, i) => {
            const showError = !!error && (submitted || !!row.name || error.startsWith('Overlaps') || error.startsWith('Goes'))
            return (
              <li
                key={row.key}
                className={cn(
                  'grid grid-cols-[1.5rem_1fr_auto] items-center gap-x-2 gap-y-1 rounded-md border px-2 py-1.5 sm:grid-cols-[1.5rem_minmax(0,1fr)_9.5rem_7.5rem_auto]',
                  row.isBreak && 'border-dashed bg-muted/50',
                  showError && 'border-destructive/60',
                )}
              >
                <span className="text-center text-xs text-muted-foreground tabular-nums">
                  {row.isBreak ? <Coffee className="mx-auto size-3.5" aria-label="Break" /> : i + 1 - plan.slice(0, i).filter((p) => p.row.isBreak).length}
                </span>
                <Input
                  aria-label={`Name of row ${i + 1}`}
                  value={row.name ?? autoName}
                  maxLength={30}
                  onChange={(e) => update(row.key, { name: e.target.value === autoName ? null : e.target.value })}
                  aria-invalid={showError && (error === 'Enter a name' || error?.includes('name')) ? true : undefined}
                  className="h-7"
                />
                <div className="flex items-center gap-0.5 sm:order-last">
                  {!row.isBreak && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Add a break after ${name || `row ${i + 1}`}`}
                          disabled={total >= MAX_ROWS}
                          onClick={() => insertBreakAfter(row.key)}
                        >
                          <Coffee />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Add a break after this</TooltipContent>
                    </Tooltip>
                  )}
                  {row.isBreak && <span className="size-7" aria-hidden />}
                  <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${name || `row ${i + 1}`}`} onClick={() => remove(row.key)}>
                    <X />
                  </Button>
                </div>
                <span className="col-start-2 text-sm text-muted-foreground tabular-nums sm:col-start-auto">
                  {end <= DAY_END ? `${formatTime(toTime(start))} – ${formatTime(toTime(end))}` : '—'}
                </span>
                <NumberStepper
                  size="sm"
                  aria-label={`Length of ${name || `row ${i + 1}`} in minutes`}
                  value={minutes}
                  onChange={(m) => update(row.key, { minutes: !row.isBreak && m === length ? null : m })}
                  min={5}
                  max={180}
                  step={5}
                  suffix="min"
                  className={cn('col-start-2 w-28 sm:col-start-auto', !row.isBreak && row.minutes !== null && 'border-primary/60')}
                />
                {showError && <p className="col-start-2 text-xs text-destructive sm:col-span-3">{error}</p>}
              </li>
            )
          })}
        </ol>
      )}
    </BulkAddDialog>
  )
}
