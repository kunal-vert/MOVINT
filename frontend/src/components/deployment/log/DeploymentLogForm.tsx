import type { FormEvent, ReactNode } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  Terminal,
} from 'lucide-react'
import { Badge } from '@/components/shadcn/badge'
import { Button } from '@/components/shadcn/button'
import { Input } from '@/components/shadcn/input'
import { Label } from '@/components/shadcn/label'
import { Textarea } from '@/components/shadcn/textarea'
import {
  FIELD_INPUT_CLASS,
  PANEL_SURFACE_CLASS,
  PRIMARY_PILL_BUTTON_CLASS,
  SECONDARY_PILL_BUTTON_CLASS,
} from './styles'
import type { DeploymentLogFormValues, VerificationState } from './types'

export interface DeploymentLogFormProps {
  form: DeploymentLogFormValues
  verification: VerificationState
  submitting: boolean
  formError: string
  formSuccess: string
  onUpdate: <K extends keyof DeploymentLogFormValues>(
    key: K,
    value: DeploymentLogFormValues[K],
  ) => void
  onVerifyPassport: (rawPassportId: string) => void
  onSetTimestampNow: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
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

export default function DeploymentLogForm({
  form,
  verification,
  submitting,
  formError,
  formSuccess,
  onUpdate,
  onVerifyPassport,
  onSetTimestampNow,
  onSubmit,
}: DeploymentLogFormProps) {
  const normalizedCurrentPassport = form.passportId.trim().toUpperCase()
  const isChecking = verification.status === 'checking'
  const isVerifiedCurrent =
    verification.status === 'verified' &&
    verification.traveler.passportId === normalizedCurrentPassport

  return (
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

      <form className="grid gap-5" onSubmit={onSubmit} noValidate>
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
                onChange={(e) => onUpdate('passportId', e.target.value.toUpperCase())}
                onBlur={() => {
                  if (form.passportId.trim() && !isVerifiedCurrent) {
                    onVerifyPassport(form.passportId)
                  }
                }}
                className={`${FIELD_INPUT_CLASS} uppercase tracking-[0.04em] placeholder:normal-case`}
              />
              <Button
                type="button"
                variant="outline"
                disabled={!form.passportId.trim() || isChecking}
                onClick={() => onVerifyPassport(form.passportId)}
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
                onClick={onSetTimestampNow}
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
              onChange={(e) => onUpdate('timestamp', e.target.value)}
              className={FIELD_INPUT_CLASS}
            />
          </div>
        </div>

        {/* Row 2: Location Name */}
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
            onChange={(e) => onUpdate('locationName', e.target.value)}
            className={FIELD_INPUT_CLASS}
          />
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
            onChange={(e) => onUpdate('notes', e.target.value)}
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
  )
}
