import { Building2 } from 'lucide-react'
import DeploymentLogPage from './DeploymentLogPage'

export default function Hotel() {
  return (
    <DeploymentLogPage
      deploymentType="HOTEL"
      title="Hotel"
      bannerLabel="HOTEL"
      sectorCode="HT-02"
      subtitle="Hospitality occupancy log for registered foreign nationals."
      icon={<Building2 className="size-6" />}
    />
  )
}
