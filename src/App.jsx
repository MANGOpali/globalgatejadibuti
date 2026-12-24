import { lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import HomePage from './pages/HomePage'
import PageErrorBoundary from './components/PageErrorBoundary'
import { INTAKES_PATH, CALC_PATH } from './structuredData'
// page slugs from Sanity (scripts/fetch-content.mjs), so a new destination/service/area page gets its route automatically
import routes from './data/routes.generated.json'

// inner pages load on demand so the home page ships less JavaScript
const BlogListPage = lazy(() => import('./pages/BlogListPage'))
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'))
const DestinationPage = lazy(() => import('./pages/DestinationPage'))
const ServicePage = lazy(() => import('./pages/ServicePage'))
const LocalPage = lazy(() => import('./pages/LocalPage'))
const VideosPage = lazy(() => import('./pages/VideosPage'))
const IntakesPage = lazy(() => import('./pages/IntakesPage'))
const CostCalculatorPage = lazy(() => import('./pages/CostCalculatorPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

export default function App() {
  const { pathname } = useLocation()
  return (
    // keyed by path so a failed page doesn't stay broken after navigating elsewhere
    <PageErrorBoundary key={pathname}>
    <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/blog" element={<BlogListPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        {routes.destinations.map(slug => <Route key={slug} path={`/${slug}`} element={<DestinationPage />} />)}
        {routes.services.map(slug => <Route key={slug} path={`/${slug}`} element={<ServicePage />} />)}
        {routes.areas.map(slug => <Route key={slug} path={`/${slug}`} element={<LocalPage />} />)}
        <Route path="/videos" element={<VideosPage />} />
        <Route path={INTAKES_PATH} element={<IntakesPage />} />
        <Route path={CALC_PATH} element={<CostCalculatorPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
    </PageErrorBoundary>
  )
}
