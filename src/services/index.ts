/**
 * Every API call goes through here.
 *
 *   import { apiClient, authService, userService } from '@/services'
 *
 * To add a service: create `<name>.service.ts` that uses `apiClient`
 * (get / post / put / patch / delete) and export it below.
 */
export { apiClient, setUnauthorizedHandler } from './api-client'
export {
  academicYearService,
  classService,
  gradeService,
  periodService,
  studentService,
  subjectService,
  timetableService,
} from './academics.service'
export { ApiError, getErrorMessage } from './api-error'
export { attendanceService } from './attendance.service'
export { calendarService } from './calendar.service'
export { examService, markSheetService } from './exams.service'
export { authService } from './auth.service'
export { feesService } from './fees.service'
export { schoolService } from './school.service'
export { teacherService } from './teacher.service'
export { userService } from './user.service'
