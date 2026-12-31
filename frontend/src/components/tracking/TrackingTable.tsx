import { FileWarning, Loader2, ShieldAlert } from 'lucide-react'
import { Badge } from '@/components/shadcn/badge'
import type { JourneyStatus } from '../types'
import type { TravelerSummary } from './types'

export interface TrackingTableProps {
  travelers: TravelerSummary[]
  loading: boolean
  onSelectTraveler: (passportId: string) => void
}

const STATUS_BADGE_CLASSES: Record<JourneyStatus, string> = {
  ACTIVE: 'border-emerald-300/20 bg-emerald-500/[0.08] text-emerald-200/90',
  FLAGGED: 'border-rose-300/25 bg-rose-500/10 text-rose-200/90',
  OVERDUE: 'border-amber-300/25 bg-amber-500/10 text-amber-200/90',
  COMPLETED: 'border-white/15 bg-white/[0.07] text-[#a5a5a2]',
}

const STICKY_HEADER_CELL_CLASS =
  'sticky top-0 z-10 border-b border-white/[0.08] bg-[#0b0b0b]/95 px-5 py-3 text-[11.5px] font-medium whitespace-nowrap text-[#8c8c8a] backdrop-blur-md'

function formatExpectedExit(iso: string | null): { date: string; time: string } | null {
  if (!iso) return null
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) {
    return { date: iso, time: '' }
  }
  const pad = (value: number) => String(value).padStart(2, '0')
  return {
    date: `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`,
    time: `${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`,
  }
}

function riskScoreClassName(score: number): string {
  if (score >= 70) return 'text-rose-200/90'
  if (score >= 40) return 'text-amber-200/90'
  return 'text-[#dcdcd8]'
}

/**
 * Six-column tracking table displaying one row per traveler inside a fixed-height
 * scrollable viewport with sticky column headers.
 * Columns: Name, Passport ID, Nationality, Status, Expected Exit, Risk Score.
 */
export default function TrackingTable({
  travelers,
  loading,
  onSelectTraveler,
}: TrackingTableProps) {
  return (
    <div className="min-h-[300px] max-h-[calc(100dvh-265px)] overflow-auto [scrollbar-color:rgba(255,255,255,0.16)_transparent] [scrollbar-width:thin]">
      <table className="w-full min-w-[780px] border-separate border-spacing-0 text-left">
        <thead>
          <tr>
            <th className={STICKY_HEADER_CELL_CLASS}>Name</th>
            <th className={STICKY_HEADER_CELL_CLASS}>Passport ID</th>
            <th className={STICKY_HEADER_CELL_CLASS}>Nationality</th>
            <th className={STICKY_HEADER_CELL_CLASS}>Status</th>
            <th className={STICKY_HEADER_CELL_CLASS}>Expected Exit</th>
            <th className={`${STICKY_HEADER_CELL_CLASS} text-right`}>Risk Score</th>
          </tr>
        </thead>
        <tbody>
          {loading && travelers.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-5 py-12 text-center text-[13px] text-[#8c8c8a]">
                <Loader2 className="mr-2 inline size-4 animate-spin text-[#a5a5a2]" />
                Loading tracked travelers…
              </td>
            </tr>
          ) : travelers.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-5 py-12 text-center text-[13px] text-[#6f6f6d]">
                No travelers found.
              </td>
            </tr>
          ) : (
            travelers.map((traveler) => {
              const expectedExit = formatExpectedExit(traveler.expected_exit_at)
              const hasRiskScore =
                typeof traveler.current_risk_score === 'number' &&
                !Number.isNaN(traveler.current_risk_score)
              const cellBorderClass =
                'border-b border-white/[0.06] group-last/row:border-b-0'

              return (
                <tr
                  key={traveler.passport_id}
                  tabIndex={0}
                  onClick={() => onSelectTraveler(traveler.passport_id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      onSelectTraveler(traveler.passport_id)
                    }
                  }}
                  aria-label={`View details for ${traveler.full_name} (${traveler.passport_id})`}
                  className="group/row cursor-pointer transition-colors hover:bg-white/[0.045] focus-visible:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-white/30"
                >
                  <td className={`${cellBorderClass} px-5 py-3.5 align-middle`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-medium text-[#ececea]">
                        {traveler.full_name}
                      </span>
                      {traveler.watch_flag && (
                        <Badge
                          variant="outline"
                          title="Watchlist flag"
                          className="rounded-full border border-rose-300/25 bg-rose-500/10 px-2 py-0.5 text-[10px] font-medium tracking-[0.06em] text-rose-200/90 uppercase"
                        >
                          <ShieldAlert className="size-3" aria-hidden="true" />
                          Watch
                        </Badge>
                      )}
                      {traveler.criminal_record && (
                        <Badge
                          variant="outline"
                          title="Criminal record on file"
                          className="rounded-full border border-amber-300/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium tracking-[0.06em] text-amber-200/90 uppercase"
                        >
                          <FileWarning className="size-3" aria-hidden="true" />
                          Record
                        </Badge>
                      )}
                    </div>
                  </td>

                  <td
                    className={`${cellBorderClass} whitespace-nowrap px-5 py-3.5 align-middle text-[13px] font-semibold tracking-[0.02em] text-[#dcdcd8] tabular-nums`}
                  >
                    {traveler.passport_id}
                  </td>

                  <td
                    className={`${cellBorderClass} whitespace-nowrap px-5 py-3.5 align-middle text-[13px] text-[#a5a5a2]`}
                  >
                    {traveler.nationality}
                  </td>

                  <td className={`${cellBorderClass} whitespace-nowrap px-5 py-3.5 align-middle`}>
                    {traveler.current_journey_status ? (
                      <Badge
                        variant="outline"
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium tracking-[0.06em] uppercase ${
                          STATUS_BADGE_CLASSES[traveler.current_journey_status] ??
                          'border-white/15 bg-white/[0.07] text-[#cfcfcc]'
                        }`}
                      >
                        {traveler.current_journey_status}
                      </Badge>
                    ) : (
                      <span className="text-[13px] text-[#5a5a58]">—</span>
                    )}
                  </td>

                  <td
                    className={`${cellBorderClass} whitespace-nowrap px-5 py-3.5 align-middle text-[12.5px] text-[#dcdcd8] tabular-nums`}
                  >
                    {expectedExit ? (
                      <div>
                        <div>{expectedExit.date}</div>
                        {expectedExit.time && (
                          <div className="mt-0.5 text-[11px] text-[#8c8c8a]">
                            {expectedExit.time}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-[#5a5a58]">—</span>
                    )}
                  </td>

                  <td
                    className={`${cellBorderClass} whitespace-nowrap px-5 py-3.5 text-right align-middle text-[13px] font-semibold tabular-nums`}
                  >
                    {hasRiskScore ? (
                      <span className={riskScoreClassName(traveler.current_risk_score!)}>
                        {traveler.current_risk_score}
                      </span>
                    ) : (
                      <span className="font-normal text-[#5a5a58]">—</span>
                    )}
                  </td>
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
