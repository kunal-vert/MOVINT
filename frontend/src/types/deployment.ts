export type DeploymentCheckpointType =
  | 'POLICE_POST'
  | 'HOTEL'
  | 'RAILWAY'
  | 'TOLL'
  | 'BORDER_POST'

export interface DeploymentLogEntry {
  id: string
  passport_id: string
  traveler_name: string
  nationality: string
  watch_flag: boolean
  journey_id: string
  journey_status: string
  checkpoint_id: string
  deployment_type: DeploymentCheckpointType
  location_name: string
  timestamp: string
  status: string
  notes: string | null
  delay_minutes: number
  risk_score_snapshot: number | null
}

export interface DeploymentLogListResponse {
  total_count: number
  events: DeploymentLogEntry[]
}
