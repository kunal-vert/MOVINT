import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { INITIAL_TRAVELER_FORM_VALUES, type TravelerFormValues } from './types'
import {
  buildRegisterTravelerPayload,
  validateTravelerForm,
} from './validation'

function makeValidForm(overrides: Partial<TravelerFormValues> = {}): TravelerFormValues {
  return {
    ...INITIAL_TRAVELER_FORM_VALUES,
    fullName: '  Alice Example  ',
    passportId: '  gbp-123456x  ',
    nationality: '  United Kingdom  ',
    dateOfBirth: '2000-06-15',
    gender: 'female',
    photoUrl: '   ',
    watchFlag: true,
    criminalRecord: false,
    entryCheckpointId: '  11111111-1111-4111-8111-000000000001  ',
    occupation: '  Engineer  ',
    visaType: '  Business  ',
    visaNumber: '  ',
    permitType: '  ILP  ',
    permitIssuedBy: '  MHA  ',
    permitValidFromDate: '2026-12-31',
    permitValidFromTime: '13:00',
    permitValidToDate: '2027-01-05',
    permitValidToTime: '18:00',
    permitPermittedStates: 'Assam, Meghalaya\nSikkim , ',
    expectedExitDate: '2027-01-10',
    expectedExitTime: '09:30',
    ...overrides,
  }
}

describe('validateTravelerForm', () => {
  const now = new Date(2026, 11, 31, 12, 0)

  it('accepts a traveler on their exact 18th birthday', () => {
    const result = validateTravelerForm(makeValidForm({ dateOfBirth: '2008-12-31' }), now)
    assert.deepEqual(result, {
      ok: true,
      checkpointId: '11111111-1111-4111-8111-000000000001',
    })
  })

  it('rejects a traveler one day before their 18th birthday', () => {
    const result = validateTravelerForm(makeValidForm({ dateOfBirth: '2009-01-01' }), now)
    assert.deepEqual(result, {
      ok: false,
      error: 'Traveler must be at least 18 years old.',
    })
  })

  it('accepts a traveler one day after their 18th birthday', () => {
    const result = validateTravelerForm(makeValidForm({ dateOfBirth: '2008-12-30' }), now)
    assert.equal(result.ok, true)
  })

  it('rejects missing DOB, invalid UUID, bad permit ordering, and past exit', () => {
    assert.deepEqual(validateTravelerForm(makeValidForm({ dateOfBirth: '' }), now), {
      ok: false,
      error: 'Traveler must be at least 18 years old.',
    })
    assert.deepEqual(
      validateTravelerForm(makeValidForm({ entryCheckpointId: 'not-a-uuid' }), now),
      {
        ok: false,
        error: 'Enter a valid UUID for the active Airport entry checkpoint.',
      },
    )
    assert.deepEqual(
      validateTravelerForm(
        makeValidForm({ permitValidToDate: '2026-12-31', permitValidToTime: '13:00' }),
        now,
      ),
      {
        ok: false,
        error: 'Permit valid-to must be after permit valid-from.',
      },
    )
    assert.deepEqual(
      validateTravelerForm(
        makeValidForm({ expectedExitDate: '2026-12-31', expectedExitTime: '12:00' }),
        now,
      ),
      {
        ok: false,
        error: 'Expected exit must be in the future.',
      },
    )
  })

  it('preserves all 18 RegisterTravelerPayload fields and formatting rules', () => {
    const form = makeValidForm({ dateOfBirth: '2008-12-31' })
    const payload = buildRegisterTravelerPayload(form, '11111111-1111-4111-8111-000000000001')

    assert.deepEqual(Object.keys(payload), [
      'passport_id',
      'nationality',
      'full_name',
      'date_of_birth',
      'gender',
      'photo_url',
      'watch_flag',
      'criminal_record',
      'entry_checkpoint_id',
      'occupation',
      'visa_type',
      'visa_number',
      'permit_type',
      'permit_issued_by',
      'permit_valid_from',
      'permit_valid_to',
      'permit_permitted_states',
      'expected_exit_at',
    ])
    assert.equal(payload.passport_id, 'GBP-123456X')
    assert.equal(payload.full_name, 'Alice Example')
    assert.equal(payload.photo_url, null)
    assert.equal(payload.visa_number, null)
    assert.deepEqual(payload.permit_permitted_states, ['Assam', 'Meghalaya', 'Sikkim'])
    assert.equal(payload.permit_valid_from, new Date(2026, 11, 31, 13, 0).toISOString())
    assert.equal(payload.expected_exit_at, new Date(2027, 0, 10, 9, 30).toISOString())
  })
})
