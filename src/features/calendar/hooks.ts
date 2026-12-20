import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/constants'
import { ApiError, calendarService } from '@/services'
import type { CalendarEventRequest, CalendarParams, SaveWeeklyOffRequest, UpdateCalendarEventRequest } from '@/types'

const K = QUERY_KEYS

/** errorCode the API sends when a change would close a day that already has attendance. */
export const ATTENDANCE_TAKEN = 'ATTENDANCE_TAKEN'
export const needsConfirm = (error: unknown) => ApiError.from(error).errorCode === ATTENDANCE_TAKEN

export function useCalendar(params: CalendarParams, enabled = true) {
  return useQuery({
    queryKey: K.CALENDAR_RANGE(params),
    queryFn: () => calendarService.get(params),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  })
}

export function useWeeklyOffRules(yearId: string | undefined) {
  return useQuery({
    queryKey: K.CALENDAR_RULES(yearId ?? ''),
    queryFn: () => calendarService.rules(yearId!),
    enabled: !!yearId,
  })
}

/** Every change refreshes the calendar and attendance (registers show holidays). */
export function useCalendarMutations() {
  const queryClient = useQueryClient()
  const refresh = () => Promise.all([K.CALENDAR, K.ATTENDANCE].map((queryKey) => queryClient.invalidateQueries({ queryKey })))
  const options = { onSuccess: refresh }
  return {
    createEvent: useMutation({
      mutationFn: (b: CalendarEventRequest) => calendarService.createEvent(b),
      ...options,
    }),
    updateEvent: useMutation({
      mutationFn: ({ id, body }: { id: string; body: UpdateCalendarEventRequest }) => calendarService.updateEvent(id, body),
      ...options,
    }),
    removeEvent: useMutation({
      mutationFn: (id: string) => calendarService.removeEvent(id),
      ...options,
    }),
    saveRule: useMutation({
      mutationFn: (b: SaveWeeklyOffRequest) => calendarService.saveRule(b),
      ...options,
    }),
    removeRule: useMutation({
      mutationFn: (id: string) => calendarService.removeRule(id),
      ...options,
    }),
  }
}
