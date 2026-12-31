import { FileBadge2 } from 'lucide-react'
import { Badge } from '@/components/shadcn/badge'
import { formatDateTimeInline } from '../formatters'
import type { PermitDetail } from '@/types/traveler'

interface PermitsSectionProps {
  permits: PermitDetail[]
}

/** Displays permits associated with a traveler. */
export default function PermitsSection({ permits }: PermitsSectionProps) {
  return (
    <section aria-labelledby="detail-permits-heading" className="grid gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileBadge2 className="size-3.5 text-[#8c8c8a]" aria-hidden="true" />
          <h3
            id="detail-permits-heading"
            className="text-[11px] font-semibold tracking-[0.16em] text-[#a5a5a2] uppercase"
          >
            Permits
          </h3>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10.5px] font-medium text-[#8c8c8a] tabular-nums">
          {permits.length}
        </span>
      </div>

      {permits.length === 0 ? (
        <p className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-5 text-center text-[13px] text-[#6f6f6d]">
          No permits on file for this traveler.
        </p>
      ) : (
        <div className="grid gap-2.5">
          {permits.map((permit) => {
            const validFrom = formatDateTimeInline(permit.valid_from) ?? '—'
            const validTo = formatDateTimeInline(permit.valid_to) ?? '—'
            const states = Array.isArray(permit.permitted_states)
              ? permit.permitted_states.filter(Boolean)
              : []

            return (
              <article
                key={permit.id}
                className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-[13px] font-semibold tracking-[0.02em] text-[#ececea]">
                      {permit.type || 'Permit'}
                    </span>
                    <span className="text-white/20">·</span>
                    <span className="text-[12px] text-[#a5a5a2]">
                      {permit.issued_by ? `Issued by ${permit.issued_by}` : 'Issuer unspecified'}
                    </span>
                  </div>
                </div>

                <p className="mt-2 text-[12px] text-[#8c8c8a] tabular-nums">
                  Valid <span className="text-[#dcdcd8]">{validFrom}</span>
                  <span className="mx-2 text-white/25">→</span>
                  <span className="text-[#dcdcd8]">{validTo}</span>
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] text-[#8c8c8a]">Permitted states:</span>
                  {states.length > 0 ? (
                    states.map((state) => (
                      <Badge
                        key={state}
                        variant="outline"
                        className="rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-0.5 text-[10.5px] font-medium text-[#dcdcd8]"
                      >
                        {state}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-[12px] text-[#5a5a58]">—</span>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
