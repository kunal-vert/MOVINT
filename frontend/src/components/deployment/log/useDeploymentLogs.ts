import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { ApiError, isAbortError } from '@/services/apiClient'
import { fetchCheckpointEvents } from '@/services/checkpointEventsApi'
import type { DeploymentCheckpointType, DeploymentLogEntry } from '@/types/deployment'

interface LogSnapshot {
  scopeKey: string
  requestKey: string
  entries: DeploymentLogEntry[]
  totalCount: number
  error: string
}

const EMPTY_ENTRIES: DeploymentLogEntry[] = []

/**
 * Fetches and filters checkpoint log entries with AbortController cancellation.
 * Derives loading/error state from requestKey vs settled snapshot so no synchronous
 * setState occurs inside useEffect, while hiding stale rows across scope changes.
 */
export function useDeploymentLogs(deploymentType: DeploymentCheckpointType) {
  const [filterInput, setFilterInput] = useState('')
  const [appliedFilter, setAppliedFilter] = useState('')
  const [refreshTick, setRefreshTick] = useState(0)
  const [snapshot, setSnapshot] = useState<LogSnapshot>({
    scopeKey: '',
    requestKey: '',
    entries: EMPTY_ENTRIES,
    totalCount: 0,
    error: '',
  })

  const scopeKey = `${deploymentType}|${appliedFilter}`
  const requestKey = `${scopeKey}|${refreshTick}`

  useEffect(() => {
    const controller = new AbortController()

    async function loadEntries() {
      try {
        const data = await fetchCheckpointEvents({
          checkpointType: deploymentType,
          passportId: appliedFilter,
          signal: controller.signal,
        })
        if (controller.signal.aborted) return
        setSnapshot({
          scopeKey,
          requestKey,
          entries: Array.isArray(data?.events) ? data.events : EMPTY_ENTRIES,
          totalCount: typeof data?.total_count === 'number' ? data.total_count : 0,
          error: '',
        })
      } catch (err) {
        if (isAbortError(err) || controller.signal.aborted) return
        const message =
          err instanceof ApiError
            ? err.message
            : 'Could not connect to checkpoint log service. Confirm the backend is running.'
        setSnapshot({
          scopeKey,
          requestKey,
          entries: EMPTY_ENTRIES,
          totalCount: 0,
          error: message,
        })
      }
    }

    void loadEntries()
    return () => controller.abort()
  }, [deploymentType, appliedFilter, scopeKey, requestKey])

  const isSameScope = snapshot.scopeKey === scopeKey
  const loadingEntries = snapshot.requestKey !== requestKey
  const entries = isSameScope ? snapshot.entries : EMPTY_ENTRIES
  const totalCount = isSameScope ? snapshot.totalCount : 0
  const entriesError = snapshot.requestKey === requestKey ? snapshot.error : ''

  const refresh = useCallback(() => {
    setRefreshTick((tick) => tick + 1)
  }, [])

  function handleFilterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextFilter = filterInput.trim().toUpperCase()
    if (nextFilter === appliedFilter) {
      refresh()
      return
    }
    setAppliedFilter(nextFilter)
  }

  function handleClearFilter() {
    setFilterInput('')
    setAppliedFilter('')
  }

  return {
    entries,
    totalCount,
    loadingEntries,
    entriesError,
    filterInput,
    appliedFilter,
    setFilterInput,
    handleFilterSubmit,
    handleClearFilter,
    refresh,
  }
}
