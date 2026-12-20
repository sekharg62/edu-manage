import { Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/services'
import type { GradeBand, GradeBands } from '@/types'
import { Alert, AlertDescription } from '@/ui/alert'
import { Button } from '@/ui/button'
import { ErrorState } from '@/ui/error-state'
import { Input } from '@/ui/input'
import { Skeleton } from '@/ui/skeleton'
import { Spinner } from '@/ui/spinner'
import { useExamMutations, useGradeBands } from './hooks'

type Row = { label: string; minPercent: string }

/** The school's grades by %: the default A+ … F scale until the school saves its own. */
export function GradingScale() {
  const bands = useGradeBands()
  if (bands.isError) return <ErrorState error={bands.error} onRetry={() => bands.refetch()} />
  if (bands.isPending) return <Skeleton className="h-80 w-full max-w-xl" />
  return <ScaleEditor key={JSON.stringify(bands.data)} saved={bands.data} />
}

function ScaleEditor({ saved }: { saved: GradeBands }) {
  const { saveBands } = useExamMutations()
  const [rows, setRows] = useState<Row[]>(() => saved.bands.map((b) => ({ label: b.label, minPercent: String(b.minPercent) })))
  const [error, setError] = useState<string | null>(null)

  const sorted = [...rows].map((r, i) => ({ ...r, i })).sort((a, b) => Number(b.minPercent) - Number(a.minPercent))
  const upper = (i: number) => {
    const pos = sorted.findIndex((r) => r.i === i)
    return pos <= 0 ? 100 : Number(sorted[pos - 1].minPercent) - 1
  }

  async function save(next: GradeBand[]) {
    setError(null)
    try {
      await saveBands.mutateAsync(next)
      toast.success(next.length ? 'Grading scale saved' : 'Back to the default scale')
    } catch (e) {
      setError(getErrorMessage(e))
    }
  }

  function submit() {
    const parsed = rows.map((r) => ({ label: r.label.trim(), minPercent: Number(r.minPercent) }))
    if (parsed.some((r) => !r.label)) return setError('Every grade needs a name')
    if (parsed.some((r) => !Number.isInteger(r.minPercent) || r.minPercent < 0 || r.minPercent > 100))
      return setError('Starting % must be a whole number from 0 to 100')
    if (!parsed.some((r) => r.minPercent === 0)) return setError('The lowest grade must start at 0%')
    void save(parsed)
  }

  return (
    <div className="max-w-xl space-y-4">
      <p className="text-sm text-muted-foreground">
        A grade is given when a student’s % reaches its starting %. Used for each subject and the overall result, on screen and in exports.
        {saved.isDefault && ' You’re using the default scale (A+, A, B+, B, C+, C, D, F).'}
      </p>
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <div className="rounded-lg border bg-card">
        <div className="grid grid-cols-[1fr_8rem_6rem_2.5rem] gap-2 border-b px-4 py-2 text-xs text-muted-foreground">
          <span>Grade</span>
          <span>From %</span>
          <span>Range</span>
          <span />
        </div>
        {sorted.map((r) => (
          <div key={r.i} className="grid grid-cols-[1fr_8rem_6rem_2.5rem] items-center gap-2 border-b px-4 py-2 last:border-0">
            <Input
              value={r.label}
              maxLength={10}
              aria-label="Grade"
              onChange={(e) => setRows((p) => p.map((x, j) => (j === r.i ? { ...x, label: e.target.value } : x)))}
            />
            <Input
              inputMode="numeric"
              value={r.minPercent}
              aria-label={`${r.label} starts at %`}
              onChange={(e) => setRows((p) => p.map((x, j) => (j === r.i ? { ...x, minPercent: e.target.value } : x)))}
            />
            <span className="text-sm text-muted-foreground tabular-nums">
              {r.minPercent}–{upper(r.i)}%
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Remove ${r.label}`}
              onClick={() => setRows((p) => p.filter((_, j) => j !== r.i))}
              disabled={rows.length <= 1}
            >
              <Trash2 />
            </Button>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setRows((p) => [...p, { label: '', minPercent: '' }])}>
          <Plus />
          Add grade
        </Button>
        {!saved.isDefault && (
          <Button variant="ghost" onClick={() => void save([])}>
            <RotateCcw />
            Use the default scale
          </Button>
        )}
        <Button className="ml-auto" onClick={submit} disabled={saveBands.isPending}>
          {saveBands.isPending && <Spinner />}
          Save scale
        </Button>
      </div>
    </div>
  )
}
