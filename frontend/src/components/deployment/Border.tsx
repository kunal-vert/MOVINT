import { Crosshair } from 'lucide-react'
import DeploymentLogPage from './DeploymentLogPage'

export default function Border() {
  return (
    <DeploymentLogPage
      deploymentType="BORDER_POST"
      title="Border"
      bannerLabel="BORDER"
      sectorCode="BD-05"
      subtitle="Border post crossing log and perimeter sighting intake."
      icon={<Crosshair className="size-6" />}
    />
  )
}
