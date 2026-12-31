import { ArrowLeft, UserRound } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import EdenBackdrop from '../common/EdenBackdrop'

/**
 * Placeholder screen for /tracking/:passportId confirming row-to-detail routing.
 * Intentionally contains no API fetches or full traveler detail UI yet.
 */
export default function TravelerDetailPlaceholder() {
  const { passportId } = useParams<{ passportId: string }>()

  return (
    <EdenBackdrop>
      <main className="w-full flex-1 px-1 pb-14 pt-6 max-[600px]:px-0 max-[600px]:pt-4">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
          <div>
            <Link
              to="/tracking"
              className="inline-flex items-center gap-2 text-[12px] font-medium tracking-[0.12em] text-[#a5a5a2] uppercase no-underline transition-colors hover:text-[#ececea]"
            >
              <ArrowLeft className="size-3.5" />
              Back to Tracking
            </Link>
          </div>

          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 shadow-[0_24px_70px_rgba(0,0,0,0.45)] backdrop-blur-md max-[600px]:p-5">
            <div className="flex items-center gap-4">
              <div className="grid size-13 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/[0.05] text-[#ececea]">
                <UserRound className="size-6" />
              </div>
              <div>
                <p className="mb-1 text-[11px] font-medium tracking-[0.16em] text-[#8c8c8a] uppercase">
                  Traveler detail placeholder
                </p>
                <h1 className="text-[28px] leading-tight font-bold tracking-tight text-[#ececea] tabular-nums max-[600px]:text-[22px]">
                  {passportId || 'Unknown passport ID'}
                </h1>
              </div>
            </div>

            <p className="mt-5 text-[14px] text-[#8c8c8a]">
              Detail route active for passport ID{' '}
              <span className="font-semibold text-[#dcdcd8] tabular-nums">
                {passportId || '—'}
              </span>
              . Full traveler details are not implemented yet.
            </p>
          </section>
        </div>
      </main>
    </EdenBackdrop>
  )
}
