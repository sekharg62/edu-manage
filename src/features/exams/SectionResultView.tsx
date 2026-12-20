import { CheckCheck, MessageSquare, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { ROUTES } from '@/constants'
import { getErrorMessage, markSheetService } from '@/services'
import type { SectionResult } from '@/types'
import { Button } from '@/ui/button'
import { Input } from '@/ui/input'
import { Spinner } from '@/ui/spinner'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/tooltip'
import { cn } from 'cn'
import { useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/constants'
import { useSectionMutations } from './hooks'
import { SendBackDialog } from './SendBackDialog'
import { SheetStatusBadge } from './shared'
import { markText } from '@/lib/exams'

/**
 * A section's result sheet: every subject side by side with totals, %, grade and rank.
 * In `review` mode (class teacher / admin) each subject can be approved or sent back,
 * and remarks can be written.
 */
export function SectionResultView({ data, review = false }: { data: SectionResult; review?: boolean }) {
  const qc = useQueryClient()
  const m = useSectionMutations(data.exam.id, data.class.id)
  const [sendBack, setSendBack] = useState<SectionResult['subjects'][number] | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  // Only the remarks typed since the last save; everything else shows the saved remark
  const [edits, setEdits] = useState(new Map<string, string>())
  const remarkOf = (s: SectionResult['students'][number]) => edits.get(s.id) ?? s.remark ?? ''
  const changedRemarks = data.students.filter((s) => edits.has(s.id) && remarkOf(s) !== (s.remark ?? ''))
  const canAct = review && data.canReview && data.exam.status === 'OPEN'
  const waiting = data.subjects.filter((s) => s.status === 'SUBMITTED').length
  const refresh = () => qc.invalidateQueries({ queryKey: QUERY_KEYS.EXAMS })

  async function approve(sheetId: string, name: string) {
    setBusy(sheetId)
    try {
      await markSheetService.approve(sheetId)
      await refresh()
      toast.success(`${name} approved`)
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  const s = data.summary
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Stat label="Students" value={s.students} />
        <Stat label="Results ready" value={`${s.complete} / ${s.students}`} />
        <Stat label="Passed" value={s.complete ? s.passed : '–'} tone="good" />
        <Stat label="Failed" value={s.complete ? s.failed : '–'} tone={s.failed ? 'bad' : undefined} />
        <Stat label="Class average" value={s.average === null ? '–' : `${s.average}%`} />
      </div>

      {canAct && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/30 p-3 text-sm">
          <span className="flex-1">
            {waiting
              ? `${waiting} subject${waiting === 1 ? ' is' : 's are'} waiting for your approval. Check the marks below.`
              : data.subjects.every((x) => x.status === 'APPROVED')
                ? 'Every subject is approved.'
                : 'Subjects appear here for approval once their teachers submit them.'}
          </span>
          {changedRemarks.length > 0 && (
            <Button
              variant="outline"
              disabled={m.saveRemarks.isPending}
              onClick={() =>
                m.saveRemarks.mutate(
                  changedRemarks.map((st) => ({ studentId: st.id, remark: remarkOf(st).trim() || null })),
                  {
                    onSuccess: () => {
                      setEdits(new Map())
                      toast.success('Remarks saved')
                    },
                    onError: (e) => toast.error(getErrorMessage(e)),
                  },
                )
              }
            >
              {m.saveRemarks.isPending ? <Spinner /> : <MessageSquare />}
              Save {changedRemarks.length} remark{changedRemarks.length === 1 ? '' : 's'}
            </Button>
          )}
          {waiting > 1 && (
            <Button
              disabled={m.approveAll.isPending}
              onClick={() =>
                m.approveAll.mutate(undefined, {
                  onSuccess: (r) => toast.success(`${r.approved} subject${r.approved === 1 ? '' : 's'} approved`),
                  onError: (e) => toast.error(getErrorMessage(e)),
                })
              }
            >
              {m.approveAll.isPending ? <Spinner /> : <CheckCheck />}
              Approve all {waiting}
            </Button>
          )}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
            <tr className="align-bottom">
              <th className="sticky left-0 z-10 bg-muted/40 px-3 py-2 text-left font-medium backdrop-blur">Student</th>
              {data.subjects.map((sub) => (
                <th key={sub.sheetId} className="min-w-28 px-2 py-2 text-right font-medium">
                  <Link to={ROUTES.markSheet(sub.sheetId)} className="block text-foreground hover:underline">
                    {sub.name}
                  </Link>
                  <span className="block font-normal">/{sub.max}</span>
                  {review && (
                    <div className="mt-1 flex flex-col items-end gap-1">
                      <SheetStatusBadge status={sub.status} className="px-1.5" />
                      {canAct && sub.status === 'SUBMITTED' && (
                        <div className="flex gap-1">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="size-7"
                                aria-label={`Send back ${sub.name}`}
                                onClick={() => setSendBack(sub)}
                              >
                                <RotateCcw />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Send back with a note</TooltipContent>
                          </Tooltip>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2"
                            disabled={busy === sub.sheetId}
                            onClick={() => void approve(sub.sheetId, sub.name)}
                          >
                            {busy === sub.sheetId ? <Spinner /> : 'Approve'}
                          </Button>
                        </div>
                      )}
                      {sub.status === 'SENT_BACK' && sub.note && (
                        <Tooltip>
                          <TooltipTrigger className="max-w-28 truncate text-left text-destructive">“{sub.note}”</TooltipTrigger>
                          <TooltipContent>{sub.note}</TooltipContent>
                        </Tooltip>
                      )}
                      {sub.teacher && <span className="max-w-28 truncate font-normal">{sub.teacher.name}</span>}
                    </div>
                  )}
                </th>
              ))}
              <th className="px-2 py-2 text-right font-medium">Total</th>
              <th className="px-2 py-2 text-right font-medium">%</th>
              <th className="px-2 py-2 text-center font-medium">Grade</th>
              <th className="px-2 py-2 text-right font-medium">Rank</th>
              <th className="px-2 py-2 text-center font-medium">Result</th>
              <th className="min-w-48 px-3 py-2 text-left font-medium">Class teacher remark</th>
            </tr>
          </thead>
          <tbody>
            {data.students.map((st) => (
              <tr key={st.id} className="border-b last:border-0">
                <td className="sticky left-0 z-10 bg-card px-3 py-1.5">
                  <div className="font-medium whitespace-nowrap">
                    <span className="mr-2 text-muted-foreground tabular-nums">{st.rollNo ?? '–'}</span>
                    {st.name}
                  </div>
                </td>
                {st.marks.map((mk, i) => {
                  const sub = data.subjects[i]
                  const low = mk && mk.total !== null && (mk.total / sub.max) * 100 < data.exam.passPercent
                  return (
                    <td
                      key={sub.sheetId}
                      className={cn('px-2 py-1.5 text-right tabular-nums', low && 'text-destructive', !mk && 'text-muted-foreground')}
                    >
                      {mk ? (
                        <Tooltip>
                          <TooltipTrigger className="tabular-nums">
                            {markText(mk.total, mk.isAbsent)}
                            {mk.grade && <span className="ml-1 text-xs text-muted-foreground">{mk.grade}</span>}
                          </TooltipTrigger>
                          <TooltipContent>
                            {mk.isAbsent
                              ? 'Absent'
                              : `Theory ${markText(mk.theory)}${sub.practicalMax !== null ? ` + practical ${markText(mk.practical)}` : ''}`}
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        '–'
                      )}
                    </td>
                  )
                })}
                <td className="px-2 py-1.5 text-right font-medium tabular-nums">
                  {st.total}
                  <span className="text-xs font-normal text-muted-foreground">/{st.max}</span>
                </td>
                <td className="px-2 py-1.5 text-right tabular-nums">{st.percent ?? '–'}</td>
                <td className="px-2 py-1.5 text-center font-medium">{st.grade ?? '–'}</td>
                <td className="px-2 py-1.5 text-right tabular-nums">{st.rank ?? '–'}</td>
                <td className="px-2 py-1.5 text-center">
                  {st.result === 'PASS' ? (
                    <span className="text-emerald-700 dark:text-emerald-400">Pass</span>
                  ) : st.result === 'FAIL' ? (
                    <span className="font-medium text-destructive">Fail</span>
                  ) : (
                    <span className="text-xs text-muted-foreground">Pending</span>
                  )}
                </td>
                <td className="px-3 py-1.5">
                  {review && data.canReview && data.exam.status !== 'PUBLISHED' ? (
                    <Input
                      value={remarkOf(st)}
                      maxLength={300}
                      placeholder="Add a remark"
                      aria-label={`Remark for ${st.name}`}
                      className="h-8 min-w-48"
                      onChange={(e) => setEdits((p) => new Map(p).set(st.id, e.target.value))}
                    />
                  ) : (
                    <span className="text-muted-foreground">{st.remark ?? ''}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        Pass mark {data.exam.passPercent}% in every subject and overall. Equal totals share a rank. Hover a mark to see theory and
        practical.
      </p>

      {sendBack && (
        <SendBackDialog
          open
          onOpenChange={(o) => !o && setSendBack(null)}
          subject={`${sendBack.name}, ${data.class.name}`}
          onSend={async (note) => {
            await markSheetService.sendBack(sendBack.sheetId, note)
            await refresh()
          }}
        />
      )}
    </div>
  )
}

function Stat({ label, value, tone }: { label: string; value: React.ReactNode; tone?: 'good' | 'bad' }) {
  return (
    <div className="rounded-lg border bg-card px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={cn(
          'mt-0.5 text-lg font-semibold tabular-nums',
          tone === 'good' && 'text-emerald-700 dark:text-emerald-400',
          tone === 'bad' && 'text-destructive',
        )}
      >
        {value}
      </p>
    </div>
  )
}
