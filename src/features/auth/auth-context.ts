import { createContext } from 'react'
import type { LoginRequest, RegisterSchoolRequest, User } from '@/types'

export type AuthStatus = 'loading' | 'authenticated' | 'guest'

export interface AuthContextValue {
  status: AuthStatus
  user: User | null
  login: (body: LoginRequest) => Promise<User>
  registerSchool: (body: RegisterSchoolRequest) => Promise<User>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
