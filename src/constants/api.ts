/** Base URL of edu-backend. In dev "/api/v1" goes through the Vite proxy. */
export const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api/v1'

/** Request timeout in milliseconds */
export const API_TIMEOUT = 15_000

/** Backend endpoint paths, relative to API_BASE_URL. */
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    ME: '/auth/me',
  },
  SCHOOLS: {
    REGISTER: '/schools/register',
    CODE_AVAILABILITY: '/schools/code-availability',
    ME: '/schools/me',
  },
  USERS: {
    ROOT: '/users',
    BY_ID: (id: string) => `/users/${encodeURIComponent(id)}`,
  },
  TEACHERS: {
    ROOT: '/teachers',
    BY_ID: (id: string) => `/teachers/${encodeURIComponent(id)}`,
  },
  ACADEMIC_YEARS: {
    ROOT: '/academic-years',
    CURRENT: '/academic-years/current',
    BY_ID: (id: string) => `/academic-years/${encodeURIComponent(id)}`,
  },
  GRADES: {
    ROOT: '/grades',
    ORDER: '/grades/order',
    BY_ID: (id: string) => `/grades/${encodeURIComponent(id)}`,
  },
  SUBJECTS: {
    ROOT: '/subjects',
    BY_ID: (id: string) => `/subjects/${encodeURIComponent(id)}`,
  },
  CLASSES: {
    ROOT: '/classes',
    BY_ID: (id: string) => `/classes/${encodeURIComponent(id)}`,
    SUBJECTS: (id: string) => `/classes/${encodeURIComponent(id)}/subjects`,
    COPY_SUBJECTS: (id: string) => `/classes/${encodeURIComponent(id)}/subjects/copy`,
    SUBJECT: (id: string, entryId: string) => `/classes/${encodeURIComponent(id)}/subjects/${encodeURIComponent(entryId)}`,
  },
  STUDENTS: {
    ROOT: '/students',
    BY_ID: (id: string) => `/students/${encodeURIComponent(id)}`,
  },
  PERIODS: {
    ROOT: '/periods',
    BY_ID: (id: string) => `/periods/${encodeURIComponent(id)}`,
  },
  TIMETABLE: {
    ROOT: '/timetable',
    ME: '/timetable/me',
    SCHOOL: '/timetable/school',
    TEACHER: (id: string) => `/timetable/teacher/${encodeURIComponent(id)}`,
    SLOTS: '/timetable/slots',
    SLOT: (id: string) => `/timetable/slots/${encodeURIComponent(id)}`,
  },
  CALENDAR: {
    ROOT: '/calendar',
    EVENTS: '/calendar/events',
    EVENT: (id: string) => `/calendar/events/${encodeURIComponent(id)}`,
    RULES: '/calendar/weekly-off-rules',
    RULE: (id: string) => `/calendar/weekly-off-rules/${encodeURIComponent(id)}`,
  },
  EXAMS: {
    ROOT: '/exams',
    TEST_OPTIONS: '/exams/test-options',
    BY_ID: (id: string) => `/exams/${encodeURIComponent(id)}`,
    PAPERS: (id: string) => `/exams/${encodeURIComponent(id)}/papers`,
    OPEN: (id: string) => `/exams/${encodeURIComponent(id)}/open`,
    PUBLISH: (id: string) => `/exams/${encodeURIComponent(id)}/publish`,
    UNPUBLISH: (id: string) => `/exams/${encodeURIComponent(id)}/unpublish`,
    PROGRESS: (id: string) => `/exams/${encodeURIComponent(id)}/progress`,
    SECTION: (id: string, classId: string) => `/exams/${encodeURIComponent(id)}/sections/${encodeURIComponent(classId)}`,
    REMARKS: (id: string, classId: string) => `/exams/${encodeURIComponent(id)}/sections/${encodeURIComponent(classId)}/remarks`,
    APPROVE_ALL: (id: string, classId: string) => `/exams/${encodeURIComponent(id)}/sections/${encodeURIComponent(classId)}/approve-all`,
    EXPORT: (id: string) => `/exams/${encodeURIComponent(id)}/export`,
    GRADE_BANDS: '/grade-bands',
    STUDENT_RESULTS: (studentId: string) => `/results/students/${encodeURIComponent(studentId)}`,
  },
  MARK_SHEETS: {
    MINE: '/mark-sheets/mine',
    BY_ID: (id: string) => `/mark-sheets/${encodeURIComponent(id)}`,
    MARKS: (id: string) => `/mark-sheets/${encodeURIComponent(id)}/marks`,
    SUBMIT: (id: string) => `/mark-sheets/${encodeURIComponent(id)}/submit`,
    APPROVE: (id: string) => `/mark-sheets/${encodeURIComponent(id)}/approve`,
    SEND_BACK: (id: string) => `/mark-sheets/${encodeURIComponent(id)}/send-back`,
    TEMPLATE: (id: string) => `/mark-sheets/${encodeURIComponent(id)}/template`,
    UPLOAD: (id: string) => `/mark-sheets/${encodeURIComponent(id)}/upload`,
  },
  ATTENDANCE: {
    REGISTER: '/attendance/register',
    DAY: '/attendance/day',
    CLASS_MONTH: (classId: string) => `/attendance/classes/${encodeURIComponent(classId)}/month`,
    STUDENT_MONTH: (studentId: string) => `/attendance/students/${encodeURIComponent(studentId)}/month`,
  },
  FEES: {
    HEADS: '/fees/heads',
    HEAD: (id: string) => `/fees/heads/${encodeURIComponent(id)}`,
    STRUCTURE: '/fees/structure',
    STUDENT_SEARCH: '/fees/students/search',
    STUDENT_ACCOUNT: (id: string) => `/fees/students/${encodeURIComponent(id)}/account`,
    STUDENT_SUMMARY: (id: string) => `/fees/students/${encodeURIComponent(id)}/summary`,
    STUDENT_SETTINGS: (id: string) => `/fees/students/${encodeURIComponent(id)}/settings`,
    GENERATE: '/fees/dues/generate',
    DUE: (id: string) => `/fees/dues/${encodeURIComponent(id)}`,
    OUTSTANDING: '/fees/outstanding',
    RECEIPTS: '/fees/receipts',
    RECEIPT: (id: string) => `/fees/receipts/${encodeURIComponent(id)}`,
    RECEIPT_CANCEL: (id: string) => `/fees/receipts/${encodeURIComponent(id)}/cancel`,
    COLLECTIONS: '/fees/collections',
  },
} as const
