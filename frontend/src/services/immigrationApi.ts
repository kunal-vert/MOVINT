import type {
  RegisterTravelerPayload,
  TravelerListResponse,
} from '@/types/traveler'
import { apiRequest } from './apiClient'

export interface FetchTravelersPageParams {
  page: number
  perPage: number
  signal?: AbortSignal
}

export function fetchTravelersPage({
  page,
  perPage,
  signal,
}: FetchTravelersPageParams): Promise<Partial<TravelerListResponse> | null> {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  })
  return apiRequest<Partial<TravelerListResponse>>(
    `/MOVINT/V2/Immigration/view?${params.toString()}`,
    {
      signal,
      fallbackError: 'Failed to load tracked travelers.',
    },
  )
}

export interface FetchTravelerByPassportOptions {
  signal?: AbortSignal
  fallbackError?: string
}

/**
 * Returns raw parsed JSON so callers can preserve their exact 404 handling
 * and runtime shape validation (e.g. passport verification in DeploymentLogPage).
 */
export function fetchTravelerByPassport(
  passportId: string,
  options: FetchTravelerByPassportOptions = {},
): Promise<unknown> {
  return apiRequest<unknown>(
    `/MOVINT/V2/Immigration/view/${encodeURIComponent(passportId)}`,
    {
      signal: options.signal,
      fallbackError: options.fallbackError ?? 'Failed to load traveler details.',
    },
  )
}

export function registerTraveler(
  payload: RegisterTravelerPayload,
): Promise<unknown> {
  return apiRequest<unknown>('/MOVINT/V2/Immigration/reg', {
    method: 'POST',
    body: payload,
    fallbackError:
      'Registration could not be completed. Check the details and try again.',
  })
}
