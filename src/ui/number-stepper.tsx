import { MinusIcon, PlusIcon } from "lucide-react"
import * as React from "react"
import { cn } from "cn"

interface NumberStepperProps {
  id?: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** Text after the number, e.g. "min" */
  suffix?: string
  size?: "default" | "sm"
  disabled?: boolean
  className?: string
  "aria-label"?: string
  "aria-invalid"?: boolean
}

/** − [ 40 min ] + : a number you can step with buttons, arrow keys or by typing. */
function NumberStepper({
  id,
  value,
  onChange,
  min = 0,
  max = 999,
  step = 1,
  suffix,
  size = "default",
  disabled,
  className,
  ...aria
}: NumberStepperProps) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const justFocused = React.useRef(false)
  const clamp = (n: number) => Math.min(max, Math.max(min, n))
  const set = (n: number) => onChange(clamp(n))
  const small = size === "sm"

  return (
    <div
      data-slot="number-stepper"
      aria-invalid={aria["aria-invalid"]}
      className={cn(
        "inline-flex items-stretch overflow-hidden rounded-lg border border-input bg-transparent text-sm transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30",
        small ? "h-7" : "h-8",
        disabled && "pointer-events-none opacity-50",
        className
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Decrease"
        disabled={disabled || value <= min}
        onClick={() => set(value - step)}
        className={cn("grid place-items-center text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40 disabled:hover:bg-transparent", small ? "w-6" : "w-8")}
      >
        <MinusIcon className="size-3.5" />
      </button>
      <label className="flex min-w-0 flex-1 cursor-text items-center justify-center gap-1 border-x border-input px-1">
        <input
          id={id}
          inputMode="numeric"
          disabled={disabled}
          aria-label={aria["aria-label"]}
          value={draft ?? String(value)}
          // Select the number on focus so typing replaces it. The mouseup after a click would
          // clear that selection, so skip it once.
          onFocus={(e) => {
            e.target.select()
            justFocused.current = true
          }}
          onMouseUp={(e) => {
            if (justFocused.current) e.preventDefault()
            justFocused.current = false
          }}
          onChange={(e) => {
            const text = e.target.value.replace(/\D/g, "").slice(0, 3)
            setDraft(text)
            const n = Number(text)
            if (text && n >= min && n <= max) onChange(n)
          }}
          onBlur={() => {
            if (draft !== null && draft !== "") set(Number(draft))
            setDraft(null)
          }}
          onKeyDown={(e) => {
            if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return
            e.preventDefault()
            setDraft(null)
            set(value + (e.key === "ArrowUp" ? step : -step))
          }}
          className="w-[3ch] min-w-0 bg-transparent text-center tabular-nums outline-none"
          style={{ width: `${Math.max(2, String(draft ?? value).length) + 0.5}ch` }}
        />
        {suffix && <span className="text-muted-foreground">{suffix}</span>}
      </label>
      <button
        type="button"
        tabIndex={-1}
        aria-label="Increase"
        disabled={disabled || value >= max}
        onClick={() => set(value + step)}
        className={cn("grid place-items-center text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40 disabled:hover:bg-transparent", small ? "w-6" : "w-8")}
      >
        <PlusIcon className="size-3.5" />
      </button>
    </div>
  )
}

export { NumberStepper }
