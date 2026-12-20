import type { Period, Weekday } from '@/types'

const DAY_BY_INDEX: Weekday[] = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

/** Today's weekday and minutes since midnight, in the browser's time zone. */
export function nowInSchool(now = new Date()) {
  return { day: DAY_BY_INDEX[now.getDay()], minutes: now.getHours() * 60 + now.getMinutes() }
}

export const toMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

/** The period running at `minutes`, if any. */
export function currentPeriod(periods: Period[], minutes: number) {
  return periods.find((p) => toMinutes(p.startTime) <= minutes && minutes < toMinutes(p.endTime))
}
