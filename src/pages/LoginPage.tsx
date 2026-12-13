import { CalendarCheck, Eye, EyeOff, GraduationCap, IndianRupee, Lock } from 'lucide-react'
import loginIllustration from '@/assets/login-illustration.svg'
import { type FormEvent, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/ui/field'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/ui/input-group'
import { isValidIndianMobile, PhoneInput } from '@/ui/phone-input'
import { Spinner } from '@/ui/spinner'

type Errors = { mobile?: string; password?: string }

function validate(mobile: string, password: string): Errors {
  const errors: Errors = {}
  if (!mobile) errors.mobile = 'Enter your mobile number'
  else if (!isValidIndianMobile(mobile)) errors.mobile = 'Enter a valid 10-digit Indian mobile number'
  if (!password) errors.password = 'Enter your password'
  else if (password.length < 6) errors.password = 'Password must be at least 6 characters'
  return errors
}

export function LoginPage() {
  const [mobile, setMobile] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  // After the first submit, re-validate as the user types
  const liveErrors = submitted ? validate(mobile, password) : errors

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    const found = validate(mobile, password)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    // TODO: call POST /auth/login when the backend auth API is ready
    setLoading(true)
    await new Promise((r) => setTimeout(r, 800))
    setLoading(false)
    toast.success(`Signed in as +91 ${mobile.slice(0, 5)} ${mobile.slice(5)}`)
  }

  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <BrandPanel />

      {/* Form side */}
      <section className="flex items-center justify-center bg-background px-5 py-10 sm:px-8">
        <div className="w-full max-w-sm space-y-8">
          {/* Logo shows here only on mobile — desktop has it in the left panel */}
          <div className="flex items-center gap-2 lg:hidden">
            <Logo className="bg-primary text-primary-foreground" />
            <span className="text-lg font-semibold">Edu Manage</span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
            <p className="text-sm text-muted-foreground">Sign in with your registered mobile number</p>
          </div>

          <form noValidate onSubmit={handleSubmit}>
            <FieldGroup>
              <Field data-invalid={!!liveErrors.mobile}>
                <FieldLabel htmlFor="mobile">Mobile number</FieldLabel>
                <PhoneInput
                  id="mobile"
                  name="mobile"
                  autoFocus
                  value={mobile}
                  onValueChange={setMobile}
                  disabled={loading}
                  aria-invalid={!!liveErrors.mobile}
                />
                {liveErrors.mobile && <FieldError>{liveErrors.mobile}</FieldError>}
              </Field>

              <Field data-invalid={!!liveErrors.password}>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <InputGroup className="h-10" data-disabled={loading}>
                  <InputGroupAddon>
                    <Lock />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    aria-invalid={!!liveErrors.password}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      size="icon-xs"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((s) => !s)}
                    >
                      {showPassword ? <EyeOff /> : <Eye />}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                {liveErrors.password && <FieldError>{liveErrors.password}</FieldError>}
              </Field>

              <Button type="submit" size="lg" className="h-10 w-full" disabled={loading}>
                {loading && <Spinner />}
                {loading ? 'Signing in…' : 'Sign in'}
              </Button>
            </FieldGroup>
          </form>

          <p className="text-center text-xs text-muted-foreground">
            Trouble signing in? Contact your school administrator.
          </p>
        </div>
      </section>
    </main>
  )
}

function Logo({ className }: { className?: string }) {
  return (
    <div className={`flex size-10 items-center justify-center rounded-xl ${className ?? ''}`}>
      <GraduationCap className="size-5" />
    </div>
  )
}

const features = ['Fees', 'Attendance', 'Study notes', 'Results']

/** Left illustration panel — desktop only */
function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand via-blue-800 to-brand-dark p-10 text-white lg:flex lg:flex-col">
      {/* dotted texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.15] [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:22px_22px]"
      />
      {/* soft glows */}
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-brand-accent/30 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-brand-accent/15 blur-3xl" />

      <div className="relative flex items-center gap-2">
        <Logo className="bg-white/15 ring-1 ring-white/25 backdrop-blur" />
        <span className="text-lg font-semibold">Edu Manage</span>
      </div>

      <div className="relative flex flex-1 items-center justify-center py-8">
        <div className="relative w-full max-w-md">
          <img src={loginIllustration} alt="" className="w-full drop-shadow-2xl" />

          <div className="absolute top-6 -left-2 flex items-center gap-3 rounded-xl bg-white/95 px-3.5 py-2.5 text-slate-900 shadow-xl xl:-left-8">
            <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <IndianRupee className="size-4" />
            </span>
            <div className="leading-tight">
              <p className="text-[11px] text-slate-500">Fees collected</p>
              <p className="text-sm font-semibold tabular-nums">₹13.7 L</p>
            </div>
          </div>

          <div className="absolute -right-2 bottom-16 flex items-center gap-3 rounded-xl bg-white/95 px-3.5 py-2.5 text-slate-900 shadow-xl xl:-right-8">
            <span className="flex size-8 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
              <CalendarCheck className="size-4" />
            </span>
            <div className="leading-tight">
              <p className="text-[11px] text-slate-500">Attendance today</p>
              <p className="text-sm font-semibold tabular-nums">94%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative space-y-4">
        <h2 className="text-3xl leading-tight font-semibold text-balance">
          Run your whole school <span className="text-brand-accent">from one place.</span>
        </h2>
        <p className="max-w-md text-sm text-blue-100/80">
          Fees, attendance, study notes and results — simple for admins and teachers, clear for parents.
        </p>
        <div className="flex flex-wrap gap-2">
          {features.map((f) => (
            <span key={f} className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium ring-1 ring-white/20">
              {f}
            </span>
          ))}
        </div>
      </div>
    </aside>
  )
}
