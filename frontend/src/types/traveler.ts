import type { JourneyStatus } from './common'

/** Lightweight traveler row returned by GET /MOVINT/V2/Immigration/view. */
export interface TravelerSummary {
  passport_id: string
  full_name: string
  nationality: string
  /** Optional until GET /MOVINT/V2/Immigration/view includes Journey.occupation. */
  occupation?: string | null
  watch_flag: boolean
  criminal_record: boolean
  current_journey_status: JourneyStatus | null
  current_risk_score: number | null
  total_journeys: number
  entered_at: string | null
  expected_exit_at: string | null
}

/** Full traveler bio returned in GET /MOVINT/V2/Immigration/view/{passport_id}. */
export interface TravelerDetail {
  passport_id: string
  full_name: string
  nationality: string
  date_of_birth: string
  gender: string | null
  visa_number: string | null
  photo_url: string | null
  watch_flag: boolean
  criminal_record: boolean
  created_at: string
}

/** Journey record returned in GET /MOVINT/V2/Immigration/view/{passport_id}. */
export interface JourneyDetail {
  id: string
  status: JourneyStatus
  visa_type: string
  occupation: string
  criminal_record_at_entry: boolean
  current_risk_score: number
  entry_checkpoint_id: string
  exit_checkpoint_id: string | null
  entered_at: string
  exited_at: string | null
  expected_exit_at: string
  declared_states: string[] | null
  created_at: string
}

/** Permit record returned in GET /MOVINT/V2/Immigration/view/{passport_id}. */
export interface PermitDetail {
  id: string
  journey_id: string | null
  type: string | null
  occupation: string
  issued_by: string | null
  valid_from: string
  valid_to: string
  permitted_states: string[] | null
}

/** Full traveler details payload returned by GET /MOVINT/V2/Immigration/view/{passport_id}. */
export interface TravelerDetailsResponse {
  traveler: TravelerDetail
  journeys: JourneyDetail[]
  permits: PermitDetail[]
}

/** Mock-only list item carrying embedded detail data while USE_MOCK_DATA is enabled. */
export interface MockTravelerRecord extends TravelerSummary {
  details?: TravelerDetailsResponse
}

/** Paginated response wrapper returned by GET /MOVINT/V2/Immigration/view. */
export interface TravelerListResponse {
  total_count: number
  pages: number
  per_page: number
  travelers: MockTravelerRecord[]
}

/** Request payload sent to POST /MOVINT/V2/Immigration/reg. */
export interface RegisterTravelerPayload {
  passport_id: string
  nationality: string
  full_name: string
  date_of_birth: string
  gender: string
  photo_url: string | null
  watch_flag: boolean
  criminal_record: boolean
  entry_checkpoint_id: string
  occupation: string
  visa_type: string
  visa_number: string | null
  permit_type: string | null
  permit_issued_by: string | null
  permit_valid_from: string
  permit_valid_to: string
  permit_permitted_states: string[] | null
  expected_exit_at: string
}
