export interface VerifiedTraveler {
  passportId: string
  fullName: string
  nationality: string
  watchFlag: boolean
  journeyStatus: string | null
}

export type VerificationState =
  | { status: 'idle' }
  | { status: 'checking'; passportId: string }
  | { status: 'verified'; traveler: VerifiedTraveler }
  | { status: 'not_found'; passportId: string; message: string }
  | { status: 'error'; passportId: string; message: string }

export interface DeploymentLogFormValues {
  passportId: string
  locationName: string
  timestamp: string
  notes: string
}
