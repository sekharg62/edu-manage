import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/constants'
import { schoolService } from '@/services'

/** The signed-in user's school (cached; shared by the sidebar and pages). */
export function useMySchool() {
  return useQuery({ queryKey: QUERY_KEYS.SCHOOL_ME, queryFn: schoolService.getMine, staleTime: 5 * 60_000 })
}
