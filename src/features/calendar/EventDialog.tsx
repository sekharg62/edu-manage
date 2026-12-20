import { AlertTriangle } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { CALENDAR_EVENT_TYPE_HINTS, CALENDAR_EVENT_TYPE_LABELS, CALENDAR_EVENT_TYPES, CALENDAR_TONES, WEEKDAY_LABELS } from '@/constants'
import { daysBetween, formatRange } from '@/lib/calendar'
import { ApiError } from '@/services'
import type { CalendarEvent, CalendarEventType, Grade, Weekday } from '@/types'
import { Alert, AlertDescription, AlertTitle } from '@/ui/alert'
import { DatePicker } from '@/ui/date-picker'
import { Field, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldSet } from '@/ui/field'
import { FormDialog } from '@/ui/form-dialog'
import { Input } from '@/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select'
import { Textarea } from '@/ui/textarea'
import { needsConfirm, useCalendarMutations } from './hooks'
import type { CalendarYear } from './shared'

const PLACEHOLDERS: Record<CalendarEventType, string> = {
  HOLIDAY: 'e.g. Durga Puja vacation',
  EVENT_DAY: 'e.g. Independence Day',
  WORKING_DAY: 'e.g. Make-up day for Puja vacation',
  INFO: 'e.g. Half-yearly exams',
}

const TIMETABLE_DAYS: Weekday[] = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

/** Add one calendar entry, or edit one. */
export function EventDialog({
  year,
  event,
  date,
  grades,
  onClose,
}: {
  year: CalendarYear
  /** Editing this entry; omit to add */
  event?: CalendarEvent
  /** New entry starts on this date */
  date?: string
  grades: Grade[]
  onClose: () => void
}) {
  const { createEvent, updateEvent } = useCalendarMutations()
  const start = event?.startDate ?? date ?? year.startDate
  const [form, setForm] = useState({
    type: event?.type ?? ('HOLIDAY' as CalendarEventType),
    title: event?.title ?? '',
    startDate: start,
    endDate: event?.endDate ?? start,
    followsDay: event?.followsDay ?? ('MON' as Weekday),
    someClasses: (event?.gradeIds.length ?? 0) > 0,
    gradeIds: event?.gradeIds ?? [],
    description: event?.description ?? '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null)
  const set = (patch: Partial<typeof form>) => {
    setForm((f) => ({ ...f, ...patch }))
    setConfirmMessage(null)
  }

  const errors = {
    title: form.title.trim().length < 2 ? 'Enter a name' : null,
    dates:
      !form.startDate || !form.endDate
        ? 'Choose the dates'
        : form.endDate < form.startDate
          ? 'The last day can’t be before the first'
          : form.startDate < year.startDate || form.endDate > year.endDate
            ? `Keep the dates inside ${year.name} (${formatRange(year.startDate, year.endDate, true)})`
            : null,
    grades: form.someClasses && form.gradeIds.length === 0 ? 'Choose at least one class' : null,
  }
  const show = (k: keyof typeof errors) => (submitted ? errors[k] : null)
  const days = form.startDate && form.endDate >= form.startDate ? daysBetween(form.startDate, form.endDate) : 0

  async function submit() {
    setSubmitted(true)
    setError(null)
    if (errors.title || errors.dates || errors.grades) return
    const body = {
      title: form.title.trim(),
      type: form.type,
      startDate: form.startDate,
      endDate: form.endDate,
      gradeIds: form.someClasses ? form.gradeIds : [],
      followsDay: form.type === 'WORKING_DAY' ? form.followsDay : null,
      description: form.description.trim() || null,
      ...(confirmMessage && { confirm: true }),
    }
    try {
      if (event) await updateEvent.mutateAsync({ id: event.id, body })
      else await createEvent.mutateAsync({ academicYearId: year.id, ...body })
      toast.success(event ? `${body.title} updated` : `${body.title} added to the calendar`)
      onClose()
    } catch (e) {
      if (needsConfirm(e)) setConfirmMessage(ApiError.from(e).message)
      else setError(ApiError.from(e).messages.join('. '))
    }
  }

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={event ? 'Edit calendar entry' : 'Add to calendar'}
      description="Holidays and event days change classes and attendance from the moment you save."
      submitLabel={confirmMessage ? 'Save anyway' : event ? 'Save changes' : 'Add to calendar'}
      pending={createEvent.isPending || updateEvent.isPending}
      error={error}
      onSubmit={submit}
      className="sm:max-w-xl"
    >
      <FieldSet>
        <FieldLegend variant="label">What kind of day?</FieldLegend>
        <div role="radiogroup" className="grid gap-2 sm:grid-cols-2">
          {CALENDAR_EVENT_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={form.type === t}
              onClick={() => set({ type: t })}
              className={cn(
                'flex items-start gap-2.5 rounded-md border p-2.5 text-start transition-colors hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                form.type === t && 'border-primary bg-primary/5 ring-1 ring-primary',
              )}
            >
              <span className={cn('mt-1 size-2.5 shrink-0 rounded-sm', CALENDAR_TONES[t].dot)} aria-hidden />
              <span className="grid gap-0.5">
                <span className="text-sm font-medium">{CALENDAR_EVENT_TYPE_LABELS[t]}</span>
                <span className="text-xs leading-snug text-muted-foreground">{CALENDAR_EVENT_TYPE_HINTS[t]}</span>
              </span>
            </button>
          ))}
        </div>
      </FieldSet>

      <Field data-invalid={!!show('title')}>
        <FieldLabel htmlFor="ce-title">Name</FieldLabel>
        <Input
          id="ce-title"
          autoFocus={!event}
          value={form.title}
          maxLength={80}
          onChange={(e) => set({ title: e.target.value })}
          placeholder={PLACEHOLDERS[form.type]}
          aria-invalid={!!show('title')}
        />
        {show('title') && <FieldError>{errors.title}</FieldError>}
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="ce-start">First day</FieldLabel>
          <DatePicker
            id="ce-start"
            value={form.startDate}
            min={year.startDate}
            max={year.endDate}
            yearsBack={2}
            yearsAhead={2}
            onChange={(v) =>
              set({
                startDate: v,
                endDate: !form.endDate || form.endDate < v || form.endDate === form.startDate ? v : form.endDate,
              })
            }
          />
        </Field>
        <Field data-invalid={!!show('dates')}>
          <FieldLabel htmlFor="ce-end">Last day</FieldLabel>
          <DatePicker
            id="ce-end"
            value={form.endDate}
            min={form.startDate || year.startDate}
            max={year.endDate}
            yearsBack={2}
            yearsAhead={2}
            onChange={(v) => set({ endDate: v })}
            aria-invalid={!!show('dates')}
          />
        </Field>
      </div>
      {show('dates') ? (
        <FieldError className="-mt-2">{errors.dates}</FieldError>
      ) : (
        <FieldDescription className="-mt-2">
          {days <= 1 ? 'One day.' : `${days} days, ${formatRange(form.startDate, form.endDate, true)}. Weekly offs inside count too.`}
        </FieldDescription>
      )}

      {form.type === 'WORKING_DAY' && (
        <Field>
          <FieldLabel htmlFor="ce-follows">Follow the timetable of</FieldLabel>
          <Select value={form.followsDay} onValueChange={(v) => set({ followsDay: v as Weekday })}>
            <SelectTrigger id="ce-follows" className="w-full sm:w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TIMETABLE_DAYS.map((d) => (
                <SelectItem key={d} value={d}>
                  {WEEKDAY_LABELS[d].long}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldDescription>Teachers see that day’s periods on their timetable.</FieldDescription>
        </Field>
      )}

      <FieldSet>
        <FieldLegend variant="label">Applies to</FieldLegend>
        <div role="radiogroup" className="inline-flex w-fit rounded-md border p-0.5">
          {[
            { value: false, label: 'Whole school' },
            { value: true, label: 'Some classes' },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              role="radio"
              aria-checked={form.someClasses === o.value}
              onClick={() => set({ someClasses: o.value })}
              className={cn(
                'rounded-sm px-3 py-1 text-sm transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                form.someClasses === o.value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
        {form.someClasses && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Classes">
            {grades.map((g) => {
              const on = form.gradeIds.includes(g.id)
              return (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    set({
                      gradeIds: on ? form.gradeIds.filter((id) => id !== g.id) : [...form.gradeIds, g.id],
                    })
                  }
                  className={cn(
                    'min-w-10 rounded-sm border px-2.5 py-1 text-sm transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                    on ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-muted',
                  )}
                >
                  {g.name}
                </button>
              )
            })}
          </div>
        )}
        {show('grades') && <FieldError>{errors.grades}</FieldError>}
      </FieldSet>

      <Field>
        <FieldLabel htmlFor="ce-notes">Notes (optional)</FieldLabel>
        <Textarea
          id="ce-notes"
          rows={2}
          maxLength={300}
          value={form.description}
          onChange={(e) => set({ description: e.target.value })}
          placeholder="e.g. Flag hoisting at 8:00 AM"
        />
      </Field>

      {confirmMessage && (
        <Alert className="border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-100">
          <AlertTriangle />
          <AlertTitle>Attendance was already taken on these days</AlertTitle>
          <AlertDescription className="text-inherit">{confirmMessage}</AlertDescription>
        </Alert>
      )}
    </FormDialog>
  )
}
