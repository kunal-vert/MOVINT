import { useEffect, useState } from 'react'
import { formatUtcClock } from '@/utils/date'

/**
 * Returns the current UTC clock string (HH:mm:ss UTC), refreshing once per second.
 * React bails out when the formatted second is unchanged, avoiding extra rerenders.
 */
export function useUtcClock(): string {
  const [utcClock, setUtcClock] = useState(() => formatUtcClock(new Date()))

  useEffect(() => {
    const timer = window.setInterval(() => {
      setUtcClock(formatUtcClock(new Date()))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  return utcClock
}
