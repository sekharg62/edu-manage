/** App URLs. Use these instead of hard-coded strings. */
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',

  MANAGE: '/manage',
  // Overview
  MANAGE_DASHBOARD: '/manage/dashboard',
  // Academics
  MANAGE_STUDENTS: '/manage/students',
  MANAGE_TEACHERS: '/manage/teachers',
  MANAGE_CLASSES: '/manage/classes',
  MANAGE_SUBJECTS: '/manage/subjects',
  // Classroom
  MANAGE_ATTENDANCE: '/manage/attendance',
  MANAGE_STUDY_NOTES: '/manage/study-notes',
  MANAGE_HOMEWORK: '/manage/homework',
  // Exams
  MANAGE_EXAMS: '/manage/exams',
  MANAGE_RESULTS: '/manage/results',
  // Finance
  MANAGE_FEE_COLLECTION: '/manage/fee-collection',
  // Administration
  MANAGE_REPORTS: '/manage/reports',
  MANAGE_USERS: '/manage/users',
  MANAGE_SETTINGS: '/manage/settings',
} as const
