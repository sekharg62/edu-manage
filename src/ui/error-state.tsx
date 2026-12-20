import { AlertCircle } from "lucide-react"
import { getErrorMessage } from "@/services"
import { Alert, AlertDescription } from "@/ui/alert"
import { Button } from "@/ui/button"

/** A failed request: the server's message and a "Try again" button. */
function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <Alert variant="destructive">
      <AlertCircle />
      <AlertDescription className="flex flex-wrap items-center gap-3">
        {getErrorMessage(error)}
        {onRetry && (
          <Button size="sm" variant="outline" onClick={onRetry}>
            Try again
          </Button>
        )}
      </AlertDescription>
    </Alert>
  )
}

export { ErrorState }
