import type { JourneyStatus } from '../types'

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

/** Paginated response wrapper returned by GET /MOVINT/V2/Immigration/view. */
export interface TravelerListResponse {
  total_count: number
  pages: number
  per_page: number
  travelers: TravelerSummary[]
}
