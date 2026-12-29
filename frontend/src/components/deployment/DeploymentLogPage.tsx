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

/* Shared translucent dark-glass input style matching the Login palette */
const FIELD_INPUT_CLASS =
  'h-10 rounded-xl border-white/12 bg-black/35 text-[13.5px] text-[#e9e9e6] placeholder:text-[#5a5a58] transition-colors focus-visible:border-white/35 focus-visible:ring-1 focus-visible:ring-white/25 [color-scheme:dark] dark:border-white/12 dark:bg-black/35'

/* Rounded pill primary action button matching EdenSignIn's Continue button */
const PRIMARY_PILL_BUTTON_CLASS =
  'h-11 min-w-44 cursor-pointer rounded-full border-0 bg-[#dcdcd8] px-7 text-[14px] font-semibold text-[#1a1a1a] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-white hover:shadow-[0_10px_28px_rgba(255,255,255,0.16)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:pointer-events-none disabled:bg-white/10 disabled:text-[#6f6f6d] disabled:hover:translate-y-0 disabled:hover:scale-100 disabled:hover:shadow-none'

/* Secondary subtle pill button for Verify, Filter, and Refresh actions */
const SECONDARY_PILL_BUTTON_CLASS =
  'cursor-pointer rounded-full border border-white/12 bg-white/[0.06] text-[12px] font-medium text-[#dcdcd8] transition-all duration-200 ease-out hover:border-white/25 hover:bg-white/[0.12] hover:text-[#ececea] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 dark:border-white/12 dark:bg-white/[0.06] dark:hover:bg-white/[0.12]'

/* Translucent glass card surface shared by the form and logged-entries panels */
const PANEL_SURFACE_CLASS =
  'rounded-2xl border border-white/10 bg-white/[0.03] shadow-[0_24px_70px_rgba(0,0,0,0.45)] backdrop-blur-md'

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

/* Muted field label rendered in clean Inter typography */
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
      className="text-[12.5px] font-medium text-[#a5a5a2]"
    >
      {children}
      {required && (
        <span className="ml-0.5 text-[#ececea]/70" aria-hidden="true">
          *
        </span>
      )}
    </Label>
  )
}

/**
 * Shared deployment log-entry page rendered by Checkpost, Hotel, Railway, Toll, and Border.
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
        {/* Classification Banner Strip — restyled in soft white/gray pill palette */}
        <div
          role="region"
          aria-label="Classification banner"
          className="flex flex-wrap items-center justify-between gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 backdrop-blur-md"
        >
          <div className="flex items-center gap-2.5">
            <span className="eden-status-dot inline-block size-2 rounded-full" aria-hidden="true" />
            <span className="text-[11px] font-medium tracking-[0.18em] text-[#cfcfcc] uppercase max-[600px]:text-[10px] max-[600px]:tracking-[0.12em]">
              RESTRICTED // MOVEMENT INTELLIGENCE // {bannerLabel}
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-medium tracking-[0.14em] text-[#8c8c8a] uppercase tabular-nums">
            <span className="max-[600px]:hidden">NODE {sectorCode}</span>
            <span className="text-white/20 max-[600px]:hidden">|</span>
            <span>{utcClock}</span>
          </div>
        </div>

        {/* Deployment Header — white Inter heading, muted gray subtitle, soft live count pill */}
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div className="flex items-center gap-4">
            <div className="grid size-13 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/[0.05] text-[#ececea] backdrop-blur-sm">
              {icon}
            </div>
            <div>
              <p className="mb-1 flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] text-[#8c8c8a] uppercase">
                <span>Deployment log</span>
                <span className="text-white/25">/</span>
                <span>{deploymentType}</span>
              </p>
              <h1 className="text-[28px] leading-tight font-bold tracking-tight text-[#ececea] max-[600px]:text-[24px]">
                {title}
              </h1>
              <p className="mt-1 text-[14px] text-[#8c8c8a]">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 backdrop-blur-sm">
            <span className="eden-status-dot inline-block size-1.5 rounded-full" aria-hidden="true" />
            <span className="text-[11px] font-medium tracking-[0.12em] text-[#a5a5a2] uppercase tabular-nums">
              Live feed · {totalCount} {totalCount === 1 ? 'entry' : 'entries'}
            </span>
          </div>
        </header>

        {/* Log Entry Form Panel */}
        <section
          aria-labelledby="log-entry-heading"
          className={`${PANEL_SURFACE_CLASS} p-6 max-[600px]:p-4`}
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3.5">
            <div className="flex items-center gap-2.5">
              <Terminal className="size-4 text-[#a5a5a2]" aria-hidden="true" />
              <h2
                id="log-entry-heading"
                className="text-[16px] font-semibold tracking-tight text-[#ececea]"
              >
                New checkpoint log entry
              </h2>
            </div>
            <span className="text-[12px] text-[#8c8c8a]">
              Fields marked <span className="text-[#ececea]/80">*</span> are required
            </span>
          </div>

          <form className="grid gap-5" onSubmit={handleSubmit} noValidate>
            {/* Row 1: Passport / ID (linked to Traveler) + Timestamp */}
            <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-5 max-[760px]:grid-cols-1">
              <div className="grid content-start gap-2">
                <div className="flex items-center justify-between gap-2">
                  <FieldLabel htmlFor="passport-id" required>
                    Passport / ID number
                  </FieldLabel>
                  {isVerifiedCurrent && (
                    <span className="text-[11.5px] font-medium text-[#dcdcd8]">
                      Verified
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
                    className={`${FIELD_INPUT_CLASS} uppercase tracking-[0.04em] placeholder:normal-case`}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={!form.passportId.trim() || isChecking}
                    onClick={() => void verifyPassport(form.passportId)}
                    className={`${SECONDARY_PILL_BUTTON_CLASS} h-10 shrink-0 px-5`}
                  >
                    {isChecking ? <Loader2 className="size-3.5 animate-spin" /> : 'Verify'}
                  </Button>
                </div>

                {/* Inline Passport Verification Status */}
                {verification.status === 'checking' && (
                  <p className="flex items-center gap-2 text-[12px] text-[#8c8c8a]">
                    <Loader2 className="size-3 animate-spin" /> Checking traveler registry for{' '}
                    {verification.passportId}…
                  </p>
                )}
                {verification.status === 'verified' && (
                  <div
                    role="status"
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-[12px] ${
                      verification.traveler.watchFlag
                        ? 'border-rose-300/25 bg-rose-500/[0.08] text-rose-100/90'
                        : 'border-white/14 bg-white/[0.05] text-[#e9e9e6]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {verification.traveler.watchFlag ? (
                        <ShieldAlert className="size-3.5 shrink-0 text-rose-300/90" />
                      ) : (
                        <CheckCircle2 className="size-3.5 shrink-0 text-[#dcdcd8]" />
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
                      <Badge className="rounded-full border border-rose-300/25 bg-rose-500/10 px-2 py-0.5 text-[10px] font-medium tracking-[0.06em] text-rose-200/90 uppercase">
                        Watchlist
                      </Badge>
                    )}
                  </div>
                )}
                {(verification.status === 'not_found' || verification.status === 'error') && (
                  <p
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-rose-300/25 bg-rose-500/[0.08] px-3.5 py-2.5 text-[12px] text-rose-100/90"
                  >
                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-rose-300/90" />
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
                    className="cursor-pointer border-0 bg-transparent p-0 text-[11.5px] font-medium text-[#a5a5a2] transition-colors hover:text-[#ececea]"
                  >
                    Set now
                  </button>
                </div>
                <Input
                  id="event-timestamp"
                  type="datetime-local"
                  required
                  value={form.timestamp}
                  onChange={(e) => update('timestamp', e.target.value)}
                  className={FIELD_INPUT_CLASS}
                />
              </div>
            </div>

            {/* Row 2: Location Name + Latitude + Longitude */}
            <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,0.75fr)_minmax(0,0.75fr)] gap-5 max-[760px]:grid-cols-1">
              <div className="grid content-start gap-2">
                <FieldLabel htmlFor="location-name" required>
                  Location name
                </FieldLabel>
                <Input
                  id="location-name"
                  type="text"
                  required
                  maxLength={50}
                  value={form.locationName}
                  placeholder="Sector / post / station name"
                  onChange={(e) => update('locationName', e.target.value)}
                  className={FIELD_INPUT_CLASS}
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
                  className={`${FIELD_INPUT_CLASS} tabular-nums`}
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
                  className={`${FIELD_INPUT_CLASS} tabular-nums`}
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
                className="min-h-24 resize-y rounded-xl border-white/12 bg-black/35 text-[13.5px] text-[#e9e9e6] placeholder:text-[#5a5a58] transition-colors focus-visible:border-white/35 focus-visible:ring-1 focus-visible:ring-white/25 dark:border-white/12 dark:bg-black/35"
              />
            </div>

            {/* Submit Feedback */}
            {(formError || formSuccess) && (
              <div
                role={formError ? 'alert' : 'status'}
                className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-[13px] ${
                  formError
                    ? 'border-rose-300/25 bg-rose-500/[0.08] text-rose-100/90'
                    : 'border-white/14 bg-white/[0.05] text-[#e9e9e6]'
                }`}
              >
                {formError ? (
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-rose-300/90" />
                ) : (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#dcdcd8]" />
                )}
                <span>{formError || formSuccess}</span>
              </div>
            )}

            {/* Submit Action Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-4 max-[600px]:flex-col-reverse max-[600px]:items-stretch">
              <p className="text-[12px] text-[#8c8c8a]">
                Passport ID is validated against registered traveler records before saving.
              </p>
              <Button
                type="submit"
                disabled={submitting || isChecking}
                className={PRIMARY_PILL_BUTTON_CLASS}
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Logging…
                  </>
                ) : (
                  'Log entry'
                )}
              </Button>
            </div>
          </form>
        </section>

        {/* Past Entries Ledger */}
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
              <form onSubmit={handleFilterSubmit} className="flex items-center gap-1.5">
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
                    onChange={(e) => setFilterInput(e.target.value.toUpperCase())}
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
                    onClick={handleClearFilter}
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
                onClick={() => void fetchEntries(appliedFilter)}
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
                    Location / coordinates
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
                    const ts = formatEntryTimestamp(entry.timestamp)
                    return (
                      <tr
                        key={entry.id}
                        className="border-b border-white/[0.06] transition-colors last:border-b-0 hover:bg-white/[0.03]"
                      >
                        <td className="whitespace-nowrap px-5 py-3.5 align-top text-[12.5px] text-[#dcdcd8] tabular-nums">
                          <div>{ts.date}</div>
                          {ts.time && <div className="mt-0.5 text-[11px] text-[#8c8c8a]">{ts.time}</div>}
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
                          <div className="mt-0.5 text-[11.5px] text-[#8c8c8a] tabular-nums">
                            {formatCoord(entry.lat)}, {formatCoord(entry.lng)}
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
      </div>
    </main>
  )
}
