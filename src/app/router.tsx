import { createBrowserRouter, Navigate, Outlet } from 'react-router'
import { ADMIN_ROLES, FINANCE_ROLES, ROUTES, TEACHING_ROLES, type Role } from '@/constants'
import { GuestRoute, ManageHome, ProtectedRoute, RequireRoles } from '@/features/auth'
import { ManageLayout } from '@/layouts/manage/ManageLayout'
import { ALL_NAV_ITEMS } from '@/layouts/manage/nav-items'
import { LoginPage } from '@/pages/LoginPage'
import { ComingSoonPage } from '@/pages/manage/ComingSoonPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { RouteErrorPage } from '@/pages/RouteErrorPage'
import { PageLoader } from '@/ui/page-loader'

/**
 * Loads a page's code only when it is first opened, so signing in stays fast.
 * `access` limits it to some roles; anyone else sees "You don't have access".
 */
function page(load: () => Promise<{ default: React.ComponentType }>, access?: { title: string; roles: readonly Role[] }) {
  return {
    lazy: async () => {
      const { default: Page } = await load()
      return {
        element: access ? (
          <RequireRoles roles={access.roles} pageTitle={access.title}>
            <Page />
          </RequireRoles>
        ) : (
          <Page />
        ),
      }
    },
  }
}

const pages = {
  settings: () => import('@/pages/manage/SettingsPage').then((m) => ({ default: m.SettingsPage })),
  teachers: () => import('@/pages/manage/TeachersPage').then((m) => ({ default: m.TeachersPage })),
  academicSetup: () => import('@/pages/manage/AcademicSetupPage').then((m) => ({ default: m.AcademicSetupPage })),
  classes: () => import('@/pages/manage/ClassesPage').then((m) => ({ default: m.ClassesPage })),
  classDetail: () => import('@/pages/manage/ClassDetailPage').then((m) => ({ default: m.ClassDetailPage })),
  subjects: () => import('@/pages/manage/SubjectsPage').then((m) => ({ default: m.SubjectsPage })),
  students: () => import('@/pages/manage/StudentsPage').then((m) => ({ default: m.StudentsPage })),
  timetable: () => import('@/pages/manage/TimetablePage').then((m) => ({ default: m.TimetablePage })),
  attendance: () => import('@/pages/manage/AttendancePage').then((m) => ({ default: m.AttendancePage })),
  users: () => import('@/pages/manage/UsersPage').then((m) => ({ default: m.UsersPage })),
  fees: () => import('@/pages/manage/FeesPage').then((m) => ({ default: m.FeesPage })),
  calendar: () => import('@/pages/manage/CalendarPage').then((m) => ({ default: m.CalendarPage })),
  feeReceipt: () => import('@/pages/manage/FeeReceiptPage').then((m) => ({ default: m.FeeReceiptPage })),
  exams: () => import('@/pages/manage/ExamsPage').then((m) => ({ default: m.ExamsPage })),
  exam: () => import('@/pages/manage/ExamPage').then((m) => ({ default: m.ExamPage })),
  sectionReview: () => import('@/pages/manage/SectionReviewPage').then((m) => ({ default: m.SectionReviewPage })),
  markSheet: () => import('@/pages/manage/MarkSheetPage').then((m) => ({ default: m.MarkSheetPage })),
  results: () => import('@/pages/manage/ResultsPage').then((m) => ({ default: m.ResultsPage })),
}

export const router = createBrowserRouter([
  {
    path: ROUTES.HOME,
    element: <Outlet />,
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <PageLoader />,
    children: [
      { index: true, element: <Navigate to={ROUTES.MANAGE} replace /> },

      // Signed-out only
      {
        element: <GuestRoute />,
        children: [
          { path: ROUTES.LOGIN, element: <LoginPage /> },
          { path: ROUTES.REGISTER, element: <RegisterPage /> },
        ],
      },

      // Signed-in only
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: ROUTES.MANAGE,
            element: <ManageLayout />,
            children: [
              { index: true, element: <ManageHome /> },
              { path: ROUTES.MANAGE_SETTINGS, ...page(pages.settings) },
              { path: ROUTES.MANAGE_CALENDAR_TAB, ...page(pages.calendar) },
              { path: ROUTES.MANAGE_TEACHERS, ...page(pages.teachers, { title: 'Teachers', roles: ADMIN_ROLES }) },
              { path: ROUTES.MANAGE_ACADEMIC_SETUP_TAB, ...page(pages.academicSetup, { title: 'Academic setup', roles: ADMIN_ROLES }) },
              { path: ROUTES.MANAGE_CLASSES, ...page(pages.classes, { title: 'Classes & sections', roles: TEACHING_ROLES }) },
              { path: ROUTES.MANAGE_CLASSES_MINE, ...page(pages.classes, { title: 'Classes & sections', roles: TEACHING_ROLES }) },
              { path: ROUTES.MANAGE_CLASSES_ALL, ...page(pages.classes, { title: 'Classes & sections', roles: TEACHING_ROLES }) },
              { path: ROUTES.MANAGE_CLASS_DETAIL, ...page(pages.classDetail, { title: 'Classes & sections', roles: TEACHING_ROLES }) },
              { path: ROUTES.MANAGE_SUBJECTS, ...page(pages.subjects, { title: 'Subjects', roles: TEACHING_ROLES }) },
              { path: ROUTES.MANAGE_STUDENTS, ...page(pages.students, { title: 'Students', roles: TEACHING_ROLES }) },
              { path: ROUTES.MANAGE_TIMETABLE_TAB, ...page(pages.timetable, { title: 'Timetable', roles: TEACHING_ROLES }) },
              { path: ROUTES.MANAGE_ATTENDANCE_TAB, ...page(pages.attendance, { title: 'Attendance', roles: TEACHING_ROLES }) },
              { path: ROUTES.MANAGE_EXAMS_TAB, ...page(pages.exams, { title: 'Exams', roles: TEACHING_ROLES }) },
              { path: ROUTES.MANAGE_EXAM_SECTION, ...page(pages.sectionReview, { title: 'Exams', roles: TEACHING_ROLES }) },
              { path: ROUTES.MANAGE_EXAM, ...page(pages.exam, { title: 'Exams', roles: TEACHING_ROLES }) },
              { path: ROUTES.MANAGE_MARK_SHEET, ...page(pages.markSheet, { title: 'Exams', roles: TEACHING_ROLES }) },
              { path: ROUTES.MANAGE_RESULTS, ...page(pages.results, { title: 'Results', roles: TEACHING_ROLES }) },
              { path: ROUTES.MANAGE_FEE_RECEIPT, ...page(pages.feeReceipt, { title: 'Fee collection', roles: FINANCE_ROLES }) },
              { path: ROUTES.MANAGE_USERS, ...page(pages.users, { title: 'Users & roles', roles: ADMIN_ROLES }) },
              { path: ROUTES.MANAGE_FEE_COLLECTION_TAB, ...page(pages.fees, { title: 'Fee collection', roles: FINANCE_ROLES }) },
              // Every sidebar item that isn't built yet gets a "Coming soon" page
              ...ALL_NAV_ITEMS.filter((item) => !item.ready).map((item) => ({
                path: item.url,
                element: <ComingSoonPage item={item} />,
              })),
            ],
          },
        ],
      },
    ],
  },
  // Any unknown URL
  { path: '*', element: <NotFoundPage /> },
])
