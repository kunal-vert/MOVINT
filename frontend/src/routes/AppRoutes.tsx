import { lazy, Suspense } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import Navbar from '../components/common/Navbar'
import deploymentPoints from '../components/deployment/deploymentPoints'

const PageNotFound = lazy(() => import('../components/common/PageNotFound'))
const RoutePreview = lazy(() => import('../components/common/RoutePreview'))
const UiDeployment = lazy(() => import('../components/deployment/UiDeployment'))
const CountrySelector = lazy(() => import('../components/auth/CountrySelector'))
const EdenSignIn = lazy(() => import('../components/auth/EdenSignIn'))
const TravelerForm = lazy(() => import('../components/immigration/TravelerForm'))
const Alerts = lazy(() => import('../pages/Alerts'))
const Geomap = lazy(() => import('../pages/Geomap'))
const Tracking = lazy(() => import('../pages/Tracking'))

/** Shared layout shell for authenticated main application routes. */
function AppShell() {
  return (
    <div className="dark flex min-h-screen flex-col bg-black px-8 pt-5.5 max-[600px]:px-3.5 max-[600px]:pt-3.5">
      <Navbar />
      <Outlet />
    </div>
  )
}

/** Top-level application route configuration. */
export default function AppRoutes() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" aria-busy="true" />}>
      <Routes>
        <Route path="/operationC" element={<CountrySelector />} />
        <Route path="/login" element={<EdenSignIn />} />
        <Route element={<AppShell />}>
          <Route path="/" element={<Navigate to="/tracking" replace />} />
          <Route path="/tracking" element={<Tracking />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/geomap" element={<Geomap />} />
          <Route path="/deployment" element={<UiDeployment />}>
            {deploymentPoints.map(({ label, path }) => (
              <Route
                key={path}
                path={path}
                element={
                  path === 'airport' ? (
                    <TravelerForm />
                  ) : (
                    <RoutePreview fileName={label} />
                  )
                }
              />
            ))}
          </Route>
          <Route path="*" element={<PageNotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
