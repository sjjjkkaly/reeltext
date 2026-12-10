import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { SEO_LANDING_PAGE_MAP } from './data/seoLandingPages';
import App from './App';
import { initAnalytics } from './services/analytics';
import './styles/index.css';

async function preloadMatchingRouteChunk(pathname: string): Promise<void> {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return;
  if (clean === '/blog') {
    await import('@/pages/BlogIndexPage');
  } else if (clean.startsWith('/blog/')) {
    await import('@/pages/BlogArticlePage');
  } else if (clean === '/guides') {
    await import('@/pages/GuidesPage');
  } else if (clean === '/guides/instagram-reels-captions') {
    await import('@/pages/ReelsCaptionsGuidePage');
  } else if (clean === '/guides/hindi-hinglish-subtitles') {
    await import('@/pages/HinglishSubtitlesGuidePage');
  } else if (clean === '/how-it-works') {
    await import('@/pages/HowItWorksPage');
  } else if (clean === '/about') {
    await import('@/pages/AboutPage');
  } else if (clean === '/contact') {
    await import('@/pages/ContactPage');
  } else if (clean === '/privacy-policy') {
    await import('@/pages/PrivacyPage');
  } else if (clean === '/terms-and-conditions') {
    await import('@/pages/TermsPage');
  } else if (clean === '/disclaimer') {
    await import('@/pages/DisclaimerPage');
  } else if (SEO_LANDING_PAGE_MAP.has(clean)) {
    await import('@/pages/SeoLandingPage');
  } else if (
    clean === '/dashboard' ||
    clean === '/upload' ||
    clean === '/editor' ||
    clean.startsWith('/editor/') ||
    clean === '/export' ||
    clean.startsWith('/export/')
  ) {
    // Workspace routes intentionally suspend on initial load to avoid bloating public SEO pages
    return;
  } else {
    await import('@/pages/NotFoundPage');
  }
}

async function mountApp() {
  const rootEl = document.getElementById('root')!;
  const hasPrerenderedDom = rootEl.childElementCount > 0;
  const appTree = (
    <StrictMode>
      <App />
    </StrictMode>
  );

  if (hasPrerenderedDom) {
    try {
      await preloadMatchingRouteChunk(window.location.pathname);
    } catch {
      // Fallback safely to normal Suspense mount
    }
    hydrateRoot(rootEl, appTree);
  } else {
    createRoot(rootEl).render(appTree);
  }

  if (typeof window !== 'undefined') {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => initAnalytics());
    } else {
      globalThis.setTimeout(() => initAnalytics(), 800);
    }
  }
}

void mountApp();
