import type { ApiError } from '@/types/common'
import { API_BASE_URL } from '@/lib/env'

export class ApiRequestError extends Error {
  code: string
  detail?: string
  status?: number

  constructor(error: ApiError, status?: number) {
    super(error.message)
    this.code = error.code
    this.detail = error.detail
    this.status = status
  }
}

interface RequestOptions extends RequestInit {
  timeoutMs?: number
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { timeoutMs = 15_000, ...init } = options
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const isFormData = init.body instanceof FormData
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: isFormData
        ? { ...init.headers }
        : {
            'Content-Type': 'application/json',
            ...init.headers,
          },
    })

    if (!response.ok) {
      let parsed: ApiError = { code: 'unknown_error', message: `Request failed with status ${response.status}` }
      try {
        const body = await response.json()
        const detail = typeof body.detail === 'string' ? body.detail : undefined
        parsed = {
          code: body.code ?? body.detail?.code ?? 'unknown_error',
          message: body.message ?? body.detail?.message ?? detail ?? parsed.message,
          detail,
        }
      } catch {
        // response body wasn't JSON; fall back to the default message
      }
      throw new ApiRequestError(parsed, response.status)
    }

    if (response.status === 204) return undefined as T
    return (await response.json()) as T
  } catch (err) {
    if (err instanceof ApiRequestError) throw err
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiRequestError({ code: 'timeout', message: 'The request took too long to respond.' })
    }
    throw new ApiRequestError({ code: 'network_error', message: 'Could not reach the Resume Intelligence Engine service.' })
  } finally {
    clearTimeout(timeout)
  }
}

export const apiClient = {
  get: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  postForm: <T>(path: string, formData: FormData, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'POST', body: formData, headers: {} }),
}
