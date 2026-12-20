import { Info } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, ROLE_DESCRIPTIONS, ROLE_LABELS, ROLE_ORDER, ROLE_TONES, ROLES, type Role } from '@/constants'
import { useAuth } from '@/features/auth'
import { formatMobile } from '@/lib/format'
import { ApiError, getErrorMessage } from '@/services'
import type { User } from '@/types'
import { Alert, AlertDescription } from '@/ui/alert'
import { Checkbox } from '@/ui/checkbox'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/ui/field'
import { FormDialog } from '@/ui/form-dialog'
import { Input } from '@/ui/input'
import { PasswordInput } from '@/ui/password-input'
import { isValidIndianMobile, PhoneInput } from '@/ui/phone-input'
import { cn } from 'cn'
import { useUserMutations } from './hooks'

type Errors = Partial<Record<'name' | 'mobile' | 'email' | 'password' | 'roles', string>>

/** Add a staff login, or change someone's details, roles or password. */
export function UserFormDialog({ user, onClose }: { user: User | null; onClose: () => void }) {
  const { user: me } = useAuth()
  const { create, update } = useUserMutations()
  const isEdit = !!user
  const isSelf = user?.id === me?.id
  const [form, setForm] = useState({
    name: user?.name ?? '',
    mobile: user?.mobile ?? '',
    email: user?.email ?? '',
    password: '',
    roles: (user?.roles ?? [ROLES.TEACHER]) as Role[],
  })
  const [errors, setErrors] = useState<Errors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const saving = create.isPending || update.isPending

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => {
    setForm((f) => ({ ...f, [k]: v }))
    setErrors((e) => {
      const { [k as keyof Errors]: _drop, ...rest } = e
      return rest
    })
  }
  const toggleRole = (r: Role, on: boolean) => set('roles', on ? [...form.roles, r] : form.roles.filter((x) => x !== r))

  function validate(): Errors {
    const e: Errors = {}
    if (form.name.trim().length < 2) e.name = 'Enter a name'
    if (!isEdit && !isValidIndianMobile(form.mobile)) e.mobile = 'Enter a 10-digit Indian mobile number'
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Enter a valid email address'
    if ((!isEdit || form.password) && form.password.length < PASSWORD_MIN_LENGTH) e.password = `Use at least ${PASSWORD_MIN_LENGTH} characters`
    if (form.roles.length === 0) e.roles = 'Pick at least one role'
    return e
  }

  async function submit() {
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return
    setServerError(null)
    const roles = ROLE_ORDER.filter((r) => form.roles.includes(r))
    try {
      if (user) {
        await update.mutateAsync({
          id: user.id,
          body: { name: form.name.trim(), email: form.email.trim() || null, roles, ...(form.password && { password: form.password }) },
        })
        toast.success(`${form.name.trim()} saved`)
      } else {
        await create.mutateAsync({ name: form.name.trim(), mobile: form.mobile, email: form.email.trim() || undefined, password: form.password, roles })
        toast.success(`${form.name.trim()} can now sign in`)
      }
      onClose()
    } catch (err) {
      const msg = getErrorMessage(err)
      if (ApiError.from(err).isConflict && /mobile/i.test(msg)) setErrors({ mobile: msg })
      else setServerError(msg)
    }
  }

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={isEdit ? `Edit ${user.name}` : 'Add user'}
      description={isEdit ? 'Role changes apply on their next click; no need to sign out.' : 'They sign in with your school code, their mobile and this password.'}
      submitLabel={isEdit ? 'Save' : 'Add user'}
      pending={saving}
      error={serverError}
      onSubmit={submit}
      className="sm:max-w-lg"
    >
      <Field data-invalid={!!errors.name}>
        <FieldLabel htmlFor="u-name">Name</FieldLabel>
        <Input id="u-name" autoFocus value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Ritu Sharma" aria-invalid={!!errors.name} disabled={saving} />
        {errors.name && <FieldError>{errors.name}</FieldError>}
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field data-invalid={!!errors.mobile}>
          <FieldLabel htmlFor="u-mobile">Mobile (login)</FieldLabel>
          {isEdit ? (
            <Input id="u-mobile" value={`+91 ${formatMobile(user.mobile)}`} disabled />
          ) : (
            <PhoneInput id="u-mobile" value={form.mobile} onValueChange={(v) => set('mobile', v)} aria-invalid={!!errors.mobile} disabled={saving} />
          )}
          {errors.mobile ? <FieldError>{errors.mobile}</FieldError> : isEdit && <FieldDescription>The login number can’t be changed.</FieldDescription>}
        </Field>
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="u-email">Email (optional)</FieldLabel>
          <Input id="u-email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} aria-invalid={!!errors.email} disabled={saving} />
          {errors.email && <FieldError>{errors.email}</FieldError>}
        </Field>
      </div>

      <Field data-invalid={!!errors.password}>
        <FieldLabel htmlFor="u-password">{isEdit ? 'New password' : 'Password'}</FieldLabel>
        <PasswordInput
          id="u-password"
          autoComplete="new-password"
          value={form.password}
          maxLength={PASSWORD_MAX_LENGTH}
          onChange={(e) => set('password', e.target.value)}
          placeholder={isEdit ? 'Leave empty to keep the current one' : `At least ${PASSWORD_MIN_LENGTH} characters`}
          aria-invalid={!!errors.password}
          disabled={saving}
        />
        {errors.password && <FieldError>{errors.password}</FieldError>}
      </Field>

      <Field data-invalid={!!errors.roles}>
        <FieldLabel>Roles</FieldLabel>
        <div className="space-y-2" role="group" aria-label="Roles">
          {ROLE_ORDER.map((r) => {
            const on = form.roles.includes(r)
            // You can't take your own admin role away (the server refuses too)
            const locked = isSelf && r === ROLES.SCHOOL_ADMIN && !!user?.roles.includes(ROLES.SCHOOL_ADMIN)
            return (
              <label
                key={r}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors',
                  on ? 'border-primary/60 bg-primary/5' : 'hover:bg-muted/50',
                  (locked || saving) && 'cursor-not-allowed opacity-70',
                )}
              >
                <Checkbox className="mt-0.5" checked={on} disabled={locked || saving} onCheckedChange={(c) => toggleRole(r, c === true)} aria-label={ROLE_LABELS[r]} />
                <span className="min-w-0">
                  <span className={cn('inline-block rounded px-1.5 py-0.5 text-xs font-medium', ROLE_TONES[r])}>{ROLE_LABELS[r]}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{locked ? 'You can’t remove your own admin role.' : ROLE_DESCRIPTIONS[r]}</span>
                </span>
              </label>
            )
          })}
        </div>
        {errors.roles && <FieldError>{errors.roles}</FieldError>}
      </Field>

      {form.roles.includes(ROLES.TEACHER) && !isEdit && (
        <Alert>
          <Info />
          <AlertDescription>Employee code, designation and joining date can be added on the Teachers page.</AlertDescription>
        </Alert>
      )}
    </FormDialog>
  )
}
