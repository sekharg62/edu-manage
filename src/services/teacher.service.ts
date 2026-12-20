import { API_ENDPOINTS } from '@/constants'
import type {
  CreateTeacherRequest,
  ListTeachersParams,
  Paginated,
  Teacher,
  UpdateTeacherRequest,
} from '@/types'
import { apiClient } from './api-client'

/** Teachers of your school (school admin only). Stored as users with the TEACHER role. */
export const teacherService = {
  list(params?: ListTeachersParams) {
    return apiClient.get<Paginated<Teacher>>(API_ENDPOINTS.TEACHERS.ROOT, { params })
  },

  getById(id: string) {
    return apiClient.get<Teacher>(API_ENDPOINTS.TEACHERS.BY_ID(id))
  },

  create(body: CreateTeacherRequest) {
    return apiClient.post<Teacher, CreateTeacherRequest>(API_ENDPOINTS.TEACHERS.ROOT, body)
  },

  update(id: string, body: UpdateTeacherRequest) {
    return apiClient.patch<Teacher, UpdateTeacherRequest>(API_ENDPOINTS.TEACHERS.BY_ID(id), body)
  },

  remove(id: string) {
    return apiClient.delete(API_ENDPOINTS.TEACHERS.BY_ID(id))
  },
}
