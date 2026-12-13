import { API_ENDPOINTS } from '@/constants'
import type {
  CodeAvailability,
  RegisterSchoolRequest,
  RegisterSchoolResponse,
  School,
  UpdateSchoolRequest,
} from '@/types'
import { apiClient } from './api-client'

export const schoolService = {
  /** Creates a school and its first school admin; returns a token so the admin is signed in */
  register(body: RegisterSchoolRequest) {
    return apiClient.post<RegisterSchoolResponse, RegisterSchoolRequest>(API_ENDPOINTS.SCHOOLS.REGISTER, body)
  },

  checkCodeAvailability(code: string, signal?: AbortSignal) {
    return apiClient.get<CodeAvailability>(API_ENDPOINTS.SCHOOLS.CODE_AVAILABILITY, {
      params: { code },
      signal,
    })
  },

  /** The signed-in user's school */
  getMine() {
    return apiClient.get<School>(API_ENDPOINTS.SCHOOLS.ME)
  },

  /** School admin only */
  updateMine(body: UpdateSchoolRequest) {
    return apiClient.patch<School, UpdateSchoolRequest>(API_ENDPOINTS.SCHOOLS.ME, body)
  },
}
