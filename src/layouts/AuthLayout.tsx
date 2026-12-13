import { CalendarCheck, GraduationCap, IndianRupee } from 'lucide-react'
import type { ReactNode } from 'react'
import loginIllustration from '@/assets/login-illustration.svg'

/** Split screen for login / register: illustration panel on desktop, form on the right. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <BrandPanel />
      <section className="flex items-center justify-center bg-background px-5 py-10 sm:px-8">
        <div className="w-full max-w-sm space-y-8">
          {/* Logo shows here only on mobile — desktop has it in the left panel */}
          <div className="flex items-center gap-2 lg:hidden">
            <Logo className="bg-primary text-primary-foreground" />
            <span className="text-lg font-semibold">Edu Manage</span>
          </div>
          {children}
        </div>
      </section>
    </main>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <div className={`flex size-10 items-center justify-center rounded-md ${className ?? ''}`}>
      <GraduationCap className="size-5" />
    </div>
  )
}

const features = ['Fees', 'Attendance', 'Study notes', 'Results']

/** Left illustration panel — desktop only */
function BrandPanel() {
  return (
    <aside className="relative hidden border-e border-white/10 bg-zinc-950 p-10 text-zinc-50 lg:flex lg:flex-col">
      <div className="relative flex items-center gap-2">
        <Logo className="bg-primary text-primary-foreground" />
        <span className="text-lg font-semibold">Edu Manage</span>
      </div>

      <div className="relative flex flex-1 items-center justify-center py-8">
        <div className="relative w-full max-w-md">
          <img src={loginIllustration} alt="" className="w-full" />

          <div className="absolute top-6 -left-2 flex items-center gap-3 rounded-md border border-white/10 bg-zinc-900 px-3.5 py-2.5 text-zinc-50 shadow-sm xl:-left-8">
            <span className="flex size-8 items-center justify-center rounded-sm bg-emerald-500/15 text-emerald-400">
              <IndianRupee className="size-4" />
            </span>
            <div className="leading-tight">
              <p className="text-[11px] text-zinc-400">Fees collected</p>
              <p className="text-sm font-semibold tabular-nums">₹13.7 L</p>
            </div>
          </div>

          <div className="absolute -right-2 bottom-16 flex items-center gap-3 rounded-md border border-white/10 bg-zinc-900 px-3.5 py-2.5 text-zinc-50 shadow-sm xl:-right-8">
            <span className="flex size-8 items-center justify-center rounded-sm bg-blue-500/15 text-blue-400">
              <CalendarCheck className="size-4" />
            </span>
            <div className="leading-tight">
              <p className="text-[11px] text-zinc-400">Attendance today</p>
              <p className="text-sm font-semibold tabular-nums">94%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative space-y-4">
        <h2 className="text-3xl leading-tight font-semibold text-balance">
          Run your whole school <span className="text-zinc-400">from one place.</span>
        </h2>
        <p className="max-w-md text-sm text-zinc-400">
          Fees, attendance, study notes and results — simple for admins and teachers, clear for parents.
        </p>
        <div className="flex flex-wrap gap-2">
          {features.map((f) => (
            <span key={f} className="rounded-sm border border-white/10 px-2.5 py-1 text-xs font-medium text-zinc-300">
              {f}
            </span>
          ))}
        </div>
      </div>
    </aside>
  )
}
