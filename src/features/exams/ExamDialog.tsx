import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { DEFAULT_PASS_PERCENT } from '@/constants'
import { useCurrentAcademicYear } from '@/features/academics/hooks'
import { useIsAdmin } from '@/features/auth'
import { getErrorMessage } from '@/services'
import type { ExamDetail, ExamKind } from '@/types'
import { Checkbox } from '@/ui/checkbox'
import { DatePicker } from '@/ui/date-picker'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/ui/field'
import { FormDialog } from '@/ui/form-dialog'
import { Input } from '@/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select'
import { cn } from 'cn'
import { useExamMutations, useTestOptions } from './hooks'

interface Form {
  kind: ExamKind
  name: string
  startDate: string
  endDate: string
  passPercent: string
  countsInResult: boolean
  subjectId: string
  classIds: string[]
  theoryMax: string
  practicalMax: string
}

const empty = (kind: ExamKind): Form => ({
  kind,
  name: '',
  startDate: '',
  endDate: '',
  passPercent: String(DEFAULT_PASS_PERCENT),
  countsInResult: kind === 'SCHOOL_EXAM',
  subjectId: '',
  classIds: [],
  theoryMax: kind === 'CLASS_TEST' ? '25' : '',
  practicalMax: '',
})

function fromExam(e: ExamDetail): Form {
  return {
    kind: e.kind,
    name: e.name,
    startDate: e.startDate ?? '',
    endDate: e.endDate ?? '',
    passPercent: String(e.passPercent),
    countsInResult: e.countsInResult,
    subjectId: e.papers[0]?.subject.id ?? '',
    classIds: [],
    theoryMax: e.papers[0] ? String(e.papers[0].theoryMax) : '',
    practicalMax: e.papers[0]?.practicalMax ? String(e.papers[0].practicalMax) : '',
  }
}

/**
 * New / edit exam. Mount it with a `key` that changes on open so the form starts fresh.
 * Admins pick a school exam (max marks are set next, per class and subject)
 * or a class test; teachers can only set class tests for subjects they teach.
 */
export function ExamDialog({
  open,
  onOpenChange,
  exam,
  onCreated,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  exam?: ExamDetail
  onCreated?: (exam: ExamDetail) => void
}) {
  const isAdmin = useIsAdmin()
  const year = useCurrentAcademicYear()
  const { create, update } = useExamMutations()
  const [form, setForm] = useState<Form>(() => (exam ? fromExam(exam) : empty(isAdmin ? 'SCHOOL_EXAM' : 'CLASS_TEST')))
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({})
  const [error, setError] = useState<string | null>(null)
  const isTest = form.kind === 'CLASS_TEST'
  const options = useTestOptions(open && isTest && !exam)

  const subjects = useMemo(() => {
    const m = new Map<string, string>()
    for (const o of options.data ?? []) m.set(o.subject.id, o.subject.name)
    return [...m.entries()].map(([id, name]) => ({ id, name }))
  }, [options.data])
  const sections = (options.data ?? []).filter((o) => o.subject.id === form.subjectId).map((o) => o.class)

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  function validate() {
    const e: typeof errors = {}
    if (!form.name.trim()) e.name = 'Give the exam a name'
    if (form.endDate && !form.startDate) e.startDate = 'Add a start date too'
    if (form.startDate && form.endDate && form.endDate < form.startDate) e.endDate = 'Ends before it starts'
    const pass = Number(form.passPercent)
    if (!Number.isInteger(pass) || pass < 0 || pass > 100) e.passPercent = 'Between 0 and 100'
    if (isTest) {
      if (!exam && !form.subjectId) e.subjectId = 'Choose a subject'
      if (!exam && !form.classIds.length) e.classIds = 'Choose at least one section'
      const t = Number(form.theoryMax)
      if (!(t >= 1 && t <= 1000) || Math.round(t * 10) !== t * 10) e.theoryMax = 'A number from 1 to 1000'
      if (form.practicalMax.trim()) {
        const p = Number(form.practicalMax)
        if (!(p >= 1 && p <= 1000)) e.practicalMax = 'A number from 1 to 1000, or leave empty'
      }
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function submit() {
    if (!validate()) return
    setError(null)
    const common = {
      name: form.name.trim(),
      startDate: form.startDate || null,
      endDate: (isTest ? form.startDate : form.endDate) || null,
      passPercent: Number(form.passPercent),
      ...(isAdmin && { countsInResult: form.countsInResult }),
    }
    const maxes = isTest
      ? { theoryMax: Number(form.theoryMax), practicalMax: form.practicalMax.trim() ? Number(form.practicalMax) : null }
      : {}
    try {
      if (exam) {
        await update.mutateAsync({ id: exam.id, body: { ...common, ...maxes } })
        toast.success('Saved')
      } else {
        const created = await create.mutateAsync({
          kind: form.kind,
          ...common,
          ...maxes,
          ...(isTest && { subjectId: form.subjectId, classIds: form.classIds }),
        })
        toast.success(
          isTest ? 'Class test created. Teachers can enter marks now.' : 'Exam created. Now set the subjects and maximum marks.',
        )
        onCreated?.(created)
      }
      onOpenChange(false)
    } catch (e) {
      setError(getErrorMessage(e))
    }
  }

  const bounds = { min: year.data?.startDate, max: year.data?.endDate }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={exam ? `Edit ${exam.name}` : 'New exam'}
      description={
        exam
          ? undefined
          : isTest
            ? 'A quick test for your own subject. It opens for marks straight away.'
            : 'Set up the exam; you’ll add subjects and maximum marks next.'
      }
      submitLabel={exam ? 'Save' : 'Create'}
      pending={create.isPending || update.isPending}
      error={error}
      onSubmit={submit}
      className="sm:max-w-lg"
    >
      {!exam && isAdmin && (
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Type">
          {(['SCHOOL_EXAM', 'CLASS_TEST'] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={form.kind === k}
              onClick={() => setForm((f) => ({ ...empty(k), name: f.name }))}
              className={cn(
                'rounded-md border p-3 text-left text-sm transition-colors',
                form.kind === k ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'hover:bg-muted/50',
              )}
            >
              <div className="font-medium">{k === 'SCHOOL_EXAM' ? 'School exam' : 'Class test'}</div>
              <div className="text-xs text-muted-foreground">
                {k === 'SCHOOL_EXAM' ? 'Unit test, half-yearly, annual: many classes' : 'One subject, chosen sections'}
              </div>
            </button>
          ))}
        </div>
      )}

      <Field data-invalid={!!errors.name}>
        <FieldLabel htmlFor="exam-name">Name</FieldLabel>
        <Input
          id="exam-name"
          value={form.name}
          maxLength={80}
          placeholder={isTest ? 'e.g. Fractions quiz' : 'e.g. Half-yearly 2026'}
          onChange={(e) => set('name', e.target.value)}
          aria-invalid={!!errors.name}
        />
        <FieldError>{errors.name}</FieldError>
      </Field>

      {isTest && !exam && (
        <>
          <Field data-invalid={!!errors.subjectId}>
            <FieldLabel>Subject</FieldLabel>
            <Select
              value={form.subjectId}
              onValueChange={(v) => {
                set('subjectId', v)
                setForm((f) => ({ ...f, subjectId: v, classIds: [] }))
              }}
            >
              <SelectTrigger aria-invalid={!!errors.subjectId} className="w-full">
                <SelectValue
                  placeholder={
                    options.isPending ? 'Loading…' : subjects.length ? 'Choose a subject' : 'You don’t teach any subject this year'
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {subjects.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError>{errors.subjectId}</FieldError>
          </Field>
          {form.subjectId && (
            <Field data-invalid={!!errors.classIds}>
              <FieldLabel>Sections</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {sections.map((c) => {
                  const on = form.classIds.includes(c.id)
                  return (
                    <label
                      key={c.id}
                      className={cn(
                        'flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm',
                        on && 'border-primary bg-primary/5',
                      )}
                    >
                      <Checkbox
                        checked={on}
                        onCheckedChange={(v) => set('classIds', v ? [...form.classIds, c.id] : form.classIds.filter((x) => x !== c.id))}
                      />
                      {c.name}
                    </label>
                  )
                })}
              </div>
              <FieldError>{errors.classIds}</FieldError>
            </Field>
          )}
        </>
      )}

      {isTest ? (
        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!errors.theoryMax}>
            <FieldLabel htmlFor="exam-theory">Maximum marks</FieldLabel>
            <Input
              id="exam-theory"
              inputMode="decimal"
              value={form.theoryMax}
              onChange={(e) => set('theoryMax', e.target.value)}
              aria-invalid={!!errors.theoryMax}
            />
            <FieldError>{errors.theoryMax}</FieldError>
          </Field>
          <Field data-invalid={!!errors.practicalMax}>
            <FieldLabel htmlFor="exam-practical">Practical (optional)</FieldLabel>
            <Input
              id="exam-practical"
              inputMode="decimal"
              value={form.practicalMax}
              placeholder="None"
              onChange={(e) => set('practicalMax', e.target.value)}
              aria-invalid={!!errors.practicalMax}
            />
            <FieldError>{errors.practicalMax}</FieldError>
          </Field>
          <Field className="col-span-2">
            <FieldLabel>Date</FieldLabel>
            <DatePicker value={form.startDate} onChange={(v) => set('startDate', v)} {...bounds} clearable placeholder="Not set" />
          </Field>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!errors.startDate}>
            <FieldLabel>Starts</FieldLabel>
            <DatePicker
              value={form.startDate}
              onChange={(v) => set('startDate', v)}
              {...bounds}
              clearable
              placeholder="Not set"
              aria-invalid={!!errors.startDate}
            />
            <FieldError>{errors.startDate}</FieldError>
          </Field>
          <Field data-invalid={!!errors.endDate}>
            <FieldLabel>Ends</FieldLabel>
            <DatePicker
              value={form.endDate}
              onChange={(v) => set('endDate', v)}
              min={form.startDate || bounds.min}
              max={bounds.max}
              clearable
              placeholder="Not set"
              aria-invalid={!!errors.endDate}
            />
            <FieldError>{errors.endDate}</FieldError>
          </Field>
          <FieldDescription className="col-span-2">The dates are added to the school calendar when marks entry opens.</FieldDescription>
        </div>
      )}

      <Field data-invalid={!!errors.passPercent}>
        <FieldLabel htmlFor="exam-pass">Pass mark (%)</FieldLabel>
        <Input
          id="exam-pass"
          inputMode="numeric"
          value={form.passPercent}
          className="w-28"
          onChange={(e) => set('passPercent', e.target.value)}
          aria-invalid={!!errors.passPercent}
        />
        <FieldDescription>A student passes with at least this % in every subject and overall.</FieldDescription>
        <FieldError>{errors.passPercent}</FieldError>
      </Field>

      {isAdmin && (
        <label className="flex items-start gap-3 rounded-md border p-3 text-sm">
          <Checkbox checked={form.countsInResult} onCheckedChange={(v) => set('countsInResult', v === true)} className="mt-0.5" />
          <span>
            <span className="font-medium">Counts in results</span>
            <span className="block text-muted-foreground">
              Turn off for practice tests: marks are kept but shown separately from real results.
            </span>
          </span>
        </label>
      )}
    </FormDialog>
  )
}
