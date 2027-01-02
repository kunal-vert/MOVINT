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
 * Returns null only for empty 204 responses; rejects HTML, empty, or malformed JSON 2xx bodies.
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

  if (!response.ok) {
    const payload: unknown =
      response.status === 204 ? null : await response.json().catch(() => null)
    throw new ApiError(response.status, payload, formatApiError(payload, fallbackError))
  }

  if (response.status === 204) {
    return null
  }

  const rawText = await response.text()
  if (!rawText.trim()) {
    throw new ApiError(
      response.status,
      null,
      'Received an empty response from the server where JSON was expected.',
    )
  }

  const contentType = response.headers.get('Content-Type')?.toLowerCase() ?? ''
  if (contentType.includes('text/html') || /^\s*<(!doctype|html)/i.test(rawText)) {
    throw new ApiError(
      response.status,
      rawText,
      'Received HTML instead of JSON from the API. Check that the backend route or proxy is configured correctly.',
    )
  }

  try {
    return JSON.parse(rawText) as T
  } catch {
    throw new ApiError(
      response.status,
      rawText,
      'Received an invalid JSON response from the server.',
    )
  }
}
