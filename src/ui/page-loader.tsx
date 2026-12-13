import { Spinner } from '@/ui/spinner'

/** Full-screen spinner while a page or the session loads. */
function PageLoader() {
  return (
    <div className="flex min-h-svh items-center justify-center" role="status" aria-label="Loading">
      <Spinner className="size-6 text-primary" />
    </div>
  )
}

export { PageLoader }
