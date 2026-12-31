function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

/** Local YYYY-MM-DD value suitable for date inputs and display. */
export function toLocalDateInputValue(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

/** Local HH:mm value suitable for time inputs and display. */
export function toLocalTimeInputValue(date: Date = new Date()): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`
}

/** Local YYYY-MM-DDTHH:mm value for `<input type="datetime-local">` (no UTC offset). */
export function toLocalDateTimeInputValue(date: Date = new Date()): string {
  return `${toLocalDateInputValue(date)}T${toLocalTimeInputValue(date)}`
}

/** Actual UTC clock string formatted as HH:mm:ss UTC. */
export function formatUtcClock(date: Date): string {
  return `${date.toISOString().slice(11, 19)} UTC`
}

/** Split an ISO timestamp into local YYYY-MM-DD and HH:mm parts. */
export function formatDateTimeParts(
  iso: string | null | undefined,
): { date: string; time: string } | null {
  if (!iso) return null
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) {
    return { date: iso, time: '' }
  }
  return {
    date: toLocalDateInputValue(parsed),
    time: toLocalTimeInputValue(parsed),
  }
}

/** Format an ISO timestamp inline as local "YYYY-MM-DD HH:mm" or "YYYY-MM-DD". */
export function formatDateTimeInline(iso: string | null | undefined): string | null {
  const parts = formatDateTimeParts(iso)
  if (!parts) return null
  return parts.time ? `${parts.date} ${parts.time}` : parts.date
}

/** Format an ISO timestamp or date string as local YYYY-MM-DD, falling back to raw input. */
export function formatDateOnly(iso: string | null | undefined): string | null {
  if (!iso) return null
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) {
    return iso
  }
  return toLocalDateInputValue(parsed)
}

/** Construct a local Date from YYYY-MM-DD and HH:mm strings, or null if either is missing. */
export function localDateTime(date: string, time: string): Date | null {
  if (!date || !time) return null
  const [year, month, day] = date.split('-').map(Number)
  const [hours, minutes] = time.split(':').map(Number)
  return new Date(year, month - 1, day, hours, minutes)
}

/** Construct a local Date from YYYY-MM-DD and HH:mm strings and serialize to ISO. */
export function toIsoDateTime(date: string, time: string): string {
  const [year, month, day] = date.split('-').map(Number)
  const [hours, minutes] = time.split(':').map(Number)
  return new Date(year, month - 1, day, hours, minutes).toISOString()
}

/** Parse YYYY-MM-DD at local noon (hour = 12) to avoid DST/midnight rollback in pickers. */
export function asLocalDate(value: string): Date | undefined {
  if (!value) return undefined
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day, 12)
}
