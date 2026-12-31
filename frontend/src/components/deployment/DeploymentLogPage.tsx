import { useState, type FormEvent, type ReactNode } from 'react'
import { useUtcClock } from '@/hooks/useUtcClock'
import { ApiError } from '@/services/apiClient'
import { createCheckpointEvent } from '@/services/checkpointEventsApi'
import type {
  CreateCheckpointEventPayload,
  DeploymentCheckpointType,
} from '@/types/deployment'
import { toLocalDateTimeInputValue } from '@/utils/date'
import DeploymentLogForm from './log/DeploymentLogForm'
import DeploymentLogTable from './log/DeploymentLogTable'
import type { DeploymentLogFormValues } from './log/types'
import { useDeploymentLogs } from './log/useDeploymentLogs'
import { usePassportVerification } from './log/usePassportVerification'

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

function createInitialForm(): DeploymentLogFormValues {
  return {
    passportId: '',
    locationName: '',
    timestamp: toLocalDateTimeInputValue(),
    notes: '',
  }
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
  const [form, setForm] = useState<DeploymentLogFormValues>(createInitialForm)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')

  const utcClock = useUtcClock()
  const { verification, verifyPassport, resetVerification } = usePassportVerification()
  const logs = useDeploymentLogs(deploymentType)

  const update = <K extends keyof DeploymentLogFormValues>(
    key: K,
    value: DeploymentLogFormValues[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }))
    setFormError('')
    setFormSuccess('')
    if (key === 'passportId') {
      resetVerification()
    }
  }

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

    const parsedTimestamp = form.timestamp ? new Date(form.timestamp) : null
    if (!parsedTimestamp || Number.isNaN(parsedTimestamp.getTime())) {
      setFormError('Enter a valid timestamp.')
      return
    }

    let verifiedTraveler =
      verification.status === 'verified' &&
      verification.traveler.passportId === normalizedPassport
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

    const payload: CreateCheckpointEventPayload = {
      passport_id: verifiedTraveler.passportId,
      location_name: locationName,
      timestamp: parsedTimestamp.toISOString(),
      notes: form.notes.trim() || null,
      deployment_type: deploymentType,
    }

    setSubmitting(true)
    try {
      await createCheckpointEvent(payload)

      const hiddenByFilter =
        logs.appliedFilter.trim() !== '' &&
        logs.appliedFilter.trim().toUpperCase() !== verifiedTraveler.passportId
      setFormSuccess(
        hiddenByFilter
          ? `Entry logged for ${verifiedTraveler.passportId} at ${locationName}. Clear the active passport filter to view it in the ledger.`
          : `Entry logged for ${verifiedTraveler.passportId} at ${locationName}.`,
      )
      setForm(createInitialForm())
      resetVerification()
      logs.refresh()
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message)
      } else {
        setFormError('Could not connect to checkpoint log service. Confirm the backend is running.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="w-full flex-1 px-1 pb-14 pt-6 max-[600px]:px-0 max-[600px]:pt-4">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        {/* Classification Banner Strip */}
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

        {/* Deployment Header */}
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
              Live feed · {logs.totalCount} {logs.totalCount === 1 ? 'entry' : 'entries'}
            </span>
          </div>
        </header>

        <DeploymentLogForm
          form={form}
          verification={verification}
          submitting={submitting}
          formError={formError}
          formSuccess={formSuccess}
          onUpdate={update}
          onVerifyPassport={(rawPassportId) => void verifyPassport(rawPassportId)}
          onSetTimestampNow={() => update('timestamp', toLocalDateTimeInputValue())}
          onSubmit={handleSubmit}
        />

        <DeploymentLogTable
          title={title}
          entries={logs.entries}
          totalCount={logs.totalCount}
          loadingEntries={logs.loadingEntries}
          entriesError={logs.entriesError}
          filterInput={logs.filterInput}
          appliedFilter={logs.appliedFilter}
          onFilterInputChange={logs.setFilterInput}
          onFilterSubmit={logs.handleFilterSubmit}
          onClearFilter={logs.handleClearFilter}
          onRefresh={logs.refresh}
        />
      </div>
    </main>
  )
}
