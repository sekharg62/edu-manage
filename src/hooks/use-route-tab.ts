import { useRef } from 'react'
import { useNavigate, useParams } from 'react-router'

/**
 * A tab kept in the URL as its last segment, e.g. /manage/academic-setup/bell-timings.
 * Refreshing, sharing the link or pressing Back keeps the same tab.
 *
 * `redirectTo` is set when the URL has no tab or an unknown one: render
 * `<Navigate to={redirectTo} replace />` so the address always names the tab shown.
 */
export function useRouteTab<T extends string>(base: string, tabs: readonly T[], fallback: T, raw?: string) {
  const params = useParams()
  const navigate = useNavigate()
  const value = raw ?? params.tab
  const tab = (tabs as readonly string[]).includes(value ?? '') ? (value as T) : fallback
  // Radix tabs report one click twice (mouse down, then focus) before the URL has changed.
  // Remember the last request so a click adds one history entry, and Back works as expected.
  const requested = useRef<string | null>(null)
  return {
    tab,
    setTab: (next: string) => {
      if (next === tab || next === requested.current) return
      requested.current = next
      void Promise.resolve(navigate(`${base}/${next}`)).finally(() => {
        requested.current = null
      })
    },
    redirectTo: value === tab ? null : `${base}/${tab}`,
  }
}
