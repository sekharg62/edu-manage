import { AlertCircle } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ROUTES, SCHOOL_CODE_REGEX, STORAGE_KEYS } from '@/constants'
import { useAuth } from '@/features/auth'
import { AuthLayout } from '@/layouts/AuthLayout'
import { getErrorMessage } from '@/services'
import { Alert, AlertDescription } from '@/ui/alert'
import { Button } from '@/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/ui/field'
import { PasswordInput } from '@/ui/password-input'
import { isValidIndianMobile, PhoneInput } from '@/ui/phone-input'
import { SchoolCodeInput } from '@/ui/school-code-input'
import { Spinner } from '@/ui/spinner'

type Form = { schoolCode: string; mobile: string; password: string }
type Errors = Partial<Record<keyof Form, string>>

function validate({ schoolCode, mobile, password }: Form): Errors {
  const errors: Errors = {}
  if (!schoolCode) errors.schoolCode = 'Enter your school code'
  else if (!SCHOOL_CODE_REGEX.test(schoolCode)) errors.schoolCode = 'Enter a valid school code, e.g. DPS-KOL'
  if (!mobile) errors.mobile = 'Enter your mobile number'
  else if (!isValidIndianMobile(mobile)) errors.mobile = 'Enter a valid 10-digit Indian mobile number'
  if (!password) errors.password = 'Enter your password'
  return errors
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState<Form>(() => ({
    schoolCode: localStorage.getItem(STORAGE_KEYS.LAST_SCHOOL_CODE) ?? '',
    mobile: '',
    password: '',
  }))
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  // Errors appear after the first submit, then update as the user types
  const errors = submitted ? validate(form) : {}
  const set = <K extends keyof Form>(key: K) => (value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setServerError(null)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    if (Object.keys(validate(form)).length > 0) return

    setLoading(true)
    setServerError(null)
    try {
      await login(form)
      navigate(ROUTES.MANAGE, { replace: true })
    } catch (error) {
      setServerError(getErrorMessage(error))
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <div className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
        <p className="text-sm text-muted-foreground">Sign in with your school code and mobile number</p>
      </div>

      <form noValidate onSubmit={handleSubmit}>
        <FieldGroup>
          {serverError && (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}

          <Field data-invalid={!!errors.schoolCode}>
            <FieldLabel htmlFor="schoolCode">School code</FieldLabel>
            <SchoolCodeInput
              id="schoolCode"
              name="schoolCode"
              autoFocus={!form.schoolCode}
              value={form.schoolCode}
              onValueChange={set('schoolCode')}
              disabled={loading}
              aria-invalid={!!errors.schoolCode}
            />
            {errors.schoolCode && <FieldError>{errors.schoolCode}</FieldError>}
          </Field>

          <Field data-invalid={!!errors.mobile}>
            <FieldLabel htmlFor="mobile">Mobile number</FieldLabel>
            <PhoneInput
              id="mobile"
              name="mobile"
              autoFocus={!!form.schoolCode}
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
              name="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={form.password}
              onChange={(e) => set('password')(e.target.value)}
              disabled={loading}
              aria-invalid={!!errors.password}
            />
            {errors.password && <FieldError>{errors.password}</FieldError>}
          </Field>

          <Button type="submit" size="lg" className="h-10 w-full" disabled={loading}>
            {loading && <Spinner />}
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
        </FieldGroup>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        New school?{' '}
        <Link to={ROUTES.REGISTER} className="font-medium text-primary hover:underline">
          Register your school
        </Link>
      </p>
    </AuthLayout>
  )
}
