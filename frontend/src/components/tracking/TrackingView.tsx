import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Radar,
  RefreshCw,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/shadcn/badge'
import { Button } from '@/components/shadcn/button'
import EdenBackdrop from '../common/EdenBackdrop'
import TrackingTable from './TrackingTable'
import type { TravelerListResponse, TravelerSummary } from './types'

// TEMP: Set to false to switch back to live GET /MOVINT/V2/Immigration/view calls.
const USE_MOCK_DATA = true
const MOCK_DATA_URL = '/mock-travelers.json'
const PER_PAGE = 10

/* Secondary subtle pill button matching DeploymentLogPage */
const SECONDARY_PILL_BUTTON_CLASS =
  'cursor-pointer rounded-full border border-white/12 bg-white/[0.06] text-[12px] font-medium text-[#dcdcd8] transition-all duration-200 ease-out hover:border-white/25 hover:bg-white/[0.12] hover:text-[#ececea] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:pointer-events-none disabled:opacity-40 dark:border-white/12 dark:bg-white/[0.06] dark:hover:bg-white/[0.12]'

/* Translucent glass card surface matching DeploymentLogPage */
const PANEL_SURFACE_CLASS =
  'rounded-2xl border border-white/10 bg-white/[0.03] shadow-[0_24px_70px_rgba(0,0,0,0.45)] backdrop-blur-md'

function getApiBase(): string {
  const configuredApiBase = import.meta.env.VITE_API_BASE_URL
  return (configuredApiBase || (import.meta.env.DEV ? '/api' : '')).replace(/\/$/, '')
}

function formatApiError(payload: unknown, fallback: string): string {
  if (typeof payload === 'object' && payload !== null && 'detail' in payload) {
    const detail = payload.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) {
      return detail
        .map((issue) => {
          if (typeof issue !== 'object' || issue === null) return String(issue)
          const field = Array.isArray(issue.loc) ? issue.loc.slice(1).join('.') : ''
          return `${field ? `${field}: ` : ''}${String(issue.msg ?? 'Invalid value')}`
        })
        .join(' ')
    }
  }
  return fallback
}

/**
 * Main traveler tracking list screen rendered at /tracking.
 * Fetches paginated traveler summaries from GET /MOVINT/V2/Immigration/view
 * (temporarily bypassed by USE_MOCK_DATA for visual testing).
 */
export default function TrackingView() {
  const navigate = useNavigate()

  const [travelers, setTravelers] = useState<TravelerSummary[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshTick, setRefreshTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadTravelers() {
      setLoading(true)
      setError('')

      const params = new URLSearchParams({
        page: String(page),
        per_page: String(PER_PAGE),
      })
      const liveUrl = `${getApiBase()}/MOVINT/V2/Immigration/view?${params.toString()}`
      const url = USE_MOCK_DATA ? MOCK_DATA_URL : liveUrl

      try {
        const response = await fetch(url, { signal: controller.signal })
        const body: unknown = await response.json().catch(() => null)
        if (!response.ok) {
          setError(
            USE_MOCK_DATA
              ? 'Failed to load mock traveler dataset.'
              : formatApiError(body, 'Failed to load tracked travelers.'),
          )
          setTravelers([])
          setTotalCount(0)
          setTotalPages(0)
          return
        }

        const data = body as Partial<TravelerListResponse> | null
        const rawRows = Array.isArray(data?.travelers) ? data.travelers : []

        const count = USE_MOCK_DATA
          ? rawRows.length
          : typeof data?.total_count === 'number'
            ? data.total_count
            : 0
        const pages = USE_MOCK_DATA
          ? Math.ceil(count / PER_PAGE)
          : typeof data?.pages === 'number'
            ? data.pages
            : 0

        if (pages > 0 && page > pages) {
          setPage(pages)
          return
        }

        const rows = USE_MOCK_DATA
          ? rawRows.slice((page - 1) * PER_PAGE, page * PER_PAGE)
          : rawRows

        setTravelers(rows)
        setTotalCount(count)
        setTotalPages(pages)
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setError(
          USE_MOCK_DATA
            ? 'Could not load /mock-travelers.json.'
            : 'Could not connect to traveler tracking service. Confirm the backend is running.',
        )
        setTravelers([])
        setTotalCount(0)
        setTotalPages(0)
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void loadTravelers()
    return () => controller.abort()
  }, [page, refreshTick])

  const handleSelectTraveler = (passportId: string) => {
    navigate(`/tracking/${encodeURIComponent(passportId)}`)
  }

  const startIndex = totalCount === 0 ? 0 : (page - 1) * PER_PAGE + 1
  const endIndex = Math.min(totalCount, (page - 1) * PER_PAGE + travelers.length)
  const canGoPrev = page > 1 && !loading
  const canGoNext = totalPages > 0 && page < totalPages && !loading

  return (
    <EdenBackdrop>
      <main className="w-full flex-1 px-1 pb-6 pt-5 max-[600px]:px-0 max-[600px]:pt-4">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
          {/* Compact Page Header */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-3.5">
              <div className="grid size-11 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/[0.05] text-[#ececea] backdrop-blur-sm">
                <Radar className="size-5" />
              </div>
              <h1 className="text-[26px] leading-tight font-bold tracking-tight text-[#ececea] max-[600px]:text-[22px]">
                Tracking
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {USE_MOCK_DATA && (
                <Badge
                  variant="outline"
                  className="rounded-full border border-amber-300/25 bg-amber-500/10 px-2.5 py-1 text-[10px] font-medium tracking-[0.1em] text-amber-200/90 uppercase"
                >
                  Mock data
                </Badge>
              )}
              <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 backdrop-blur-sm">
                <span
                  className="eden-status-dot inline-block size-1.5 rounded-full"
                  aria-hidden="true"
                />
                <span className="text-[11px] font-medium tracking-[0.12em] text-[#a5a5a2] uppercase tabular-nums">
                  {USE_MOCK_DATA ? '' : 'Live feed · '}
                  {totalCount} {totalCount === 1 ? 'traveler' : 'travelers'}
                </span>
              </div>
            </div>
          </header>

          {/* Travelers Ledger Panel (fixed header & footer, scrollable body) */}
          <section
            aria-labelledby="tracking-list-heading"
            className={`${PANEL_SURFACE_CLASS} flex flex-col overflow-hidden`}
          >
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-6 py-3.5 max-[600px]:px-4">
              <div className="flex items-center gap-2.5">
                <Users className="size-4 text-[#a5a5a2]" aria-hidden="true" />
                <h2
                  id="tracking-list-heading"
                  className="text-[15.5px] font-semibold tracking-tight text-[#ececea]"
                >
                  Tracked travelers
                </h2>
                <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-[#a5a5a2] tabular-nums">
                  {totalCount}
                </span>
              </div>

              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => setRefreshTick((tick) => tick + 1)}
                className={`${SECONDARY_PILL_BUTTON_CLASS} h-8 px-3.5`}
              >
                <RefreshCw className={`mr-1.5 size-3 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>

            {error && (
              <div
                role="alert"
                className="m-4 flex shrink-0 items-center gap-2.5 rounded-xl border border-rose-300/25 bg-rose-500/[0.08] px-3.5 py-2.5 text-[13px] text-rose-100/90"
              >
                <AlertTriangle className="size-4 shrink-0 text-rose-300/90" />
                <span>{error}</span>
              </div>
            )}

            <TrackingTable
              travelers={travelers}
              loading={loading}
              onSelectTraveler={handleSelectTraveler}
            />

            {/* Fixed Pagination Footer */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] px-6 py-3 max-[600px]:px-4">
              <p className="text-[12px] text-[#8c8c8a] tabular-nums">
                {totalCount === 0
                  ? 'Showing 0 travelers'
                  : `Showing ${startIndex}–${endIndex} of ${totalCount} ${totalCount === 1 ? 'traveler' : 'travelers'}`}
              </p>

              <div className="flex items-center gap-2">
                <span className="mr-1 text-[12px] text-[#a5a5a2] tabular-nums">
                  Page {totalPages === 0 ? 0 : page} of {totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  disabled={!canGoPrev}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  className={`${SECONDARY_PILL_BUTTON_CLASS} h-8 px-3`}
                >
                  <ChevronLeft className="mr-1 size-3.5" />
                  Prev
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={!canGoNext}
                  onClick={() => setPage((current) => current + 1)}
                  className={`${SECONDARY_PILL_BUTTON_CLASS} h-8 px-3`}
                >
                  Next
                  <ChevronRight className="ml-1 size-3.5" />
                </Button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </EdenBackdrop>
  )
}
