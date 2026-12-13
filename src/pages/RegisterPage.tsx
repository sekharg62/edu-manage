import { useQuery } from '@tanstack/react-query'
import { AlertCircle, CheckCircle2, XCircle } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, QUERY_KEYS, ROUTES, SCHOOL_CODE_REGEX } from '@/constants'
import { useAuth } from '@/features/auth'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { AuthLayout } from '@/layouts/AuthLayout'
import { ApiError, schoolService } from '@/services'
import { Alert, AlertDescription } from '@/ui/alert'
import { Button } from '@/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldSeparator } from '@/ui/field'
import { Input } from '@/ui/input'
import { PasswordInput } from '@/ui/password-input'
import { isValidIndianMobile, PhoneInput } from '@/ui/phone-input'
import { SchoolCodeInput } from '@/ui/school-code-input'
import { Spinner } from '@/ui/spinner'

type Form = {
  schoolName: string
  schoolCode: string
  adminName: string
  mobile: string
  password: string
  confirmPassword: string
}
type Errors = Partial<Record<keyof Form, string>>

const EMPTY: Form = { schoolName: '', schoolCode: '', adminName: '', mobile: '', password: '', confirmPassword: '' }

/** "Delhi Public School Kolkata" → "DPSK" (initials of the first words), at least 3 characters */
function suggestCode(name: string): string {
  const words = name.toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').split(/\s+/).filter(Boolean)
  const initials = words.map((w) => w[0]).join('').slice(0, 6)
  if (initials.length >= 3) return initials
  return (words[0] ?? '').slice(0, 6)
}

function validate(f: Form): Errors {
  const e: Errors = {}
  if (f.schoolName.trim().length < 2) e.schoolName = 'Enter your school’s name'
  if (!SCHOOL_CODE_REGEX.test(f.schoolCode)) e.schoolCode = '3–20 letters, digits or hyphens, e.g. DPS-KOL'
  if (f.adminName.trim().length < 2) e.adminName = 'Enter your full name'
  if (!isValidIndianMobile(f.mobile)) e.mobile = 'Enter a valid 10-digit Indian mobile number'
  if (f.password.length < PASSWORD_MIN_LENGTH) e.password = `Use at least ${PASSWORD_MIN_LENGTH} characters`
  else if (f.password.length > PASSWORD_MAX_LENGTH) e.password = `Use at most ${PASSWORD_MAX_LENGTH} characters`
  if (f.confirmPassword !== f.password) e.confirmPassword = 'Passwords do not match'
  return e
}

export function RegisterPage() {
  const { registerSchool } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState<Form>(EMPTY)
  const [codeEdited, setCodeEdited] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [serverErrors, setServerErrors] = useState<string[]>([])
  const [takenCode, setTakenCode] = useState<string | null>(null)

  const set = <K extends keyof Form>(key: K) => (value: Form[K]) => {
    setForm((f) => {
      const next = { ...f, [key]: value }
      // Keep suggesting a code from the name until the user types their own
      if (key === 'schoolName' && !codeEdited) next.schoolCode = suggestCode(String(value))
      return next
    })
    setServerErrors([])
  }

  // Live "is this code free?" check, debounced
  const debouncedCode = useDebouncedValue(form.schoolCode, 400)
  const codeCheck = useQuery({
    queryKey: QUERY_KEYS.SCHOOL_CODE_AVAILABILITY(debouncedCode),
    queryFn: ({ signal }) => schoolService.checkCodeAvailability(debouncedCode, signal),
    enabled: SCHOOL_CODE_REGEX.test(debouncedCode),
    staleTime: 30_000,
    retry: false,
  })
  const codeSettled = debouncedCode === form.schoolCode && codeCheck.isSuccess
  const codeTaken = takenCode === form.schoolCode || (codeSettled && !codeCheck.data.available)

  const errors: Errors = submitted ? validate(form) : {}
  if (codeTaken) errors.schoolCode = 'This school code is already taken'

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    if (Object.keys(validate(form)).length > 0 || codeTaken) return

    setLoading(true)
    setServerErrors([])
    try {
      await registerSchool({
        school: { name: form.schoolName.trim(), code: form.schoolCode },
        admin: { name: form.adminName.trim(), mobile: form.mobile, password: form.password },
      })
      toast.success('School registered. Welcome!')
      navigate(ROUTES.MANAGE, { replace: true })
    } catch (error) {
      const apiError = ApiError.from(error)
      if (apiError.isConflict) setTakenCode(form.schoolCode)
      else setServerErrors(apiError.messages)
      setLoading(false)
    }
  }

  const codeIndicator =
    !SCHOOL_CODE_REGEX.test(form.schoolCode) ? null : codeTaken ? (
      <XCircle className="size-4 text-destructive" aria-label="Code taken" />
    ) : codeSettled ? (
      <CheckCircle2 className="size-4 text-green-600" aria-label="Code available" />
    ) : (
      <Spinner className="size-4" />
    )

  return (
    <AuthLayout>
      <div className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">Register your school</h1>
        <p className="text-sm text-muted-foreground">Create your school and your admin account</p>
      </div>

      <form noValidate onSubmit={handleSubmit}>
        <FieldGroup>
          {serverErrors.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>
                {serverErrors.length === 1 ? (
                  serverErrors[0]
                ) : (
                  <ul className="list-disc ps-4">
                    {serverErrors.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                )}
              </AlertDescription>
            </Alert>
          )}

          <Field data-invalid={!!errors.schoolName}>
            <FieldLabel htmlFor="schoolName">School name</FieldLabel>
            <Input
              id="schoolName"
              autoFocus
              autoComplete="organization"
              placeholder="e.g. Delhi Public School, Kolkata"
              className="h-10"
              value={form.schoolName}
              onChange={(e) => set('schoolName')(e.target.value)}
              disabled={loading}
              aria-invalid={!!errors.schoolName}
            />
            {errors.schoolName && <FieldError>{errors.schoolName}</FieldError>}
          </Field>

          <Field data-invalid={!!errors.schoolCode}>
            <FieldLabel htmlFor="schoolCode">School code</FieldLabel>
            <SchoolCodeInput
              id="schoolCode"
              value={form.schoolCode}
              onValueChange={(v) => {
                setCodeEdited(true)
                set('schoolCode')(v)
              }}
              endAddon={codeIndicator}
              disabled={loading}
              aria-invalid={!!errors.schoolCode}
            />
            {errors.schoolCode ? (
              <FieldError>{errors.schoolCode}</FieldError>
            ) : (
              <FieldDescription>Your staff will use this code to sign in.</FieldDescription>
            )}
          </Field>

          <FieldSeparator>Your admin account</FieldSeparator>

          <Field data-invalid={!!errors.adminName}>
            <FieldLabel htmlFor="adminName">Your name</FieldLabel>
            <Input
              id="adminName"
              autoComplete="name"
              placeholder="e.g. Ritu Sharma"
              className="h-10"
              value={form.adminName}
              onChange={(e) => set('adminName')(e.target.value)}
              disabled={loading}
              aria-invalid={!!errors.adminName}
            />
            {errors.adminName && <FieldError>{errors.adminName}</FieldError>}
          </Field>

          <Field data-invalid={!!errors.mobile}>
            <FieldLabel htmlFor="mobile">Mobile number</FieldLabel>
            <PhoneInput
              id="mobile"
              value={form.mobile}
              onValueChange={set('mobile')}
              disabled={loading}
              aria-invalid={!!errors.mobile}
            />
            {errors.mobile && <FieldError>{errors.mobile}</FieldError>}
          </Field>

          <Field data-invalid={!!errors.password}>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              placeholder={`At least ${PASSWORD_MIN_LENGTH} characters`}
              value={form.password}
              onChange={(e) => set('password')(e.target.value)}
              disabled={loading}
              aria-invalid={!!errors.password}
            />
            {errors.password && <FieldError>{errors.password}</FieldError>}
          </Field>

          <Field data-invalid={!!errors.confirmPassword}>
            <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
            <PasswordInput
              id="confirmPassword"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={(e) => set('confirmPassword')(e.target.value)}
              disabled={loading}
              aria-invalid={!!errors.confirmPassword}
            />
            {errors.confirmPassword && <FieldError>{errors.confirmPassword}</FieldError>}
          </Field>

          <Button type="submit" size="lg" className="h-10 w-full" disabled={loading}>
            {loading && <Spinner />}
            {loading ? 'Creating your school…' : 'Register school'}
          </Button>
        </FieldGroup>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already registered?{' '}
        <Link to={ROUTES.LOGIN} className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
