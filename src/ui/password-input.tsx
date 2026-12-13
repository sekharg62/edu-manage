import * as React from "react"
import { Eye, EyeOff, Lock } from "lucide-react"
import { cn } from "cn"

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/ui/input-group"

type PasswordInputProps = Omit<React.ComponentProps<"input">, "type">

/** Password field with a lock icon and a show/hide toggle. */
function PasswordInput({ className, disabled, ...props }: PasswordInputProps) {
  const [visible, setVisible] = React.useState(false)
  return (
    <InputGroup data-disabled={disabled} className={cn("h-10", className)}>
      <InputGroupAddon>
        <Lock />
      </InputGroupAddon>
      <InputGroupInput type={visible ? "text" : "password"} disabled={disabled} {...props} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          size="icon-xs"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
          disabled={disabled}
        >
          {visible ? <EyeOff /> : <Eye />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

export { PasswordInput }
