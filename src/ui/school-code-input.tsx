import * as React from "react"
import { School } from "lucide-react"
import { cn } from "cn"

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/ui/input-group"

type SchoolCodeInputProps = Omit<React.ComponentProps<"input">, "value" | "onChange"> & {
  value: string
  onValueChange: (value: string) => void
  /** Shown at the end of the field, e.g. an availability indicator */
  endAddon?: React.ReactNode
}

/** School login code: upper-case letters, digits and hyphens only (e.g. DPS-KOL). */
function SchoolCodeInput({ value, onValueChange, className, disabled, endAddon, ...props }: SchoolCodeInputProps) {
  return (
    <InputGroup data-disabled={disabled} className={cn("h-10", className)}>
      <InputGroupAddon>
        <School />
      </InputGroupAddon>
      <InputGroupInput
        autoCapitalize="characters"
        autoComplete="organization"
        spellCheck={false}
        maxLength={20}
        placeholder="e.g. DPS-KOL"
        className="font-medium uppercase tracking-wide placeholder:normal-case placeholder:tracking-normal"
        disabled={disabled}
        value={value}
        onChange={(e) => onValueChange(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ""))}
        {...props}
      />
      {endAddon && <InputGroupAddon align="inline-end">{endAddon}</InputGroupAddon>}
    </InputGroup>
  )
}

export { SchoolCodeInput }
