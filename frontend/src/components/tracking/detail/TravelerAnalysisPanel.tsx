import { Sparkles, X } from 'lucide-react'
import { Badge } from '@/components/shadcn/badge'

export interface TravelerAnalysisPanelProps {
  passportId: string | null
  travelerName?: string | null
  onClose: () => void
  className?: string
}

/**
 * Placeholder right-hand panel revealed when the user clicks the Analyze icon
 * in TravelerDetailModal. Contains static placeholder content only — no LLM call yet.
 */
export default function TravelerAnalysisPanel({
  passportId,
  travelerName,
  onClose,
  className = '',
}: TravelerAnalysisPanelProps) {
  return (
    <aside
      aria-label="Threat analysis"
      className={`flex h-full max-h-[85dvh] flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#0a0a0a]/92 text-[#ececea] shadow-[0_32px_90px_rgba(0,0,0,0.75)] backdrop-blur-xl max-[900px]:max-h-[420px] ${className}`.trim()}
    >
      {/* Fixed Panel Header */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/12 bg-white/[0.05] text-[#ececea]">
            <Sparkles className="size-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-[15px] font-semibold tracking-tight text-[#ececea]">
              Threat analysis
            </h3>
            <p className="truncate text-[11.5px] text-[#8c8c8a] tabular-nums">
              {passportId ?? 'No traveler selected'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close threat analysis panel"
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-white/10 bg-white/[0.04] text-[#a5a5a2] transition-colors hover:border-white/25 hover:bg-white/[0.1] hover:text-[#ececea] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Placeholder Body */}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-10 text-center">
        <div className="grid size-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-[#a5a5a2]">
          <Sparkles className="size-5" aria-hidden="true" />
        </div>
        <h4 className="mt-4 text-[15px] font-semibold tracking-tight text-[#ececea]">
          Threat analysis — coming soon
        </h4>
        <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-[#8c8c8a]">
          AI-assisted risk assessment for{' '}
          <span className="font-medium text-[#dcdcd8]">
            {travelerName || passportId || 'this traveler'}
          </span>{' '}
          will appear here once the analysis endpoint is connected.
        </p>
      </div>

      {/* Fixed Footer matching the left panel's bottom edge */}
      <div className="flex h-[57px] shrink-0 items-center justify-between border-t border-white/[0.08] px-5">
        <Badge
          variant="outline"
          className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-medium tracking-[0.1em] text-[#8c8c8a] uppercase"
        >
          Placeholder
        </Badge>
      </div>
    </aside>
  )
}
