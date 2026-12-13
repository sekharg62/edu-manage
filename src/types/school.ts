import type { AuthTokenResponse } from './auth'
import type { User } from './user'

export interface School {
  id: string
  code: string
  name: string
  email: string | null
  phone: string | null
  address: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface RegisterSchoolRequest {
  school: {
    code: string
    name: string
    email?: string
    phone?: string
    address?: string
  }
  admin: {
    name: string
    mobile: string
    email?: string
    password: string
  }
}

export interface RegisterSchoolResponse extends AuthTokenResponse {
  school: School
  user: User
}

export interface UpdateSchoolRequest {
  name?: string
  email?: string | null
  phone?: string
  address?: string
}

export interface CodeAvailability {
  code: string
  available: boolean
}
