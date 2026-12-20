import type { Gender, Role } from '@/constants'
import type { PaginationParams } from './api'

/** A teacher: a user with the TEACHER role (may also be a school admin). */
export interface Teacher {
  id: string
  schoolId: string
  name: string
  mobile: string
  email: string | null
  roles: Role[]
  employeeCode: string | null
  designation: string | null
  /** ISO date-time at UTC midnight, e.g. "2024-06-01T00:00:00.000Z" */
  joiningDate: string | null
  gender: Gender | null
  address: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateTeacherRequest {
  name: string
  mobile: string
  password: string
  email?: string
  employeeCode?: string | null
  designation?: string | null
  /** YYYY-MM-DD */
  joiningDate?: string | null
  gender?: Gender | null
  address?: string | null
  /** Also give school admin access */
  isAdmin?: boolean
}

/** Every field optional; send null or "" to clear an optional field. */
export type UpdateTeacherRequest = Partial<Omit<CreateTeacherRequest, 'email'>> & { email?: string | null }

export interface ListTeachersParams extends PaginationParams {
  search?: string
}
