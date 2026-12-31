export interface TravelerFormValues {
  passportId: string
  nationality: string
  fullName: string
  dateOfBirth: string
  gender: string
  photoUrl: string
  criminalRecord: boolean
  watchFlag: boolean
  entryCheckpointId: string
  occupation: string
  visaType: string
  visaNumber: string
  permitType: string
  permitIssuedBy: string
  permitValidFromDate: string
  permitValidFromTime: string
  permitValidToDate: string
  permitValidToTime: string
  permitPermittedStates: string
  expectedExitDate: string
  expectedExitTime: string
}

export const INITIAL_TRAVELER_FORM_VALUES: TravelerFormValues = {
  passportId: '',
  nationality: '',
  fullName: '',
  dateOfBirth: '',
  gender: 'unknown',
  photoUrl: '',
  criminalRecord: false,
  watchFlag: false,
  entryCheckpointId: '',
  occupation: '',
  visaType: '',
  visaNumber: '',
  permitType: '',
  permitIssuedBy: '',
  permitValidFromDate: '',
  permitValidFromTime: '',
  permitValidToDate: '',
  permitValidToTime: '',
  permitPermittedStates: '',
  expectedExitDate: '',
  expectedExitTime: '',
}

export type TravelerFormUpdateFn = <K extends keyof TravelerFormValues>(
  key: K,
  value: TravelerFormValues[K],
) => void
