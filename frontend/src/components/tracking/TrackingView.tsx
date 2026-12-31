import { useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, Radar, RefreshCw, Users } from 'lucide-react'
import { Badge } from '@/components/shadcn/badge'
import { Button } from '@/components/shadcn/button'
import EdenBackdrop from '../common/EdenBackdrop'
import { USE_MOCK_DATA } from './config'
import PaginationBar from './PaginationBar'
import TrackingTable from './TrackingTable'
import TravelerDetailModal from './TravelerDetailModal'
import { useTravelerList } from './useTravelerList'

/* Secondary subtle pill button matching DeploymentLogPage */
const SECONDARY_PILL_BUTTON_CLASS =
  'cursor-pointer rounded-full border border-white/12 bg-white/[0.06] text-[12px] font-medium text-[#dcdcd8] transition-all duration-200 ease-out hover:border-white/25 hover:bg-white/[0.12] hover:text-[#ececea] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:pointer-events-none disabled:opacity-40 dark:border-white/12 dark:bg-white/[0.06] dark:hover:bg-white/[0.12]'

/* Translucent glass card surface matching DeploymentLogPage */
const PANEL_SURFACE_CLASS =
  'rounded-2xl border border-white/10 bg-white/[0.03] shadow-[0_24px_70px_rgba(0,0,0,0.45)] backdrop-blur-md'

/**
 * Main traveler tracking list screen rendered at /tracking and /tracking/:passportId.
 * Keeps the list mounted while TravelerDetailModal overlays it for deep-linkable details.
 */
export default function TrackingView() {
  const navigate = useNavigate()
  const { passportId } = useParams<{ passportId?: string }>()
  const list = useTravelerList()

  const handleSelectTraveler = (selectedPassportId: string) => {
    navigate(`/tracking/${encodeURIComponent(selectedPassportId)}`)
  }

  const handleCloseModal = () => {
    navigate('/tracking')
  }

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
                  {list.totalCount} {list.totalCount === 1 ? 'traveler' : 'travelers'}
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
                  {list.totalCount}
                </span>
              </div>

              <Button
                type="button"
                variant="outline"
                disabled={list.loading}
                onClick={list.refresh}
                className={`${SECONDARY_PILL_BUTTON_CLASS} h-8 px-3.5`}
              >
                <RefreshCw className={`mr-1.5 size-3 ${list.loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>

            {list.error && (
              <div
                role="alert"
                className="m-4 flex shrink-0 items-center gap-2.5 rounded-xl border border-rose-300/25 bg-rose-500/[0.08] px-3.5 py-2.5 text-[13px] text-rose-100/90"
              >
                <AlertTriangle className="size-4 shrink-0 text-rose-300/90" />
                <span>{list.error}</span>
              </div>
            )}

            <TrackingTable
              travelers={list.travelers}
              loading={list.loading}
              onSelectTraveler={handleSelectTraveler}
            />

            <PaginationBar
              page={list.page}
              totalPages={list.totalPages}
              totalCount={list.totalCount}
              visibleCount={list.travelers.length}
              loading={list.loading}
              buttonClassName={SECONDARY_PILL_BUTTON_CLASS}
              onPrev={list.prevPage}
              onNext={list.nextPage}
            />
          </section>
        </div>
      </main>

      <TravelerDetailModal
        passportId={passportId ?? null}
        mockRecords={list.allMockRecords}
        mockLoading={list.loading}
        mockError={list.error}
        onClose={handleCloseModal}
      />
    </EdenBackdrop>
  )
}
