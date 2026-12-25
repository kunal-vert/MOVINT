import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ParticlesProvider } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import { Shield } from "lucide-react";
import { Checkbox } from "@/components/shadcn/checkbox";
import StarField from "./StarField";

export type DefenceCountry = "India" | "Pakistan";

interface CountryOption {
  id: string;
  country: DefenceCountry;
  code: string;
  sector: string;
  descriptor: string;
}

const COUNTRY_OPTIONS: CountryOption[] = [
  {
    id: "country-india",
    country: "India",
    code: "IND",
    sector: "SECTOR-01",
    descriptor: "National Defence Jurisdiction",
  },
  {
    id: "country-pakistan",
    country: "Pakistan",
    code: "PAK",
    sector: "SECTOR-02",
    descriptor: "National Defence Jurisdiction",
  },
];

/**
 * Operational country selection page rendered at `/operationC`.
 * Selecting India and continuing navigates to `/login`.
 */
export default function CountrySelector() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<DefenceCountry | null>(null);
  const [statusMessage, setStatusMessage] = useState("");

  const handleToggle = (country: DefenceCountry, checked: boolean) => {
    setSelected(checked ? country : null);
    setStatusMessage("");
  };

  const handleContinue = () => {
    if (!selected) {
      setStatusMessage("Designate an operational country to proceed.");
      return;
    }
    if (selected === "India") {
      navigate("/login");
      return;
    }
    setStatusMessage("AUTHORIZATION RESTRICTED: Select India to proceed to login.");
  };

  const hasSelection = selected !== null;

  return (
    <ParticlesProvider init={loadSlim}>
      <div className="eden-bg eden-grain relative min-h-dvh overflow-hidden">
        <StarField />

        <div
          className="relative z-10 mx-auto flex min-h-dvh max-w-[560px] flex-col items-center justify-center px-6 text-center"
          style={{
            fontFamily: "'Inter', system-ui, sans-serif",
            paddingTop: "env(safe-area-inset-top)",
            paddingBottom: "env(safe-area-inset-bottom)",
          }}
        >
          {/* Defence-style classification header */}
          <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 backdrop-blur-sm">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/75 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            <Shield className="size-3.5 text-[#cbd5e1]" aria-hidden="true" />
            <span className="font-mono text-[10.5px] font-semibold tracking-[0.22em] text-[#cbd5e1] uppercase">
              DEFENCE COMMAND // THEATRE ACCESS
            </span>
          </div>

          <h1 className="text-[28px] font-bold tracking-[0.06em] text-[#ececea] uppercase max-[520px]:text-[23px]">
            Choose Country of Operation
          </h1>

          <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-[#8c8c8a]">
            Designate your defence sector jurisdiction prior to authentication.
          </p>

          {/* Two country checkbox options */}
          <div
            role="group"
            aria-label="Operational country selection"
            className="mt-12 grid w-full grid-cols-2 gap-4 max-[520px]:grid-cols-1"
          >
            {COUNTRY_OPTIONS.map((option) => {
              const isSelected = selected === option.country;
              return (
                <label
                  key={option.id}
                  htmlFor={option.id}
                  className={[
                    "group relative flex cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-200 ease-out select-none",
                    "hover:-translate-y-0.5",
                    isSelected
                      ? "border-[#dcdcd8]/60 bg-white/[0.09] shadow-[0_12px_36px_rgba(255,255,255,0.08)]"
                      : "border-white/10 bg-white/[0.025] hover:border-white/25 hover:bg-white/[0.05]",
                  ].join(" ")}
                >
                  {/* Subtle tactical corner ticks */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-2 left-2 size-2 border-t border-l transition-colors ${
                      isSelected
                        ? "border-[#ececea]/65"
                        : "border-white/15 group-hover:border-white/30"
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute right-2 bottom-2 size-2 border-r border-b transition-colors ${
                      isSelected
                        ? "border-[#ececea]/65"
                        : "border-white/15 group-hover:border-white/30"
                    }`}
                  />

                  <div className="flex items-start justify-between gap-3">
                    <span className="font-mono text-[10.5px] font-medium tracking-[0.18em] text-[#94a3b8]">
                      {option.code} // {option.sector}
                    </span>
                    <Checkbox
                      id={option.id}
                      checked={isSelected}
                      onCheckedChange={(checked) =>
                        handleToggle(option.country, checked === true)
                      }
                      aria-label={option.country}
                      className="size-4.5 cursor-pointer rounded-[4px] border-white/30 bg-black/40 data-checked:border-[#ececea] data-checked:bg-[#ececea] data-checked:text-[#0b0b0b]"
                    />
                  </div>

                  <div className="mt-6">
                    <div className="text-lg font-semibold tracking-wide text-[#ececea]">
                      {option.country}
                    </div>
                    <div className="mt-1 text-xs text-[#8c8c8a]">
                      {option.descriptor}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>

          {/* Status feedback */}
          <p
            role="status"
            className="mt-5 min-h-[18px] font-mono text-[12px] tracking-[0.04em] text-[#a5a5a2]"
          >
            {statusMessage ||
              (selected
                ? `SECTOR LOCKED: ${selected.toUpperCase()} (${selected === "India" ? "IND" : "PAK"})`
                : "")}
          </p>

          {/* Continue button */}
          <button
            type="button"
            onClick={handleContinue}
            className={[
              "cursor-pointer rounded-full w-full max-w-85 h-13.5 text-[15px] font-semibold",
              "transition-all duration-200 ease-out",
              "hover:-translate-y-0.5 hover:scale-[1.02] active:translate-y-0 active:scale-[.98]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40",
              hasSelection
                ? "bg-[#dcdcd8] text-[#1a1a1a] hover:bg-white hover:shadow-[0_10px_28px_rgba(255,255,255,0.16)]"
                : "bg-white/10 text-[#9a9a98] hover:bg-white/15 hover:text-[#ececea] hover:shadow-[0_8px_24px_rgba(255,255,255,0.08)]",
            ].join(" ")}
            style={{ marginTop: "clamp(28px, 6vh, 52px)" }}
          >
            Continue
          </button>

          <p className="mt-7 font-mono text-[10.5px] tracking-[0.16em] text-[#6f6f6d] uppercase">
            MOVINT // SECURE PRE-AUTH CLEARANCE
          </p>
        </div>
      </div>
    </ParticlesProvider>
  );
}
