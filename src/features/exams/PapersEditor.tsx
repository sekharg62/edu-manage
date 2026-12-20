import { Info, Save, Wand2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useCurrentAcademicYear, useGrades } from '@/features/academics/hooks'
import { getErrorMessage } from '@/services'
import type { ExamDetail, PaperInput } from '@/types'
import { Alert, AlertDescription } from '@/ui/alert'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { DatePicker } from '@/ui/date-picker'
import { EmptyState } from '@/ui/empty-state'
import { Input } from '@/ui/input'
import { Skeleton } from '@/ui/skeleton'
import { Spinner } from '@/ui/spinner'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/tooltip'
import { cn } from 'cn'
import { useExamMutations, useTestOptions } from './hooks'
import { examDates } from '@/lib/exams'

type Row = { on: boolean; theory: string; practical: string; date: string; hasMarks: boolean }
const key = (gradeId: string, subjectId: string) => `${gradeId}:${subjectId}`

/**
 * School exam: which subjects each class writes, and their maximum marks.
 * Only subjects taught in a class this year are listed. Ticking a box uses the default marks.
 * The parent remounts it (key) when the saved papers change.
 */
export function PapersEditor({ exam }: { exam: ExamDetail }) {
  const grades = useGrades()
  const year = useCurrentAcademicYear()
  const taught = useTestOptions() // admins: every section × subject of the year
  const { savePapers } = useExamMutations()
  const locked = exam.status === 'PUBLISHED'

  const initial = useMemo(() => {
    const m = new Map<string, Row>()
    for (const p of exam.papers)
      m.set(key(p.grade.id, p.subject.id), {
        on: true,
        theory: String(p.theoryMax),
        practical: p.practicalMax ? String(p.practicalMax) : '',
        date: p.date ?? '',
        hasMarks: p.hasMarks,
      })
    return m
  }, [exam.papers])
  const [rows, setRows] = useState(initial)
  const [defaults, setDefaults] = useState({ theory: '80', practical: '20' })
  const [error, setError] = useState<string | null>(null)

  // Subjects taught per class (grade), from the year's sections
  const byGrade = useMemo(() => {
    const m = new Map<string, Map<string, string>>()
    for (const o of taught.data ?? []) {
      const subjects = m.get(o.class.gradeId) ?? new Map<string, string>()
      subjects.set(o.subject.id, o.subject.name)
      m.set(o.class.gradeId, subjects)
    }
    // Papers already saved stay listed even if the subject was later removed from the class
    for (const p of exam.papers) {
      const subjects = m.get(p.grade.id) ?? new Map<string, string>()
      subjects.set(p.subject.id, p.subject.name)
      m.set(p.grade.id, subjects)
    }
    return m
  }, [taught.data, exam.papers])

  if (grades.isPending || taught.isPending || year.isPending) return <Skeleton className="h-96 w-full" />
  const classes = (grades.data ?? []).filter((g) => byGrade.has(g.id)).sort((a, b) => a.displayOrder - b.displayOrder)
  if (!classes.length)
    return (
      <div className="rounded-lg border bg-card">
        <EmptyState
          icon={Info}
          title="No subjects in any section yet"
          description="Add subjects to sections in Classes & sections, then come back to set the maximum marks."
        />
      </div>
    )

  const row = (k: string): Row => rows.get(k) ?? { on: false, theory: '', practical: '', date: '', hasMarks: false }
  const update = (k: string, patch: Partial<Row>) => setRows((p) => new Map(p).set(k, { ...row(k), ...patch }))
  /** Ticking uses the default marks unless the row already had its own. */
  const tick = (k: string, on: boolean) => {
    const r = row(k)
    update(k, on && !r.theory ? { on, theory: defaults.theory, practical: defaults.practical } : { on })
  }
  const dirty = [...new Set([...rows.keys(), ...initial.keys()])].some((k) => {
    const a = rows.get(k)
    const b = initial.get(k)
    return (
      (a?.on ?? false) !== (b?.on ?? false) || (a?.on && (a.theory !== b?.theory || a.practical !== b?.practical || a.date !== b?.date))
    )
  })
  const selected = [...rows.entries()].filter(([, r]) => r.on)

  function fillAll() {
    setRows((p) => {
      const n = new Map(p)
      for (const g of classes)
        for (const [sid] of byGrade.get(g.id)!)
          n.set(key(g.id, sid), { ...row(key(g.id, sid)), on: true, theory: defaults.theory, practical: defaults.practical })
      return n
    })
  }

  async function save() {
    setError(null)
    const papers: PaperInput[] = []
    for (const [k, r] of selected) {
      const [gradeId, subjectId] = k.split(':')
      const t = Number(r.theory)
      const p = r.practical.trim() ? Number(r.practical) : null
      if (!(t >= 1 && t <= 1000) || (p !== null && !(p >= 1 && p <= 1000))) {
        const g = classes.find((c) => c.id === gradeId)?.name
        return setError(`Check the maximum marks of Class ${g} ${byGrade.get(gradeId)?.get(subjectId)}: use a number from 1 to 1000`)
      }
      papers.push({ gradeId, subjectId, theoryMax: t, practicalMax: p, date: r.date || null })
    }
    try {
      await savePapers.mutateAsync({ id: exam.id, papers })
      toast.success(`Saved ${papers.length} subject${papers.length === 1 ? '' : 's'}`)
    } catch (e) {
      setError(getErrorMessage(e))
    }
  }

  return (
    <div className="space-y-4">
      {!locked && (
        <div className="flex flex-wrap items-end gap-3 rounded-lg border bg-muted/30 p-3">
          <label className="text-sm">
            <span className="mb-1 block text-xs text-muted-foreground">Default theory max</span>
            <Input
              className="w-24"
              inputMode="decimal"
              value={defaults.theory}
              onChange={(e) => setDefaults((d) => ({ ...d, theory: e.target.value }))}
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-xs text-muted-foreground">Default practical max</span>
            <Input
              className="w-24"
              inputMode="decimal"
              placeholder="None"
              value={defaults.practical}
              onChange={(e) => setDefaults((d) => ({ ...d, practical: e.target.value }))}
            />
          </label>
          <Button variant="outline" onClick={fillAll}>
            <Wand2 />
            Tick every subject with these marks
          </Button>
          <p className="basis-full text-xs text-muted-foreground">
            Ticking a subject uses the defaults; change any class’s marks below. Leave practical empty for subjects without one.
          </p>
        </div>
      )}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {classes.map((g) => {
          const subjects = [...byGrade.get(g.id)!.entries()].sort((a, b) => a[1].localeCompare(b[1]))
          const on = subjects.filter(([sid]) => row(key(g.id, sid)).on).length
          return (
            <div key={g.id} className="rounded-lg border bg-card">
              <div className="flex items-center gap-2 border-b px-4 py-2.5">
                <span className="font-medium">Class {g.name}</span>
                <span className="text-xs text-muted-foreground">
                  {on} of {subjects.length} subjects
                </span>
                {!locked && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-auto h-7"
                    onClick={() => subjects.forEach(([sid]) => !row(key(g.id, sid)).hasMarks && tick(key(g.id, sid), on < subjects.length))}
                  >
                    {on < subjects.length ? 'Tick all' : 'Untick all'}
                  </Button>
                )}
              </div>
              <div className="divide-y">
                <div className="grid grid-cols-[1fr_4.5rem_4.5rem_9.5rem] gap-2 px-4 py-1.5 text-xs text-muted-foreground">
                  <span>Subject</span>
                  <span className="text-right">Theory</span>
                  <span className="text-right">Practical</span>
                  <span>Date</span>
                </div>
                {subjects.map(([sid, name]) => {
                  const k = key(g.id, sid)
                  const r = row(k)
                  const box = (
                    <Checkbox
                      checked={r.on}
                      disabled={locked || r.hasMarks}
                      onCheckedChange={(v) => tick(k, v === true)}
                      aria-label={`Class ${g.name} ${name}`}
                    />
                  )
                  return (
                    <div
                      key={sid}
                      className={cn(
                        'grid grid-cols-[1fr_4.5rem_4.5rem_9.5rem] items-center gap-2 px-4 py-1.5',
                        !r.on && 'text-muted-foreground',
                      )}
                    >
                      <label className="flex items-center gap-2 text-sm">
                        {r.hasMarks ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span>{box}</span>
                            </TooltipTrigger>
                            <TooltipContent>Marks are entered, so it can’t be removed</TooltipContent>
                          </Tooltip>
                        ) : (
                          box
                        )}
                        {name}
                      </label>
                      <Input
                        className="h-8 text-right"
                        inputMode="decimal"
                        disabled={!r.on || locked}
                        value={r.on ? r.theory : ''}
                        aria-label={`Class ${g.name} ${name} theory max`}
                        onChange={(e) => update(k, { theory: e.target.value })}
                      />
                      <Input
                        className="h-8 text-right"
                        inputMode="decimal"
                        disabled={!r.on || locked}
                        placeholder={r.on ? '–' : ''}
                        value={r.on ? r.practical : ''}
                        aria-label={`Class ${g.name} ${name} practical max`}
                        onChange={(e) => update(k, { practical: e.target.value })}
                      />
                      <DatePicker
                        value={r.on ? r.date : ''}
                        onChange={(v) => update(k, { date: v })}
                        disabled={!r.on || locked}
                        min={exam.startDate ?? year.data?.startDate}
                        max={exam.endDate ?? year.data?.endDate}
                        clearable
                        placeholder="–"
                        className="h-8"
                        aria-label={`Class ${g.name} ${name} date`}
                      />
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {!locked && (
        <div className="sticky bottom-4 flex items-center gap-3 rounded-lg border bg-background/95 p-3 shadow-sm backdrop-blur">
          <span className="flex-1 text-sm text-muted-foreground">
            {selected.length} subject{selected.length === 1 ? '' : 's'} across {new Set(selected.map(([k]) => k.split(':')[0])).size}{' '}
            classes · {examDates(exam.startDate, exam.endDate)}
          </span>
          {dirty && (
            <Button variant="ghost" onClick={() => setRows(initial)}>
              Undo
            </Button>
          )}
          <Button disabled={!dirty || savePapers.isPending} onClick={() => void save()}>
            {savePapers.isPending ? <Spinner /> : <Save />}
            Save subjects & marks
          </Button>
        </div>
      )}
    </div>
  )
}
