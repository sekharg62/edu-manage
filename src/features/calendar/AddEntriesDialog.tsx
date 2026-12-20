import { AlertTriangle, Flag, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { CALENDAR_EVENT_TYPE_LABELS, CALENDAR_EVENT_TYPES, NATIONAL_DAYS } from '@/constants'
import { BulkAddDialog } from '@/features/academics/BulkAddDialog'
import { daysBetween } from '@/lib/calendar'
import { ApiError } from '@/services'
import type { CalendarEvent, CalendarEventType } from '@/types'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { DatePicker } from '@/ui/date-picker'
import { Input } from '@/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select'
import { needsConfirm, useCalendarMutations } from './hooks'
import type { CalendarYear } from './shared'

interface Row {
  key: number
  title: string
  type: CalendarEventType
  startDate: string
  endDate: string
  /** Server message on the last try */
  error?: string
  /** Attendance-taken warning; the row is saved with confirm when ticked */
  warning?: string
  confirm?: boolean
}

let nextKey = 1
const blank = (date: string): Row => ({
  key: nextKey++,
  title: '',
  type: 'HOLIDAY',
  startDate: date,
  endDate: date,
})

/**
 * Add several holidays and events at once. Rows are saved one by one with the single-create API;
 * saved rows leave the list, so a failure keeps only what still needs fixing.
 */
export function AddEntriesDialog({
  year,
  existing,
  date,
  onClose,
}: {
  year: CalendarYear
  existing: CalendarEvent[]
  date: string
  onClose: () => void
}) {
  const { createEvent } = useCalendarMutations()
  const [rows, setRows] = useState<Row[]>(() => [blank(date)])
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const [added, setAdded] = useState(0)

  const update = (key: number, patch: Partial<Row>) =>
    setRows((rs) =>
      rs.map((r) =>
        r.key === key
          ? {
              ...r,
              error: undefined,
              ...(('startDate' in patch || 'endDate' in patch || 'type' in patch) && { warning: undefined, confirm: false }),
              ...patch,
            }
          : r,
      ),
    )

  const taken = new Set(existing.map((e) => `${e.title.trim().toLowerCase()}|${e.startDate}`))
  function problem(r: Row): string | null {
    if (r.title.trim().length < 2) return 'Enter a name'
    if (!r.startDate || !r.endDate) return 'Choose the dates'
    if (r.endDate < r.startDate) return 'The last day can’t be before the first'
    if (r.startDate < year.startDate || r.endDate > year.endDate) return `Keep the dates inside ${year.name}`
    if (taken.has(`${r.title.trim().toLowerCase()}|${r.startDate}`)) return 'Already on the calendar'
    if (rows.some((o) => o.key < r.key && o.title.trim().toLowerCase() === r.title.trim().toLowerCase() && o.startDate === r.startDate))
      return 'Listed twice'
    return null
  }

  /** National days of this year that aren't on the calendar or in the list yet. */
  function nationalDays(): Row[] {
    const years = [...new Set([year.startDate.slice(0, 4), year.endDate.slice(0, 4)])]
    return years
      .flatMap((y) => NATIONAL_DAYS.map((n) => ({ ...n, date: `${y}-${n.monthDay}` })))
      .filter((n) => n.date >= year.startDate && n.date <= year.endDate)
      .filter((n) => !existing.some((e) => e.startDate === n.date && e.title.toLowerCase() === n.title.toLowerCase()))
      .filter((n) => !rows.some((r) => r.startDate === n.date && r.title.toLowerCase() === n.title.toLowerCase()))
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((n) => ({
        key: nextKey++,
        title: n.title,
        type: n.type,
        startDate: n.date,
        endDate: n.date,
      }))
  }
  const national = nationalDays()

  async function submit() {
    setSubmitted(true)
    if (rows.some(problem)) return
    setPending(true)
    let done = 0
    for (const r of rows) {
      try {
        await createEvent.mutateAsync({
          academicYearId: year.id,
          title: r.title.trim(),
          type: r.type,
          startDate: r.startDate,
          endDate: r.endDate,
          gradeIds: [],
          followsDay: r.type === 'WORKING_DAY' ? 'MON' : null,
          description: null,
          ...(r.confirm && { confirm: true }),
        })
        done++
        setRows((rs) => rs.filter((x) => x.key !== r.key))
      } catch (e) {
        const err = ApiError.from(e)
        if (needsConfirm(e)) update(r.key, { warning: err.message })
        else update(r.key, { error: err.messages.join('. ') })
        break
      }
    }
    setPending(false)
    const total = added + done
    setAdded(total)
    if (done === rows.length) {
      toast.success(`${total} ${total === 1 ? 'entry' : 'entries'} added to the calendar`)
      onClose()
    } else if (done) {
      toast.success(`${done} added. Check the highlighted row.`)
    }
  }

  const closedDays = rows
    .filter((r) => r.type === 'HOLIDAY' && r.startDate && r.endDate >= r.startDate)
    .reduce((n, r) => n + daysBetween(r.startDate, r.endDate), 0)

  return (
    <BulkAddDialog
      title="Add holidays and events"
      description="Add as many as you like, then save them together. Extra working days follow Monday’s timetable; edit an entry later to change that, add notes, or limit it to some classes."
      className="sm:max-w-4xl"
      settings={
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Quick add:</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={national.length === 0 || pending}
            onClick={() => setRows((rs) => [...rs.filter((r) => r.title.trim()), ...national])}
          >
            <Flag /> National days
            {national.length ? ` (${national.length})` : ''}
          </Button>
          <span className="text-xs text-muted-foreground">
            Republic Day, Independence Day, Gandhi Jayanti, Teachers’ Day, Children’s Day, Christmas
          </span>
        </div>
      }
      summary={`${rows.length} ${rows.length === 1 ? 'entry' : 'entries'}${closedDays ? ` · ${closedDays} holiday ${closedDays === 1 ? 'day' : 'days'}` : ''}`}
      singleLabel="Add to calendar"
      count={rows.length}
      pending={pending}
      onSubmit={submit}
      onClose={onClose}
    >
      <div className="space-y-2">
        <div className="hidden grid-cols-[minmax(0,1fr)_10rem_9.5rem_9.5rem_2rem] gap-2 px-1 text-xs font-medium text-muted-foreground md:grid">
          <span>Name</span>
          <span>Kind</span>
          <span>First day</span>
          <span>Last day</span>
        </div>
        <ul className="space-y-2">
          {rows.map((r, i) => {
            const issue = submitted ? problem(r) : null
            const message = r.error ?? issue
            return (
              <li key={r.key} className="rounded-md border p-2 md:border-0 md:p-0">
                <div className="grid gap-2 md:grid-cols-[minmax(0,1fr)_10rem_9.5rem_9.5rem_2rem] md:items-center">
                  <Input
                    value={r.title}
                    autoFocus={i === rows.length - 1 && !r.title}
                    onChange={(e) => update(r.key, { title: e.target.value })}
                    placeholder="e.g. Durga Puja vacation"
                    maxLength={80}
                    aria-label={`Name of entry ${i + 1}`}
                    aria-invalid={!!message}
                  />
                  <Select value={r.type} onValueChange={(v) => update(r.key, { type: v as CalendarEventType })}>
                    <SelectTrigger className="w-full" aria-label={`Kind of entry ${i + 1}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CALENDAR_EVENT_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {CALENDAR_EVENT_TYPE_LABELS[t]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <DatePicker
                    value={r.startDate}
                    min={year.startDate}
                    max={year.endDate}
                    yearsBack={2}
                    yearsAhead={2}
                    onChange={(v) =>
                      update(r.key, {
                        startDate: v,
                        endDate: !r.endDate || r.endDate < v || r.endDate === r.startDate ? v : r.endDate,
                      })
                    }
                    aria-label={`First day of entry ${i + 1}`}
                  />
                  <DatePicker
                    value={r.endDate}
                    min={r.startDate || year.startDate}
                    max={year.endDate}
                    yearsBack={2}
                    yearsAhead={2}
                    onChange={(v) => update(r.key, { endDate: v })}
                    aria-label={`Last day of entry ${i + 1}`}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove entry ${i + 1}`}
                    disabled={rows.length === 1 || pending}
                    onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}
                  >
                    <X />
                  </Button>
                </div>
                {message && <p className="mt-1 px-1 text-xs text-destructive">{message}</p>}
                {r.warning && (
                  <div className="mt-1.5 flex gap-2 rounded-md border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-100">
                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                    <div className="space-y-1.5">
                      <p>{r.warning}</p>
                      <label className="flex items-center gap-2 font-medium">
                        <Checkbox
                          checked={!!r.confirm}
                          onCheckedChange={(c) => setRows((rs) => rs.map((x) => (x.key === r.key ? { ...x, confirm: c === true } : x)))}
                        />
                        Add anyway
                      </label>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => setRows((rs) => [...rs, blank(rs.at(-1)?.endDate ?? date)])}
        >
          <Plus /> Add another
        </Button>
      </div>
    </BulkAddDialog>
  )
}
