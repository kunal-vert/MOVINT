import { Checkbox } from '@/components/shadcn/checkbox'
import { Label } from '@/components/shadcn/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/shadcn/select'
import DateField from '../DateField'
import { SectionHeading, TextField } from '../FormControls'
import type { TravelerFormUpdateFn, TravelerFormValues } from '../types'

interface TravelerDetailsSectionProps {
  form: TravelerFormValues
  latestAdultBirthDate: Date
  onUpdate: TravelerFormUpdateFn
}

export default function TravelerDetailsSection({
  form,
  latestAdultBirthDate,
  onUpdate,
}: TravelerDetailsSectionProps) {
  return (
    <section className="grid gap-4" aria-labelledby="traveler-section-title">
      <SectionHeading
        id="traveler-section-title"
        title="Traveler details"
        description="Identity information as recorded on travel documents."
      />
      <div className="grid grid-cols-2 gap-x-5 gap-y-5 max-[700px]:grid-cols-1">
        <TextField
          id="full-name"
          label="Full name"
          value={form.fullName}
          onChange={(value) => onUpdate('fullName', value)}
          minLength={2}
          maxLength={50}
          required
          placeholder="Name as shown on passport"
        />
        <TextField
          id="passport-id"
          label="Passport ID"
          value={form.passportId}
          onChange={(value) => onUpdate('passportId', value)}
          minLength={7}
          maxLength={50}
          required
          placeholder="GBP-874221X"
          helper="Will be normalized to uppercase."
        />
        <TextField
          id="nationality"
          label="Nationality"
          value={form.nationality}
          onChange={(value) => onUpdate('nationality', value)}
          minLength={2}
          maxLength={30}
          required
          placeholder="Country of citizenship"
        />
        <div className="grid content-start gap-2">
          <Label htmlFor="gender" className="text-sm text-white/80">Gender</Label>
          <Select
            value={form.gender}
            onValueChange={(value) => onUpdate('gender', value ?? 'unknown')}
          >
            {/* Override SelectTrigger's default data-[size=default]:h-8 so Gender matches Nationality (h-10) */}
            <SelectTrigger
              id="gender"
              className="h-10 w-full border-white/10 bg-black/35 text-white data-[size=default]:h-10"
            >
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent className="border-white/10 bg-[#0b1116] text-white">
              <SelectItem value="unknown">Unknown</SelectItem>
              <SelectItem value="female">Female</SelectItem>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <DateField
          id="date-of-birth"
          label="Date of birth"
          value={form.dateOfBirth}
          onChange={(value) => onUpdate('dateOfBirth', value)}
          maxDate={latestAdultBirthDate}
          required
        />
        <TextField
          id="occupation"
          label="Occupation"
          value={form.occupation}
          onChange={(value) => onUpdate('occupation', value)}
          minLength={2}
          maxLength={50}
          required
          placeholder="Occupation"
          helper="Also used as the permit occupation in the current API."
        />
        <div className="min-[701px]:col-span-2">
          <TextField
            id="photo-url"
            label="Photo URL or path"
            value={form.photoUrl}
            onChange={(value) => onUpdate('photoUrl', value)}
            maxLength={2000}
            placeholder="https://… or a stored image path"
            helper="Optional. The backend stores this as a text path."
          />
        </div>
        <div className="grid grid-cols-2 gap-3 max-[700px]:col-span-1 max-[700px]:grid-cols-1 min-[701px]:col-span-2">
          <div className="flex min-h-10 items-center gap-3 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2">
            <Checkbox
              id="criminal-record"
              checked={form.criminalRecord}
              onCheckedChange={(checked) => onUpdate('criminalRecord', checked === true)}
              className="border-white/25 data-checked:border-cyan-200 data-checked:bg-cyan-200 data-checked:text-black"
            />
            <Label htmlFor="criminal-record" className="cursor-pointer text-sm text-white/75">
              Criminal record recorded
            </Label>
          </div>
          <div className="flex min-h-10 items-center gap-3 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2">
            <Checkbox
              id="watch-flag"
              checked={form.watchFlag}
              onCheckedChange={(checked) => onUpdate('watchFlag', checked === true)}
              className="border-white/25 data-checked:border-cyan-200 data-checked:bg-cyan-200 data-checked:text-black"
            />
            <Label htmlFor="watch-flag" className="cursor-pointer text-sm text-white/75">
              Watch flag (watchlist)
            </Label>
          </div>
        </div>
      </div>
    </section>
  )
}
