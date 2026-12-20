import { Plus, Star, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { cn } from 'cn'
import {
  BLOOD_GROUPS,
  GENDER_LABELS,
  GENDERS,
  type Gender,
  GUARDIAN_RELATION_LABELS,
  GUARDIAN_RELATIONS,
  STUDENT_STATUS_LABELS,
  STUDENT_STATUSES,
} from '@/constants'
import { useClasses, useStudentMutations } from '@/features/academics/hooks'
import { ClassSelect } from '@/features/academics/pickers'
import { ApiError } from '@/services'
import type { GuardianInput, GuardianRelation, Student, StudentRequest, StudentStatus } from '@/types'
import { Button } from '@/ui/button'
import { Field, FieldError, FieldLabel, FieldLegend, FieldSet } from '@/ui/field'
import { FormDialog } from '@/ui/form-dialog'
import { Input } from '@/ui/input'
import { isValidIndianMobile, PhoneInput } from '@/ui/phone-input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select'
import { Textarea } from '@/ui/textarea'
import { DatePicker } from '@/ui/date-picker'

const MAX_GUARDIANS = 4
const NONE = '__none__'
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type GuardianForm = { relation: GuardianRelation; name: string; mobile: string; email: string; occupation: string; isPrimary: boolean }
type Form = {
  admissionNo: string
  name: string
  gender: Gender | ''
  dob: string
  bloodGroup: string
  classId: string | null
  rollNo: string
  admissionDate: string
  status: StudentStatus
  address: string
  previousSchool: string
  guardians: GuardianForm[]
}

const emptyGuardian = (relation: GuardianRelation, isPrimary: boolean): GuardianForm => ({
  relation,
  name: '',
  mobile: '',
  email: '',
  occupation: '',
  isPrimary,
})

function toForm(s: Student | null, classId: string | null): Form {
  return {
    admissionNo: s?.admissionNo ?? '',
    name: s?.name ?? '',
    gender: s?.gender ?? '',
    dob: s?.dob?.slice(0, 10) ?? '',
    bloodGroup: s?.bloodGroup ?? '',
    classId: s?.class.id ?? classId,
    rollNo: s?.rollNo?.toString() ?? '',
    admissionDate: s?.admissionDate.slice(0, 10) ?? '',
    status: s?.status ?? 'ACTIVE',
    address: s?.address ?? '',
    previousSchool: s?.previousSchool ?? '',
    guardians: s?.guardians.map((g) => ({ ...g, email: g.email ?? '', occupation: g.occupation ?? '' })) ?? [
      emptyGuardian('FATHER', true),
    ],
  }
}

type Errors = Partial<Record<'admissionNo' | 'name' | 'gender' | 'classId' | 'rollNo', string>> & {
  guardians?: Record<number, Partial<Record<'name' | 'mobile' | 'email', string>>>
}

function validate(f: Form): Errors {
  const e: Errors = {}
  if (!f.admissionNo.trim()) e.admissionNo = 'Enter the admission number'
  if (f.name.trim().length < 2) e.name = 'Enter the student’s full name'
  if (!f.gender) e.gender = 'Choose a gender'
  if (!f.classId) e.classId = 'Choose a section'
  if (f.rollNo && !(Number.isInteger(Number(f.rollNo)) && Number(f.rollNo) > 0)) e.rollNo = 'Roll number must be 1 or more'
  f.guardians.forEach((g, i) => {
    const ge: NonNullable<Errors['guardians']>[number] = {}
    if (g.name.trim().length < 2) ge.name = 'Enter the name'
    if (!isValidIndianMobile(g.mobile)) ge.mobile = 'Enter a valid 10-digit mobile'
    if (g.email.trim() && !EMAIL_REGEX.test(g.email.trim())) ge.email = 'Enter a valid email'
    if (Object.keys(ge).length) e.guardians = { ...e.guardians, [i]: ge }
  })
  return e
}

/** Register or edit a student with their guardians. Mount with a `key` per student. */
export function StudentFormDialog({
  student,
  defaultClassId = null,
  onClose,
}: {
  student: Student | null
  defaultClassId?: string | null
  onClose: () => void
}) {
  const { create, update } = useStudentMutations()
  const classes = useClasses()
  const [form, setForm] = useState<Form>(() => toForm(student, defaultClassId))
  const [submitted, setSubmitted] = useState(false)
  const [serverErrors, setServerErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const errors: Errors = { ...(submitted ? validate(form) : {}), ...serverErrors }

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    // Remove the key: an `undefined` value would hide this field's own validation message when merged.
    setServerErrors(({ [key]: _cleared, ...rest }) => rest)
    setFormError(null)
  }
  const setGuardian = (i: number, patch: Partial<GuardianForm>) =>
    setForm((f) => ({
      ...f,
      guardians: f.guardians.map((g, j) =>
        j === i ? { ...g, ...patch } : patch.isPrimary ? { ...g, isPrimary: false } : g,
      ),
    }))
  const removeGuardian = (i: number) =>
    setForm((f) => {
      const rest = f.guardians.filter((_, j) => j !== i)
      if (!rest.some((g) => g.isPrimary)) rest[0] = { ...rest[0], isPrimary: true }
      return { ...f, guardians: rest }
    })
  const addGuardian = () =>
    setForm((f) => {
      const used = new Set(f.guardians.map((g) => g.relation))
      const relation = GUARDIAN_RELATIONS.find((r) => !used.has(r)) ?? 'OTHER'
      return { ...f, guardians: [...f.guardians, emptyGuardian(relation, false)] }
    })

  async function submit() {
    setSubmitted(true)
    if (Object.keys(validate(form)).length > 0) return
    const guardians: GuardianInput[] = form.guardians.map((g) => ({
      relation: g.relation,
      name: g.name.trim(),
      mobile: g.mobile,
      email: g.email.trim() || null,
      occupation: g.occupation.trim() || null,
      isPrimary: g.isPrimary,
    }))
    const body: StudentRequest = {
      admissionNo: form.admissionNo.trim(),
      name: form.name.trim(),
      gender: form.gender as Gender,
      dob: form.dob || null,
      bloodGroup: form.bloodGroup || null,
      classId: form.classId!,
      rollNo: form.rollNo ? Number(form.rollNo) : null,
      address: form.address.trim() || null,
      previousSchool: form.previousSchool.trim() || null,
      ...(form.admissionDate && { admissionDate: form.admissionDate }),
      ...(student && { status: form.status }),
      guardians,
    }
    try {
      if (student) await update.mutateAsync({ id: student.id, body })
      else await create.mutateAsync(body)
      toast.success(student ? `${body.name} updated` : `${body.name} registered`)
      onClose()
    } catch (e) {
      const err = ApiError.from(e)
      if (err.isConflict && /admission/i.test(err.message)) setServerErrors({ admissionNo: err.message })
      else if (err.isConflict && /roll/i.test(err.message)) setServerErrors({ rollNo: err.message })
      else setFormError(err.messages.join('. '))
    }
  }

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={student ? `Edit ${student.name}` : 'Register student'}
      description={student ? undefined : 'Student details and at least one guardian. The primary guardian gets fee reminders.'}
      submitLabel={student ? 'Save changes' : 'Register student'}
      pending={create.isPending || update.isPending}
      error={formError}
      onSubmit={submit}
      className="sm:max-w-3xl"
    >
      <FieldSet>
        <FieldLegend>Student</FieldLegend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="st-name">Full name</FieldLabel>
            <Input id="st-name" autoFocus value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Riya Sharma" aria-invalid={!!errors.name} />
            {errors.name && <FieldError>{errors.name}</FieldError>}
          </Field>
          <Field data-invalid={!!errors.admissionNo}>
            <FieldLabel htmlFor="st-adm">Admission number</FieldLabel>
            <Input id="st-adm" maxLength={30} value={form.admissionNo} onChange={(e) => set('admissionNo', e.target.value)} placeholder="e.g. ADM-2026-001" aria-invalid={!!errors.admissionNo} />
            {errors.admissionNo && <FieldError>{errors.admissionNo}</FieldError>}
          </Field>
          <Field data-invalid={!!errors.classId}>
            <FieldLabel htmlFor="st-class">Section</FieldLabel>
            <ClassSelect id="st-class" value={form.classId} onChange={(v) => set('classId', v)} classes={classes.data ?? []} disabled={classes.isPending} />
            {errors.classId && <FieldError>{errors.classId}</FieldError>}
          </Field>
          <Field data-invalid={!!errors.rollNo}>
            <FieldLabel htmlFor="st-roll">Roll number <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel>
            <Input id="st-roll" inputMode="numeric" value={form.rollNo} onChange={(e) => set('rollNo', e.target.value.replace(/\D/g, '').slice(0, 4))} aria-invalid={!!errors.rollNo} />
            {errors.rollNo && <FieldError>{errors.rollNo}</FieldError>}
          </Field>
          <Field data-invalid={!!errors.gender}>
            <FieldLabel htmlFor="st-gender">Gender</FieldLabel>
            <Select value={form.gender} onValueChange={(v) => set('gender', v as Gender)}>
              <SelectTrigger id="st-gender" className="w-full" aria-invalid={!!errors.gender}>
                <SelectValue placeholder="Choose" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(GENDERS).map((g) => (
                  <SelectItem key={g} value={g}>{GENDER_LABELS[g]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.gender && <FieldError>{errors.gender}</FieldError>}
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor="st-dob">Date of birth</FieldLabel>
              <DatePicker id="st-dob" value={form.dob} onChange={(v) => set('dob', v)} noFuture yearsBack={25} placeholder="Choose" clearable />
            </Field>
            <Field>
              <FieldLabel htmlFor="st-blood">Blood group</FieldLabel>
              <Select value={form.bloodGroup || NONE} onValueChange={(v) => set('bloodGroup', v === NONE ? '' : v)}>
                <SelectTrigger id="st-blood" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Not known</SelectItem>
                  {BLOOD_GROUPS.map((b) => (
                    <SelectItem key={b} value={b}>{b}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <Field>
            <FieldLabel htmlFor="st-admdate">Admission date</FieldLabel>
            <DatePicker id="st-admdate" value={form.admissionDate} onChange={(v) => set('admissionDate', v)} placeholder="Today" clearable />
          </Field>
          {student ? (
            <Field>
              <FieldLabel htmlFor="st-status">Status</FieldLabel>
              <Select value={form.status} onValueChange={(v) => set('status', v as StudentStatus)}>
                <SelectTrigger id="st-status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STUDENT_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>{STUDENT_STATUS_LABELS[s]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          ) : (
            <Field>
              <FieldLabel htmlFor="st-prev">Previous school <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel>
              <Input id="st-prev" maxLength={150} value={form.previousSchool} onChange={(e) => set('previousSchool', e.target.value)} />
            </Field>
          )}
        </div>
        {student && (
          <Field>
            <FieldLabel htmlFor="st-prev">Previous school <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel>
            <Input id="st-prev" maxLength={150} value={form.previousSchool} onChange={(e) => set('previousSchool', e.target.value)} />
          </Field>
        )}
        <Field>
          <FieldLabel htmlFor="st-address">Address <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel>
          <Textarea id="st-address" rows={2} maxLength={300} value={form.address} onChange={(e) => set('address', e.target.value)} />
        </Field>
      </FieldSet>

      <FieldSet>
        <div className="flex items-center justify-between gap-3">
          <FieldLegend className="mb-0">Guardians</FieldLegend>
          <Button type="button" variant="outline" size="sm" onClick={addGuardian} disabled={form.guardians.length >= MAX_GUARDIANS}>
            <Plus /> Add guardian
          </Button>
        </div>
        <div className="space-y-3">
          {form.guardians.map((g, i) => {
            const ge = errors.guardians?.[i] ?? {}
            return (
              <div key={i} className={cn('rounded-lg border p-3', g.isPrimary && 'border-primary/40 bg-primary/5')}>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Select value={g.relation} onValueChange={(v) => setGuardian(i, { relation: v as GuardianRelation })}>
                      <SelectTrigger size="sm" className="w-32" aria-label={`Guardian ${i + 1} relation`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {GUARDIAN_RELATIONS.map((r) => (
                          <SelectItem key={r} value={r}>{GUARDIAN_RELATION_LABELS[r]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      size="sm"
                      variant={g.isPrimary ? 'secondary' : 'ghost'}
                      aria-pressed={g.isPrimary}
                      onClick={() => setGuardian(i, { isPrimary: true })}
                    >
                      <Star className={cn(g.isPrimary && 'fill-current')} /> {g.isPrimary ? 'Primary contact' : 'Make primary'}
                    </Button>
                  </div>
                  {form.guardians.length > 1 && (
                    <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove guardian ${i + 1}`} onClick={() => removeGuardian(i)}>
                      <Trash2 />
                    </Button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field data-invalid={!!ge.name}>
                    <FieldLabel htmlFor={`g${i}-name`}>Name</FieldLabel>
                    <Input id={`g${i}-name`} value={g.name} onChange={(e) => setGuardian(i, { name: e.target.value })} aria-invalid={!!ge.name} />
                    {ge.name && <FieldError>{ge.name}</FieldError>}
                  </Field>
                  <Field data-invalid={!!ge.mobile}>
                    <FieldLabel htmlFor={`g${i}-mobile`}>Mobile</FieldLabel>
                    <PhoneInput id={`g${i}-mobile`} value={g.mobile} onValueChange={(v) => setGuardian(i, { mobile: v })} aria-invalid={!!ge.mobile} />
                    {ge.mobile && <FieldError>{ge.mobile}</FieldError>}
                  </Field>
                  <Field data-invalid={!!ge.email}>
                    <FieldLabel htmlFor={`g${i}-email`}>Email <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel>
                    <Input id={`g${i}-email`} type="email" value={g.email} onChange={(e) => setGuardian(i, { email: e.target.value })} aria-invalid={!!ge.email} />
                    {ge.email && <FieldError>{ge.email}</FieldError>}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={`g${i}-occ`}>Occupation <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel>
                    <Input id={`g${i}-occ`} maxLength={100} value={g.occupation} onChange={(e) => setGuardian(i, { occupation: e.target.value })} />
                  </Field>
                </div>
              </div>
            )
          })}
        </div>
      </FieldSet>
    </FormDialog>
  )
}
