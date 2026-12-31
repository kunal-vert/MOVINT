import type { JourneyStatus } from '@/types/common'

export const STATUS_BADGE_CLASSES: Record<JourneyStatus, string> = {
  ACTIVE: 'border-emerald-300/20 bg-emerald-500/[0.08] text-emerald-200/90',
  FLAGGED: 'border-rose-300/25 bg-rose-500/10 text-rose-200/90',
  OVERDUE: 'border-amber-300/25 bg-amber-500/10 text-amber-200/90',
  COMPLETED: 'border-white/15 bg-white/[0.07] text-[#a5a5a2]',
}

export function formatDateTimeParts(
  iso: string | null | undefined,
): { date: string; time: string } | null {
  if (!iso) return null
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) {
    return { date: iso, time: '' }
  }
  const pad = (value: number) => String(value).padStart(2, '0')
  return {
    date: `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`,
    time: `${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`,
  }
}

export function formatDateTimeInline(iso: string | null | undefined): string | null {
  const parts = formatDateTimeParts(iso)
  if (!parts) return null
  return parts.time ? `${parts.date} ${parts.time}` : parts.date
}

export function formatDateOnly(iso: string | null | undefined): string | null {
  if (!iso) return null
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) {
    return iso
  }
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`
}

export function riskScoreClassName(score: number): string {
  if (score >= 70) return 'text-rose-200/90'
  if (score >= 40) return 'text-amber-200/90'
  return 'text-[#dcdcd8]'
}

export function getInitials(fullName: string): string {
  const words = fullName.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase()
}
