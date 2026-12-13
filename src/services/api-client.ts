import axios, { type AxiosRequestConfig } from 'axios'
import { API_BASE_URL, API_TIMEOUT } from '@/constants'
import { tokenStorage } from '@/lib/token-storage'
import { ApiError } from './api-error'

const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
})

// Attach the JWT to every request
http.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

type UnauthorizedHandler = () => void
let onUnauthorized: UnauthorizedHandler | null = null

/** Called once by AuthProvider: runs when a signed-in request gets 401 (token expired or revoked). */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  onUnauthorized = handler
}

// Turn every failure into an ApiError; sign out when a token stops working
http.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const apiError = ApiError.from(error)
    const sentToken = axios.isAxiosError(error) && !!error.config?.headers?.Authorization
    // A 401 on login itself (wrong password) carries no token and must not sign anyone out
    if (apiError.isUnauthorized && sentToken) {
      tokenStorage.clear()
      onUnauthorized?.()
    }
    return Promise.reject(apiError)
  },
)

/**
 * Typed HTTP helpers. Each returns the response body directly and throws ApiError.
 *
 * @example
 *   const user = await apiClient.get<User>('/auth/me')
 *   const created = await apiClient.post<User, CreateUserRequest>('/users', body)
 */
export const apiClient = {
  get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return http.get<T>(url, config).then((res) => res.data)
  },
  post<T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig): Promise<T> {
    return http.post<T>(url, body, config).then((res) => res.data)
  },
  put<T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig): Promise<T> {
    return http.put<T>(url, body, config).then((res) => res.data)
  },
  patch<T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig): Promise<T> {
    return http.patch<T>(url, body, config).then((res) => res.data)
  },
  delete<T = void>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return http.delete<T>(url, config).then((res) => res.data)
  },
}
