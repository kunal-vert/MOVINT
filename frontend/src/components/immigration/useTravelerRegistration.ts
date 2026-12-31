import { useState, type FormEvent } from 'react'
import { ApiError } from '@/services/apiClient'
import { registerTraveler } from '@/services/immigrationApi'
import {
  INITIAL_TRAVELER_FORM_VALUES,
  type TravelerFormUpdateFn,
  type TravelerFormValues,
} from './types'
import {
  buildRegisterTravelerPayload,
  getLatestAdultBirthDate,
  validateTravelerForm,
} from './validation'

/**
 * Manages airport traveler registration form state, validation, payload
 * serialization, and POST /MOVINT/V2/Immigration/reg submission lifecycle.
 */
export function useTravelerRegistration() {
  const [form, setForm] = useState<TravelerFormValues>(INITIAL_TRAVELER_FORM_VALUES)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const update: TravelerFormUpdateFn = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    setError('')
    setSuccess('')
  }

  const latestAdultBirthDate = getLatestAdultBirthDate()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    const validation = validateTravelerForm(form)
    if (!validation.ok) {
      setError(validation.error)
      return
    }

    const payload = buildRegisterTravelerPayload(form, validation.checkpointId)

    setSubmitting(true)
    try {
      const responseBody = await registerTraveler(payload)
      const message =
        typeof responseBody === 'object' && responseBody !== null && 'message' in responseBody
          ? String(responseBody.message)
          : 'Traveler registered successfully.'
      setSuccess(message)
      setForm(INITIAL_TRAVELER_FORM_VALUES)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError(
          'Could not connect to the registration service. Confirm the backend is running and try again.',
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  return {
    form,
    submitting,
    error,
    success,
    latestAdultBirthDate,
    update,
    handleSubmit,
  }
}
