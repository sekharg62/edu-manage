import { ArrowDownToLine, Copy, Save, Table, Undo2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useAcademicYears, useGrades } from '@/features/academics/hooks'
import { gradeLabel } from '@/lib/academics'
import { formatRupees, paiseToInput, rupeesToPaise } from '@/lib/money'
import { feesService, getErrorMessage } from '@/services'
import type { AcademicYear, FeeHead, FeeStructureCell } from '@/types'
import { Button } from '@/ui/button'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Skeleton } from '@/ui/skeleton'
import { Spinner } from '@/ui/spinner'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/tooltip'
import { cn } from 'cn'
import { useFeeHeads, useFeeStructure, useSaveFeeStructure } from '../hooks'
import { SectionCard } from '../shared'

const key = (gradeId: string, headId: string) => `${gradeId}:${headId}`

/**
 * Class × fee head amounts for one academic year. Typed in rupees, saved as one grid.
 * An empty cell means that class isn't charged that fee.
 */
export function FeeStructureGrid({ year }: { year: AcademicYear }) {
  const heads = useFeeHeads()
  const grades = useGrades()
  const structure = useFeeStructure(year.id)
  const years = useAcademicYears()

  if (heads.isError || grades.isError || structure.isError)
    return <ErrorState error={heads.error ?? grades.error ?? structure.error} onRetry={() => { heads.refetch(); grades.refetch(); structure.refetch() }} />
  if (!heads.data || !grades.data || !structure.data) return <Skeleton className="h-72 w-full" />

  const active = heads.data.filter((h) => h.active)
  const previous = (years.data ?? []).filter((y) => y.startDate < year.startDate).sort((a, b) => b.startDate.localeCompare(a.startDate))[0]

  return (
    <Grid
      key={structure.dataUpdatedAt}
      year={year}
      previous={previous}
      heads={active}
      grades={[...grades.data].sort((a, b) => a.displayOrder - b.displayOrder)}
      saved={structure.data.cells}
    />
  )
}

function toText(cells: FeeStructureCell[]) {
  return Object.fromEntries(cells.map((c) => [key(c.gradeId, c.feeHeadId), paiseToInput(c.amountPaise)]))
}

function Grid({
  year,
  previous,
  heads,
  grades,
  saved,
}: {
  year: AcademicYear
  previous?: AcademicYear
  heads: FeeHead[]
  grades: { id: string; name: string }[]
  saved: FeeStructureCell[]
}) {
  const save = useSaveFeeStructure()
  const initial = useMemo(() => toText(saved), [saved])
  const [text, setText] = useState<Record<string, string>>(initial)
  const [copying, setCopying] = useState(false)

  const invalid = Object.entries(text).filter(([, v]) => v.trim() !== '' && !(rupeesToPaise(v)! > 0)).map(([k]) => k)
  const dirty = Object.keys({ ...initial, ...text }).some((k) => (initial[k] ?? '').trim() !== (text[k] ?? '').trim())

  const rowTotal = (gradeId: string) => heads.reduce((sum, h) => sum + (rupeesToPaise(text[key(gradeId, h.id)] ?? '') ?? 0), 0)

  function fillDown(headId: string) {
    const first = grades.map((g) => text[key(g.id, headId)]).find((v) => v && v.trim())
    if (!first) return toast.info('Type an amount in the first class, then fill it down')
    setText((t) => ({ ...t, ...Object.fromEntries(grades.map((g) => [key(g.id, headId), first])) }))
  }

  async function copyPrevious() {
    if (!previous) return
    setCopying(true)
    try {
      const prev = await feesService.structure(previous.id)
      const headIds = new Set(heads.map((h) => h.id))
      const cells = prev.cells.filter((c) => headIds.has(c.feeHeadId))
      if (!cells.length) toast.info(`${previous.name} has no amounts to copy`)
      else {
        setText((t) => ({ ...t, ...toText(cells) }))
        toast.success(`Copied ${cells.length} amounts from ${previous.name}. Review and save.`)
      }
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setCopying(false)
    }
  }

  function submit() {
    if (invalid.length) return toast.error('Fix the highlighted amounts (whole rupees above 0)')
    const cells: FeeStructureCell[] = []
    for (const [k, v] of Object.entries(text)) {
      const p = rupeesToPaise(v)
      if (!p) continue
      const [gradeId, feeHeadId] = k.split(':')
      if (heads.some((h) => h.id === feeHeadId)) cells.push({ gradeId, feeHeadId, amountPaise: p })
    }
    // Amounts of turned-off heads are kept as they were
    const activeIds = new Set(heads.map((h) => h.id))
    for (const c of saved) if (!activeIds.has(c.feeHeadId)) cells.push(c)
    save.mutate(
      { yearId: year.id, cells },
      { onSuccess: () => toast.success('Fee amounts saved'), onError: (e) => toast.error(getErrorMessage(e)) },
    )
  }

  if (heads.length === 0 || grades.length === 0)
    return (
      <SectionCard title={`Amounts per class · ${year.name}`}>
        <EmptyState icon={Table} title={heads.length ? 'No classes yet' : 'Add a fee head first'} description={heads.length ? 'Add the classes your school offers in Academic setup.' : 'Each fee head becomes a column here.'} />
      </SectionCard>
    )

  return (
    <SectionCard
      title={`Amounts per class · ${year.name}`}
      description="In rupees. Leave a cell empty if that class doesn’t pay that fee. Monthly fees are the amount per month."
      actions={
        <>
          {previous && saved.length === 0 && (
            <Button variant="outline" size="sm" onClick={copyPrevious} disabled={copying}>
              {copying ? <Spinner /> : <Copy />} Copy from {previous.name}
            </Button>
          )}
          {dirty && (
            <Button variant="ghost" size="sm" onClick={() => setText(initial)} disabled={save.isPending}>
              <Undo2 /> Undo changes
            </Button>
          )}
          <Button size="sm" onClick={submit} disabled={!dirty || save.isPending}>
            {save.isPending ? <Spinner /> : <Save />} Save amounts
          </Button>
        </>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="sticky left-0 z-10 bg-muted px-3 py-2 text-start font-medium">Class</th>
              {heads.map((h) => (
                <th key={h.id} className="min-w-32 px-2 py-2 text-start font-medium">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate" title={h.name}>
                      {h.name}
                      {h.optional && <span className="ms-1 text-xs font-normal text-muted-foreground">(opt.)</span>}
                    </span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" className="size-6 shrink-0" aria-label={`Same ${h.name} for every class`} onClick={() => fillDown(h.id)}>
                          <ArrowDownToLine className="size-3.5" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Copy the first amount to every class</TooltipContent>
                    </Tooltip>
                  </div>
                </th>
              ))}
              <th className="px-3 py-2 text-end font-medium whitespace-nowrap">Monthly total</th>
            </tr>
          </thead>
          <tbody>
            {grades.map((g) => (
              <tr key={g.id} className="border-b last:border-0">
                <th scope="row" className="sticky left-0 z-10 bg-card px-3 py-1.5 text-start font-medium whitespace-nowrap">
                  {gradeLabel(g.name)}
                </th>
                {heads.map((h) => {
                  const k = key(g.id, h.id)
                  const bad = invalid.includes(k)
                  return (
                    <td key={h.id} className="px-2 py-1.5">
                      <div className={cn('flex items-center rounded-md border bg-background focus-within:ring-2 focus-within:ring-ring/50', bad && 'border-destructive')}>
                        <span className="ps-2 text-xs text-muted-foreground">₹</span>
                        <input
                          inputMode="decimal"
                          aria-label={`${h.name}, ${gradeLabel(g.name)}`}
                          aria-invalid={bad}
                          className="h-8 w-full min-w-0 bg-transparent px-1.5 text-end tabular-nums outline-none"
                          value={text[k] ?? ''}
                          placeholder="—"
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => setText((t) => ({ ...t, [k]: e.target.value.replace(/[^\d.,]/g, '') }))}
                          disabled={save.isPending}
                        />
                      </div>
                    </td>
                  )
                })}
                <td className="px-3 py-1.5 text-end text-muted-foreground tabular-nums">
                  {formatRupees(heads.filter((h) => h.schedule === 'MONTHLY' && !h.optional).reduce((s, h) => s + (rupeesToPaise(text[key(g.id, h.id)] ?? '') ?? 0), 0))}
                  <span className="sr-only">; all heads {formatRupees(rowTotal(g.id))}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  )
}
