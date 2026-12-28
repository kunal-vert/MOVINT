import { TrainFront } from 'lucide-react'
import DeploymentLogPage from './DeploymentLogPage'

export default function Railway() {
  return (
    <DeploymentLogPage
      deploymentType="RAILWAY"
      title="Railway"
      bannerLabel="RAILWAY"
      sectorCode="RW-03"
      subtitle="Rail corridor station transit log and boarding sighting intake."
      icon={<TrainFront className="size-6" />}
    />
  )
}
