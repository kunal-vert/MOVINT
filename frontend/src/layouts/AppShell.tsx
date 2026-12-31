import { Outlet } from 'react-router-dom'
import Navbar from '../components/common/Navbar'

/** Shared layout shell for authenticated main application routes. */
export default function AppShell() {
  return (
    <div className="dark flex min-h-screen flex-col bg-black px-8 pt-5.5 max-[600px]:px-3.5 max-[600px]:pt-3.5">
      <Navbar />
      <Outlet />
    </div>
  )
}
