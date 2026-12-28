import type { ReactNode } from 'react'

export interface DeploymentLayoutProps {
  children?: ReactNode
}

/**
 * Tactical ISR layout wrapper shared by all /deployment/* routes.
 * Renders an MGRS-style topographic grid, scanline texture, edge vignette,
 * and a slow low-opacity red/amber radar sweep behind the route content.
 */
export default function DeploymentLayout({ children }: DeploymentLayoutProps) {
  return (
    <div className="relative flex flex-1 flex-col">
      {/* Fixed tactical background scoped to mounted /deployment/* views */}
      <div
        aria-hidden="true"
        className="tactical-surface pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {/* Subtle MGRS grid overlay */}
        <div className="tactical-grid absolute inset-0 opacity-90" />

        {/* Faint horizontal topographic contour rings in bottom-right corner */}
        <svg
          className="absolute -right-24 -bottom-24 h-[520px] w-[520px] opacity-[0.06]"
          viewBox="0 0 500 500"
          fill="none"
        >
          <circle cx="250" cy="250" r="80" stroke="#9ca37a" strokeWidth="1" />
          <circle cx="250" cy="250" r="135" stroke="#9ca37a" strokeWidth="1" strokeDasharray="6 8" />
          <circle cx="250" cy="250" r="190" stroke="#9ca37a" strokeWidth="1" />
          <circle cx="250" cy="250" r="240" stroke="#b91c1c" strokeWidth="0.75" strokeDasharray="3 10" />
          <line x1="250" y1="0" x2="250" y2="500" stroke="#9ca37a" strokeWidth="0.6" />
          <line x1="0" y1="250" x2="500" y2="250" stroke="#9ca37a" strokeWidth="0.6" />
        </svg>

        {/* Faint scanline texture */}
        <div className="tactical-scanlines absolute inset-0" />

        {/* Slow vertical ISR sweep accent */}
        <div className="tactical-sweep absolute inset-x-0 top-0 h-32" />

        {/* Vignette darkening toward edges */}
        <div className="tactical-vignette absolute inset-0" />
      </div>

      {/* Foreground deployment page content */}
      <div className="relative z-10 flex flex-1 flex-col">
        {children ?? (
          <main className="grid flex-1 place-items-center text-center">
            <p className="tactical-mono text-xs tracking-[0.22em] text-[#8f966c] uppercase">
              SELECT DEPLOYMENT SECTOR
            </p>
          </main>
        )}
      </div>
    </div>
  )
}
