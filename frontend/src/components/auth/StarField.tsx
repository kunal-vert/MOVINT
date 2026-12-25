import { useEffect, useMemo, useRef } from "react";
import Particles, { useParticlesProvider } from "@tsparticles/react";
import type { ISourceOptions } from "@tsparticles/engine";

const REDUCED_MOTION =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Renders an interactive drifting dust and starfield layer behind login screens.
 * Must be rendered inside a <ParticlesProvider>.
 */
export default function StarField() {
  const { loaded } = useParticlesProvider();
  const auraRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (REDUCED_MOTION) return;

    const handlePointerMove = (event: PointerEvent) => {
      const aura = auraRef.current;
      if (!aura) return;
      aura.style.setProperty("--mx", `${event.clientX}px`);
      aura.style.setProperty("--my", `${event.clientY}px`);
      aura.style.opacity = "1";
    };

    const handlePointerLeave = () => {
      if (auraRef.current) {
        auraRef.current.style.opacity = "0";
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, []);

  const options: ISourceOptions = useMemo(
    () => ({
      fullScreen: { enable: false },
      background: { color: "transparent" },
      detectRetina: true,
      fpsLimit: 60,
      interactivity: {
        detectsOn: "window",
        events: {
          onHover: {
            enable: !REDUCED_MOTION,
            mode: ["grab", "bubble", "parallax"],
          },
          onClick: {
            enable: !REDUCED_MOTION,
            mode: "repulse",
          },
        },
        modes: {
          grab: {
            distance: 155,
            links: {
              opacity: 0.24,
              color: "#cbd5e1",
              blink: false,
              consent: false,
            },
          },
          bubble: {
            distance: 140,
            size: 2.7,
            duration: 1.8,
            opacity: 0.88,
            mix: false,
          },
          parallax: {
            force: 22,
            smooth: 18,
          },
          repulse: {
            distance: 120,
            duration: 0.45,
            speed: 0.8,
          },
        },
      },
      particles: {
        number: { value: 145, density: { enable: true } },
        color: { value: ["#ececea", "#cbd5e1", "#94a3b8", "#d6d3d1"] },
        shape: { type: "circle" },
        size: { value: { min: 0.5, max: 1.75 } },
        opacity: {
          value: { min: 0.14, max: 0.62 },
          animation: {
            enable: !REDUCED_MOTION,
            speed: 0.45,
            sync: false,
          },
        },
        move: {
          enable: !REDUCED_MOTION,
          speed: { min: 0.08, max: 0.28 },
          random: true,
          direction: "none",
          outModes: { default: "out" },
        },
      },
    }),
    [],
  );

  return (
    <>
      {!REDUCED_MOTION && (
        <div
          ref={auraRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 opacity-0 transition-opacity duration-500"
          style={{
            background:
              "radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), rgba(226, 232, 240, 0.055), rgba(148, 163, 184, 0.02) 38%, transparent 72%)",
          }}
        />
      )}
      {loaded && (
        <div className="pointer-events-none fixed inset-0 z-0">
          <Particles id="eden-stars" className="h-full w-full" options={options} />
        </div>
      )}
    </>
  );
}
