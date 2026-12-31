import type {
  CreateCheckpointEventPayload,
  DeploymentCheckpointType,
  DeploymentLogListResponse,
} from '@/types/deployment'
import { apiRequest } from './apiClient'

export interface FetchCheckpointEventsParams {
  checkpointType: DeploymentCheckpointType
  passportId?: string
  signal?: AbortSignal
}

export function fetchCheckpointEvents({
  checkpointType,
  passportId,
  signal,
}: FetchCheckpointEventsParams): Promise<DeploymentLogListResponse | null> {
  const params = new URLSearchParams({ checkpoint_type: checkpointType })
  const cleanedFilter = passportId?.trim().toUpperCase()
  if (cleanedFilter) {
    params.set('passport_id', cleanedFilter)
  }

  return apiRequest<DeploymentLogListResponse>(
    `/MOVINT/V2/CheckpointEvents?${params.toString()}`,
    {
      signal,
      fallbackError: 'Failed to load checkpoint log entries.',
    },
  )
}

export function createCheckpointEvent(
  payload: CreateCheckpointEventPayload,
): Promise<unknown> {
  return apiRequest<unknown>('/MOVINT/V2/CheckpointEvents', {
    method: 'POST',
    body: payload,
    fallbackError: 'Failed to record deployment log entry.',
  })
}
