import { AlertCircle } from "lucide-react"
import type { FormEvent, ReactNode } from "react"
import { useId } from "react"
import { cn } from "cn"
import { Alert, AlertDescription } from "@/ui/alert"
import { Button } from "@/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/ui/dialog"
import { FieldGroup } from "@/ui/field"
import { Spinner } from "@/ui/spinner"

/** A dialog with a form: title, an error banner, fields, and Cancel / Save buttons. */
function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  pending,
  error,
  onSubmit,
  children,
  className,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  submitLabel: string
  pending?: boolean
  /** Message shown above the fields, e.g. from the server */
  error?: string | null
  onSubmit: () => void
  children: ReactNode
  className?: string
}) {
  const formId = useId()
  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    onSubmit()
  }
  return (
    <Dialog open={open} onOpenChange={(o) => !pending && onOpenChange(o)}>
      <DialogContent className={cn("max-h-[90svh] overflow-y-auto", className)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <form id={formId} noValidate onSubmit={handleSubmit}>
          <FieldGroup>
            {error && (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {children}
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form={formId} disabled={pending}>
            {pending && <Spinner />}
            {submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { FormDialog }
