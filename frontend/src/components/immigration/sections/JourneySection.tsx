import { DateTimeField } from '../DateField'
import { SectionHeading, TextField } from '../FormControls'
import type { TravelerFormUpdateFn, TravelerFormValues } from '../types'

interface JourneySectionProps {
  form: TravelerFormValues
  onUpdate: TravelerFormUpdateFn
}

export default function JourneySection({ form, onUpdate }: JourneySectionProps) {
  return (
    <section className="grid gap-4" aria-labelledby="journey-section-title">
      <SectionHeading
        id="journey-section-title"
        title="Airport journey"
        description="The entry checkpoint and planned exit details for this active journey."
      />
      <div className="grid grid-cols-2 gap-x-5 gap-y-5 max-[700px]:grid-cols-1">
        <TextField
          id="entry-checkpoint-id"
          label="Airport entry checkpoint ID"
          value={form.entryCheckpointId}
          onChange={(value) => onUpdate('entryCheckpointId', value)}
          required
          placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
          helper="Use the UUID of an active checkpoint marked as an entry point. The backend currently has no checkpoint-list endpoint."
        />
        <DateTimeField
          id="expected-exit"
          label="Expected exit"
          value={form.expectedExitDate}
          onChange={(value) => onUpdate('expectedExitDate', value)}
          time={form.expectedExitTime}
          onTimeChange={(value) => onUpdate('expectedExitTime', value)}
          required
        />
      </div>
    </section>
  )
}
