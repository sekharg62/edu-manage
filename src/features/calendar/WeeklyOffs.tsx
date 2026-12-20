import { AlertTriangle, CalendarClock, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { ORDINALS, WEEKDAY_LABELS } from '@/constants'
import { describeRule, formatRange, longDate } from '@/lib/calendar'
import { ApiError } from '@/services'
import type { Weekday, WeeklyOffRule } from '@/types'
import { Alert, AlertDescription, AlertTitle } from '@/ui/alert'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/ui/card'
import { ConfirmDialog } from '@/ui/confirm-dialog'
import { DatePicker } from '@/ui/date-picker'
import { ErrorState } from '@/ui/error-state'
import { Field, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldSet } from '@/ui/field'
import { FormDialog } from '@/ui/form-dialog'
import { Skeleton } from '@/ui/skeleton'
import { needsConfirm, useCalendarMutations, useWeeklyOffRules } from './hooks'
import type { CalendarYear } from './shared'

const WEEK: Weekday[] = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
const DEFAULT = { days: ['SUN'] as Weekday[], saturdayWeeks: [] as number[] }

/** Weekly offs of the year: the rule in force today and every change, oldest first. */
export function WeeklyOffs({ year, today, canEdit }: { year: CalendarYear; today: string; canEdit: boolean }) {
  const query = useWeeklyOffRules(year.id)
  const { removeRule } = useCalendarMutations()
  const [dialog, setDialog] = useState<{ rule?: WeeklyOffRule } | null>(null)
  const [toDelete, setToDelete] = useState<WeeklyOffRule | null>(null)
  const rules = query.data ?? []
  const current = [...rules].reverse().find((r) => r.effectiveFrom <= today) ?? null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly offs</CardTitle>
        <CardDescription>
          Days the school is closed every week. A change applies from its date onwards; earlier days keep the old rule.
        </CardDescription>
        {canEdit && (
          <CardAction>
            <Button size="sm" onClick={() => setDialog({})}>
              <Plus /> {rules.length ? 'Change from a date' : 'Set weekly offs'}
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : query.isPending ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          <>
            <div className="rounded-md border bg-muted/40 p-3">
              <p className="text-xs text-muted-foreground">Today</p>
              <p className="text-lg font-semibold">{describeRule(current ?? DEFAULT)}</p>
              {rules.length === 0 && <p className="text-xs text-muted-foreground">Not set yet: Sunday is used until you set it.</p>}
            </div>
            {rules.length > 0 && (
              <ol className="divide-y rounded-md border">
                {rules.map((r, i) => {
                  const next = rules[i + 1]
                  const until = next ? formatRange(r.effectiveFrom, prevDay(next.effectiveFrom), true) : `From ${longDate(r.effectiveFrom)}`
                  return (
                    <li key={r.id} className="flex items-center gap-2 px-3 py-2.5">
                      <CalendarClock className="size-4 shrink-0 text-muted-foreground" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{describeRule(r)}</span>
                          {r === current && <Badge>In force</Badge>}
                        </div>
                        <p className="text-xs text-muted-foreground">{until}</p>
                      </div>
                      {canEdit && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Edit weekly offs from ${longDate(r.effectiveFrom)}`}
                            onClick={() => setDialog({ rule: r })}
                          >
                            <Pencil />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Delete weekly offs from ${longDate(r.effectiveFrom)}`}
                            onClick={() => setToDelete(r)}
                          >
                            <Trash2 />
                          </Button>
                        </>
                      )}
                    </li>
                  )
                })}
              </ol>
            )}
          </>
        )}
      </CardContent>

      {dialog && (
        <RuleDialog
          key={dialog.rule?.id ?? 'new'}
          year={year}
          rule={dialog.rule}
          defaultFrom={
            rules.length === 0 ? year.startDate : today < year.startDate ? year.startDate : today > year.endDate ? year.endDate : today
          }
          base={dialog.rule ?? current ?? DEFAULT}
          onClose={() => setDialog(null)}
        />
      )}
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete this weekly-off change?"
        description={
          toDelete &&
          `From ${longDate(toDelete.effectiveFrom)}, the rule before it will apply instead${rules[0]?.id === toDelete.id ? ' (Sunday, if none)' : ''}.`
        }
        onConfirm={() => removeRule.mutateAsync(toDelete!.id)}
        successMessage="Weekly offs updated"
      />
    </Card>
  )
}

function prevDay(date: string) {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() - 1)
  return d.toISOString().slice(0, 10)
}

function RuleDialog({
  year,
  rule,
  defaultFrom,
  base,
  onClose,
}: {
  year: CalendarYear
  rule?: WeeklyOffRule
  defaultFrom: string
  base: Pick<WeeklyOffRule, 'days' | 'saturdayWeeks'>
  onClose: () => void
}) {
  const { saveRule } = useCalendarMutations()
  const [from, setFrom] = useState(rule?.effectiveFrom ?? defaultFrom)
  const [days, setDays] = useState<Weekday[]>(base.days)
  const [weeks, setWeeks] = useState<number[]>(base.saturdayWeeks)
  const [error, setError] = useState<string | null>(null)
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null)
  const saturdayOff = days.includes('SAT')
  const tooMany = days.length >= 7
  const touch = () => setConfirmMessage(null)

  async function submit() {
    setError(null)
    if (tooMany || !from) return
    try {
      await saveRule.mutateAsync({
        academicYearId: year.id,
        effectiveFrom: from,
        days: WEEK.filter((d) => days.includes(d)),
        saturdayWeeks: saturdayOff ? [] : [...weeks].sort((a, b) => a - b),
        ...(confirmMessage && { confirm: true }),
      })
      toast.success('Weekly offs saved')
      onClose()
    } catch (e) {
      if (needsConfirm(e)) setConfirmMessage(ApiError.from(e).message)
      else setError(ApiError.from(e).messages.join('. '))
    }
  }

  const preview = describeRule({
    days,
    saturdayWeeks: saturdayOff ? [] : weeks,
  })

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={rule ? 'Edit weekly offs' : 'Set weekly offs'}
      description="Choose the days the school is closed every week."
      submitLabel={confirmMessage ? 'Save anyway' : 'Save'}
      pending={saveRule.isPending}
      error={error}
      onSubmit={submit}
    >
      <Field>
        <FieldLabel htmlFor="wo-from">Applies from</FieldLabel>
        <DatePicker
          id="wo-from"
          value={from}
          onChange={(v) => {
            setFrom(v)
            touch()
          }}
          min={year.startDate}
          max={year.endDate}
          yearsBack={2}
          yearsAhead={2}
          disabled={!!rule}
        />
        <FieldDescription>
          {rule ? 'To start on another date, add a new change instead.' : 'Until the next change, or the end of the year.'}
        </FieldDescription>
      </Field>

      <FieldSet>
        <FieldLegend variant="label">Closed every</FieldLegend>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Weekly off days">
          {WEEK.map((d) => {
            const on = days.includes(d)
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setDays(on ? days.filter((x) => x !== d) : [...days, d])
                  touch()
                }}
                className={cn(
                  'w-12 rounded-sm border py-1.5 text-sm transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                  on ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-muted',
                )}
              >
                {WEEKDAY_LABELS[d].short}
              </button>
            )
          })}
        </div>
        {tooMany && <FieldError>Keep at least one working day in the week.</FieldError>}
      </FieldSet>

      {!saturdayOff && (
        <FieldSet>
          <FieldLegend variant="label">Saturdays off (week of the month)</FieldLegend>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Saturdays off">
            {[1, 2, 3, 4, 5].map((w) => {
              const on = weeks.includes(w)
              return (
                <button
                  key={w}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setWeeks(on ? weeks.filter((x) => x !== w) : [...weeks, w])
                    touch()
                  }}
                  className={cn(
                    'w-12 rounded-sm border py-1.5 text-sm transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                    on ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-muted',
                  )}
                >
                  {ORDINALS[w]}
                </button>
              )
            })}
          </div>
          <FieldDescription>Many schools close on the 2nd and 4th Saturday.</FieldDescription>
        </FieldSet>
      )}

      <p className="rounded-md border bg-muted/40 px-3 py-2 text-sm">
        <span className="text-muted-foreground">Weekly off: </span>
        <span className="font-medium">{preview}</span>
      </p>

      {confirmMessage && (
        <Alert className="border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-100">
          <AlertTriangle />
          <AlertTitle>Attendance was already taken on days this closes</AlertTitle>
          <AlertDescription className="text-inherit">{confirmMessage}</AlertDescription>
        </Alert>
      )}
    </FormDialog>
  )
}
