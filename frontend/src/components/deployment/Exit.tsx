import { useState, type FormEvent } from 'react'
import { AlertTriangle, ArrowLeft, ArrowRight, BadgeCheck, PlaneTakeoff, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DateTimeField } from '../immigration/DateField'
import { Badge } from '@/components/shadcn/badge'
import { Button } from '@/components/shadcn/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/shadcn/card'
import { Input } from '@/components/shadcn/input'
import { Label } from '@/components/shadcn/label'
import { Textarea } from '@/components/shadcn/textarea'

const DEFAULT_EXIT_AIRPORT = 'Indira Gandhi International Airport, Delhi'

type ExitFormValues = {
  passportId: string
  exitDate: string
  exitTime: string
  exitAirport: string
  note: string
}

export interface ExitJourneyPayload {
  passport_id: string
  exited_at: string
  exit_airport: string
  note: string | null
}

function getCurrentDateValue(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getCurrentTimeValue(date: Date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

function createInitialValues(): ExitFormValues {
  const now = new Date()
  return {
    passportId: '',
    exitDate: getCurrentDateValue(now),
    exitTime: getCurrentTimeValue(now),
    exitAirport: DEFAULT_EXIT_AIRPORT,
    note: '',
  }
}

function toIsoDateTime(date: string, time: string): string {
  const [year, month, day] = date.split('-').map(Number)
  const [hours, minutes] = time.split(':').map(Number)
  return new Date(year, month - 1, day, hours, minutes).toISOString()
}

export default function Exit() {
  const [form, setForm] = useState<ExitFormValues>(createInitialValues)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const update = <K extends keyof ExitFormValues>(key: K, value: ExitFormValues[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
    setError('')
    setSuccess('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    const passportId = form.passportId.trim().toUpperCase()
    if (passportId.length < 7 || passportId.length > 50) {
      setError('Enter a valid Passport ID (7–50 characters).')
      return
    }

    if (!form.exitDate || !form.exitTime) {
      setError('Complete both exit date and time fields.')
      return
    }

    const exitTimestamp = new Date(`${form.exitDate}T${form.exitTime}`)
    if (Number.isNaN(exitTimestamp.getTime())) {
      setError('Enter a valid exit timestamp.')
      return
    }

    const exitAirport = form.exitAirport.trim()
    if (!exitAirport) {
      setError('Enter an exit airport.')
      return
    }

    const payload: ExitJourneyPayload = {
      passport_id: passportId,
      exited_at: toIsoDateTime(form.exitDate, form.exitTime),
      exit_airport: exitAirport,
      note: form.note.trim() || null,
    }

    // Frontend-only stub until the exit endpoint is connected.
    console.log('[Exit] Complete Journey payload:', payload)

    setSuccess(`Exit prepared for ${passportId} at ${exitAirport}. (Backend endpoint not connected yet.)`)
    setForm(createInitialValues())
  }

  return (
    <main className="w-full flex-1 px-2 pb-12 pt-7 max-[600px]:px-0 max-[600px]:pt-5">
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-6 flex items-center justify-between gap-4 max-[600px]:items-start">
          <div>
            <Link
              to="/deployment"
              className="mb-4 inline-flex items-center gap-2 text-xs font-medium tracking-[0.12em] text-white/55 no-underline transition-colors hover:text-cyan-100"
            >
              <ArrowLeft className="size-3.5" /> DEPLOYMENT
            </Link>
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-xl border border-cyan-200/15 bg-cyan-100/[0.06] text-cyan-100">
                <PlaneTakeoff className="size-5" />
              </span>
              <div>
                <p className="mb-1 text-[10px] font-semibold tracking-[0.2em] text-cyan-100/60">
                  AIRPORT DEPARTURE
                </p>
                <h1 className="text-2xl font-semibold tracking-[0.03em] text-white max-[600px]:text-xl">
                  Traveler exit
                </h1>
              </div>
            </div>
          </div>
          <Badge className="mt-9 border border-white/10 bg-white/[0.04] text-[10px] tracking-[0.12em] text-white/55 max-[600px]:hidden">
            <ShieldCheck data-icon="inline-start" /> DEPARTURE CLEARANCE
          </Badge>
        </div>

        <Card className="border-white/10 bg-[#0b1014]/95 text-white shadow-[0_24px_80px_rgba(0,0,0,0.35)]">
          <CardHeader className="gap-2 border-b border-white/[0.07] px-6 py-5 max-[600px]:px-4">
            <CardTitle className="text-lg tracking-wide text-white">Registration record</CardTitle>
            <CardDescription className="max-w-3xl text-sm leading-relaxed text-white/50">
              Record the traveler&apos;s departure details to close out their active visit. Required fields are marked with *.
            </CardDescription>
          </CardHeader>

          <CardContent className="px-6 py-6 max-[600px]:px-4">
            <form className="grid gap-8" onSubmit={handleSubmit}>
              <section className="grid gap-4" aria-labelledby="exit-section-title">
                <div>
                  <h2 id="exit-section-title" className="text-sm font-semibold tracking-wide text-white">
                    Exit details
                  </h2>
                  <p className="mt-1 text-xs text-white/45">
                    Passport identification, departure timestamp, and exit airport information.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-x-5 gap-y-5 max-[700px]:grid-cols-1">
                  <div className="grid content-start gap-2">
                    <Label htmlFor="exit-passport-id" className="text-sm text-white/80">
                      Passport ID *
                    </Label>
                    <Input
                      id="exit-passport-id"
                      type="text"
                      value={form.passportId}
                      onChange={(event) => update('passportId', event.target.value)}
                      minLength={7}
                      maxLength={50}
                      required
                      placeholder="GBP-874221X"
                      className="h-10 border-white/10 bg-black/35 text-white uppercase placeholder:normal-case placeholder:text-white/30 [color-scheme:dark]"
                    />
                    <p className="text-xs leading-relaxed text-white/45">
                      Will be normalized to uppercase.
                    </p>
                  </div>

                  <DateTimeField
                    id="exit-timestamp"
                    label="Exit timestamp"
                    value={form.exitDate}
                    onChange={(value) => update('exitDate', value)}
                    time={form.exitTime}
                    onTimeChange={(value) => update('exitTime', value)}
                  />

                  <div className="grid content-start gap-2 min-[701px]:col-span-2">
                    <Label htmlFor="exit-airport" className="text-sm text-white/80">
                      Exit airport
                    </Label>
                    <Input
                      id="exit-airport"
                      type="text"
                      value={form.exitAirport}
                      onChange={(event) => update('exitAirport', event.target.value)}
                      maxLength={200}
                      placeholder={DEFAULT_EXIT_AIRPORT}
                      className="h-10 border-white/10 bg-black/35 text-white placeholder:text-white/30 [color-scheme:dark]"
                    />
                    <p className="text-xs leading-relaxed text-white/45">
                      Prefilled with the default departure airport. Edit if exiting via another airport.
                    </p>
                  </div>

                  <div className="grid content-start gap-2 min-[701px]:col-span-2">
                    <Label htmlFor="exit-note" className="text-sm text-white/80">
                      Note
                    </Label>
                    <Textarea
                      id="exit-note"
                      value={form.note}
                      onChange={(event) => update('note', event.target.value)}
                      rows={3}
                      maxLength={2000}
                      placeholder="Optional"
                      className="min-h-24 resize-y border-white/10 bg-black/35 text-white placeholder:text-white/30"
                    />
                    <p className="text-xs leading-relaxed text-white/45">
                      Optional free-text departure remarks.
                    </p>
                  </div>
                </div>
              </section>

              {(error || success) && (
                <div
                  role={error ? 'alert' : 'status'}
                  className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${
                    error
                      ? 'border-rose-300/20 bg-rose-300/[0.06] text-rose-100'
                      : 'border-emerald-300/20 bg-emerald-300/[0.06] text-emerald-100'
                  }`}
                >
                  {error ? (
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  ) : (
                    <BadgeCheck className="mt-0.5 size-4 shrink-0" />
                  )}
                  <span>{error || success}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-4 border-t border-white/[0.07] pt-5 max-[600px]:flex-col-reverse max-[600px]:items-stretch">
                <p className="max-w-lg text-xs leading-relaxed text-white/40">
                  Fields marked with * are required. Submitting is currently stubbed on the frontend and logs the exit payload until the backend endpoint is connected.
                </p>
                <Button
                  type="submit"
                  size="lg"
                  className="h-11 min-w-52 cursor-pointer rounded-full bg-cyan-100 px-6 text-sm font-semibold text-[#071014] shadow-[0_6px_20px_rgba(165,243,252,0.18)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_10px_28px_rgba(165,243,252,0.35)] active:translate-y-0 active:scale-[0.98]"
                >
                  Complete Journey
                  <ArrowRight
                    data-icon="inline-end"
                    className="transition-transform duration-200 group-hover/button:translate-x-1"
                  />
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
