import { Route } from 'lucide-react'
import { Badge } from '@/components/shadcn/badge'
import { formatDateTimeInline } from '@/utils/date'
import { STATUS_BADGE_CLASSES, riskScoreClassName } from '@/utils/formatters'
import type { JourneyDetail } from '@/types/traveler'

interface JourneyHistorySectionProps {
  journeys: JourneyDetail[]
}

/** Displays a traveler's journey history ordered most recent first. */
export default function JourneyHistorySection({ journeys }: JourneyHistorySectionProps) {
  const ordered = [...journeys].sort((a, b) => {
    const timeA = Date.parse(a.entered_at) || 0
    const timeB = Date.parse(b.entered_at) || 0
    return timeB - timeA
  })

  return (
    <section aria-labelledby="detail-journeys-heading" className="grid gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Route className="size-3.5 text-[#8c8c8a]" aria-hidden="true" />
          <h3
            id="detail-journeys-heading"
            className="text-[11px] font-semibold tracking-[0.16em] text-[#a5a5a2] uppercase"
          >
            Journey history
          </h3>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10.5px] font-medium text-[#8c8c8a] tabular-nums">
          {ordered.length}
        </span>
      </div>

      {ordered.length === 0 ? (
        <p className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-5 text-center text-[13px] text-[#6f6f6d]">
          No journeys recorded for this traveler.
        </p>
      ) : (
        <div className="grid gap-2.5">
          {ordered.map((journey) => (
            <article
              key={journey.id}
              className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium tracking-[0.06em] uppercase ${
                      STATUS_BADGE_CLASSES[journey.status] ??
                      'border-white/15 bg-white/[0.07] text-[#cfcfcc]'
                    }`}
                  >
                    {journey.status}
                  </Badge>
                  <span className="text-[13px] font-medium text-[#ececea]">
                    {journey.visa_type}
                  </span>
                  <span className="text-white/20">·</span>
                  <span className="text-[12.5px] text-[#a5a5a2]">{journey.occupation}</span>
                </div>

                <div className="text-[12px] text-[#8c8c8a] tabular-nums">
                  Risk{' '}
                  <span className={`font-semibold ${riskScoreClassName(journey.current_risk_score)}`}>
                    {journey.current_risk_score}
                  </span>
                </div>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-x-5 gap-y-2 text-[12px] max-[560px]:grid-cols-1">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[#8c8c8a]">Entered</dt>
                  <dd className="text-right text-[#dcdcd8] tabular-nums">
                    {formatDateTimeInline(journey.entered_at) ?? '—'}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[#8c8c8a]">Expected exit</dt>
                  <dd className="text-right text-[#dcdcd8] tabular-nums">
                    {formatDateTimeInline(journey.expected_exit_at) ?? '—'}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[#8c8c8a]">Exited</dt>
                  <dd className="text-right text-[#dcdcd8] tabular-nums">
                    {formatDateTimeInline(journey.exited_at) ?? (
                      <span className="text-[#5a5a58]">—</span>
                    )}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[#8c8c8a]">Criminal record at entry</dt>
                  <dd
                    className={`text-right font-medium ${
                      journey.criminal_record_at_entry ? 'text-amber-200/90' : 'text-[#a5a5a2]'
                    }`}
                  >
                    {journey.criminal_record_at_entry ? 'Yes' : 'No'}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
