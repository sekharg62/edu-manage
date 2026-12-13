/** User roles — must match the backend `Role` enum. */
export const ROLES = {
  SCHOOL_ADMIN: 'SCHOOL_ADMIN',
  TEACHER: 'TEACHER',
} as const

export type Role = (typeof ROLES)[keyof typeof ROLES]

export const ROLE_LABELS: Record<Role, string> = {
  SCHOOL_ADMIN: 'School Admin',
  TEACHER: 'Teacher',
}
