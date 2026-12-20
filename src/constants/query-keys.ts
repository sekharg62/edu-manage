/** TanStack Query cache keys. Keep them here so invalidation never misses a typo. */
export const QUERY_KEYS = {
  SCHOOL_ME: ['schools', 'me'] as const,
  SCHOOL_CODE_AVAILABILITY: (code: string) => ['schools', 'code-availability', code] as const,
  USERS: ['users'] as const,
  TEACHERS: ['teachers'] as const,
  TEACHER_LIST: (params: object) => ['teachers', 'list', params] as const,
}
