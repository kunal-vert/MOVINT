import { useEffect, useState } from 'react'
import { AlertTriangle, FileWarning, Loader2, ShieldAlert, Sparkles, X } from 'lucide-react'
import { Badge } from '@/components/shadcn/badge'
import { Button } from '@/components/shadcn/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/shadcn/dialog'
import { USE_MOCK_DATA, formatApiError, getApiBase } from './config'
import JourneyHistorySection from './detail/JourneyHistorySection'
import PermitsSection from './detail/PermitsSection'
import TravelerAnalysisPanel from './detail/TravelerAnalysisPanel'
import TravelerBioSection from './detail/TravelerBioSection'
import { getInitials } from '@/utils/formatters'
import type { MockTravelerRecord, TravelerDetailsResponse } from '@/types/traveler'

export interface TravelerDetailModalProps {
  /** Active passport ID from the /tracking/:passportId route, or null when closed. */
  passportId: string | null
  /** Full mock list loaded by TrackingView while USE_MOCK_DATA is enabled. */
  mockRecords: MockTravelerRecord[]
  mockLoading: boolean
  mockError: string
  onClose: () => void
}

function TravelerAvatar({ fullName, photoUrl }: { fullName: string; photoUrl: string | null }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const showImage = Boolean(photoUrl && failedUrl !== photoUrl)

  return (
    <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl border border-white/12 bg-white/[0.06] text-[14px] font-semibold tracking-[0.04em] text-[#ececea]">
      {showImage ? (
        <img
          src={photoUrl!}
          alt={fullName}
          onError={() => setFailedUrl(photoUrl)}
          className="size-full object-cover"
        />
      ) : (
        getInitials(fullName)
      )}
    </div>
  )
}

/**
 * Centered Eden-styled modal displaying full bio, journey history, and permits
 * for the selected traveler, with an expandable side-by-side analysis panel.
 * Reads embedded details from mock-travelers.json when USE_MOCK_DATA is true,
 * or calls GET /MOVINT/V2/Immigration/view/{passport_id} otherwise.
 */
export default function TravelerDetailModal({
  passportId,
  mockRecords,
  mockLoading,
  mockError,
  onClose,
}: TravelerDetailModalProps) {
  const normalizedId = passportId ? passportId.trim().toUpperCase() : null
  const isOpen = Boolean(normalizedId)

  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [liveDetails, setLiveDetails] = useState<TravelerDetailsResponse | null>(null)
  const [liveLoading, setLiveLoading] = useState(false)
  const [liveError, setLiveError] = useState('')

  useEffect(() => {
    if (normalizedId) {
      setIsAnalyzing(false)
    }
  }, [normalizedId])

  useEffect(() => {
    if (USE_MOCK_DATA || !normalizedId) {
      setLiveDetails(null)
      setLiveLoading(false)
      setLiveError('')
      return
    }

    const controller = new AbortController()

    async function loadLiveDetails() {
      setLiveLoading(true)
      setLiveError('')
      setLiveDetails(null)

      const url = `${getApiBase()}/MOVINT/V2/Immigration/view/${encodeURIComponent(normalizedId!)}`
      try {
        const response = await fetch(url, { signal: controller.signal })
        const body: unknown = await response.json().catch(() => null)
        if (response.status === 404) {
          setLiveError(`No registered traveler found for passport ID ${normalizedId}.`)
          return
        }
        if (!response.ok) {
          setLiveError(formatApiError(body, 'Failed to load traveler details.'))
          return
        }
        setLiveDetails(body as TravelerDetailsResponse)
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setLiveError('Could not connect to traveler detail service. Confirm the backend is running.')
      } finally {
        if (!controller.signal.aborted) {
          setLiveLoading(false)
        }
      }
    }

    void loadLiveDetails()
    return () => controller.abort()
  }, [normalizedId])

  const mockMatch =
    USE_MOCK_DATA && normalizedId
      ? mockRecords.find((record) => record.passport_id.toUpperCase() === normalizedId) ?? null
      : null

  const details: TravelerDetailsResponse | null = USE_MOCK_DATA
    ? mockMatch?.details ?? null
    : liveDetails

  const loading = USE_MOCK_DATA ? mockLoading && !details : liveLoading
  const error = USE_MOCK_DATA
    ? mockError ||
      (!mockLoading && normalizedId && !mockMatch?.details
        ? `No mock traveler record found for passport ID ${normalizedId}.`
        : '')
    : liveError

  const canAnalyze = Boolean(details && !loading && !error)

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      onOpenChangeComplete={(open) => {
        if (!open) setIsAnalyzing(false)
      }}
    >
      <DialogContent
        className="eden-font w-auto max-w-none overflow-visible rounded-none border-0 bg-transparent p-0 shadow-none backdrop-blur-none"
      >
        <div
          className={`flex max-h-[85dvh] flex-row items-stretch overflow-visible transition-[width] duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none max-[900px]:max-h-[90dvh] max-[900px]:flex-col max-[900px]:overflow-y-auto ${
            isAnalyzing ? 'w-[min(94vw,1176px)]' : 'w-[min(92vw,760px)]'
          }`}
        >
        {/* Left Panel: Existing Traveler Detail Card */}
        <div className="flex max-h-[85dvh] min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#0a0a0a]/92 shadow-[0_32px_90px_rgba(0,0,0,0.75)] backdrop-blur-xl max-[900px]:max-h-[65dvh] max-[900px]:shrink-0">
          {/* Fixed Modal Header */}
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-4 max-[600px]:px-4">
            <div className="flex min-w-0 items-center gap-3.5">
              {details && (
                <TravelerAvatar
                  fullName={details.traveler.full_name}
                  photoUrl={details.traveler.photo_url}
                />
              )}
              <DialogHeader className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="truncate text-[20px] font-bold tracking-tight text-[#ececea]">
                    {details?.traveler.full_name ?? normalizedId ?? 'Traveler details'}
                  </DialogTitle>
                  {details?.traveler.watch_flag && (
                    <Badge
                      variant="outline"
                      className="rounded-full border border-rose-300/25 bg-rose-500/10 px-2 py-0.5 text-[10px] font-medium tracking-[0.06em] text-rose-200/90 uppercase"
                    >
                      <ShieldAlert className="size-3" aria-hidden="true" />
                      Watch
                    </Badge>
                  )}
                  {details?.traveler.criminal_record && (
                    <Badge
                      variant="outline"
                      className="rounded-full border border-amber-300/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium tracking-[0.06em] text-amber-200/90 uppercase"
                    >
                      <FileWarning className="size-3" aria-hidden="true" />
                      Record
                    </Badge>
                  )}
                </div>
                <DialogDescription className="text-[12.5px] text-[#8c8c8a] tabular-nums">
                  {details
                    ? `${details.traveler.passport_id} · ${details.traveler.nationality}`
                    : 'Traveler profile record'}
                </DialogDescription>
              </DialogHeader>
            </div>

            <DialogClose
              aria-label="Close traveler details"
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-white/10 bg-white/[0.04] text-[#a5a5a2] transition-colors hover:border-white/25 hover:bg-white/[0.1] hover:text-[#ececea] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            >
              <X className="size-4" />
            </DialogClose>
          </div>

          {/* Scrollable Modal Body */}
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5 [scrollbar-color:rgba(255,255,255,0.16)_transparent] [scrollbar-width:thin] max-[600px]:px-4">
            {loading ? (
              <div className="flex items-center justify-center gap-2.5 py-16 text-[13px] text-[#8c8c8a]">
                <Loader2 className="size-4 animate-spin text-[#a5a5a2]" />
                Loading traveler details…
              </div>
            ) : error ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-300/25 bg-rose-500/[0.08] px-4 py-3 text-[13px] text-rose-100/90"
              >
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-rose-300/90" />
                <span>{error}</span>
              </div>
            ) : details ? (
              <div className="grid gap-6">
                <TravelerBioSection traveler={details.traveler} />
                <JourneyHistorySection journeys={details.journeys} />
                <PermitsSection permits={details.permits} />
              </div>
            ) : null}
          </div>

          {/* Fixed Modal Footer */}
          <DialogFooter className="h-[57px] shrink-0 justify-between border-t border-white/[0.08] px-6 max-[600px]:px-4">
            <div>
              {USE_MOCK_DATA && (
                <Badge
                  variant="outline"
                  className="rounded-full border border-amber-300/25 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.1em] text-amber-200/90 uppercase"
                >
                  Mock data
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={!canAnalyze}
                aria-label={isAnalyzing ? 'Hide threat analysis' : 'Analyze traveler'}
                aria-pressed={isAnalyzing}
                title={isAnalyzing ? 'Hide threat analysis' : 'Analyze traveler'}
                onClick={() => setIsAnalyzing((current) => !current)}
                className={`size-8 cursor-pointer rounded-full border p-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:pointer-events-none disabled:opacity-40 ${
                  isAnalyzing
                    ? 'border-white/35 bg-white/[0.16] text-white hover:bg-white/[0.2] dark:border-white/35 dark:bg-white/[0.16]'
                    : 'border-white/12 bg-white/[0.06] text-[#dcdcd8] hover:border-white/25 hover:bg-white/[0.12] hover:text-[#ececea] dark:border-white/12 dark:bg-white/[0.06] dark:hover:bg-white/[0.12]'
                }`}
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="h-8 cursor-pointer rounded-full border border-white/12 bg-white/[0.06] px-4 text-[12px] font-medium text-[#dcdcd8] transition-colors hover:border-white/25 hover:bg-white/[0.12] hover:text-[#ececea] dark:border-white/12 dark:bg-white/[0.06] dark:hover:bg-white/[0.12]"
              >
                Close
              </Button>
            </div>
          </DialogFooter>
        </div>

        {/* Right Panel: Animated Slide-In Threat Analysis Placeholder */}
        <div
          inert={!isAnalyzing}
          aria-hidden={!isAnalyzing}
          className={`shrink-0 overflow-hidden rounded-2xl transition-[width,max-height,margin,opacity] duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            isAnalyzing
              ? 'pointer-events-auto opacity-100 min-[901px]:ml-4 min-[901px]:w-[400px] max-[900px]:mt-3 max-[900px]:max-h-[420px] max-[900px]:w-full'
              : 'pointer-events-none opacity-0 min-[901px]:ml-0 min-[901px]:w-0 max-[900px]:mt-0 max-[900px]:max-h-0 max-[900px]:w-full'
          }`}
        >
          <TravelerAnalysisPanel
            passportId={details?.traveler.passport_id ?? normalizedId}
            travelerName={details?.traveler.full_name}
            onClose={() => setIsAnalyzing(false)}
            className={`transition-[transform,opacity] duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none min-[901px]:w-[400px] max-[900px]:w-full ${
              isAnalyzing ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'
            }`}
          />
        </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
