import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import LandingPage from '@/pages/LandingPage';
import { SEO_LANDING_PAGES } from '@/data/seoLandingPages';

const DashboardPage = lazy(() => import('@/pages/DashboardPage'));
const UploadPage = lazy(() => import('@/pages/UploadPage'));
const EditorPage = lazy(() => import('@/pages/EditorPage'));
const ExportPage = lazy(() => import('@/pages/ExportPage'));
const HowItWorksPage = lazy(() => import('@/pages/HowItWorksPage'));
const GuidesPage = lazy(() => import('@/pages/GuidesPage'));
const ReelsCaptionsGuidePage = lazy(() => import('@/pages/ReelsCaptionsGuidePage'));
const HinglishSubtitlesGuidePage = lazy(() => import('@/pages/HinglishSubtitlesGuidePage'));
const BlogIndexPage = lazy(() => import('@/pages/BlogIndexPage'));
const BlogArticlePage = lazy(() => import('@/pages/BlogArticlePage'));
const SeoLandingPage = lazy(() => import('@/pages/SeoLandingPage'));
const PrivacyPage = lazy(() => import('@/pages/PrivacyPage'));
const TermsPage = lazy(() => import('@/pages/TermsPage'));
const DisclaimerPage = lazy(() => import('@/pages/DisclaimerPage'));
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

function RouteLoader() {
  return (
    <div
      className="flex min-h-dvh items-center justify-center bg-[#08060D] text-sm font-medium text-[#C4B5FD]"
      role="status"
      aria-live="polite"
    >
      Loading ReelText...
    </div>
  );
}

/**
 * Shared route tree used both in browser hydration and static SEO prerendering.
 */
export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        {/* 10 Intent-Specific SEO Landing Pages */}
        {SEO_LANDING_PAGES.map((page) => (
          <Route
            key={page.slug}
            path={page.slug}
            element={<SeoLandingPage config={page} />}
          />
        ))}

        {/* Blog & Educational Guides */}
        <Route path="/blog" element={<BlogIndexPage />} />
        <Route path="/blog/:slug" element={<BlogArticlePage />} />
        <Route path="/guides" element={<GuidesPage />} />
        <Route path="/guides/instagram-reels-captions" element={<ReelsCaptionsGuidePage />} />
        <Route path="/guides/hindi-hinglish-subtitles" element={<HinglishSubtitlesGuidePage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />

        {/* Trust, Legal & Legacy Duplicate Redirects */}
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy-policy" element={<PrivacyPage />} />
        <Route path="/terms-and-conditions" element={<TermsPage />} />
        <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
        <Route path="/terms" element={<Navigate to="/terms-and-conditions" replace />} />
        <Route path="/disclaimer" element={<DisclaimerPage />} />

        {/* Application Workspace Routes (tagged noindex, follow) */}
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/editor" element={<EditorPage />} />
        <Route path="/editor/:projectId" element={<EditorPage />} />
        <Route path="/export" element={<ExportPage />} />
        <Route path="/export/:projectId" element={<ExportPage />} />

        {/* Proper 404 Page */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
