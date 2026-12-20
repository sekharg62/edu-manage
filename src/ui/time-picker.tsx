import { ChevronDownIcon, ClockIcon } from "lucide-react"
import * as React from "react"
import { cn } from "cn"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover"

type Period = "AM" | "PM"

/** "13:05" → { hour: 1, minute: 5, period: "PM" } */
function split(value: string) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(value)
  if (!m) return null
  const h = Number(m[1])
  return { hour: h % 12 === 0 ? 12 : h % 12, minute: Number(m[2]), period: (h >= 12 ? "PM" : "AM") as Period }
}

/** 1, 5, "PM" → "13:05" */
function join(hour: number, minute: number, period: Period) {
  const h = (hour % 12) + (period === "PM" ? 12 : 0)
  return `${String(h).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
}

/** "13:05" → "1:05 PM" */
function formatTime(value: string) {
  const t = split(value)
  return t ? `${t.hour}:${String(t.minute).padStart(2, "0")} ${t.period}` : value
}

const triggerClass =
  "flex h-8 w-full items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[placeholder]:text-muted-foreground dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"

interface TimePickerProps {
  id?: string
  /** 24-hour "HH:mm", or "" for none */
  value: string
  onChange: (value: string) => void
  placeholder?: string
  /** Minutes between choices (default 5) */
  minuteStep?: number
  disabled?: boolean
  className?: string
  "aria-invalid"?: boolean
  "aria-label"?: string
}

/** Time field with hour, minute and AM/PM columns. Value stays 24-hour "HH:mm", same as the API. */
function TimePicker({ id, value, onChange, placeholder = "Pick a time", minuteStep = 5, disabled, className, ...aria }: TimePickerProps) {
  const [open, setOpen] = React.useState(false)
  const current = split(value)
  const t = current ?? { hour: 8, minute: 0, period: "AM" as Period }
  const minutes = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => i * minuteStep)
  if (current && !minutes.includes(current.minute)) minutes.push(current.minute)
  minutes.sort((a, b) => a - b)

  const set = (patch: Partial<typeof t>) => {
    const next = { ...t, ...patch }
    onChange(join(next.hour, next.minute, next.period))
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          disabled={disabled}
          data-placeholder={current ? undefined : ""}
          className={cn(triggerClass, className)}
          {...aria}
        >
          <span className="flex min-w-0 items-center gap-2">
            <ClockIcon className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate tabular-nums">{current ? formatTime(value) : placeholder}</span>
          </span>
          <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-1" align="start">
        <div className="flex h-56 gap-1">
          <Column label="Hour" options={Array.from({ length: 12 }, (_, i) => i + 1)} selected={current ? t.hour : null} format={String} onPick={(hour) => set({ hour })} />
          <Column label="Minute" options={minutes} selected={current ? t.minute : null} format={(m) => String(m).padStart(2, "0")} onPick={(minute) => set({ minute })} />
          <Column label="AM or PM" options={["AM", "PM"] as Period[]} selected={current ? t.period : null} format={String} onPick={(period) => set({ period })} />
        </div>
      </PopoverContent>
    </Popover>
  )
}

function Column<T extends string | number>({
  label,
  options,
  selected,
  format,
  onPick,
}: {
  label: string
  options: T[]
  selected: T | null
  format: (v: T) => string
  onPick: (v: T) => void
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  // Bring the chosen value into view when the list opens.
  React.useEffect(() => {
    ref.current?.querySelector<HTMLElement>("[aria-selected=true]")?.scrollIntoView({ block: "center" })
  }, [])
  return (
    <div ref={ref} role="listbox" aria-label={label} className="flex w-14 flex-col gap-0.5 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="option"
          aria-selected={o === selected}
          onClick={() => onPick(o)}
          className={cn(
            "shrink-0 rounded-md px-2 py-1.5 text-center text-sm tabular-nums outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
            o === selected && "bg-primary text-primary-foreground hover:bg-primary/90"
          )}
        >
          {format(o)}
        </button>
      ))}
    </div>
  )
}

export { TimePicker, formatTime }
