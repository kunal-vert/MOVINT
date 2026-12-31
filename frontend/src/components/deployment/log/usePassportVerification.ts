import { useCallback, useState } from 'react'
import { ApiError } from '@/services/apiClient'
import { fetchTravelerByPassport } from '@/services/immigrationApi'
import type { VerificationState, VerifiedTraveler } from './types'

export interface UsePassportVerificationResult {
  verification: VerificationState
  verifyPassport: (rawPassportId: string) => Promise<VerifiedTraveler | null>
  resetVerification: () => void
}

/**
 * Manages passport verification lookup and state machine against
 * GET /MOVINT/V2/Immigration/view/{passport_id}.
 */
export function usePassportVerification(): UsePassportVerificationResult {
  const [verification, setVerification] = useState<VerificationState>({ status: 'idle' })

  const resetVerification = useCallback(() => {
    setVerification({ status: 'idle' })
  }, [])

  const verifyPassport = useCallback(async (rawPassportId: string): Promise<VerifiedTraveler | null> => {
    const normalizedId = rawPassportId.trim().toUpperCase()
    if (!normalizedId) {
      setVerification({ status: 'idle' })
      return null
    }

    setVerification({ status: 'checking', passportId: normalizedId })

    try {
      const body = await fetchTravelerByPassport(normalizedId, {
        fallbackError: 'Unable to verify passport ID.',
      })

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
        'journeys' in body && Array.isArray(body.journeys)
          ? (body.journeys as Record<string, unknown>[])
          : []

      const verified: VerifiedTraveler = {
        passportId: String(travelerData.passport_id ?? normalizedId),
        fullName: String(travelerData.full_name ?? 'Unknown'),
        nationality: String(travelerData.nationality ?? 'Unknown'),
        watchFlag: Boolean(travelerData.watch_flag),
        journeyStatus: journeysData[0]?.status ? String(journeysData[0].status) : null,
      }

      setVerification({ status: 'verified', traveler: verified })
      return verified
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setVerification({
          status: 'not_found',
          passportId: normalizedId,
          message: `No registered traveler found for passport ID ${normalizedId}.`,
        })
        return null
      }
      if (err instanceof ApiError) {
        setVerification({
          status: 'error',
          passportId: normalizedId,
          message: err.message,
        })
        return null
      }
      setVerification({
        status: 'error',
        passportId: normalizedId,
        message: 'Could not reach traveler verification API. Confirm the backend is running.',
      })
      return null
    }
  }, [])

  return { verification, verifyPassport, resetVerification }
}
