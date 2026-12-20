/** User roles — must match the backend `Role` enum. A user can hold several. */
export const ROLES = {
  SCHOOL_ADMIN: 'SCHOOL_ADMIN',
  TEACHER: 'TEACHER',
  FINANCE: 'FINANCE',
} as const

export type Role = (typeof ROLES)[keyof typeof ROLES]

/** Display order everywhere (badges, checkboxes, filters). */
export const ROLE_ORDER: Role[] = [ROLES.SCHOOL_ADMIN, ROLES.TEACHER, ROLES.FINANCE]

export const ROLE_LABELS: Record<Role, string> = {
  SCHOOL_ADMIN: 'School Admin',
  TEACHER: 'Teacher',
  FINANCE: 'Finance',
}

/** What each role can open, shown where roles are chosen. */
export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  SCHOOL_ADMIN: 'Everything: setup, teachers, users & roles, fees and all classes.',
  TEACHER: 'Their classes: students, timetable, attendance.',
  FINANCE: 'Fee collection: collect, receipts (incl. cancelling), dues and fee setup.',
}

/** Who may open each area. Admins always may. */
export const ADMIN_ROLES: readonly Role[] = [ROLES.SCHOOL_ADMIN]
export const TEACHING_ROLES: readonly Role[] = [ROLES.SCHOOL_ADMIN, ROLES.TEACHER]
export const FINANCE_ROLES: readonly Role[] = [ROLES.SCHOOL_ADMIN, ROLES.FINANCE]

export const hasAnyRole = (userRoles: readonly Role[] | undefined, allowed: readonly Role[]) =>
  !!userRoles?.some((r) => allowed.includes(r))

/** Badge colours per role (Tailwind classes). */
export const ROLE_TONES: Record<Role, string> = {
  SCHOOL_ADMIN: 'border-transparent bg-violet-500/15 text-violet-800 dark:text-violet-300',
  TEACHER: 'border-transparent bg-sky-500/15 text-sky-800 dark:text-sky-300',
  FINANCE: 'border-transparent bg-emerald-500/15 text-emerald-800 dark:text-emerald-300',
}
