/** Error body returned by edu-backend (NestJS). `message` is an array for validation errors. */
export interface ApiErrorBody {
  statusCode: number
  message: string | string[]
  error?: string
  errorCode?: string
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface Paginated<T> {
  data: T[]
  meta: PaginationMeta
}

export interface PaginationParams {
  page?: number
  limit?: number
}
