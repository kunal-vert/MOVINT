import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/shadcn/button'
import { PER_PAGE } from './config'

export interface PaginationBarProps {
  page: number
  totalPages: number
  totalCount: number
  visibleCount: number
  loading: boolean
  buttonClassName: string
  onPrev: () => void
  onNext: () => void
}

/** Fixed pagination footer displaying visible range and Prev/Next controls. */
export default function PaginationBar({
  page,
  totalPages,
  totalCount,
  visibleCount,
  loading,
  buttonClassName,
  onPrev,
  onNext,
}: PaginationBarProps) {
  const startIndex = totalCount === 0 ? 0 : (page - 1) * PER_PAGE + 1
  const endIndex = Math.min(totalCount, (page - 1) * PER_PAGE + visibleCount)
  const canGoPrev = page > 1 && !loading
  const canGoNext = totalPages > 0 && page < totalPages && !loading

  return (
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
          onClick={onPrev}
          className={`${buttonClassName} h-8 px-3`}
        >
          <ChevronLeft className="mr-1 size-3.5" />
          Prev
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={!canGoNext}
          onClick={onNext}
          className={`${buttonClassName} h-8 px-3`}
        >
          Next
          <ChevronRight className="ml-1 size-3.5" />
        </Button>
      </div>
    </div>
  )
}
