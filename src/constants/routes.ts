/** App URLs. Use these instead of hard-coded strings. */
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',

  MANAGE: '/manage',
  // Overview
  MANAGE_DASHBOARD: '/manage/dashboard',
  MANAGE_CALENDAR: '/manage/calendar',
  MANAGE_CALENDAR_TAB: '/manage/calendar/:tab?',
  // Academics
  MANAGE_STUDENTS: '/manage/students',
  MANAGE_TEACHERS: '/manage/teachers',
  MANAGE_CLASSES: '/manage/classes',
  MANAGE_CLASSES_MINE: '/manage/classes/mine',
  MANAGE_CLASSES_ALL: '/manage/classes/all',
  MANAGE_CLASS_DETAIL: '/manage/classes/:classId/:tab?',
  manageClass: (classId: string, tab?: string) => `/manage/classes/${classId}${tab ? `/${tab}` : ''}`,
  MANAGE_SUBJECTS: '/manage/subjects',
  // Classroom
  MANAGE_TIMETABLE: '/manage/timetable',
  MANAGE_TIMETABLE_TAB: '/manage/timetable/:tab?',
  MANAGE_ATTENDANCE: '/manage/attendance',
  MANAGE_ATTENDANCE_TAB: '/manage/attendance/:tab?',
  MANAGE_STUDY_NOTES: '/manage/study-notes',
  MANAGE_HOMEWORK: '/manage/homework',
  // Exams
  MANAGE_EXAMS: '/manage/exams',
  MANAGE_EXAMS_TAB: '/manage/exams/:tab?',
  MANAGE_EXAM: '/manage/exam/:examId/:tab?',
  manageExam: (examId: string, tab?: string) => `/manage/exam/${examId}${tab ? `/${tab}` : ''}`,
  MANAGE_EXAM_SECTION: '/manage/exam/:examId/sections/:classId',
  examSection: (examId: string, classId: string) => `/manage/exam/${examId}/sections/${classId}`,
  MANAGE_MARK_SHEET: '/manage/mark-sheets/:sheetId',
  markSheet: (sheetId: string) => `/manage/mark-sheets/${sheetId}`,
  MANAGE_RESULTS: '/manage/results',
  // Finance
  MANAGE_FEE_COLLECTION: '/manage/fee-collection',
  MANAGE_FEE_COLLECTION_TAB: '/manage/fee-collection/:tab?',
  MANAGE_FEE_RECEIPT: '/manage/fee-collection/receipts/:receiptId',
  feeReceipt: (id: string) => `/manage/fee-collection/receipts/${id}`,
  // Administration
  MANAGE_ACADEMIC_SETUP: '/manage/academic-setup',
  MANAGE_ACADEMIC_SETUP_TAB: '/manage/academic-setup/:tab?',
  MANAGE_REPORTS: '/manage/reports',
  MANAGE_USERS: '/manage/users',
  MANAGE_SETTINGS: '/manage/settings',
} as const

/** Tab names used in URLs (last path segment). */
export const TABS = {
  ACADEMIC_SETUP: ['academic-year', 'classes-offered', 'bell-timings'],
  CLASSES: ['mine', 'all'],
  CLASS_DETAIL: ['subjects', 'students', 'timetable'],
  /** All timetable tabs; the page shows the ones the user's roles allow. */
  TIMETABLE: ['my-week', 'by-section', 'by-teacher', 'whole-school'],
  /** Take attendance (everyone), Today (admins), Monthly register */
  ATTENDANCE: ['take', 'today', 'monthly'],
  /** Fee collection (admins only) */
  FEES: ['collect', 'dues', 'collections', 'setup'],
  /** Exams page: marks to enter / review, every exam, grading scale (admins) */
  EXAMS: ['my-marks', 'all', 'grading'],
  /** One exam: subjects & max marks, marks progress, results */
  EXAM: ['papers', 'progress', 'results'],
  /** School calendar (everyone reads; admins edit) */
  CALENDAR: ['year', 'month', 'list', 'weekly-offs'],
} as const
