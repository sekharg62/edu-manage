import { CalendarPlus, CheckCircle2, Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useGrades } from '@/features/academics/hooks'
import { gradeLabel } from '@/lib/academics'
import { formatMonth, todayString } from '@/lib/attendance'
import { formatRupees } from '@/lib/money'
import { getErrorMessage } from '@/services'
import type { AcademicYear, GenerateDuesResult } from '@/types'
import { Alert, AlertDescription } from '@/ui/alert'
import { Button } from '@/ui/button'
import { ConfirmDialog } from '@/ui/confirm-dialog'
import { Field, FieldLabel } from '@/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select'
import { Skeleton } from '@/ui/skeleton'
import { useFeeHeads, useFeeStructure, useGenerateDues } from '../hooks'
import { SectionCard } from '../shared'

/** The months of the academic year as "YYYY-MM". */
function yearMonths(year: AcademicYear) {
  const out: string[] = []
  const d = new Date(year.startDate)
  const end = year.endDate.slice(0, 7)
  for (let i = 0; i < 24; i++) {
    const m = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
    out.push(m)
    if (m >= end) break
    d.setUTCMonth(d.getUTCMonth() + 1)
  }
  return out
}

const ALL = 'all'
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** Creates the month's dues for every student. Shows what it will do first; running it again is safe. */
export function GenerateDues({ year }: { year: AcademicYear }) {
  const months = yearMonths(year)
  const thisMonth = todayString().slice(0, 7)
  const [month, setMonth] = useState(months.includes(thisMonth) ? thisMonth : months[0])
  const [gradeId, setGradeId] = useState(ALL)
  const grades = useGrades()
  const preview = useGenerateDues()
  const run = useGenerateDues()
  const [confirm, setConfirm] = useState(false)
  const [done, setDone] = useState<GenerateDuesResult | null>(null)

  // Shared cache entries: when heads or amounts are saved above, the preview reruns
  const headsVersion = useFeeHeads().dataUpdatedAt
  const gridVersion = useFeeStructure(year.id).dataUpdatedAt

  const body = { month, ...(gradeId !== ALL && { gradeIds: [gradeId] }) }
  const { mutate } = preview
  useEffect(() => {
    mutate({ month, ...(gradeId !== ALL && { gradeIds: [gradeId] }), preview: true })
  }, [month, gradeId, mutate, headsVersion, gridVersion])

  const p = preview.data
  const who = gradeId === ALL ? 'all classes' : gradeLabel(grades.data?.find((g) => g.id === gradeId)?.name ?? '')

  return (
    <SectionCard title="Generate dues" description="Charges each student the fees that fall in the chosen month. Dues already created are skipped, so running it twice is safe.">
      <div className="space-y-4 p-4">
        <div className="flex flex-wrap items-end gap-3">
          <Field className="w-60">
            <FieldLabel htmlFor="gen-month">Month</FieldLabel>
            <Select value={month} onValueChange={(m) => (setDone(null), setMonth(m))}>
              <SelectTrigger id="gen-month" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((m) => (
                  <SelectItem key={m} value={m}>
                    {formatMonth(m)}
                    {m === thisMonth && ' (this month)'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field className="w-48">
            <FieldLabel htmlFor="gen-class">Classes</FieldLabel>
            <Select value={gradeId} onValueChange={(g) => (setDone(null), setGradeId(g))}>
              <SelectTrigger id="gen-class" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All classes</SelectItem>
                {[...(grades.data ?? [])]
                  .sort((a, b) => a.displayOrder - b.displayOrder)
                  .map((g) => (
                    <SelectItem key={g.id} value={g.id}>
                      {gradeLabel(g.name)}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        {done ? (
          <Alert>
            <CheckCircle2 className="text-emerald-600" />
            <AlertDescription>
              Created {plural(done.dues, 'due')} for {plural(done.students, 'student')}, totalling {formatRupees(done.totalPaise)}.
              {done.skipped > 0 && ` ${done.skipped} already existed and were skipped.`}
            </AlertDescription>
          </Alert>
        ) : preview.isError ? (
          <Alert variant="destructive">
            <Info />
            <AlertDescription>{getErrorMessage(preview.error)}</AlertDescription>
          </Alert>
        ) : !p || preview.isPending ? (
          <Skeleton className="h-24 w-full" />
        ) : p.dues === 0 ? (
          <Alert>
            <Info />
            <AlertDescription>
              {p.skipped > 0
                ? `Nothing new to charge: all ${p.skipped} dues for ${formatMonth(month)} already exist.`
                : `Nothing to charge for ${formatMonth(month)}. Check that fee heads fall in this month and the class grid has amounts.`}
            </AlertDescription>
          </Alert>
        ) : (
          <div className="rounded-md border">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/40 px-4 py-3">
              <p className="text-sm">
                <span className="font-semibold">{plural(p.dues, 'due')}</span> for <span className="font-semibold">{plural(p.students, 'student')}</span> ({who}) ·{' '}
                <span className="font-semibold">{formatRupees(p.totalPaise)}</span>
                {p.skipped > 0 && <span className="text-muted-foreground"> · {p.skipped} already exist</span>}
              </p>
              <Button onClick={() => setConfirm(true)}>
                <CalendarPlus /> Generate {plural(p.dues, 'due')}
              </Button>
            </div>
            <ul className="divide-y text-sm">
              {p.byHead.map((h) => (
                <li key={h.name} className="flex justify-between px-4 py-2">
                  <span>{h.name}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {h.dues} × · {formatRupees(h.totalPaise)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={`Generate ${formatMonth(month)} dues?`}
        description={p ? `${plural(p.dues, 'due')} for ${plural(p.students, 'student')} (${formatRupees(p.totalPaise)}). Parents can then be asked to pay.` : undefined}
        confirmLabel="Generate"
        onConfirm={() =>
          run.mutateAsync(body).then((r) => {
            setDone(r)
            mutate({ ...body, preview: true })
            if (r.dues === 0) toast.info('Nothing new was charged')
          })
        }
        successMessage="Dues generated"
      />
    </SectionCard>
  )
}
