/** Keys used in localStorage. Prefixed so they never clash with other apps on the same domain. */
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'edu.accessToken',
  /** Last school code used to sign in, pre-filled on the login form */
  LAST_SCHOOL_CODE: 'edu.lastSchoolCode',
} as const

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS]
