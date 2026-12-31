import type { ReactNode } from 'react'

export type JourneyStatus = 'ACTIVE' | 'COMPLETED' | 'OVERDUE' | 'FLAGGED'

export interface ComponentBaseProps {
  className?: string
  children?: ReactNode
}
