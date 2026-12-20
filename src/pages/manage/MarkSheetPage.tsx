import { ArrowLeft, CheckCheck, Download, Lock, RotateCcw, Save, Send, Undo2, Upload, UserX } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useBlocker, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { ROUTES, SHEET_STATUS } from '@/constants'
import { useAuth } from '@/features/auth'
import { useMarkSheet, useSheetMutations } from '@/features/exams/hooks'
import { cellComplete, cellError, cellTotal, sameCell, toCell, toInput, type Cell } from '@/features/exams/marks'
import { SendBackDialog } from '@/features/exams/SendBackDialog'
import { ExamStatusBadge, SheetStatusBadge } from '@/features/exams/shared'
import { UploadMarksDialog } from '@/features/exams/UploadMarksDialog'
import { longDate } from '@/lib/calendar'
import { getErrorMessage, markSheetService } from '@/services'
import type { MarkSheet } from '@/types'
import { Alert, AlertDescription, AlertTitle } from '@/ui/alert'
import { Button } from '@/ui/button'
import { ConfirmDialog } from '@/ui/confirm-dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/ui/dropdown-menu'
import { ErrorState } from '@/ui/error-state'
import { PageHeader } from '@/ui/page-header'
import { Skeleton } from '@/ui/skeleton'
import { Spinner } from '@/ui/spinner'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/tooltip'
import { cn } from 'cn'

/** One subject's marks for one section: enter, upload, save, submit; or review and approve. */
export function MarkSheetPage() {
  const { sheetId } = useParams()
  const sheet = useMarkSheet(sheetId)
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {sheet.isError ? (
        <ErrorState error={sheet.error} onRetry={() => sheet.refetch()} />
      ) : sheet.isPending ? (
        <Skeleton className="h-[32rem] w-full" />
      ) : (
        // New server data (after saving or a status change) starts the editor fresh
        <SheetEditor key={sheet.dataUpdatedAt} sheet={sheet.data} />
      )}
    </div>
  )
}

function SheetEditor({ sheet }: { sheet: MarkSheet }) {
  const { user } = useAuth()
  const m = useSheetMutations(sheet.id)
  const practical = sheet.paper.practicalMax !== null
  const saved = useMemo(() => new Map(sheet.students.map((s) => [s.id, toCell(s)])), [sheet])
  const [cells, setCells] = useState<Map<string, Cell>>(saved)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [submitOpen, setSubmitOpen] = useState(false)
  const [sendBackOpen, setSendBackOpen] = useState(false)
  const inputs = useRef(new Map<string, HTMLInputElement>())

  const changed = sheet.students.filter((s) => !sameCell(cells.get(s.id)!, saved.get(s.id)!))
  const dirty = changed.length > 0
  const errors = new Map(
    sheet.students.flatMap((s) => {
      const c = cells.get(s.id)!
      const e = c.absent
        ? null
        : (cellError(c.theory, sheet.paper.theoryMax) ?? (practical ? cellError(c.practical, sheet.paper.practicalMax) : null))
      return e ? [[s.id, e] as const] : []
    }),
  )
  const complete = sheet.students.filter((s) => cellComplete(cells.get(s.id)!, practical)).length
  const totals = sheet.students.map((s) => cellTotal(cells.get(s.id)!, practical)).filter((t): t is number => t !== null)
  const absent = sheet.students.filter((s) => toInput(s.id, cells.get(s.id)!).isAbsent).length
  const max = sheet.paper.theoryMax + (sheet.paper.practicalMax ?? 0)
  const average = totals.length ? Math.round((totals.reduce((a, b) => a + b, 0) / totals.length) * 10) / 10 : null

  const set = (id: string, patch: Partial<Cell>) => setCells((prev) => new Map(prev).set(id, { ...prev.get(id)!, ...patch }))

  async function save(quiet = false) {
    if (errors.size) {
      toast.error(`Fix ${errors.size} mark${errors.size === 1 ? '' : 's'} shown in red first`)
      return false
    }
    if (!dirty) return true
    try {
      await m.save.mutateAsync(changed.map((s) => toInput(s.id, cells.get(s.id)!)))
      // Before submitting, the submit response replaces the sheet anyway
      if (!quiet) await m.refetchSheet()
      if (!quiet) toast.success(`Saved ${changed.length} student${changed.length === 1 ? '' : 's'}`)
      return true
    } catch (e) {
      toast.error(getErrorMessage(e))
      return false
    }
  }

  const navigate = useNavigate()
  // Unsaved marks: warn before leaving the page or closing the tab
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname)
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  /** Enter / ↓ / ↑ move between rows in the same column. */
  function onKey(e: React.KeyboardEvent<HTMLInputElement>, index: number, column: 't' | 'p') {
    const step = e.key === 'Enter' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = sheet.students[index + step]
    if (next) inputs.current.get(`${next.id}:${column}`)?.focus()
    else if (step === 1) void save()
  }

  const editable = sheet.canEdit
  const isSubjectTeacher = sheet.teacher?.id === user?.id || (!sheet.teacher && sheet.classTeacher?.id === user?.id)
  const canSubmit =
    editable && (sheet.status === 'DRAFT' || sheet.status === 'SENT_BACK') && (isSubjectTeacher || user?.roles.includes('SCHOOL_ADMIN'))
  const reviewable = sheet.canReview && sheet.status === 'SUBMITTED'
  const reopenable = sheet.canReview && sheet.status === 'APPROVED' && !!user?.roles.includes('SCHOOL_ADMIN')

  return (
    <>
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2">
          <Link to={`${ROUTES.MANAGE_EXAMS}/my-marks`}>
            <ArrowLeft />
            Exams
          </Link>
        </Button>
        <PageHeader
          title={
            <span>
              {sheet.subject.name} · {sheet.class.name}
            </span>
          }
          description={
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Link to={ROUTES.manageExam(sheet.exam.id)} className="font-medium text-foreground underline-offset-4 hover:underline">
                {sheet.exam.name}
              </Link>
              <span>·</span>
              <span>
                Theory out of {sheet.paper.theoryMax}
                {practical && `, practical out of ${sheet.paper.practicalMax}`}
              </span>
              {sheet.paper.date && (
                <>
                  <span>·</span>
                  <span>{longDate(sheet.paper.date)}</span>
                </>
              )}
              {sheet.teacher && (
                <>
                  <span>·</span>
                  <span>{sheet.teacher.name}</span>
                </>
              )}
            </span>
          }
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <SheetStatusBadge status={sheet.status} />
              {sheet.exam.status !== 'OPEN' && <ExamStatusBadge status={sheet.exam.status} />}
            </div>
          }
        />
      </div>

      <StatusBanner sheet={sheet} />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        {editable && (
          <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <Download />
                  Template
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem
                  onSelect={() => void markSheetService.template(sheet.id, 'xlsx').catch((e) => toast.error(getErrorMessage(e)))}
                >
                  Excel (.xlsx)
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => void markSheetService.template(sheet.id, 'csv').catch((e) => toast.error(getErrorMessage(e)))}
                >
                  CSV (.csv)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="outline" onClick={() => setUploadOpen(true)}>
              <Upload />
              Upload filled sheet
            </Button>
          </>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {dirty && (
            <Button variant="ghost" onClick={() => setCells(saved)}>
              <Undo2 />
              Undo changes
            </Button>
          )}
          {editable && (
            <Button variant={canSubmit ? 'outline' : 'default'} disabled={!dirty || m.save.isPending} onClick={() => void save()}>
              {m.save.isPending ? <Spinner /> : <Save />}
              Save{dirty ? ` (${changed.length})` : ''}
            </Button>
          )}
          {canSubmit && (
            <Button disabled={m.save.isPending || m.submit.isPending} onClick={() => setSubmitOpen(true)}>
              <Send />
              Submit for approval
            </Button>
          )}
          {reviewable && (
            <>
              <Button variant="outline" onClick={() => setSendBackOpen(true)}>
                <RotateCcw />
                Send back
              </Button>
              <Button
                disabled={m.approve.isPending}
                onClick={() =>
                  m.approve.mutate(undefined, {
                    onSuccess: () => toast.success(`${sheet.subject.name} approved`),
                    onError: (e) => toast.error(getErrorMessage(e)),
                  })
                }
              >
                {m.approve.isPending ? <Spinner /> : <CheckCheck />}
                Approve
              </Button>
            </>
          )}
          {reopenable && (
            <Button variant="outline" onClick={() => setSendBackOpen(true)}>
              <RotateCcw />
              Reopen
            </Button>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          label="Entered"
          value={`${complete} / ${sheet.students.length}`}
          tone={complete === sheet.students.length ? 'good' : undefined}
        />
        <Stat label="Absent" value={absent} />
        <Stat label="Class average" value={average === null ? '–' : `${average} / ${max}`} />
        <Stat label="Highest" value={totals.length ? `${Math.max(...totals)} / ${max}` : '–'} />
      </div>

      {/* Grid */}
      <div className="overflow-x-auto rounded-lg border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
            <tr>
              <th className="w-16 px-3 py-2 font-medium">Roll</th>
              <th className="px-3 py-2 font-medium">Student</th>
              <th className="w-32 px-3 py-2 text-right font-medium">Theory /{sheet.paper.theoryMax}</th>
              {practical && <th className="w-32 px-3 py-2 text-right font-medium">Practical /{sheet.paper.practicalMax}</th>}
              <th className="w-24 px-3 py-2 text-right font-medium">Total /{max}</th>
              {editable && <th className="w-16 px-3 py-2 text-center font-medium">Absent</th>}
            </tr>
          </thead>
          <tbody>
            {sheet.students.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center text-muted-foreground">
                  No students in this section.
                </td>
              </tr>
            )}
            {sheet.students.map((s, i) => {
              const c = cells.get(s.id)!
              const isAbsent = toInput(s.id, c).isAbsent
              const err = errors.get(s.id)
              const total = cellTotal(c, practical)
              const changedRow = !sameCell(c, saved.get(s.id)!)
              return (
                <tr
                  key={s.id}
                  className={cn(
                    'border-b last:border-0',
                    changedRow && 'bg-sky-50/60 dark:bg-sky-950/20',
                    isAbsent && 'text-muted-foreground',
                  )}
                >
                  <td className="px-3 py-1.5 tabular-nums">{s.rollNo ?? '–'}</td>
                  <td className="px-3 py-1.5">
                    <div className="font-medium text-foreground">{s.name}</div>
                    <div className="text-xs text-muted-foreground">{s.admissionNo}</div>
                  </td>
                  {(['t', ...(practical ? ['p'] : [])] as ('t' | 'p')[]).map((col) => {
                    const key = col === 't' ? 'theory' : 'practical'
                    const colMax = col === 't' ? sheet.paper.theoryMax : sheet.paper.practicalMax
                    const cellErr = !c.absent && cellError(c[key], colMax)
                    return (
                      <td key={col} className="px-3 py-1.5 text-right">
                        {editable ? (
                          <input
                            ref={(el) => {
                              if (el) inputs.current.set(`${s.id}:${col}`, el)
                              else inputs.current.delete(`${s.id}:${col}`)
                            }}
                            value={c.absent ? 'AB' : c[key]}
                            disabled={c.absent}
                            inputMode="decimal"
                            aria-label={`${s.name} ${key}`}
                            aria-invalid={!!cellErr}
                            onChange={(e) =>
                              set(s.id, {
                                [key]: e.target.value.toUpperCase() === 'AB' ? '' : e.target.value,
                                ...(e.target.value.trim().toUpperCase() === 'AB' && { absent: true }),
                              })
                            }
                            onKeyDown={(e) => onKey(e, i, col)}
                            onFocus={(e) => e.target.select()}
                            className={cn(
                              'h-8 w-20 rounded-md border bg-background px-2 text-right tabular-nums outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:bg-muted disabled:text-muted-foreground',
                              cellErr && 'border-destructive text-destructive focus-visible:ring-destructive/30',
                            )}
                          />
                        ) : (
                          <span className="tabular-nums">{isAbsent ? 'AB' : c[key] || '–'}</span>
                        )}
                        {cellErr && <div className="mt-0.5 text-xs text-destructive">{cellErr}</div>}
                      </td>
                    )
                  })}
                  <td
                    className={cn(
                      'px-3 py-1.5 text-right font-medium tabular-nums',
                      !err && total !== null && total / max < sheet.exam.passPercent / 100 && 'text-destructive',
                    )}
                  >
                    {isAbsent ? 'AB' : total === null || err ? '–' : total}
                  </td>
                  {editable && (
                    <td className="px-3 py-1.5 text-center">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant={c.absent ? 'secondary' : 'ghost'}
                            size="icon"
                            className="size-8"
                            aria-pressed={c.absent}
                            aria-label={`Mark ${s.name} absent`}
                            onClick={() => set(s.id, c.absent ? { absent: false } : { absent: true, theory: '', practical: '' })}
                          >
                            <UserX />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>{c.absent ? 'Was absent: click to enter marks' : 'Absent (AB)'}</TooltipContent>
                      </Tooltip>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {editable && (
        <p className="text-xs text-muted-foreground">
          Type a mark and press Enter to go to the next student. Type AB for an absent student. Half marks like 42.5 are fine. Marks below{' '}
          {sheet.exam.passPercent}% show in red.
        </p>
      )}

      <UploadMarksDialog
        sheet={sheet}
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        onApply={(rows) => {
          setCells((prev) => {
            const next = new Map(prev)
            for (const r of rows)
              if (r.studentId)
                next.set(r.studentId, {
                  absent: r.isAbsent,
                  theory: r.theory === null ? '' : String(r.theory),
                  practical: r.practical === null ? '' : String(r.practical),
                })
            return next
          })
          toast.success(`${rows.length} row${rows.length === 1 ? '' : 's'} put in the sheet. Check them, then press Save.`)
        }}
      />
      <ConfirmDialog
        open={submitOpen}
        onOpenChange={setSubmitOpen}
        title="Submit for approval?"
        description={
          complete < sheet.students.length
            ? `${sheet.students.length - complete} student${sheet.students.length - complete === 1 ? ' has' : 's have'} no marks yet. Enter them or mark them AB first.`
            : `${sheet.classTeacher?.name ?? 'The class teacher'} will check and approve the marks. You can’t change them after this unless they send them back.`
        }
        confirmLabel="Submit"
        destructive={false}
        onConfirm={async () => {
          if (!(await save(true))) throw new Error('Marks were not saved')
          await m.submit.mutateAsync()
          // Back to the to-do list: the next subject (or the class to approve) is right there
          navigate(ROUTES.MANAGE_EXAMS)
        }}
        successMessage="Submitted for approval"
      />
      <SendBackDialog
        open={sendBackOpen}
        onOpenChange={setSendBackOpen}
        subject={`${sheet.subject.name}, ${sheet.class.name}`}
        reopen={sheet.status === 'APPROVED'}
        onSend={(note) => m.sendBack.mutateAsync(note)}
      />
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        onOpenChange={(o) => !o && blocker.state === 'blocked' && blocker.reset()}
        title="Leave without saving?"
        description={`${changed.length} student${changed.length === 1 ? '’s marks haven’t' : 's’ marks haven’t'} been saved.`}
        confirmLabel="Leave"
        onConfirm={async () => blocker.state === 'blocked' && blocker.proceed()}
      />
    </>
  )
}

function StatusBanner({ sheet }: { sheet: MarkSheet }) {
  const when = (iso: string | null) =>
    iso ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : ''
  if (sheet.exam.status === 'PUBLISHED')
    return (
      <Alert>
        <Lock />
        <AlertTitle>Results are published</AlertTitle>
        <AlertDescription>These marks are final. A school admin can unpublish the exam to change them.</AlertDescription>
      </Alert>
    )
  if (sheet.status === 'SENT_BACK')
    return (
      <Alert variant="destructive">
        <RotateCcw />
        <AlertTitle>
          Sent back by {sheet.reviewedBy?.name ?? 'the class teacher'} {when(sheet.reviewedAt)}
        </AlertTitle>
        <AlertDescription>“{sheet.note}” Correct the marks and submit again.</AlertDescription>
      </Alert>
    )
  if (sheet.status === 'SUBMITTED')
    return (
      <Alert>
        <Send />
        <AlertTitle>
          Submitted by {sheet.submittedBy?.name ?? 'the subject teacher'} {when(sheet.submittedAt)}
        </AlertTitle>
        <AlertDescription>
          {sheet.canReview
            ? 'Check the marks below, then approve them or send them back with a note.'
            : `${sheet.classTeacher?.name ?? 'The class teacher'} will review them.`}
        </AlertDescription>
      </Alert>
    )
  if (sheet.status === 'APPROVED')
    return (
      <Alert>
        <CheckCheck />
        <AlertTitle>
          Approved by {sheet.reviewedBy?.name ?? 'the class teacher'} {when(sheet.reviewedAt)}
        </AlertTitle>
        <AlertDescription>{SHEET_STATUS.APPROVED.hint}</AlertDescription>
      </Alert>
    )
  return null
}

function Stat({ label, value, tone }: { label: string; value: React.ReactNode; tone?: 'good' }) {
  return (
    <div className="rounded-lg border bg-card px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn('mt-0.5 text-lg font-semibold tabular-nums', tone === 'good' && 'text-emerald-700 dark:text-emerald-400')}>
        {value}
      </p>
    </div>
  )
}
