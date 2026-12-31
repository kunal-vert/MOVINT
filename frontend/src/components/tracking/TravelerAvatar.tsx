import { useState } from 'react'
import { getInitials } from '@/utils/formatters'

export interface TravelerAvatarProps {
  fullName: string
  photoUrl: string | null
}

/** Displays a traveler's photo with graceful fallback to uppercase initials. */
export default function TravelerAvatar({ fullName, photoUrl }: TravelerAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const showImage = Boolean(photoUrl && failedUrl !== photoUrl)

  return (
    <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl border border-white/12 bg-white/[0.06] text-[14px] font-semibold tracking-[0.04em] text-[#ececea]">
      {showImage ? (
        <img
          src={photoUrl!}
          alt={fullName}
          onError={() => setFailedUrl(photoUrl)}
          className="size-full object-cover"
        />
      ) : (
        getInitials(fullName)
      )}
    </div>
  )
}
