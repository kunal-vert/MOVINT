import type { FormEvent } from 'react'
import {
  AlertTriangle,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  X,
} from 'lucide-react'
import { Badge } from '@/components/shadcn/badge'
import { Button } from '@/components/shadcn/button'
import { Input } from '@/components/shadcn/input'
import type { DeploymentLogEntry } from '@/types/deployment'
import { formatDateTimeParts } from '@/utils/date'
import { PANEL_SURFACE_CLASS, SECONDARY_PILL_BUTTON_CLASS } from './styles'

export interface DeploymentLogTableProps {
  title: string
  entries: DeploymentLogEntry[]
  totalCount: number
  loadingEntries: boolean
  entriesError: string
  filterInput: string
  appliedFilter: string
  onFilterInputChange: (value: string) => void
  onFilterSubmit: (event: FormEvent<HTMLFormElement>) => void
  onClearFilter: () => void
  onRefresh: () => void
}

export default function DeploymentLogTable({
  title,
  entries,
  totalCount,
  loadingEntries,
  entriesError,
  filterInput,
  appliedFilter,
  onFilterInputChange,
  onFilterSubmit,
  onClearFilter,
  onRefresh,
}: DeploymentLogTableProps) {
  return (
    <section
      aria-labelledby="entries-ledger-heading"
      className={`${PANEL_SURFACE_CLASS} overflow-hidden`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-6 py-4 max-[600px]:px-4">
        <div className="flex items-center gap-2.5">
          <MapPin className="size-4 text-[#a5a5a2]" aria-hidden="true" />
          <h2
            id="entries-ledger-heading"
            className="text-[16px] font-semibold tracking-tight text-[#ececea]"
          >
            Logged entries — {title}
          </h2>
          <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-[#a5a5a2] tabular-nums">
            {totalCount}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form onSubmit={onFilterSubmit} className="flex items-center gap-1.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-[#6f6f6d]"
                aria-hidden="true"
              />
              <Input
                type="text"
                aria-label="Filter entries by passport ID"
                placeholder="Filter passport ID"
                value={filterInput}
                onChange={(e) => onFilterInputChange(e.target.value.toUpperCase())}
                className="h-8 w-44 rounded-full border-white/12 bg-black/35 pl-8 text-[12px] text-[#e9e9e6] uppercase placeholder:normal-case placeholder:text-[#5a5a58] transition-colors focus-visible:border-white/35 focus-visible:ring-1 focus-visible:ring-white/25 dark:border-white/12 dark:bg-black/35"
              />
            </div>
            <Button
              type="submit"
              variant="outline"
              className={`${SECONDARY_PILL_BUTTON_CLASS} h-8 px-3.5`}
            >
              Filter
            </Button>
            {appliedFilter && (
              <Button
                type="button"
                variant="ghost"
                onClick={onClearFilter}
                aria-label="Clear passport filter"
                className="h-8 cursor-pointer rounded-full px-2 text-[#8c8c8a] hover:bg-white/10 hover:text-[#ececea]"
              >
                <X className="size-3.5" />
              </Button>
            )}
          </form>

          <Button
            type="button"
            variant="outline"
            disabled={loadingEntries}
            onClick={onRefresh}
            className={`${SECONDARY_PILL_BUTTON_CLASS} h-8 px-3.5`}
          >
            <RefreshCw className={`mr-1.5 size-3 ${loadingEntries ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {entriesError && (
        <div
          role="alert"
          className="m-5 flex items-center gap-2.5 rounded-xl border border-rose-300/25 bg-rose-500/[0.08] px-3.5 py-2.5 text-[13px] text-rose-100/90"
        >
          <AlertTriangle className="size-4 shrink-0 text-rose-300/90" />
          <span>{entriesError}</span>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-white/[0.08] bg-white/[0.02]">
              <th className="px-5 py-3 text-[11.5px] font-medium text-[#8c8c8a]">
                Timestamp
              </th>
              <th className="px-5 py-3 text-[11.5px] font-medium text-[#8c8c8a]">
                Passport / subject
              </th>
              <th className="px-5 py-3 text-[11.5px] font-medium text-[#8c8c8a]">
                Location
              </th>
              <th className="px-5 py-3 text-[11.5px] font-medium text-[#8c8c8a]">
                Notes
              </th>
            </tr>
          </thead>
          <tbody>
            {loadingEntries && entries.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-[13px] text-[#8c8c8a]">
                  <Loader2 className="mr-2 inline size-4 animate-spin text-[#a5a5a2]" />
                  Loading {title.toLowerCase()} log entries…
                </td>
              </tr>
            ) : entries.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-[13px] text-[#6f6f6d]">
                  {appliedFilter
                    ? `No ${title.toLowerCase()} entries matching passport ${appliedFilter}.`
                    : `No entries recorded for ${title.toLowerCase()} yet.`}
                </td>
              </tr>
            ) : (
              entries.map((entry) => {
                const ts = formatDateTimeParts(entry.timestamp) ?? {
                  date: entry.timestamp,
                  time: '',
                }
                return (
                  <tr
                    key={entry.id}
                    className="border-b border-white/[0.06] transition-colors last:border-b-0 hover:bg-white/[0.03]"
                  >
                    <td className="whitespace-nowrap px-5 py-3.5 align-top text-[12.5px] text-[#dcdcd8] tabular-nums">
                      <div>{ts.date}</div>
                      {ts.time && (
                        <div className="mt-0.5 text-[11px] text-[#8c8c8a]">{ts.time}</div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 align-top">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[13px] font-semibold tracking-[0.02em] text-[#ececea]">
                          {entry.passport_id}
                        </span>
                        {entry.watch_flag && (
                          <Badge className="rounded-full border border-rose-300/25 bg-rose-500/10 px-2 py-0.5 text-[10px] font-medium tracking-[0.06em] text-rose-200/90 uppercase">
                            Watch
                          </Badge>
                        )}
                        {entry.journey_status && entry.journey_status !== 'ACTIVE' && (
                          <Badge className="rounded-full border border-white/15 bg-white/[0.07] px-2 py-0.5 text-[10px] font-medium tracking-[0.06em] text-[#cfcfcc] uppercase">
                            {entry.journey_status}
                          </Badge>
                        )}
                      </div>
                      <div className="mt-0.5 text-[12px] text-[#8c8c8a]">
                        {entry.traveler_name} · {entry.nationality}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 align-top">
                      <div className="text-[13px] text-[#ececea]">
                        {entry.location_name}
                      </div>
                    </td>
                    <td className="max-w-sm px-5 py-3.5 align-top text-[12.5px] leading-relaxed text-[#a5a5a2]">
                      {entry.notes ? entry.notes : <span className="text-[#5a5a58]">—</span>}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
