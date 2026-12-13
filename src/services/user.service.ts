import { API_ENDPOINTS } from '@/constants'
import type { CreateUserRequest, ListUsersParams, Paginated, UpdateUserRequest, User } from '@/types'
import { apiClient } from './api-client'

/** Manage teachers and admins of your school (school admin only). */
export const userService = {
  list(params?: ListUsersParams) {
    return apiClient.get<Paginated<User>>(API_ENDPOINTS.USERS.ROOT, { params })
  },

  getById(id: string) {
    return apiClient.get<User>(API_ENDPOINTS.USERS.BY_ID(id))
  },

  create(body: CreateUserRequest) {
    return apiClient.post<User, CreateUserRequest>(API_ENDPOINTS.USERS.ROOT, body)
  },

  update(id: string, body: UpdateUserRequest) {
    return apiClient.patch<User, UpdateUserRequest>(API_ENDPOINTS.USERS.BY_ID(id), body)
  },
}
