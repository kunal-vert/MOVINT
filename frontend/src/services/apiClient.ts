export function getApiBase(): string {
  const configuredApiBase = import.meta.env.VITE_API_BASE_URL
  return (configuredApiBase || (import.meta.env.DEV ? '/api' : '')).replace(/\/$/, '')
}

export function formatApiError(payload: unknown, fallback: string): string {
  if (typeof payload === 'object' && payload !== null && 'detail' in payload) {
    const detail = payload.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) {
      return detail
        .map((issue) => {
          if (typeof issue !== 'object' || issue === null) return String(issue)
          const field = Array.isArray(issue.loc) ? issue.loc.slice(1).join('.') : ''
          return `${field ? `${field}: ` : ''}${String(issue.msg ?? 'Invalid value')}`
        })
        .join(' ')
    }
  }
  return fallback
}

export class ApiError extends Error {
  readonly status: number
  readonly payload: unknown

  constructor(status: number, payload: unknown, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

export function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException || error instanceof Error) &&
    error.name === 'AbortError'
  )
}

export interface ApiRequestOptions {
  method?: string
  body?: unknown
  headers?: HeadersInit
  signal?: AbortSignal
  fallbackError: string
}

/**
 * Shared fetch wrapper for MOVINT backend calls.
 * Preserves AbortError and network failures so callers handle them explicitly.
 * Returns null for empty (204) or non-JSON responses.
 */
export async function apiRequest<T>(
  path: string,
  { method = 'GET', body, headers, signal, fallbackError }: ApiRequestOptions,
): Promise<T | null> {
  const requestHeaders = new Headers(headers)
  const hasBody = body !== undefined
  if (hasBody && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${getApiBase()}${path}`, {
    method,
    headers: requestHeaders,
    body: hasBody ? JSON.stringify(body) : undefined,
    signal,
  })

  const payload: unknown =
    response.status === 204 ? null : await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(response.status, payload, formatApiError(payload, fallbackError))
  }

  return payload as T | null
}
