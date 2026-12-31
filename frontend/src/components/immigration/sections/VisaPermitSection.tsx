import { DateTimeField } from '../DateField'
import { SectionHeading, TextareaField, TextField } from '../FormControls'
import type { TravelerFormUpdateFn, TravelerFormValues } from '../types'

interface VisaPermitSectionProps {
  form: TravelerFormValues
  onUpdate: TravelerFormUpdateFn
}

export default function VisaPermitSection({ form, onUpdate }: VisaPermitSectionProps) {
  return (
    <section className="grid gap-4" aria-labelledby="visa-section-title">
      <SectionHeading
        id="visa-section-title"
        title="Visa and permit"
        description="Visa data and the permit validity period for this journey."
      />
      <div className="grid grid-cols-2 gap-x-5 gap-y-5 max-[700px]:grid-cols-1">
        <TextField
          id="visa-type"
          label="Visa type"
          value={form.visaType}
          onChange={(value) => onUpdate('visaType', value)}
          minLength={2}
          maxLength={100}
          required
          placeholder="Visa type"
        />
        <TextField
          id="visa-number"
          label="Visa number"
          value={form.visaNumber}
          onChange={(value) => onUpdate('visaNumber', value)}
          maxLength={100}
          placeholder="Optional"
        />
        <TextField
          id="permit-type"
          label="Permit type"
          value={form.permitType}
          onChange={(value) => onUpdate('permitType', value)}
          maxLength={200}
          placeholder="ILP, RAP, tourist visa, etc."
        />
        <TextField
          id="permit-issued-by"
          label="Permit issued by"
          value={form.permitIssuedBy}
          onChange={(value) => onUpdate('permitIssuedBy', value)}
          maxLength={255}
          placeholder="Issuing authority"
        />
        <DateTimeField
          id="permit-valid-from"
          label="Permit valid from"
          value={form.permitValidFromDate}
          onChange={(value) => onUpdate('permitValidFromDate', value)}
          time={form.permitValidFromTime}
          onTimeChange={(value) => onUpdate('permitValidFromTime', value)}
          required
        />
        <DateTimeField
          id="permit-valid-to"
          label="Permit valid to"
          value={form.permitValidToDate}
          onChange={(value) => onUpdate('permitValidToDate', value)}
          time={form.permitValidToTime}
          onTimeChange={(value) => onUpdate('permitValidToTime', value)}
          required
        />
        <div className="min-[701px]:col-span-2">
          <TextareaField
            id="permit-permitted-states"
            label="Permit permitted states"
            value={form.permitPermittedStates}
            onChange={(value) => onUpdate('permitPermittedStates', value)}
            helper="Optional. Separate multiple states with commas or new lines."
          />
        </div>
      </div>
    </section>
  )
}
