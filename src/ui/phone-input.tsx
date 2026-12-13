import * as React from "react"
import { cn } from "cn"

import { IndianFlag } from "@/ui/indian-flag"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/ui/input-group"

/** Indian mobile: 10 digits starting with 6, 7, 8 or 9 */
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/

function isValidIndianMobile(value: string) {
  return INDIAN_MOBILE_REGEX.test(value)
}

type PhoneInputProps = Omit<
  React.ComponentProps<"input">,
  "value" | "onChange" | "type"
> & {
  /** The 10-digit number, without +91 */
  value: string
  onValueChange: (value: string) => void
}

/** Indian mobile number input with a fixed 🇮🇳 +91 prefix. Accepts digits only. */
function PhoneInput({ value, onValueChange, className, disabled, ...props }: PhoneInputProps) {
  return (
    <InputGroup data-disabled={disabled} className={cn("h-10", className)}>
      <InputGroupAddon className="gap-1.5 border-e pe-2.5 text-foreground">
        <IndianFlag />
        <span className="tabular-nums">+91</span>
      </InputGroupAddon>
      <InputGroupInput
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="98765 43210"
        className="tabular-nums tracking-wide"
        disabled={disabled}
        value={value}
        onChange={(e) => {
          // Keep digits only; drop a pasted +91 / leading 0
          let digits = e.target.value.replace(/\D/g, "")
          if (digits.length > 10 && digits.startsWith("91")) digits = digits.slice(2)
          if (digits.length > 10 && digits.startsWith("0")) digits = digits.slice(1)
          onValueChange(digits.slice(0, 10))
        }}
        {...props}
      />
    </InputGroup>
  )
}

export { PhoneInput, isValidIndianMobile, INDIAN_MOBILE_REGEX }
