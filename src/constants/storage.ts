/** Keys used in localStorage. Prefixed so they never clash with other apps on the same domain. */
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'edu.accessToken',
  /** Last school code used to sign in, pre-filled on the login form */
  LAST_SCHOOL_CODE: 'edu.lastSchoolCode',
  /** 'light' | 'dark' | 'system' (managed by next-themes). Also read by the inline script in index.html. */
  THEME: 'edu.theme',
  /** Sidebar groups the user has folded away: { [groupLabel]: false } */
  SIDEBAR_GROUPS: 'edu.sidebarGroups',
} as const

/** Cookie the sidebar uses to remember open/collapsed. Must match SIDEBAR_COOKIE_NAME in src/ui/sidebar.tsx. */
export const SIDEBAR_STATE_COOKIE = 'sidebar_state'

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS]
