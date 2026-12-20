import { API_ENDPOINTS as E } from '@/constants'
import type {
  CalendarEvent,
  CalendarEventRequest,
  CalendarParams,
  SaveWeeklyOffRequest,
  SchoolCalendar,
  UpdateCalendarEventRequest,
  WeeklyOffRule,
} from '@/types'
import { apiClient } from './api-client'

export const calendarService = {
  /** Non-plain days, entries and totals of a range (default: the whole current year) */
  get: (params: CalendarParams = {}) => apiClient.get<SchoolCalendar>(E.CALENDAR.ROOT, { params }),
  createEvent: (body: CalendarEventRequest) => apiClient.post<CalendarEvent, CalendarEventRequest>(E.CALENDAR.EVENTS, body),
  updateEvent: (id: string, body: UpdateCalendarEventRequest) =>
    apiClient.patch<CalendarEvent, UpdateCalendarEventRequest>(E.CALENDAR.EVENT(id), body),
  removeEvent: (id: string) => apiClient.delete(E.CALENDAR.EVENT(id)),
  rules: (academicYearId: string) => apiClient.get<WeeklyOffRule[]>(E.CALENDAR.RULES, { params: { academicYearId } }),
  saveRule: (body: SaveWeeklyOffRequest) => apiClient.put<WeeklyOffRule, SaveWeeklyOffRequest>(E.CALENDAR.RULES, body),
  removeRule: (id: string) => apiClient.delete(E.CALENDAR.RULE(id)),
}
