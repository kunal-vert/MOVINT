import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  ShieldAlert,
  Terminal,
  X,
} from 'lucide-react'
import { Badge } from '@/components/shadcn/badge'
import { Button } from '@/components/shadcn/button'
import { Input } from '@/components/shadcn/input'
import { Label } from '@/components/shadcn/label'
import { Textarea } from '@/components/shadcn/textarea'

export type DeploymentCheckpointType =
  | 'POLICE_POST'
  | 'HOTEL'
  | 'RAILWAY'
  | 'TOLL'
  | 'BORDER_POST'

export interface DeploymentLogPageProps {
  /** Backend CheckpointType enum value sent on POST and used to filter GET. */
  deploymentType: DeploymentCheckpointType
  /** Display heading, e.g. "CHECKPOST". */
  title: string
  /** Classification strip label, e.g. "CHECKPOST". */
  bannerLabel: string
  /** Short tactical sector tag displayed alongside the title. */
  sectorCode: string
  /** Subtle subtitle describing the log terminal. */
  subtitle: string
  /** Lucide icon element rendered inside the tactical header badge. */
  icon: ReactNode
}

interface VerifiedTraveler {
  passportId: string
  fullName: string
  nationality: string
  watchFlag: boolean
  journeyStatus: string | null
}

type VerificationState =
  | { status: 'idle' }
  | { status: 'checking'; passportId: string }
  | { status: 'verified'; traveler: VerifiedTraveler }
  | { status: 'not_found'; passportId: string; message: string }
  | { status: 'error'; passportId: string; message: string }

interface DeploymentLogEntry {
  id: string
  passport_id: string
  traveler_name: string
  nationality: string
  watch_flag: boolean
  journey_id: string
  journey_status: string
  checkpoint_id: string
  deployment_type: DeploymentCheckpointType
  location_name: string
  lat: number | null
  lng: number | null
  timestamp: string
  status: string
  notes: string | null
  delay_minutes: number
  risk_score_snapshot: number | null
}

interface DeploymentLogListResponse {
  total_count: number
  events: DeploymentLogEntry[]
}

interface FormValues {
  passportId: string
  locationName: string
  lat: string
  lng: string
  timestamp: string
  notes: string
}

const TERMINAL_INPUT_CLASS =
  'tactical-mono h-10 rounded-sm border-[#2e3328] bg-[#070807] text-[13px] text-[#ecece6] placeholder:text-[#555a4c] focus-visible:border-[#dc2626] focus-visible:ring-1 focus-visible:ring-[#dc2626]/45 focus-visible:shadow-[0_0_12px_rgba(220,38,38,0.18)] [color-scheme:dark] dark:border-[#2e3328] dark:bg-[#070807]'

function getApiBase(): string {
  const configuredApiBase = import.meta.env.VITE_API_BASE_URL
  return (configuredApiBase || (import.meta.env.DEV ? '/api' : '')).replace(/\/$/, '')
}

function toLocalDateTimeInputValue(date: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function createInitialForm(): FormValues {
  return {
    passportId: '',
    locationName: '',
    lat: '',
    lng: '',
    timestamp: toLocalDateTimeInputValue(),
    notes: '',
  }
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

function formatUtcClock(date: Date): string {
  return `${date.toISOString().slice(11, 19)} UTC`
}

function formatEntryTimestamp(iso: string): { date: string; time: string } {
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

function formatCoord(value: number | null): string {
  if (value === null || Number.isNaN(value)) return '—'
  return value.toFixed(5)
}

function CornerBrackets({ tone = 'olive' }: { tone?: 'olive' | 'red' }) {
  const color = tone === 'red' ? 'border-[#dc2626]/65' : 'border-[#8f966c]/50'
  return (
    <>
      <span aria-hidden="true" className={`pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 border-t border-l ${color}`} />
      <span aria-hidden="true" className={`pointer-events-none absolute top-0 right-0 h-2.5 w-2.5 border-t border-r ${color}`} />
      <span aria-hidden="true" className={`pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l ${color}`} />
      <span aria-hidden="true" className={`pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r ${color}`} />
    </>
  )
}

function FieldLabel({
  htmlFor,
  children,
  required = false,
}: {
  htmlFor: string
  children: ReactNode
  required?: boolean
}) {
  return (
    <Label
      htmlFor={htmlFor}
      className="tactical-small-caps text-[12px] font-semibold text-[#a8ae88]"
    >
      {children}
      {required && (
        <span className="ml-0.5 text-[#ef4444]" aria-hidden="true">
          *
        </span>
      )}
    </Label>
  )
}

/**
 * Shared tactical log-entry page rendered by Checkpost, Hotel, Railway, Toll, and Border.
 */
export default function DeploymentLogPage({
  deploymentType,
  title,
  bannerLabel,
  sectorCode,
  subtitle,
  icon,
}: DeploymentLogPageProps) {
  const [form, setForm] = useState<FormValues>(createInitialForm)
  const [verification, setVerification] = useState<VerificationState>({ status: 'idle' })
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')

  const [entries, setEntries] = useState<DeploymentLogEntry[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [loadingEntries, setLoadingEntries] = useState(true)
  const [entriesError, setEntriesError] = useState('')

  const [filterInput, setFilterInput] = useState('')
  const [appliedFilter, setAppliedFilter] = useState('')

  const [utcClock, setUtcClock] = useState(() => formatUtcClock(new Date()))

  useEffect(() => {
    const timer = window.setInterval(() => {
      setUtcClock(formatUtcClock(new Date()))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
    setFormError('')
    setFormSuccess('')
    if (key === 'passportId') {
      setVerification({ status: 'idle' })
    }
  }

  const verifyPassport = useCallback(async (rawPassportId: string): Promise<VerifiedTraveler | null> => {
    const normalizedId = rawPassportId.trim().toUpperCase()
    if (!normalizedId) {
      setVerification({ status: 'idle' })
      return null
    }

    setVerification({ status: 'checking', passportId: normalizedId })
    const lookupUrl = `${getApiBase()}/MOVINT/V2/Immigration/view/${encodeURIComponent(normalizedId)}`

    try {
      const response = await fetch(lookupUrl)
      const body: unknown = await response.json().catch(() => null)

      if (response.status === 404) {
        setVerification({
          status: 'not_found',
          passportId: normalizedId,
          message: `No registered traveler found for passport ID ${normalizedId}.`,
        })
        return null
      }

      if (!response.ok) {
        setVerification({
          status: 'error',
          passportId: normalizedId,
          message: formatApiError(body, 'Unable to verify passport ID.'),
        })
        return null
      }

      if (
        typeof body !== 'object' ||
        body === null ||
        !('traveler' in body) ||
        typeof body.traveler !== 'object' ||
        body.traveler === null
      ) {
        setVerification({
          status: 'error',
          passportId: normalizedId,
          message: 'Unexpected response from traveler verification service.',
        })
        return null
      }

      const travelerData = body.traveler as Record<string, unknown>
      const journeysData =
        'journeys' in body && Array.isArray(body.journeys) ? (body.journeys as Record<string, unknown>[]) : []

      const verified: VerifiedTraveler = {
        passportId: String(travelerData.passport_id ?? normalizedId),
        fullName: String(travelerData.full_name ?? 'Unknown'),
        nationality: String(travelerData.nationality ?? 'Unknown'),
        watchFlag: Boolean(travelerData.watch_flag),
        journeyStatus: journeysData[0]?.status ? String(journeysData[0].status) : null,
      }

      setVerification({ status: 'verified', traveler: verified })
      return verified
    } catch {
      setVerification({
        status: 'error',
        passportId: normalizedId,
        message: 'Could not reach traveler verification API. Confirm the backend is running.',
      })
      return null
    }
  }, [])

  const fetchEntries = useCallback(
    async (passportFilter: string, signal?: AbortSignal) => {
      setLoadingEntries(true)
      setEntriesError('')

      const params = new URLSearchParams({ checkpoint_type: deploymentType })
      const cleanedFilter = passportFilter.trim().toUpperCase()
      if (cleanedFilter) {
        params.set('passport_id', cleanedFilter)
      }

      const url = `${getApiBase()}/MOVINT/V2/CheckpointEvents?${params.toString()}`
      try {
        const response = await fetch(url, { signal })
        const body: unknown = await response.json().catch(() => null)
        if (!response.ok) {
          setEntriesError(formatApiError(body, 'Failed to load checkpoint log entries.'))
          setEntries([])
          setTotalCount(0)
          return
        }
        const data = body as DeploymentLogListResponse
        setEntries(Array.isArray(data.events) ? data.events : [])
        setTotalCount(typeof data.total_count === 'number' ? data.total_count : 0)
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setEntriesError('Could not connect to checkpoint log service. Confirm the backend is running.')
        setEntries([])
        setTotalCount(0)
      } finally {
        if (!signal?.aborted) {
          setLoadingEntries(false)
        }
      }
    },
    [deploymentType],
  )

  useEffect(() => {
    const controller = new AbortController()
    void fetchEntries(appliedFilter, controller.signal)
    return () => controller.abort()
  }, [appliedFilter, fetchEntries])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    setFormSuccess('')

    const normalizedPassport = form.passportId.trim().toUpperCase()
    if (!normalizedPassport) {
      setFormError('Passport / ID number is required.')
      return
    }

    const locationName = form.locationName.trim()
    if (!locationName) {
      setFormError('Location name is required.')
      return
    }
    if (locationName.length > 50) {
      setFormError('Location name must be 50 characters or fewer.')
      return
    }

    const parsedLat = Number(form.lat)
    const parsedLng = Number(form.lng)
    if (form.lat.trim() === '' || Number.isNaN(parsedLat) || parsedLat < -90 || parsedLat > 90) {
      setFormError('Latitude must be a valid number between -90 and 90.')
      return
    }
    if (form.lng.trim() === '' || Number.isNaN(parsedLng) || parsedLng < -180 || parsedLng > 180) {
      setFormError('Longitude must be a valid number between -180 and 180.')
      return
    }

    const parsedTimestamp = form.timestamp ? new Date(form.timestamp) : null
    if (!parsedTimestamp || Number.isNaN(parsedTimestamp.getTime())) {
      setFormError('Enter a valid timestamp.')
      return
    }

    let verifiedTraveler =
      verification.status === 'verified' && verification.traveler.passportId === normalizedPassport
        ? verification.traveler
        : null

    if (!verifiedTraveler) {
      verifiedTraveler = await verifyPassport(normalizedPassport)
    }

    if (!verifiedTraveler) {
      setFormError(
        `Submission blocked: passport ID ${normalizedPassport} could not be verified against registered travelers.`,
      )
      return
    }

    const payload = {
      passport_id: verifiedTraveler.passportId,
      location_name: locationName,
      lat: parsedLat,
      lng: parsedLng,
      timestamp: parsedTimestamp.toISOString(),
      notes: form.notes.trim() || null,
      deployment_type: deploymentType,
    }

    setSubmitting(true)
    try {
      const response = await fetch(`${getApiBase()}/MOVINT/V2/CheckpointEvents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const body: unknown = await response.json().catch(() => null)
      if (!response.ok) {
        setFormError(formatApiError(body, 'Failed to record deployment log entry.'))
        return
      }

      const hiddenByFilter =
        appliedFilter.trim() !== '' && appliedFilter.trim().toUpperCase() !== verifiedTraveler.passportId
      setFormSuccess(
        hiddenByFilter
          ? `Entry logged for ${verifiedTraveler.passportId} at ${locationName}. Clear the active passport filter to view it in the ledger.`
          : `Entry logged for ${verifiedTraveler.passportId} at ${locationName}.`,
      )
      setForm(createInitialForm())
      setVerification({ status: 'idle' })
      void fetchEntries(appliedFilter)
    } catch {
      setFormError('Could not connect to checkpoint log service. Confirm the backend is running.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleFilterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAppliedFilter(filterInput.trim().toUpperCase())
  }

  function handleClearFilter() {
    setFilterInput('')
    setAppliedFilter('')
  }

  const normalizedCurrentPassport = form.passportId.trim().toUpperCase()
  const isChecking = verification.status === 'checking'
  const isVerifiedCurrent =
    verification.status === 'verified' && verification.traveler.passportId === normalizedCurrentPassport

  return (
    <main className="w-full flex-1 px-1 pb-14 pt-6 max-[600px]:px-0 max-[600px]:pt-4">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        {/* Classification Banner Strip */}
        <div
          role="region"
          aria-label="Classification banner"
          className="flex flex-wrap items-center justify-between gap-2 border border-[#dc2626]/45 bg-[#140406]/95 px-4 py-1.5 shadow-[inset_0_0_24px_rgba(185,28,28,0.12)]"
        >
          <div className="flex items-center gap-2.5">
            <span className="tactical-blink inline-block size-2 rounded-full bg-[#ef4444]" aria-hidden="true" />
            <span className="tactical-mono text-[11px] font-bold tracking-[0.2em] text-[#ef4444] uppercase max-[600px]:text-[10px] max-[600px]:tracking-[0.14em]">
              RESTRICTED // MOVEMENT INTELLIGENCE // {bannerLabel}
            </span>
          </div>
          <div className="tactical-mono flex items-center gap-3 text-[10.5px] tracking-[0.16em] text-[#d97706] uppercase">
            <span className="max-[600px]:hidden">NODE {sectorCode}</span>
            <span className="text-[#ef4444]/60 max-[600px]:hidden">|</span>
            <span>{utcClock}</span>
          </div>
        </div>

        {/* Deployment Header */}
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#8f966c]/25 pb-5">
          <div className="flex items-center gap-4">
            <div className="relative grid size-14 shrink-0 place-items-center border border-[#8f966c]/40 bg-[#10120e]/90 text-[#c9cfa8]">
              <CornerBrackets tone="olive" />
              <span
                aria-hidden="true"
                className="tactical-radar-ring pointer-events-none absolute size-7 rounded-full border border-[#dc2626]/45"
              />
              <span className="relative z-10">{icon}</span>
            </div>
            <div>
              <p className="tactical-mono mb-1 flex items-center gap-2 text-[10.5px] font-medium tracking-[0.22em] text-[#8f966c] uppercase">
                <span>DEPLOYMENT LOG</span>
                <span className="text-[#dc2626]">//</span>
                <span>{deploymentType}</span>
              </p>
              <h1 className="tactical-display text-[2.35rem] leading-none text-[#ecece6] uppercase max-[600px]:text-[1.8rem]">
                {title}
              </h1>
              <p className="tactical-mono mt-1.5 text-[11.5px] text-[#8e9183]">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 border border-[#8f966c]/30 bg-[#0d0e0b]/90 px-3.5 py-2">
            <span className="tactical-blink inline-block size-1.5 rounded-full bg-[#f59e0b]" aria-hidden="true" />
            <span className="tactical-mono text-[10.5px] font-medium tracking-[0.18em] text-[#b4ba93] uppercase">
              LIVE FEED · {totalCount} {totalCount === 1 ? 'ENTRY' : 'ENTRIES'}
            </span>
          </div>
        </header>

        {/* Log Entry Form Panel */}
        <section
          aria-labelledby="log-entry-heading"
          className="relative border border-[#8f966c]/30 bg-[#0d0e0c]/92 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-[2px] max-[600px]:p-4"
        >
          <CornerBrackets tone="red" />

          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3.5">
            <div className="flex items-center gap-2.5">
              <Terminal className="size-4 text-[#dc2626]" aria-hidden="true" />
              <h2
                id="log-entry-heading"
                className="tactical-condensed text-lg font-bold tracking-[0.16em] text-[#ecece6] uppercase"
              >
                New Checkpoint Log Entry
              </h2>
            </div>
            <span className="tactical-mono text-[10px] tracking-[0.16em] text-[#8f966c] uppercase">
              FIELDS MARKED <span className="text-[#ef4444]">*</span> REQUIRED
            </span>
          </div>

          <form className="grid gap-5" onSubmit={handleSubmit} noValidate>
            {/* Row 1: Passport / ID (linked to Traveler) + Timestamp */}
            <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-5 max-[760px]:grid-cols-1">
              <div className="grid content-start gap-2">
                <div className="flex items-center justify-between gap-2">
                  <FieldLabel htmlFor="passport-id" required>
                    Passport / ID Number
                  </FieldLabel>
                  {isVerifiedCurrent && (
                    <span className="tactical-mono text-[10px] tracking-[0.14em] text-[#9fb36b] uppercase">
                      VERIFIED
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Input
                    id="passport-id"
                    type="text"
                    required
                    maxLength={50}
                    autoComplete="off"
                    value={form.passportId}
                    placeholder="GBP-874221X"
                    onChange={(e) => update('passportId', e.target.value.toUpperCase())}
                    onBlur={() => {
                      if (form.passportId.trim() && !isVerifiedCurrent) {
                        void verifyPassport(form.passportId)
                      }
                    }}
                    className={`${TERMINAL_INPUT_CLASS} uppercase tracking-[0.08em]`}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={!form.passportId.trim() || isChecking}
                    onClick={() => void verifyPassport(form.passportId)}
                    className="tactical-mono h-10 shrink-0 cursor-pointer rounded-sm border-[#8f966c]/40 bg-[#141611] px-4 text-[11px] font-semibold tracking-[0.16em] text-[#c7cca8] uppercase hover:border-[#c7cca8]/70 hover:bg-[#1d2018] hover:text-[#ecece6] dark:border-[#8f966c]/40 dark:bg-[#141611]"
                  >
                    {isChecking ? <Loader2 className="size-3.5 animate-spin" /> : 'VERIFY'}
                  </Button>
                </div>

                {/* Inline Passport Verification Status */}
                {verification.status === 'checking' && (
                  <p className="tactical-mono flex items-center gap-2 text-[11px] text-[#d97706]">
                    <Loader2 className="size-3 animate-spin" /> Checking traveler registry for{' '}
                    {verification.passportId}…
                  </p>
                )}
                {verification.status === 'verified' && (
                  <div
                    role="status"
                    className={`tactical-mono flex flex-wrap items-center justify-between gap-2 border px-3 py-2 text-[11px] ${
                      verification.traveler.watchFlag
                        ? 'border-[#dc2626]/60 bg-[#1b0608] text-[#fca5a5]'
                        : 'border-[#6f7c4a]/45 bg-[#12160d] text-[#d3dcb7]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {verification.traveler.watchFlag ? (
                        <ShieldAlert className="size-3.5 shrink-0 text-[#ef4444]" />
                      ) : (
                        <CheckCircle2 className="size-3.5 shrink-0 text-[#9fb36b]" />
                      )}
                      <span>
                        <strong>{verification.traveler.fullName}</strong> ·{' '}
                        {verification.traveler.nationality}
                        {verification.traveler.journeyStatus
                          ? ` · ${verification.traveler.journeyStatus}`
                          : ''}
                      </span>
                    </div>
                    {verification.traveler.watchFlag && (
                      <Badge className="tactical-mono rounded-xs border border-[#ef4444]/60 bg-[#dc2626]/20 px-1.5 py-0 text-[9.5px] tracking-[0.16em] text-[#fca5a5] uppercase">
                        WATCHLIST
                      </Badge>
                    )}
                  </div>
                )}
                {(verification.status === 'not_found' || verification.status === 'error') && (
                  <p
                    role="alert"
                    className="tactical-mono flex items-start gap-2 border border-[#dc2626]/45 bg-[#180507] px-3 py-2 text-[11px] text-[#fca5a5]"
                  >
                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-[#ef4444]" />
                    <span>{verification.message}</span>
                  </p>
                )}
              </div>

              <div className="grid content-start gap-2">
                <div className="flex items-center justify-between gap-2">
                  <FieldLabel htmlFor="event-timestamp" required>
                    Timestamp
                  </FieldLabel>
                  <button
                    type="button"
                    onClick={() => update('timestamp', toLocalDateTimeInputValue())}
                    className="tactical-mono cursor-pointer border-0 bg-transparent p-0 text-[10px] tracking-[0.16em] text-[#d97706] uppercase transition-colors hover:text-[#fbbf24]"
                  >
                    SET NOW
                  </button>
                </div>
                <Input
                  id="event-timestamp"
                  type="datetime-local"
                  required
                  value={form.timestamp}
                  onChange={(e) => update('timestamp', e.target.value)}
                  className={TERMINAL_INPUT_CLASS}
                />
              </div>
            </div>

            {/* Row 2: Location Name + Latitude + Longitude */}
            <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,0.75fr)_minmax(0,0.75fr)] gap-5 max-[760px]:grid-cols-1">
              <div className="grid content-start gap-2">
                <FieldLabel htmlFor="location-name" required>
                  Location Name
                </FieldLabel>
                <Input
                  id="location-name"
                  type="text"
                  required
                  maxLength={50}
                  value={form.locationName}
                  placeholder="Sector / post / station name"
                  onChange={(e) => update('locationName', e.target.value)}
                  className={TERMINAL_INPUT_CLASS}
                />
              </div>

              <div className="grid content-start gap-2">
                <FieldLabel htmlFor="location-lat" required>
                  Latitude
                </FieldLabel>
                <Input
                  id="location-lat"
                  type="number"
                  step="any"
                  min={-90}
                  max={90}
                  required
                  value={form.lat}
                  placeholder="22.5726"
                  onChange={(e) => update('lat', e.target.value)}
                  className={TERMINAL_INPUT_CLASS}
                />
              </div>

              <div className="grid content-start gap-2">
                <FieldLabel htmlFor="location-lng" required>
                  Longitude
                </FieldLabel>
                <Input
                  id="location-lng"
                  type="number"
                  step="any"
                  min={-180}
                  max={180}
                  required
                  value={form.lng}
                  placeholder="88.3639"
                  onChange={(e) => update('lng', e.target.value)}
                  className={TERMINAL_INPUT_CLASS}
                />
              </div>
            </div>

            {/* Row 3: Notes */}
            <div className="grid content-start gap-2">
              <FieldLabel htmlFor="event-notes">Notes</FieldLabel>
              <Textarea
                id="event-notes"
                rows={3}
                maxLength={2000}
                value={form.notes}
                placeholder="Observations, vehicle/document reference, or movement remarks…"
                onChange={(e) => update('notes', e.target.value)}
                className="tactical-mono min-h-22 resize-y rounded-sm border-[#2e3328] bg-[#070807] text-[13px] text-[#ecece6] placeholder:text-[#555a4c] focus-visible:border-[#dc2626] focus-visible:ring-1 focus-visible:ring-[#dc2626]/45 focus-visible:shadow-[0_0_12px_rgba(220,38,38,0.18)] dark:border-[#2e3328] dark:bg-[#070807]"
              />
            </div>

            {/* Submit Feedback */}
            {(formError || formSuccess) && (
              <div
                role={formError ? 'alert' : 'status'}
                className={`tactical-mono flex items-start gap-2.5 border px-3.5 py-2.5 text-[12px] ${
                  formError
                    ? 'border-[#dc2626]/55 bg-[#1a0507] text-[#fecaca]'
                    : 'border-[#7c8c50]/55 bg-[#12160c] text-[#dde7c2]'
                }`}
              >
                {formError ? (
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#ef4444]" />
                ) : (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#9fb36b]" />
                )}
                <span>{formError || formSuccess}</span>
              </div>
            )}

            {/* Submit Action Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-4 max-[600px]:flex-col-reverse max-[600px]:items-stretch">
              <p className="tactical-mono text-[10.5px] tracking-[0.1em] text-[#7f8373] uppercase">
                Passport ID is validated against registered traveler records prior to commit.
              </p>
              <Button
                type="submit"
                disabled={submitting || isChecking}
                className="tactical-condensed h-10 min-w-44 cursor-pointer rounded-sm border border-[#ef4444]/45 bg-[#991b1b] px-6 text-[15px] font-bold tracking-[0.2em] text-[#f5f5f0] uppercase transition-all hover:bg-[#b91c1c] hover:shadow-[0_0_18px_rgba(220,38,38,0.35)] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    LOGGING…
                  </>
                ) : (
                  'LOG ENTRY'
                )}
              </Button>
            </div>
          </form>
        </section>

        {/* Past Entries Ledger */}
        <section
          aria-labelledby="entries-ledger-heading"
          className="relative border border-[#8f966c]/30 bg-[#0d0e0c]/92 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-[2px]"
        >
          <CornerBrackets tone="olive" />

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-6 py-4 max-[600px]:px-4">
            <div className="flex items-center gap-2.5">
              <MapPin className="size-4 text-[#d97706]" aria-hidden="true" />
              <h2
                id="entries-ledger-heading"
                className="tactical-condensed text-lg font-bold tracking-[0.16em] text-[#ecece6] uppercase"
              >
                Logged Entries — {title}
              </h2>
              <span className="tactical-mono border border-[#8f966c]/30 bg-[#141610] px-2 py-0.5 text-[10px] tracking-[0.14em] text-[#b4ba93]">
                {totalCount}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <form onSubmit={handleFilterSubmit} className="flex items-center gap-1.5">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[#6e735d]"
                    aria-hidden="true"
                  />
                  <Input
                    type="text"
                    aria-label="Filter entries by passport ID"
                    placeholder="Filter passport ID"
                    value={filterInput}
                    onChange={(e) => setFilterInput(e.target.value.toUpperCase())}
                    className="tactical-mono h-8 w-44 rounded-sm border-[#2e3328] bg-[#070807] pl-8 text-[11.5px] text-[#ecece6] uppercase placeholder:normal-case placeholder:text-[#555a4c] focus-visible:border-[#d97706] focus-visible:ring-1 focus-visible:ring-[#d97706]/40 dark:border-[#2e3328] dark:bg-[#070807]"
                  />
                </div>
                <Button
                  type="submit"
                  variant="outline"
                  className="tactical-mono h-8 cursor-pointer rounded-sm border-[#8f966c]/35 bg-[#141611] px-2.5 text-[10px] tracking-[0.14em] text-[#b4ba93] uppercase hover:bg-[#1e2119] hover:text-[#ecece6] dark:border-[#8f966c]/35 dark:bg-[#141611]"
                >
                  FILTER
                </Button>
                {appliedFilter && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleClearFilter}
                    aria-label="Clear passport filter"
                    className="tactical-mono h-8 cursor-pointer rounded-sm px-2 text-[10px] text-[#ef4444] hover:bg-[#dc2626]/10 hover:text-[#fca5a5]"
                  >
                    <X className="size-3.5" />
                  </Button>
                )}
              </form>

              <Button
                type="button"
                variant="outline"
                disabled={loadingEntries}
                onClick={() => void fetchEntries(appliedFilter)}
                className="tactical-mono h-8 cursor-pointer rounded-sm border-[#8f966c]/35 bg-[#141611] px-3 text-[10px] tracking-[0.14em] text-[#b4ba93] uppercase hover:bg-[#1e2119] hover:text-[#ecece6] dark:border-[#8f966c]/35 dark:bg-[#141611]"
              >
                <RefreshCw className={`mr-1.5 size-3 ${loadingEntries ? 'animate-spin' : ''}`} />
                REFRESH
              </Button>
            </div>
          </div>

          {entriesError && (
            <div
              role="alert"
              className="tactical-mono m-5 flex items-center gap-2.5 border border-[#dc2626]/45 bg-[#180507] px-3.5 py-2.5 text-[12px] text-[#fecaca]"
            >
              <AlertTriangle className="size-4 shrink-0 text-[#ef4444]" />
              <span>{entriesError}</span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#8f966c]/20 bg-[#090a08]">
                  <th className="tactical-small-caps px-5 py-3 text-[11px] font-semibold text-[#8f966c]">
                    Timestamp
                  </th>
                  <th className="tactical-small-caps px-5 py-3 text-[11px] font-semibold text-[#8f966c]">
                    Passport / Subject
                  </th>
                  <th className="tactical-small-caps px-5 py-3 text-[11px] font-semibold text-[#8f966c]">
                    Location / Coordinates
                  </th>
                  <th className="tactical-small-caps px-5 py-3 text-[11px] font-semibold text-[#8f966c]">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody>
                {loadingEntries && entries.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="tactical-mono px-5 py-10 text-center text-[12px] text-[#8f966c]">
                      <Loader2 className="mr-2 inline size-4 animate-spin text-[#d97706]" />
                      Querying {deploymentType} log feed…
                    </td>
                  </tr>
                ) : entries.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="tactical-mono px-5 py-10 text-center text-[12px] text-[#6d7160]">
                      {appliedFilter
                        ? `NO ${title.toUpperCase()} ENTRIES MATCHING PASSPORT ${appliedFilter}.`
                        : `NO ENTRIES RECORDED FOR ${title.toUpperCase()}.`}
                    </td>
                  </tr>
                ) : (
                  entries.map((entry) => {
                    const ts = formatEntryTimestamp(entry.timestamp)
                    return (
                      <tr
                        key={entry.id}
                        className="border-b border-white/[0.05] transition-colors hover:bg-[#141711]/75"
                      >
                        <td className="tactical-mono whitespace-nowrap px-5 py-3.5 align-top text-[12px] text-[#d5d7cc]">
                          <div>{ts.date}</div>
                          {ts.time && <div className="mt-0.5 text-[11px] text-[#8f966c]">{ts.time}</div>}
                        </td>
                        <td className="px-5 py-3.5 align-top">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="tactical-mono text-[12.5px] font-semibold tracking-[0.06em] text-[#ecece6]">
                              {entry.passport_id}
                            </span>
                            {entry.watch_flag && (
                              <Badge className="tactical-mono rounded-xs border border-[#ef4444]/60 bg-[#dc2626]/20 px-1.5 py-0 text-[9.5px] tracking-[0.14em] text-[#fca5a5] uppercase">
                                WATCH
                              </Badge>
                            )}
                            {entry.journey_status && entry.journey_status !== 'ACTIVE' && (
                              <Badge className="tactical-mono rounded-xs border border-[#d97706]/50 bg-[#d97706]/15 px-1.5 py-0 text-[9.5px] tracking-[0.14em] text-[#fbbf24] uppercase">
                                {entry.journey_status}
                              </Badge>
                            )}
                          </div>
                          <div className="tactical-mono mt-0.5 text-[11px] text-[#8e9183]">
                            {entry.traveler_name} · {entry.nationality}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 align-top">
                          <div className="tactical-mono text-[12.5px] text-[#ecece6]">
                            {entry.location_name}
                          </div>
                          <div className="tactical-mono mt-0.5 text-[11px] text-[#9fa580]">
                            {formatCoord(entry.lat)}, {formatCoord(entry.lng)}
                          </div>
                        </td>
                        <td className="tactical-mono max-w-sm px-5 py-3.5 align-top text-[12px] leading-relaxed text-[#b9bbb1]">
                          {entry.notes ? entry.notes : <span className="text-[#52564a]">—</span>}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  )
}
