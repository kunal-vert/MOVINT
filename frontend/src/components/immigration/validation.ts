import type { RegisterTravelerPayload } from '@/types/traveler'
import {
  asLocalDate,
  localDateTime,
  toIsoDateTime,
  toLocalDateInputValue,
} from '@/utils/date'
import type { TravelerFormValues } from './types'

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function splitStates(value: string): string[] | null {
  const states = value
    .split(/[\n,]/)
    .map((state) => state.trim())
    .filter(Boolean)
  return states.length ? states : null
}

export function getLatestAdultBirthDate(today: Date = new Date()): Date {
  return new Date(today.getFullYear() - 18, today.getMonth(), today.getDate())
}

export type TravelerValidationResult =
  | { ok: true; checkpointId: string }
  | { ok: false; error: string }

/**
 * Pure validation matching TravelerForm's exact existing constraints and messages.
 */
export function validateTravelerForm(
  form: TravelerFormValues,
  now: Date = new Date(),
): TravelerValidationResult {
  const checkpointId = form.entryCheckpointId.trim()
  if (!UUID_PATTERN.test(checkpointId)) {
    return {
      ok: false,
      error: 'Enter a valid UUID for the active Airport entry checkpoint.',
    }
  }

  const latestAdultBirthDate = getLatestAdultBirthDate(now)
  const birthDate = asLocalDate(form.dateOfBirth)
  if (
    !birthDate ||
    Number.isNaN(birthDate.getTime()) ||
    toLocalDateInputValue(birthDate) > toLocalDateInputValue(latestAdultBirthDate)
  ) {
    return { ok: false, error: 'Traveler must be at least 18 years old.' }
  }

  const validFrom = localDateTime(form.permitValidFromDate, form.permitValidFromTime)
  const validTo = localDateTime(form.permitValidToDate, form.permitValidToTime)
  const expectedExit = localDateTime(form.expectedExitDate, form.expectedExitTime)
  if (!validFrom || !validTo || !expectedExit) {
    return {
      ok: false,
      error: 'Complete all permit and expected exit date and time fields.',
    }
  }
  if (validTo <= validFrom) {
    return { ok: false, error: 'Permit valid-to must be after permit valid-from.' }
  }
  if (expectedExit <= now) {
    return { ok: false, error: 'Expected exit must be in the future.' }
  }

  return { ok: true, checkpointId }
}

/**
 * Serializes form state into the exact 18-field RegisterTravelerPayload contract.
 */
export function buildRegisterTravelerPayload(
  form: TravelerFormValues,
  checkpointId: string,
): RegisterTravelerPayload {
  return {
    passport_id: form.passportId.trim().toUpperCase(),
    nationality: form.nationality.trim(),
    full_name: form.fullName.trim(),
    date_of_birth: form.dateOfBirth,
    gender: form.gender || 'unknown',
    photo_url: form.photoUrl.trim() || null,
    watch_flag: form.watchFlag,
    criminal_record: form.criminalRecord,
    entry_checkpoint_id: checkpointId,
    occupation: form.occupation.trim(),
    visa_type: form.visaType.trim(),
    visa_number: form.visaNumber.trim() || null,
    permit_type: form.permitType.trim() || null,
    permit_issued_by: form.permitIssuedBy.trim() || null,
    permit_valid_from: toIsoDateTime(form.permitValidFromDate, form.permitValidFromTime),
    permit_valid_to: toIsoDateTime(form.permitValidToDate, form.permitValidToTime),
    permit_permitted_states: splitStates(form.permitPermittedStates),
    expected_exit_at: toIsoDateTime(form.expectedExitDate, form.expectedExitTime),
  }
}
