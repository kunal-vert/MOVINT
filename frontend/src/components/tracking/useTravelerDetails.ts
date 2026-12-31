import { useEffect, useState } from 'react'
import { ApiError, isAbortError } from '@/services/apiClient'
import { fetchTravelerByPassport } from '@/services/immigrationApi'
import type { MockTravelerRecord, TravelerDetailsResponse } from '@/types/traveler'
import { USE_MOCK_DATA } from './config'

interface LiveDetailSnapshot {
  id: string | null
  details: TravelerDetailsResponse | null
  error: string
}

export interface UseTravelerDetailsParams {
  normalizedId: string | null
  mockRecords: MockTravelerRecord[]
  mockLoading: boolean
  mockError: string
}

/**
 * Resolves full traveler details from either embedded mock records
 * (when USE_MOCK_DATA is true) or GET /MOVINT/V2/Immigration/view/{passport_id}.
 * Derives loading/error state from snapshot.id vs normalizedId so switching
 * travelers never flashes stale data and effects perform no synchronous setState.
 */
export function useTravelerDetails({
  normalizedId,
  mockRecords,
  mockLoading,
  mockError,
}: UseTravelerDetailsParams) {
  const [liveSnapshot, setLiveSnapshot] = useState<LiveDetailSnapshot>({
    id: null,
    details: null,
    error: '',
  })

  useEffect(() => {
    if (USE_MOCK_DATA || !normalizedId) {
      return
    }

    const controller = new AbortController()
    const targetId = normalizedId

    async function loadLiveDetails() {
      try {
        const body = await fetchTravelerByPassport(targetId, {
          signal: controller.signal,
        })
        if (controller.signal.aborted) return
        setLiveSnapshot({
          id: targetId,
          details: body as TravelerDetailsResponse | null,
          error: '',
        })
      } catch (err) {
        if (isAbortError(err) || controller.signal.aborted) return
        if (err instanceof ApiError && err.status === 404) {
          setLiveSnapshot({
            id: targetId,
            details: null,
            error: `No registered traveler found for passport ID ${targetId}.`,
          })
          return
        }
        setLiveSnapshot({
          id: targetId,
          details: null,
          error:
            err instanceof ApiError
              ? err.message
              : 'Could not connect to traveler detail service. Confirm the backend is running.',
        })
      }
    }

    void loadLiveDetails()
    return () => controller.abort()
  }, [normalizedId])

  const isLiveSettled = liveSnapshot.id === normalizedId
  const liveDetails = isLiveSettled ? liveSnapshot.details : null
  const liveLoading = !USE_MOCK_DATA && Boolean(normalizedId) && !isLiveSettled
  const liveError = isLiveSettled ? liveSnapshot.error : ''

  const mockMatch =
    USE_MOCK_DATA && normalizedId
      ? mockRecords.find((record) => record.passport_id.toUpperCase() === normalizedId) ?? null
      : null

  const details: TravelerDetailsResponse | null = USE_MOCK_DATA
    ? mockMatch?.details ?? null
    : liveDetails

  const loading = USE_MOCK_DATA ? mockLoading && !details : liveLoading
  const error = USE_MOCK_DATA
    ? mockError ||
      (!mockLoading && normalizedId && !mockMatch?.details
        ? `No mock traveler record found for passport ID ${normalizedId}.`
        : '')
    : liveError

  return { details, loading, error }
}
