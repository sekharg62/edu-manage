import { ChevronLeft, ChevronRight, ReceiptText } from 'lucide-react'
import { Link } from 'react-router'
import { PAYMENT_MODE_LABELS, ROUTES } from '@/constants'
import { formatMonth, shiftMonth, todayString } from '@/lib/attendance'
import { formatDateOnly } from '@/lib/format'
import { formatRupees } from '@/lib/money'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Skeleton } from '@/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui/table'
import { cn } from 'cn'
import { useCollections } from './hooks'
import { SectionCard, Stat } from './shared'

function monthRange(month: string) {
  const [y, m] = month.split('-').map(Number)
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate()
  return { from: `${month}-01`, to: `${month}-${String(last).padStart(2, '0')}` }
}

/** Money received: today, the month, by payment mode, and every receipt (for the day-end cash check). */
export function Collections({ month, onMonth }: { month: string; onMonth: (m: string) => void }) {
  const today = todayString()
  const thisMonth = today.slice(0, 7)
  const { from, to } = monthRange(month)
  const res = useCollections(from, to)
  const d = res.data
  const todayTotal = d?.byDay.find((x) => x.date.slice(0, 10) === today)

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" aria-label="Previous month" onClick={() => onMonth(shiftMonth(month, -1))}>
          <ChevronLeft />
        </Button>
        <span className="min-w-36 text-center font-medium">{formatMonth(month)}</span>
        <Button variant="outline" size="icon" aria-label="Next month" disabled={month >= thisMonth} onClick={() => onMonth(shiftMonth(month, 1))}>
          <ChevronRight />
        </Button>
        {month !== thisMonth && (
          <Button variant="ghost" size="sm" onClick={() => onMonth(thisMonth)}>
            This month
          </Button>
        )}
      </div>

      {res.isError ? (
        <ErrorState error={res.error} onRetry={() => res.refetch()} />
      ) : !d ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <div className={cn('space-y-4', res.isPlaceholderData && 'opacity-60')}>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {month === thisMonth && <Stat label="Today" value={formatRupees(todayTotal?.totalPaise ?? 0)} hint={`${todayTotal?.count ?? 0} receipts`} />}
            <Stat label={formatMonth(month)} value={formatRupees(d.totalPaise)} hint={`${d.count} receipts`} />
            {d.byMode.slice(0, month === thisMonth ? 2 : 3).map((m) => (
              <Stat key={m.mode} label={PAYMENT_MODE_LABELS[m.mode]} value={formatRupees(m.totalPaise)} hint={`${m.count} receipts`} />
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
            <SectionCard title="Receipts" description="Cancelled receipts are listed but not counted.">
              {d.receipts.length === 0 ? (
                <EmptyState icon={ReceiptText} title="No receipts this month" />
              ) : (
                <div className="max-h-[36rem] overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Receipt</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Student</TableHead>
                        <TableHead>Mode</TableHead>
                        <TableHead className="text-end">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {d.receipts.map((r) => (
                        <TableRow key={r.id} className={cn(r.cancelled && 'text-muted-foreground')}>
                          <TableCell>
                            <Link to={ROUTES.feeReceipt(r.id)} className={cn('font-mono hover:underline', r.cancelled && 'line-through')}>
                              {r.receiptNo}
                            </Link>
                            {r.cancelled && (
                              <Badge variant="destructive" className="ms-2">
                                Cancelled
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>{formatDateOnly(r.paidOn)}</TableCell>
                          <TableCell>
                            {r.studentName}
                            <span className="block text-xs text-muted-foreground">
                              {r.className}
                              {r.collectedBy && ` · by ${r.collectedBy}`}
                            </span>
                          </TableCell>
                          <TableCell>{PAYMENT_MODE_LABELS[r.mode]}</TableCell>
                          <TableCell className={cn('text-end font-medium tabular-nums', r.cancelled && 'line-through')}>{formatRupees(r.totalPaise)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </SectionCard>

            <div className="space-y-4">
              <SectionCard title="By mode">
                {d.byMode.length === 0 ? (
                  <p className="p-4 text-sm text-muted-foreground">Nothing received.</p>
                ) : (
                  <ul className="divide-y text-sm">
                    {d.byMode.map((m) => (
                      <li key={m.mode} className="flex justify-between px-4 py-2">
                        <span>{PAYMENT_MODE_LABELS[m.mode]}</span>
                        <span className="tabular-nums">{formatRupees(m.totalPaise)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </SectionCard>
              <SectionCard title="By day">
                {d.byDay.length === 0 ? (
                  <p className="p-4 text-sm text-muted-foreground">Nothing received.</p>
                ) : (
                  <ul className="max-h-72 divide-y overflow-y-auto text-sm">
                    {[...d.byDay].reverse().map((x) => (
                      <li key={x.date} className="flex justify-between px-4 py-2">
                        <span>{formatDateOnly(x.date)}</span>
                        <span className="tabular-nums">
                          {formatRupees(x.totalPaise)} <span className="text-xs text-muted-foreground">({x.count})</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </SectionCard>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
