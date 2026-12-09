import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import LandingPage from '@/pages/LandingPage';

const DashboardPage = lazy(() => import('@/pages/DashboardPage'));
const UploadPage = lazy(() => import('@/pages/UploadPage'));
const EditorPage = lazy(() => import('@/pages/EditorPage'));
const ExportPage = lazy(() => import('@/pages/ExportPage'));
const HowItWorksPage = lazy(() => import('@/pages/HowItWorksPage'));
const GuidesPage = lazy(() => import('@/pages/GuidesPage'));
const ReelsCaptionsGuidePage = lazy(() => import('@/pages/ReelsCaptionsGuidePage'));
const HinglishSubtitlesGuidePage = lazy(() => import('@/pages/HinglishSubtitlesGuidePage'));
const PrivacyPage = lazy(() => import('@/pages/PrivacyPage'));
const TermsPage = lazy(() => import('@/pages/TermsPage'));
const DisclaimerPage = lazy(() => import('@/pages/DisclaimerPage'));
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));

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

export function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteLoader />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/editor" element={<EditorPage />} />
          <Route path="/editor/:projectId" element={<EditorPage />} />
          <Route path="/export" element={<ExportPage />} />
          <Route path="/export/:projectId" element={<ExportPage />} />
          <Route path="/guides" element={<GuidesPage />} />
          <Route path="/guides/instagram-reels-captions" element={<ReelsCaptionsGuidePage />} />
          <Route path="/guides/hindi-hinglish-subtitles" element={<HinglishSubtitlesGuidePage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/disclaimer" element={<DisclaimerPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
