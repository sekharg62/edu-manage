import { AlertCircle } from 'lucide-react'
import { type FormEvent, type ReactNode, useId } from 'react'
import { cn } from 'cn'
import { Alert, AlertDescription } from '@/ui/alert'
import { Button } from '@/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/ui/dialog'
import { Spinner } from '@/ui/spinner'

/**
 * Frame shared by the "add several at once" dialogs (years, classes, periods):
 * settings bar on top, a scrolling list of editable rows, and a footer with a summary and "Add all".
 */
export function BulkAddDialog({
  title,
  description,
  settings,
  children,
  summary,
  singleLabel,
  count,
  pending,
  error,
  onSubmit,
  onClose,
  className,
}: {
  title: string
  description: string
  /** Steppers / quick fills shown above the rows */
  settings?: ReactNode
  /** The rows (or an empty message) */
  children: ReactNode
  summary?: ReactNode
  /** Button text when one row is added, e.g. "Add class" */
  singleLabel: string
  /** How many rows will be added */
  count: number
  pending: boolean
  error?: string | null
  onSubmit: () => void
  onClose: () => void
  className?: string
}) {
  const formId = useId()
  function submit(e: FormEvent) {
    e.preventDefault()
    onSubmit()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && !pending && onClose()}>
      <DialogContent className={cn('flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-2xl', className)}>
        <DialogHeader className="border-b p-4">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {settings && <div className="border-b bg-muted/40 p-4">{settings}</div>}
        <form id={formId} noValidate onSubmit={submit} className="min-h-0 flex-1 overflow-y-auto p-4">
          {error && (
            <Alert variant="destructive" className="mb-3">
              <AlertCircle />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {children}
        </form>
        <DialogFooter className="m-0 items-center gap-3 sm:justify-between">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {summary}
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" form={formId} disabled={pending || count === 0}>
              {pending && <Spinner />}
              {count <= 1 ? singleLabel : `Add all ${count}`}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Shared copy for the footer: "Fix 2 rows". */
export function FixRows({ count }: { count: number }) {
  if (!count) return null
  return <span className="ml-1 text-destructive">· Fix {count === 1 ? '1 row' : `${count} rows`}</span>
}
