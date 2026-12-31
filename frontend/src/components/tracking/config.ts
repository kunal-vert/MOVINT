// TEMP: Set to false to switch BOTH the tracking list and the traveler detail modal
// back to live GET /MOVINT/V2/Immigration/view endpoints once real DB data exists.
export const USE_MOCK_DATA = true
export const MOCK_DATA_URL = '/mock-travelers.json'
export const PER_PAGE = 10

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
