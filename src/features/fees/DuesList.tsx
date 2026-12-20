import { ChevronLeft, ChevronRight, Download, Phone, PartyPopper, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { GUARDIAN_RELATION_LABELS } from '@/constants'
import { ClassSelect } from '@/features/academics/pickers'
import { todayString } from '@/lib/attendance'
import { formatDateOnly, formatMobile } from '@/lib/format'
import { formatRupees } from '@/lib/money'
import { feesService, getErrorMessage } from '@/services'
import type { ClassSection, OutstandingParams, OutstandingRow } from '@/types'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Input } from '@/ui/input'
import { Label } from '@/ui/label'
import { Skeleton } from '@/ui/skeleton'
import { Spinner } from '@/ui/spinner'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui/table'
import { cn } from 'cn'
import { useOutstanding } from './hooks'
import { Stat } from './shared'

const PAGE_SIZE = 25

function daysLate(date: string) {
  return Math.round((Date.parse(todayString()) - Date.parse(date.slice(0, 10))) / 86_400_000)
}

/** Who still owes money: one row per student, most overdue first. */
export function DuesList({
  classes,
  classId,
  overdueOnly,
  onFilters,
  onCollect,
}: {
  classes: ClassSection[]
  classId: string | null
  overdueOnly: boolean
  onFilters: (f: { classId?: string | null; overdueOnly?: boolean }) => void
  onCollect: (studentId: string) => void
}) {
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [page, setPage] = useState(1)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => (setDebounced(search.trim()), setPage(1)), 300)
    return () => clearTimeout(t)
  }, [search])

  const params: OutstandingParams = {
    ...(classId && { classId }),
    ...(overdueOnly && { overdueOnly: true }),
    ...(debounced.length >= 2 && { search: debounced }),
    page,
    limit: PAGE_SIZE,
  }
  const list = useOutstanding(params)
  const data = list.data

  async function downloadCsv() {
    setExporting(true)
    try {
      const all = await feesService.outstanding({ ...params, page: 1, limit: 2000 })
      const head = ['Student', 'Admission no', 'Class', 'Roll', 'Due (Rs)', 'Overdue (Rs)', 'Oldest due', 'Guardian', 'Mobile']
      const rows = all.data.map((r) => [r.name, r.admissionNo, r.className, r.rollNo ?? '', r.duePaise / 100, r.overduePaise / 100, r.oldestDueDate.slice(0, 10), r.guardian?.name ?? '', r.guardian?.mobile ?? ''])
      const csv = [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n')
      const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }))
      const a = Object.assign(document.createElement('a'), { href: url, download: `fee-dues-${todayString()}.csv` })
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, admission no., mobile" className="ps-9" aria-label="Search" />
        </div>
        <ClassSelect classes={classes} value={classId} onChange={(id) => (onFilters({ classId: id }), setPage(1))} allLabel="All sections" className="w-44" />
        <div className="flex items-center gap-2">
          <Checkbox id="overdue-only" checked={overdueOnly} onCheckedChange={(c) => (onFilters({ overdueOnly: c === true }), setPage(1))} />
          <Label htmlFor="overdue-only">Overdue only</Label>
        </div>
        <Button variant="outline" size="sm" className="ms-auto" onClick={downloadCsv} disabled={exporting || !data?.meta.total}>
          {exporting ? <Spinner /> : <Download />} Download CSV
        </Button>
      </div>

      {list.isError ? (
        <ErrorState error={list.error} onRetry={() => list.refetch()} />
      ) : !data ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat label="Total due" value={formatRupees(data.totals.duePaise)} hint={`${data.totals.students} students`} />
            <Stat label="Overdue" value={formatRupees(data.totals.overduePaise)} tone={data.totals.overduePaise ? 'text-red-700 dark:text-red-400' : undefined} hint="past the due day" />
            <Stat label="Not yet due" value={formatRupees(data.totals.duePaise - data.totals.overduePaise)} hint="due later this month" />
          </div>

          {data.data.length === 0 ? (
            <div className="rounded-lg border bg-card">
              <EmptyState icon={PartyPopper} title={debounced || classId || overdueOnly ? 'No one matches' : 'No dues'} description={debounced || classId || overdueOnly ? 'Try other filters.' : 'Every generated fee is paid.'} />
            </div>
          ) : (
            <div className={cn('overflow-x-auto rounded-lg border bg-card', list.isPlaceholderData && 'opacity-60')}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Section</TableHead>
                    <TableHead className="text-end">Due</TableHead>
                    <TableHead className="text-end">Overdue</TableHead>
                    <TableHead>Oldest</TableHead>
                    <TableHead className="text-end">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.data.map((r) => (
                    <DueRow key={r.id} r={r} onCollect={onCollect} />
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {data.meta.totalPages > 1 && (
            <div className="flex items-center justify-end gap-2 text-sm">
              <span className="text-muted-foreground">
                Page {data.meta.page} of {data.meta.totalPages}
              </span>
              <Button variant="outline" size="icon" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                <ChevronLeft />
              </Button>
              <Button variant="outline" size="icon" aria-label="Next page" disabled={page >= data.meta.totalPages} onClick={() => setPage((p) => p + 1)}>
                <ChevronRight />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function DueRow({ r, onCollect }: { r: OutstandingRow; onCollect: (id: string) => void }) {
  const late = daysLate(r.oldestDueDate)
  return (
    <TableRow>
      <TableCell>
        <p className="font-medium">{r.name}</p>
        <p className="text-xs text-muted-foreground">
          {r.admissionNo}
          {r.rollNo != null && ` · Roll ${r.rollNo}`}
        </p>
      </TableCell>
      <TableCell>{r.className}</TableCell>
      <TableCell className="text-end font-medium tabular-nums">{formatRupees(r.duePaise)}</TableCell>
      <TableCell className={cn('text-end tabular-nums', r.overduePaise ? 'font-semibold text-red-700 dark:text-red-400' : 'text-muted-foreground')}>
        {r.overduePaise ? formatRupees(r.overduePaise) : '—'}
      </TableCell>
      <TableCell className="text-muted-foreground">
        {formatDateOnly(r.oldestDueDate)}
        {late > 0 && <span className="block text-xs text-red-700 dark:text-red-400">{late} days late</span>}
      </TableCell>
      <TableCell>
        <div className="flex justify-end gap-2">
          {r.guardian && (
            <Button variant="outline" size="sm" asChild title={`${r.guardian.name} · ${formatMobile(r.guardian.mobile)}`}>
              <a href={`tel:+91${r.guardian.mobile}`}>
                <Phone />
                <span className="hidden md:inline">{GUARDIAN_RELATION_LABELS[r.guardian.relation as keyof typeof GUARDIAN_RELATION_LABELS] ?? r.guardian.relation}</span>
              </a>
            </Button>
          )}
          <Button size="sm" onClick={() => onCollect(r.id)}>
            Collect
          </Button>
        </div>
      </TableCell>
    </TableRow>
  )
}
