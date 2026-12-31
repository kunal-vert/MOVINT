import type { ReactNode } from 'react'
import EdenBackdrop from '../components/common/EdenBackdrop'

export interface DeploymentLayoutProps {
  children?: ReactNode
}

/**
 * Calm dark layout wrapper shared by all /deployment/* routes.
 * Renders the reusable Eden starfield backdrop and Inter font layer
 * behind the active deployment page.
 */
export default function DeploymentLayout({ children }: DeploymentLayoutProps) {
  return (
    <EdenBackdrop>
      {children ?? (
        <main className="grid flex-1 place-items-center text-center">
          <p className="text-[13px] font-medium tracking-[0.08em] text-[#8c8c8a] uppercase">
            Select deployment sector
          </p>
        </main>
      )}
    </EdenBackdrop>
  )
}
