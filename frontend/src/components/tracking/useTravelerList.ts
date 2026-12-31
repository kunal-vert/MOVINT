import { useCallback, useEffect, useState } from 'react'
import { ApiError, isAbortError } from '@/services/apiClient'
import { fetchTravelersPage } from '@/services/immigrationApi'
import type { MockTravelerRecord, TravelerListResponse } from '@/types/traveler'
import { MOCK_DATA_URL, PER_PAGE, USE_MOCK_DATA } from './config'

interface ListSnapshot {
  requestKey: string
  travelers: MockTravelerRecord[]
  allMockRecords: MockTravelerRecord[]
  totalCount: number
  totalPages: number
  error: string
}

const EMPTY_RECORDS: MockTravelerRecord[] = []

/**
 * Loads paginated traveler rows from either /mock-travelers.json (when USE_MOCK_DATA
 * is enabled) or GET /MOVINT/V2/Immigration/view, with AbortController cancellation.
 * Derives loading/error state from requestKey vs settled snapshot so no synchronous
 * setState occurs inside useEffect.
 */
export function useTravelerList() {
  const [page, setPage] = useState(1)
  const [refreshTick, setRefreshTick] = useState(0)
  const [snapshot, setSnapshot] = useState<ListSnapshot>({
    requestKey: '',
    travelers: EMPTY_RECORDS,
    allMockRecords: EMPTY_RECORDS,
    totalCount: 0,
    totalPages: 0,
    error: '',
  })

  const requestKey = `${page}|${refreshTick}`

  useEffect(() => {
    const controller = new AbortController()

    async function loadTravelers() {
      try {
        let data: Partial<TravelerListResponse> | null = null
        if (USE_MOCK_DATA) {
          const response = await fetch(MOCK_DATA_URL, { signal: controller.signal })
          const body: unknown = await response.json().catch(() => null)
          if (!response.ok) {
            if (controller.signal.aborted) return
            setSnapshot({
              requestKey,
              travelers: EMPTY_RECORDS,
              allMockRecords: EMPTY_RECORDS,
              totalCount: 0,
              totalPages: 0,
              error: 'Failed to load mock traveler dataset.',
            })
            return
          }
          data = body as Partial<TravelerListResponse> | null
        } else {
          data = await fetchTravelersPage({
            page,
            perPage: PER_PAGE,
            signal: controller.signal,
          })
        }

        if (controller.signal.aborted) return

        const rawRows = Array.isArray(data?.travelers) ? data.travelers : EMPTY_RECORDS
        const count = USE_MOCK_DATA
          ? rawRows.length
          : typeof data?.total_count === 'number'
            ? data.total_count
            : 0
        const pages = USE_MOCK_DATA
          ? Math.ceil(count / PER_PAGE)
          : typeof data?.pages === 'number'
            ? data.pages
            : 0

        if (pages > 0 && page > pages) {
          setPage(pages)
          return
        }

        const rows = USE_MOCK_DATA
          ? rawRows.slice((page - 1) * PER_PAGE, page * PER_PAGE)
          : rawRows

        setSnapshot({
          requestKey,
          travelers: rows,
          allMockRecords: USE_MOCK_DATA ? rawRows : EMPTY_RECORDS,
          totalCount: count,
          totalPages: pages,
          error: '',
        })
      } catch (err) {
        if (isAbortError(err) || controller.signal.aborted) return
        const message =
          err instanceof ApiError
            ? err.message
            : USE_MOCK_DATA
              ? 'Could not load /mock-travelers.json.'
              : 'Could not connect to traveler tracking service. Confirm the backend is running.'
        setSnapshot({
          requestKey,
          travelers: EMPTY_RECORDS,
          allMockRecords: EMPTY_RECORDS,
          totalCount: 0,
          totalPages: 0,
          error: message,
        })
      }
    }

    void loadTravelers()
    return () => controller.abort()
  }, [page, requestKey])

  const loading = snapshot.requestKey !== requestKey
  const error = snapshot.requestKey === requestKey ? snapshot.error : ''

  const refresh = useCallback(() => {
    setRefreshTick((tick) => tick + 1)
  }, [])

  const prevPage = useCallback(() => {
    setPage((current) => Math.max(1, current - 1))
  }, [])

  const nextPage = useCallback(() => {
    setPage((current) => current + 1)
  }, [])

  return {
    travelers: snapshot.travelers,
    allMockRecords: snapshot.allMockRecords,
    totalCount: snapshot.totalCount,
    totalPages: snapshot.totalPages,
    page,
    loading,
    error,
    refresh,
    prevPage,
    nextPage,
  }
}
