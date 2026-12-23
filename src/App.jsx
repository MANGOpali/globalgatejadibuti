import { lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import HomePage from './pages/HomePage'
import PageErrorBoundary from './components/PageErrorBoundary'

// inner pages load on demand so the home page ships less JavaScript
const BlogListPage = lazy(() => import('./pages/BlogListPage'))
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'))
const DestinationPage = lazy(() => import('./pages/DestinationPage'))
const ServicePage = lazy(() => import('./pages/ServicePage'))
const LocalPage = lazy(() => import('./pages/LocalPage'))
const VideosPage = lazy(() => import('./pages/VideosPage'))
const IntakesPage = lazy(() => import('./pages/IntakesPage'))
const ReviewPage = lazy(() => import('./pages/ReviewPage'))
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
        <Route path="/study-in-uk-from-nepal" element={<DestinationPage />} />
        <Route path="/study-in-australia-from-nepal" element={<DestinationPage />} />
        <Route path="/study-in-canada-from-nepal" element={<DestinationPage />} />
        <Route path="/study-in-new-zealand-from-nepal" element={<DestinationPage />} />
        <Route path="/study-in-usa-from-nepal" element={<DestinationPage />} />
        <Route path="/study-in-japan-from-nepal" element={<DestinationPage />} />
        <Route path="/study-in-south-korea-from-nepal" element={<DestinationPage />} />
        <Route path="/ielts-classes-jadibuti" element={<ServicePage />} />
        <Route path="/pte-classes-jadibuti" element={<ServicePage />} />
        <Route path="/uk-student-visa-process" element={<ServicePage />} />
        <Route path="/australia-student-visa-process" element={<ServicePage />} />
        <Route path="/scholarships" element={<ServicePage />} />
        <Route path="/study-abroad-consultancy-jadibuti" element={<LocalPage />} />
        <Route path="/educational-consultancy-jadibuti" element={<LocalPage />} />
        <Route path="/study-abroad-consultancy-koteshwor" element={<LocalPage />} />
        <Route path="/study-abroad-consultancy-baneshwor" element={<LocalPage />} />
        <Route path="/study-abroad-consultancy-pepsicola" element={<LocalPage />} />
        <Route path="/videos" element={<VideosPage />} />
        <Route path="/study-abroad-intakes-2027" element={<IntakesPage />} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
    </PageErrorBoundary>
  )
}
