import {
  BarChart3,
  BookOpen,
  CalendarDays,
  CalendarRange,
  CalendarCheck,
  ClipboardCheck,
  ClipboardList,
  FileText,
  GraduationCap,
  IndianRupee,
  LayoutDashboard,
  type LucideIcon,
  School,
  Settings,
  Settings2,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react'
import { ADMIN_ROLES, FINANCE_ROLES, ROUTES, TEACHING_ROLES, type Role } from '@/constants'

export interface NavItem {
  title: string
  url: string
  icon: LucideIcon
  /** One line about the page — shown on its "Coming soon" screen */
  description: string
  /** Only these roles see it. Omit = every signed-in user. */
  roles?: readonly Role[]
  /** Page is built (not "coming soon") */
  ready?: boolean
  /** Other URL prefixes that belong to this item (highlighted in the sidebar) */
  matches?: string[]
}

/** True when `pathname` is this item's page or one of its sub-pages. */
export const isNavItemActive = (item: NavItem, pathname: string) =>
  [item.url, ...(item.matches ?? [])].some((u) => pathname === u || pathname.startsWith(u + '/'))

export interface NavGroup {
  label: string
  items: NavItem[]
}

const ADMIN_ONLY = ADMIN_ROLES
const TEACHING = TEACHING_ROLES
/** Admins and FINANCE users (accountants, or teachers who also handle fees) */
const FINANCE = FINANCE_ROLES

/** Sidebar menu. Every item gets a route automatically (see src/app/router.tsx). */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { title: 'Dashboard', url: ROUTES.MANAGE_DASHBOARD, icon: LayoutDashboard, description: 'Today at a glance: attendance, fees due and upcoming exams.' },
      { title: 'School calendar', url: ROUTES.MANAGE_CALENDAR, icon: CalendarRange, description: 'Holidays, event days and weekly offs for the year.', ready: true },
    ],
  },
  {
    label: 'Academics',
    items: [
      { title: 'Students', url: ROUTES.MANAGE_STUDENTS, icon: GraduationCap, description: 'Student records, guardian contact and current class.', roles: TEACHING, ready: true },
      { title: 'Teachers', url: ROUTES.MANAGE_TEACHERS, icon: Users, description: 'Teacher profiles and the classes and subjects they take.', roles: ADMIN_ONLY, ready: true },
      { title: 'Classes & sections', url: ROUTES.MANAGE_CLASSES, icon: School, description: 'Classes, sections and class teachers for the academic year.', roles: TEACHING, ready: true },
      { title: 'Subjects', url: ROUTES.MANAGE_SUBJECTS, icon: BookOpen, description: 'Subjects per class and the teacher who takes each.', roles: TEACHING, ready: true },
    ],
  },
  {
    label: 'Classroom',
    items: [
      { title: 'Timetable', url: ROUTES.MANAGE_TIMETABLE, icon: CalendarDays, description: 'Weekly schedule of each section and teacher.', roles: TEACHING, ready: true },
      { title: 'Attendance', url: ROUTES.MANAGE_ATTENDANCE, icon: CalendarCheck, description: 'Mark daily attendance and see monthly reports per student.', roles: TEACHING, ready: true },
      { title: 'Study notes', url: ROUTES.MANAGE_STUDY_NOTES, icon: FileText, description: 'Upload notes and PDFs for students, organised by subject.', roles: TEACHING },
      { title: 'Homework', url: ROUTES.MANAGE_HOMEWORK, icon: ClipboardList, description: 'Assign homework with due dates.', roles: TEACHING },
    ],
  },
  {
    label: 'Exams',
    items: [
      { title: 'Exams', url: ROUTES.MANAGE_EXAMS, icon: ClipboardCheck, description: 'Exams and class tests, marks entry and approval.', roles: TEACHING, ready: true, matches: ['/manage/exam', '/manage/mark-sheets'] },
      { title: 'Results', url: ROUTES.MANAGE_RESULTS, icon: Trophy, description: 'Published results by section, with Excel/CSV export for report cards.', roles: TEACHING, ready: true },
    ],
  },
  {
    label: 'Finance',
    items: [
      { title: 'Fee collection', url: ROUTES.MANAGE_FEE_COLLECTION, icon: IndianRupee, description: 'Collect fees, print receipts, follow up on dues.', roles: FINANCE, ready: true },
    ],
  },
  {
    label: 'Administration',
    items: [
      { title: 'Academic setup', url: ROUTES.MANAGE_ACADEMIC_SETUP, icon: Settings2, description: 'Academic years, classes offered and bell timings.', roles: ADMIN_ONLY, ready: true },
      { title: 'Reports', url: ROUTES.MANAGE_REPORTS, icon: BarChart3, description: 'Attendance, fee and result reports you can download.', roles: ADMIN_ONLY },
      { title: 'Users & roles', url: ROUTES.MANAGE_USERS, icon: ShieldCheck, description: 'Add staff logins and choose what each can do: admin, teacher, finance.', roles: ADMIN_ONLY, ready: true },
      { title: 'Settings', url: ROUTES.MANAGE_SETTINGS, icon: Settings, description: 'Your profile and app preferences.', ready: true },
    ],
  },
]

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items)

/** Can a user with these roles open this item? */
export function canSee(item: NavItem, roles: readonly Role[]): boolean {
  return !item.roles || item.roles.some((r) => roles.includes(r))
}

/** Sidebar groups filtered to what this user may open (empty groups dropped). */
export function navGroupsFor(roles: readonly Role[]): NavGroup[] {
  return NAV_GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => canSee(i, roles)) })).filter((g) => g.items.length > 0)
}
