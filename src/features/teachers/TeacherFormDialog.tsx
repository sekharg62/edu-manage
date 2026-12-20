import { AlertCircle } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { toast } from 'sonner'
import { GENDER_LABELS, GENDERS, type Gender, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, ROLES } from '@/constants'
import { ApiError } from '@/services'
import type { CreateTeacherRequest, Teacher } from '@/types'
import { Alert, AlertDescription } from '@/ui/alert'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/ui/dialog'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/ui/field'
import { Input } from '@/ui/input'
import { PasswordInput } from '@/ui/password-input'
import { isValidIndianMobile, PhoneInput } from '@/ui/phone-input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select'
import { Spinner } from '@/ui/spinner'
import { Textarea } from '@/ui/textarea'
import { useTeacherMutations } from './use-teachers'
import { DatePicker } from '@/ui/date-picker'

type Form = {
  name: string
  mobile: string
  email: string
  password: string
  employeeCode: string
  designation: string
  joiningDate: string
  gender: Gender | ''
  address: string
  isAdmin: boolean
}
type Errors = Partial<Record<keyof Form, string>>

const NO_GENDER = 'NONE'
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function toForm(t?: Teacher | null): Form {
  return {
    name: t?.name ?? '',
    mobile: t?.mobile ?? '',
    email: t?.email ?? '',
    password: '',
    employeeCode: t?.employeeCode ?? '',
    designation: t?.designation ?? '',
    joiningDate: t?.joiningDate?.slice(0, 10) ?? '',
    gender: t?.gender ?? '',
    address: t?.address ?? '',
    isAdmin: t?.roles.includes(ROLES.SCHOOL_ADMIN) ?? false,
  }
}

function validate(f: Form, isEdit: boolean): Errors {
  const e: Errors = {}
  if (f.name.trim().length < 2) e.name = 'Enter the teacher’s full name'
  if (!isValidIndianMobile(f.mobile)) e.mobile = 'Enter a valid 10-digit Indian mobile number'
  if (f.email.trim() && !EMAIL_REGEX.test(f.email.trim())) e.email = 'Enter a valid email address'
  if (!isEdit || f.password) {
    if (f.password.length < PASSWORD_MIN_LENGTH) e.password = `Use at least ${PASSWORD_MIN_LENGTH} characters`
    else if (f.password.length > PASSWORD_MAX_LENGTH) e.password = `Use at most ${PASSWORD_MAX_LENGTH} characters`
  }
  if (f.employeeCode.length > 30) e.employeeCode = 'At most 30 characters'
  return e
}

interface TeacherFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Teacher to edit; omit to add a new one */
  teacher?: Teacher | null
  /** The signed-in admin's id: they can't remove their own admin access */
  currentUserId?: string
}

/** Add or edit a teacher. Mount it with a `key` per teacher so the form resets. */
export function TeacherFormDialog({ open, onOpenChange, teacher, currentUserId }: TeacherFormDialogProps) {
  const isEdit = !!teacher
  const { create, update } = useTeacherMutations()
  const [form, setForm] = useState<Form>(() => toForm(teacher))
  const [submitted, setSubmitted] = useState(false)
  const [serverErrors, setServerErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const saving = create.isPending || update.isPending
  const isSelf = !!teacher && teacher.id === currentUserId

  const errors: Errors = { ...(submitted ? validate(form, isEdit) : {}), ...serverErrors }
  const set = <K extends keyof Form>(key: K) => (value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    // Remove the key: an `undefined` value would hide this field's own validation message when merged.
    setServerErrors(({ [key]: _cleared, ...rest }) => rest)
    setFormError(null)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    if (Object.keys(validate(form, isEdit)).length > 0) return

    const body: CreateTeacherRequest = {
      name: form.name.trim(),
      mobile: form.mobile,
      password: form.password,
      employeeCode: form.employeeCode.trim(),
      designation: form.designation.trim(),
      joiningDate: form.joiningDate,
      gender: form.gender || null,
      address: form.address.trim(),
      isAdmin: form.isAdmin,
    }
    try {
      if (teacher) {
        const { password, ...rest } = body
        await update.mutateAsync({
          id: teacher.id,
          body: { ...rest, email: form.email.trim(), ...(password && { password }) },
        })
        toast.success(`${body.name} updated`)
      } else {
        await create.mutateAsync({ ...body, ...(form.email.trim() && { email: form.email.trim() }) })
        toast.success(`${body.name} added`)
      }
      onOpenChange(false)
    } catch (error) {
      const apiError = ApiError.from(error)
      const message = apiError.message
      if (apiError.isConflict && /mobile/i.test(message)) setServerErrors({ mobile: message })
      else if (apiError.isConflict && /employee code/i.test(message)) setServerErrors({ employeeCode: message })
      else setFormError(apiError.messages.join('. '))
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !saving && onOpenChange(o)}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit teacher' : 'Add teacher'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update details. Leave the password empty to keep the current one.'
              : 'The teacher signs in with your school code, this mobile number and the password you set.'}
          </DialogDescription>
        </DialogHeader>

        <form id="teacher-form" noValidate onSubmit={handleSubmit}>
          <FieldGroup>
            {formError && (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errors.name}>
                <FieldLabel htmlFor="t-name">Full name</FieldLabel>
                <Input id="t-name" autoFocus value={form.name} onChange={(e) => set('name')(e.target.value)} placeholder="e.g. Amit Das" aria-invalid={!!errors.name} disabled={saving} />
                {errors.name && <FieldError>{errors.name}</FieldError>}
              </Field>

              <Field data-invalid={!!errors.mobile}>
                <FieldLabel htmlFor="t-mobile">Mobile number</FieldLabel>
                <PhoneInput id="t-mobile" value={form.mobile} onValueChange={set('mobile')} aria-invalid={!!errors.mobile} disabled={saving} />
                {errors.mobile ? (
                  <FieldError>{errors.mobile}</FieldError>
                ) : (
                  isEdit && <FieldDescription>Changing it changes their sign-in number.</FieldDescription>
                )}
              </Field>

              <Field data-invalid={!!errors.password}>
                <FieldLabel htmlFor="t-password">{isEdit ? 'New password' : 'Password'}</FieldLabel>
                <PasswordInput id="t-password" autoComplete="new-password" value={form.password} onChange={(e) => set('password')(e.target.value)} placeholder={isEdit ? 'Leave empty to keep' : `At least ${PASSWORD_MIN_LENGTH} characters`} aria-invalid={!!errors.password} disabled={saving} />
                {errors.password && <FieldError>{errors.password}</FieldError>}
              </Field>

              <Field data-invalid={!!errors.email}>
                <FieldLabel htmlFor="t-email">Email <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel>
                <Input id="t-email" type="email" value={form.email} onChange={(e) => set('email')(e.target.value)} placeholder="amit@school.in" aria-invalid={!!errors.email} disabled={saving} />
                {errors.email && <FieldError>{errors.email}</FieldError>}
              </Field>

              <Field data-invalid={!!errors.employeeCode}>
                <FieldLabel htmlFor="t-code">Employee code <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel>
                <Input id="t-code" value={form.employeeCode} onChange={(e) => set('employeeCode')(e.target.value)} placeholder="e.g. T-014" aria-invalid={!!errors.employeeCode} disabled={saving} />
                {errors.employeeCode && <FieldError>{errors.employeeCode}</FieldError>}
              </Field>

              <Field>
                <FieldLabel htmlFor="t-designation">Designation <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel>
                <Input id="t-designation" value={form.designation} onChange={(e) => set('designation')(e.target.value)} placeholder="e.g. PGT Mathematics" disabled={saving} />
              </Field>

              <Field>
                <FieldLabel htmlFor="t-joining">Joining date <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel>
                <DatePicker id="t-joining" value={form.joiningDate} onChange={set('joiningDate')} disabled={saving} yearsBack={50} placeholder="Choose" clearable />
              </Field>

              <Field>
                <FieldLabel htmlFor="t-gender">Gender <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel>
                <Select value={form.gender || NO_GENDER} onValueChange={(v) => set('gender')(v === NO_GENDER ? '' : (v as Gender))} disabled={saving}>
                  <SelectTrigger id="t-gender" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_GENDER}>Not specified</SelectItem>
                    {Object.values(GENDERS).map((g) => (
                      <SelectItem key={g} value={g}>
                        {GENDER_LABELS[g]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="t-address">Address <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel>
              <Textarea id="t-address" rows={2} value={form.address} onChange={(e) => set('address')(e.target.value)} disabled={saving} />
            </Field>

            <Field orientation="horizontal">
              <Checkbox id="t-admin" checked={form.isAdmin} onCheckedChange={(c) => set('isAdmin')(c === true)} disabled={saving || (isSelf && form.isAdmin)} />
              <div className="grid gap-0.5">
                <FieldLabel htmlFor="t-admin">Also a school admin</FieldLabel>
                <FieldDescription>
                  {isSelf ? 'You can’t remove your own admin access.' : 'Admins can manage teachers, fees and settings.'}
                </FieldDescription>
              </div>
            </Field>
          </FieldGroup>
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="teacher-form" disabled={saving}>
            {saving && <Spinner />}
            {isEdit ? 'Save changes' : 'Add teacher'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
