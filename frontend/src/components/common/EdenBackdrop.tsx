import type { ReactNode } from 'react'
import { ParticlesProvider } from '@tsparticles/react'
import { loadSlim } from '@tsparticles/slim'
import StarField from '../auth/StarField'

export interface EdenBackdropProps {
  children?: ReactNode
  /** Optional extra classes appended to the foreground content wrapper. */
  className?: string
}

/**
 * Shared dark gradient + starfield + grain backdrop and Inter typography shell.
 * Reuses the exact `.eden-bg`, `.eden-grain`, `.eden-font`, and `<StarField />`
 * primitives already rendered by the Login (`EdenSignIn`) and pre-auth screens.
 */
export default function EdenBackdrop({ children, className = '' }: EdenBackdropProps) {
  return (
    <ParticlesProvider init={loadSlim}>
      <div className="relative flex flex-1 flex-col">
        {/* Fixed full-viewport backdrop kept at z-0 so grain stays behind foreground UI and Navbar */}
        <div
          aria-hidden="true"
          className="eden-bg eden-grain pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <StarField />
        </div>

        {/* Foreground content inheriting the shared Inter font stack */}
        <div className={`eden-font relative z-10 flex flex-1 flex-col ${className}`.trim()}>
          {children}
        </div>
      </div>
    </ParticlesProvider>
  )
}
