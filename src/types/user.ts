import type { Role } from '@/constants'
import type { PaginationParams } from './api'

export interface User {
  id: string
  schoolId: string
  name: string
  mobile: string
  email: string | null
  roles: Role[]
  createdAt: string
  updatedAt: string
}

export interface CreateUserRequest {
  name: string
  mobile: string
  email?: string
  password: string
  roles: Role[]
}

export interface UpdateUserRequest {
  name?: string
  email?: string | null
  roles?: Role[]
  password?: string
}

export interface ListUsersParams extends PaginationParams {
  search?: string
  role?: Role
}
