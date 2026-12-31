import { AlertTriangle, ArrowLeft, ArrowRight, BadgeCheck, Loader2, Plane, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/shadcn/badge'
import { Button } from '@/components/shadcn/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/shadcn/card'
import { Separator } from '@/components/shadcn/separator'
import JourneySection from './sections/JourneySection'
import TravelerDetailsSection from './sections/TravelerDetailsSection'
import VisaPermitSection from './sections/VisaPermitSection'
import { useTravelerRegistration } from './useTravelerRegistration'

export default function TravelerForm() {
  const {
    form,
    submitting,
    error,
    success,
    latestAdultBirthDate,
    update,
    handleSubmit,
  } = useTravelerRegistration()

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
                <Plane className="size-5" />
              </span>
              <div>
                <p className="mb-1 text-[10px] font-semibold tracking-[0.2em] text-cyan-100/60">
                  AIRPORT IMMIGRATION
                </p>
                <h1 className="text-2xl font-semibold tracking-[0.03em] text-white max-[600px]:text-xl">
                  Traveler registration
                </h1>
              </div>
            </div>
          </div>
          <Badge className="mt-9 border border-white/10 bg-white/[0.04] text-[10px] tracking-[0.12em] text-white/55 max-[600px]:hidden">
            <ShieldCheck data-icon="inline-start" /> SECURE INTAKE
          </Badge>
        </div>

        <Card className="border-white/10 bg-[#0b1014]/95 text-white shadow-[0_24px_80px_rgba(0,0,0,0.35)]">
          <CardHeader className="gap-2 border-b border-white/[0.07] px-6 py-5 max-[600px]:px-4">
            <CardTitle className="text-lg tracking-wide text-white">Registration record</CardTitle>
            <CardDescription className="max-w-3xl text-sm leading-relaxed text-white/50">
              Enter the traveler, journey, visa, and permit details required to open an active airport journey. Required fields are marked with *.
            </CardDescription>
          </CardHeader>

          <CardContent className="px-6 py-6 max-[600px]:px-4">
            <form className="grid gap-8" onSubmit={handleSubmit}>
              <TravelerDetailsSection
                form={form}
                latestAdultBirthDate={latestAdultBirthDate}
                onUpdate={update}
              />

              <Separator className="bg-white/[0.08]" />

              <JourneySection form={form} onUpdate={update} />

              <Separator className="bg-white/[0.08]" />

              <VisaPermitSection form={form} onUpdate={update} />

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
                  Submitting creates or updates the traveler record and opens an active journey through the existing registration API.
                </p>
                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting}
                  className="h-11 min-w-52 cursor-pointer rounded-full bg-cyan-100 px-6 text-sm font-semibold text-[#071014] shadow-[0_6px_20px_rgba(165,243,252,0.18)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_10px_28px_rgba(165,243,252,0.35)] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 data-icon="inline-start" className="animate-spin" />
                      Registering…
                    </>
                  ) : (
                    <>
                      Register traveler
                      <ArrowRight
                        data-icon="inline-end"
                        className="transition-transform duration-200 group-hover/button:translate-x-1"
                      />
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
