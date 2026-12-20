import { CalendarIcon, ChevronDownIcon } from "lucide-react"
import * as React from "react"
import { cn } from "cn"
import { Button } from "@/ui/button"
import { Calendar } from "@/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover"

/** "2016-05-14" → local Date (no timezone shift). */
function parseDate(value: string | null | undefined): Date | undefined {
  const m = value ? /^(\d{4})-(\d{2})-(\d{2})/.exec(value) : null
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : undefined
}

/** Local Date → "2016-05-14". */
function toDateString(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Same look as the dropdown trigger in select.tsx. */
const triggerClass =
  "flex h-8 w-full items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[placeholder]:text-muted-foreground dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"

interface DatePickerProps {
  id?: string
  /** "YYYY-MM-DD", or "" for none */
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  /** Earliest / latest selectable day, "YYYY-MM-DD" */
  min?: string
  max?: string
  /** Years shown in the year dropdown, counted from this year (default 100 back, 10 ahead) */
  yearsBack?: number
  yearsAhead?: number
  /** Days after today can't be picked (e.g. date of birth) */
  noFuture?: boolean
  /** Show a "Clear" button (for optional fields) */
  clearable?: boolean
  className?: string
  "aria-invalid"?: boolean
  "aria-label"?: string
}

/** Date field that opens a calendar. Value is a plain "YYYY-MM-DD" string, same as the API. */
function DatePicker({
  id,
  value,
  onChange,
  placeholder = "Pick a date",
  disabled,
  min,
  max,
  yearsBack = 100,
  yearsAhead = 10,
  noFuture,
  clearable,
  className,
  ...aria
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [today] = React.useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), now.getDate())
  })
  const selected = parseDate(value)
  const minDate = parseDate(min)
  const maxGiven = parseDate(max)
  const maxDate = noFuture && (!maxGiven || maxGiven > today) ? today : maxGiven
  const startMonth = new Date(today.getFullYear() - yearsBack, 0)
  const endMonth = new Date(noFuture ? today.getFullYear() : today.getFullYear() + yearsAhead, 11)
  const todayAllowed = (!minDate || today >= minDate) && (!maxDate || today <= maxDate)

  function pick(date: Date | undefined) {
    onChange(date ? toDateString(date) : "")
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          disabled={disabled}
          data-placeholder={selected ? undefined : ""}
          className={cn(triggerClass, className)}
          {...aria}
        >
          <span className="flex min-w-0 items-center gap-2">
            <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate">
              {selected
                ? selected.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                : placeholder}
            </span>
          </span>
          <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selected}
          onSelect={pick}
          defaultMonth={selected ?? (maxDate && maxDate < today ? maxDate : today)}
          captionLayout="dropdown"
          startMonth={startMonth}
          endMonth={endMonth}
          disabled={[...(minDate ? [{ before: minDate }] : []), ...(maxDate ? [{ after: maxDate }] : [])]}
          autoFocus
        />
        <div className="flex justify-between gap-2 border-t p-2">
          <Button type="button" variant="ghost" size="sm" disabled={!todayAllowed} onClick={() => pick(today)}>
            Today
          </Button>
          {clearable && selected && (
            <Button type="button" variant="ghost" size="sm" onClick={() => pick(undefined)}>
              Clear
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

export { DatePicker, parseDate, toDateString }
