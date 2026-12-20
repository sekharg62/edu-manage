/** Base URL of edu-backend. In dev "/api/v1" goes through the Vite proxy. */
export const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api/v1'

/** Request timeout in milliseconds */
export const API_TIMEOUT = 15_000

/** Backend endpoint paths, relative to API_BASE_URL. */
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    ME: '/auth/me',
  },
  SCHOOLS: {
    REGISTER: '/schools/register',
    CODE_AVAILABILITY: '/schools/code-availability',
    ME: '/schools/me',
  },
  USERS: {
    ROOT: '/users',
    BY_ID: (id: string) => `/users/${encodeURIComponent(id)}`,
  },
  TEACHERS: {
    ROOT: '/teachers',
    BY_ID: (id: string) => `/teachers/${encodeURIComponent(id)}`,
  },
} as const
