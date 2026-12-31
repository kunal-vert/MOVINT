import { User } from 'lucide-react'
import { formatDateOnly } from '../formatters'
import type { TravelerDetail } from '@/types/traveler'

interface TravelerBioSectionProps {
  traveler: TravelerDetail
}

function BioCell({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] px-3.5 py-2.5">
      <dt className="text-[10.5px] font-medium tracking-[0.12em] text-[#8c8c8a] uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-[13px] font-medium text-[#ececea] tabular-nums">
        {value ? value : <span className="font-normal text-[#5a5a58]">—</span>}
      </dd>
    </div>
  )
}

/** Displays traveler biographical metadata and watch/criminal record flags. */
export default function TravelerBioSection({ traveler }: TravelerBioSectionProps) {
  const flagsLabel =
    traveler.watch_flag && traveler.criminal_record
      ? 'Watchlist · Record'
      : traveler.watch_flag
        ? 'Watchlist'
        : traveler.criminal_record
          ? 'Criminal record'
          : 'Clear'

  return (
    <section aria-labelledby="detail-bio-heading" className="grid gap-3">
      <div className="flex items-center gap-2">
        <User className="size-3.5 text-[#8c8c8a]" aria-hidden="true" />
        <h3
          id="detail-bio-heading"
          className="text-[11px] font-semibold tracking-[0.16em] text-[#a5a5a2] uppercase"
        >
          Bio
        </h3>
      </div>

      <dl className="grid grid-cols-4 gap-2.5 max-[640px]:grid-cols-2">
        <BioCell label="Date of birth" value={formatDateOnly(traveler.date_of_birth)} />
        <BioCell label="Gender" value={traveler.gender} />
        <BioCell label="Visa number" value={traveler.visa_number} />
        <BioCell label="Flags" value={flagsLabel} />
      </dl>
    </section>
  )
}
