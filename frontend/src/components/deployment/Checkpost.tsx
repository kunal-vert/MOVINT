import { Shield } from 'lucide-react'
import DeploymentLogPage from './DeploymentLogPage'

export default function Checkpost() {
  return (
    <DeploymentLogPage
      deploymentType="POLICE_POST"
      title="Checkpost"
      bannerLabel="CHECKPOST"
      sectorCode="CP-01"
      subtitle="Police checkpost movement sighting and field log intake."
      icon={<Shield className="size-6" />}
    />
  )
}
