import { API_ENDPOINTS } from '@/constants'
import type { AttendanceDay, AttendanceRegister, AttendanceSession, ClassMonth, SaveRegisterRequest, StudentMonth } from '@/types'
import { apiClient } from './api-client'

const E = API_ENDPOINTS.ATTENDANCE

/** Daily attendance. Each call returns only what its screen shows. */
export const attendanceService = {
  register: (classId: string, date: string) => apiClient.get<AttendanceRegister>(E.REGISTER, { params: { classId, date } }),
  /** Saves the whole register; returns who took it and when */
  save: (body: SaveRegisterRequest) => apiClient.put<AttendanceSession, SaveRegisterRequest>(E.REGISTER, body),
  day: (date: string) => apiClient.get<AttendanceDay>(E.DAY, { params: { date } }),
  classMonth: (classId: string, month: string) => apiClient.get<ClassMonth>(E.CLASS_MONTH(classId), { params: { month } }),
  studentMonth: (studentId: string, month: string) => apiClient.get<StudentMonth>(E.STUDENT_MONTH(studentId), { params: { month } }),
}
