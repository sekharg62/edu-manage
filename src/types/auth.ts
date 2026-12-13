import type { User } from './user'

export interface LoginRequest {
  schoolCode: string
  mobile: string
  password: string
}

export interface AuthTokenResponse {
  accessToken: string
  tokenType: 'Bearer'
  /** Seconds until the token expires */
  expiresIn: number
}

export interface LoginResponse extends AuthTokenResponse {
  user: User
}
