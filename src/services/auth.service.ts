import { API_ENDPOINTS } from '@/constants'
import type { LoginRequest, LoginResponse, User } from '@/types'
import { apiClient } from './api-client'

export const authService = {
  /** School code + mobile + password → access token and the user */
  login(body: LoginRequest) {
    return apiClient.post<LoginResponse, LoginRequest>(API_ENDPOINTS.AUTH.LOGIN, body)
  },

  /** The signed-in user (needs a token) */
  me() {
    return apiClient.get<User>(API_ENDPOINTS.AUTH.ME)
  },
}
