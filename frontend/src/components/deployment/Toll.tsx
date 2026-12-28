import { Milestone } from 'lucide-react'
import DeploymentLogPage from './DeploymentLogPage'

export default function Toll() {
  return (
    <DeploymentLogPage
      deploymentType="TOLL"
      title="Toll"
      bannerLabel="TOLL"
      sectorCode="TL-04"
      subtitle="Highway toll plaza intercept and transit sighting log."
      icon={<Milestone className="size-6" />}
    />
  )
}
