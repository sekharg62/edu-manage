import axios from 'axios'
import type { ApiErrorBody } from '@/types'

/** The single error type every service throws. Show `message` to the user. */
export class ApiError extends Error {
  /** HTTP status; 0 for network errors and timeouts */
  readonly status: number
  /** Every message from the server (validation errors come as a list) */
  readonly messages: string[]
  readonly errorCode?: string

  constructor(status: number, messages: string[], errorCode?: string) {
    super(messages[0] ?? 'Something went wrong')
    this.name = 'ApiError'
    this.status = status
    this.messages = messages
    this.errorCode = errorCode
  }

  get isUnauthorized() {
    return this.status === 401
  }
  get isForbidden() {
    return this.status === 403
  }
  get isNotFound() {
    return this.status === 404
  }
  get isConflict() {
    return this.status === 409
  }
  get isValidation() {
    return this.status === 400
  }
  get isNetwork() {
    return this.status === 0
  }

  static from(error: unknown): ApiError {
    if (error instanceof ApiError) return error
    if (axios.isAxiosError<ApiErrorBody>(error)) {
      if (!error.response) {
        const timeout = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT'
        return new ApiError(0, [
          timeout ? 'The server took too long to respond. Please try again.' : 'Cannot reach the server. Check your internet connection.',
        ])
      }
      const { status, data } = error.response
      const raw = data?.message
      const messages = Array.isArray(raw) ? raw : raw ? [raw] : [error.message]
      return new ApiError(status, messages, data?.errorCode)
    }
    return new ApiError(0, [error instanceof Error ? error.message : 'Something went wrong'])
  }
}

/** Convenience for UI code: a readable message from any thrown value. */
export function getErrorMessage(error: unknown): string {
  return ApiError.from(error).message
}
