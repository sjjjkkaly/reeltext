import { renderToString } from 'react-dom/server';
import { StaticRouter, Route, Routes } from 'react-router-dom';
import { BRAND } from '@/config/brand';
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildCanonicalUrl,
  buildOrganizationSchema,
  buildPersonSchema,
  buildSoftwareApplicationSchema,
  buildWebsiteSchema,
  CANONICAL_ORIGIN,
  DEFAULT_OG_IMAGE_ALT,
  DEFAULT_OG_IMAGE_URL,
} from '@/config/seo';
import { BLOG_ARTICLES } from '@/data/blogArticles';
import { SEO_LANDING_PAGES } from '@/data/seoLandingPages';
import LandingPage from '@/pages/LandingPage';
import SeoLandingPage from '@/pages/SeoLandingPage';
import BlogIndexPage from '@/pages/BlogIndexPage';
import BlogArticlePage from '@/pages/BlogArticlePage';
import GuidesPage from '@/pages/GuidesPage';
import ReelsCaptionsGuidePage from '@/pages/ReelsCaptionsGuidePage';
import HinglishSubtitlesGuidePage from '@/pages/HinglishSubtitlesGuidePage';
import HowItWorksPage from '@/pages/HowItWorksPage';
import AboutPage from '@/pages/AboutPage';
import ContactPage from '@/pages/ContactPage';
import PrivacyPage from '@/pages/PrivacyPage';
import TermsPage from '@/pages/TermsPage';
import DisclaimerPage from '@/pages/DisclaimerPage';
import NotFoundPage from '@/pages/NotFoundPage';
import { AppLayout } from '@/components/layout/AppLayout';

export interface PrerenderMeta {
  title: string;
  description: string;
  canonicalUrl: string;
  robots: string;
  ogType: 'website' | 'article';
  ogImage: string;
  ogImageAlt: string;
  schemaGraph: Record<string, unknown>[];
}

export interface PrerenderRouteEntry {
  urlPath: string;
  outputFile: string;
  indexable: boolean;
  priority?: string;
  changefreq?: string;
  meta: PrerenderMeta;
}

function WorkspaceShell({
  title,
  canonicalPath,
}: {
  title: string;
  canonicalPath: string;
}) {
  return (
    <AppLayout title={title} canonicalPath={canonicalPath} robots="noindex, follow">
      <div
        className="flex min-h-[50dvh] items-center justify-center bg-[#08060D] text-sm font-medium text-[#C4B5FD]"
        role="status"
        aria-live="polite"
      >
        Loading ReelText...
      </div>
    </AppLayout>
  );
}

export function getPrerenderRoutes(): PrerenderRouteEntry[] {
  const routes: PrerenderRouteEntry[] = [
    {
      urlPath: '/',
      outputFile: 'index.html',
      indexable: true,
      priority: '1.0',
      changefreq: 'weekly',
      meta: {
        title: 'Free AI Auto Caption Generator Online | ReelText',
        description:
          'Generate accurate Hindi, English and Hinglish video captions automatically with ReelText. Create stylish subtitles for Instagram Reels and YouTube Shorts.',
        canonicalUrl: buildCanonicalUrl('/'),
        robots: 'index, follow',
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE_URL,
        ogImageAlt: DEFAULT_OG_IMAGE_ALT,
        schemaGraph: [
          buildOrganizationSchema(),
          buildPersonSchema(),
          buildWebsiteSchema(),
          buildSoftwareApplicationSchema(),
        ],
      },
    },
    ...SEO_LANDING_PAGES.map((page) => ({
      urlPath: page.slug,
      outputFile: `${page.slug.slice(1)}.html`,
      indexable: true,
      priority: '0.9',
      changefreq: 'weekly',
      meta: {
        title: page.title,
        description: page.description,
        canonicalUrl: buildCanonicalUrl(page.slug),
        robots: 'index, follow',
        ogType: 'website' as const,
        ogImage: `${CANONICAL_ORIGIN}${page.visualFallback}`,
        ogImageAlt: page.visualAlt,
        schemaGraph: [
          buildOrganizationSchema(),
          buildPersonSchema(),
          buildSoftwareApplicationSchema(page.description),
          buildBreadcrumbSchema([
            { label: 'Home', to: '/' },
            { label: page.navLabel, to: page.slug },
          ]),
        ],
      },
    })),
    {
      urlPath: '/blog',
      outputFile: 'blog.html',
      indexable: true,
      priority: '0.9',
      changefreq: 'weekly',
      meta: {
        title: 'ReelText Blog – AI Video Captions, Reels & Hinglish Guides',
        description:
          'Read practical guides from Saiyam Jain on adding automatic captions to Instagram Reels and YouTube Shorts, generating Hindi and Hinglish subtitles, and exporting SRT/VTT.',
        canonicalUrl: buildCanonicalUrl('/blog'),
        robots: 'index, follow',
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE_URL,
        ogImageAlt: DEFAULT_OG_IMAGE_ALT,
        schemaGraph: [
          buildBreadcrumbSchema([
            { label: 'Home', to: '/' },
            { label: 'Blog', to: '/blog' },
          ]),
        ],
      },
    },
    ...BLOG_ARTICLES.map((article) => {
      const urlPath = `/blog/${article.slug}`;
      return {
        urlPath,
        outputFile: `blog/${article.slug}.html`,
        indexable: true,
        priority: '0.8',
        changefreq: 'monthly',
        meta: {
          title: article.metaTitle,
          description: article.description,
          canonicalUrl: buildCanonicalUrl(urlPath),
          robots: 'index, follow',
          ogType: 'article' as const,
          ogImage: `${CANONICAL_ORIGIN}${article.imageFallback}`,
          ogImageAlt: article.imageAlt,
          schemaGraph: [
            buildBreadcrumbSchema([
              { label: 'Home', to: '/' },
              { label: 'Blog', to: '/blog' },
              { label: article.title, to: urlPath },
            ]),
            buildArticleSchema({
              headline: article.title,
              description: article.description,
              url: buildCanonicalUrl(urlPath),
              datePublished: article.publishedAt,
              dateModified: article.updatedAt,
              imageUrl: `${CANONICAL_ORIGIN}${article.imageFallback}`,
            }),
          ],
        },
      };
    }),
    {
      urlPath: '/guides',
      outputFile: 'guides.html',
      indexable: true,
      priority: '0.8',
      changefreq: 'weekly',
      meta: {
        title: 'Creator Guides for Video Captions & Reels | ReelText',
        description:
          'Free creator guides on Instagram Reels captions, watch-time hooks, safe-zone typography, Hindi Devanagari vs Roman Hinglish subtitles, and SRT/VTT workflows.',
        canonicalUrl: buildCanonicalUrl('/guides'),
        robots: 'index, follow',
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE_URL,
        ogImageAlt: DEFAULT_OG_IMAGE_ALT,
        schemaGraph: [
          buildBreadcrumbSchema([
            { label: 'Home', to: '/' },
            { label: 'Creator Guides', to: '/guides' },
          ]),
        ],
      },
    },
    {
      urlPath: '/guides/instagram-reels-captions',
      outputFile: 'guides/instagram-reels-captions.html',
      indexable: true,
      priority: '0.8',
      changefreq: 'monthly',
      meta: {
        title: 'How to Write Viral Instagram Reels Captions | ReelText Guides',
        description:
          'Complete creator guide to Instagram Reels captions: 9:16 UI safe zones, 3-second hook text, word-by-word highlight pacing, and color contrast tips.',
        canonicalUrl: buildCanonicalUrl('/guides/instagram-reels-captions'),
        robots: 'index, follow',
        ogType: 'article',
        ogImage: `${CANONICAL_ORIGIN}/images/reels-shorts-safe-zones.png`,
        ogImageAlt: 'Instagram Reels 9:16 safe-zone caption placement guide',
        schemaGraph: [
          buildBreadcrumbSchema([
            { label: 'Home', to: '/' },
            { label: 'Creator Guides', to: '/guides' },
            { label: 'Instagram Reels Captions', to: '/guides/instagram-reels-captions' },
          ]),
          buildArticleSchema({
            headline: 'How to Design High-Retention Instagram Reels Captions',
            description:
              'Complete creator guide to Instagram Reels captions: 9:16 UI safe zones, 3-second hook text, word-by-word highlight pacing, and color contrast tips.',
            url: buildCanonicalUrl('/guides/instagram-reels-captions'),
            datePublished: '2026-12-09',
            dateModified: '2026-12-10',
          }),
        ],
      },
    },
    {
      urlPath: '/guides/hindi-hinglish-subtitles',
      outputFile: 'guides/hindi-hinglish-subtitles.html',
      indexable: true,
      priority: '0.8',
      changefreq: 'monthly',
      meta: {
        title: 'Hindi & Hinglish Video Subtitles Guide | ReelText Guides',
        description:
          'Learn when to use Roman Hinglish vs Hindi Devanagari subtitles, how to preserve natural code-switching, and when to export MP4 vs SRT and VTT.',
        canonicalUrl: buildCanonicalUrl('/guides/hindi-hinglish-subtitles'),
        robots: 'index, follow',
        ogType: 'article',
        ogImage: `${CANONICAL_ORIGIN}/images/hindi-hinglish-captions.png`,
        ogImageAlt: 'Hindi Devanagari vs Roman Hinglish caption styles guide',
        schemaGraph: [
          buildBreadcrumbSchema([
            { label: 'Home', to: '/' },
            { label: 'Creator Guides', to: '/guides' },
            { label: 'Hindi & Hinglish Subtitles', to: '/guides/hindi-hinglish-subtitles' },
          ]),
          buildArticleSchema({
            headline: 'Hindi vs Roman Hinglish Subtitles: Preserving Authentic Code-Switching',
            description:
              'Learn when to use Roman Hinglish vs Hindi Devanagari subtitles, how to preserve natural code-switching, and when to export MP4 vs SRT and VTT.',
            url: buildCanonicalUrl('/guides/hindi-hinglish-subtitles'),
            datePublished: '2026-12-09',
            dateModified: '2026-12-10',
          }),
        ],
      },
    },
    {
      urlPath: '/how-it-works',
      outputFile: 'how-it-works.html',
      indexable: true,
      priority: '0.8',
      changefreq: 'monthly',
      meta: {
        title: 'How ReelText Works | Free AI Auto Caption Workflow',
        description:
          'See how ReelText stays free by combining your own free Google Gemini API key with browser-based editing and local MP4, SRT, and VTT export.',
        canonicalUrl: buildCanonicalUrl('/how-it-works'),
        robots: 'index, follow',
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE_URL,
        ogImageAlt: DEFAULT_OG_IMAGE_ALT,
        schemaGraph: [
          buildBreadcrumbSchema([
            { label: 'Home', to: '/' },
            { label: 'How It Works', to: '/how-it-works' },
          ]),
        ],
      },
    },
    {
      urlPath: '/about',
      outputFile: 'about.html',
      indexable: true,
      priority: '0.7',
      changefreq: 'monthly',
      meta: {
        title: 'About ReelText – By Saiyam Jain | AI Video Caption Platform',
        description:
          'ReelText is an AI-powered caption generation platform created by Saiyam Jain to help content creators generate Hindi, English, and Hinglish subtitles.',
        canonicalUrl: buildCanonicalUrl('/about'),
        robots: 'index, follow',
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE_URL,
        ogImageAlt: DEFAULT_OG_IMAGE_ALT,
        schemaGraph: [
          buildOrganizationSchema(),
          buildPersonSchema(),
          buildBreadcrumbSchema([
            { label: 'Home', to: '/' },
            { label: 'About ReelText', to: '/about' },
          ]),
        ],
      },
    },
    {
      urlPath: '/contact',
      outputFile: 'contact.html',
      indexable: true,
      priority: '0.6',
      changefreq: 'monthly',
      meta: {
        title: 'Contact Us | ReelText – By Saiyam Jain',
        description:
          'Contact Saiyam Jain for feedback, bug reports, or creator support on ReelText free AI video captioning platform.',
        canonicalUrl: buildCanonicalUrl('/contact'),
        robots: 'index, follow',
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE_URL,
        ogImageAlt: DEFAULT_OG_IMAGE_ALT,
        schemaGraph: [
          buildBreadcrumbSchema([
            { label: 'Home', to: '/' },
            { label: 'Contact Us', to: '/contact' },
          ]),
        ],
      },
    },
    {
      urlPath: '/privacy-policy',
      outputFile: 'privacy-policy.html',
      indexable: true,
      priority: '0.5',
      changefreq: 'monthly',
      meta: {
        title: 'Privacy Policy | ReelText – By Saiyam Jain',
        description:
          "Read ReelText's Privacy Policy covering local browser video storage, session-only API keys, Google Analytics, Google AdSense cookies, and user controls.",
        canonicalUrl: buildCanonicalUrl('/privacy-policy'),
        robots: 'index, follow',
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE_URL,
        ogImageAlt: DEFAULT_OG_IMAGE_ALT,
        schemaGraph: [
          buildBreadcrumbSchema([
            { label: 'Home', to: '/' },
            { label: 'Privacy Policy', to: '/privacy-policy' },
          ]),
        ],
      },
    },
    {
      urlPath: '/terms-and-conditions',
      outputFile: 'terms-and-conditions.html',
      indexable: true,
      priority: '0.5',
      changefreq: 'monthly',
      meta: {
        title: 'Terms and Conditions | ReelText – By Saiyam Jain',
        description:
          'Terms and conditions for using ReelText free AI video captioning tools, caption templates, and browser-based MP4, SRT, and VTT exports.',
        canonicalUrl: buildCanonicalUrl('/terms-and-conditions'),
        robots: 'index, follow',
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE_URL,
        ogImageAlt: DEFAULT_OG_IMAGE_ALT,
        schemaGraph: [
          buildBreadcrumbSchema([
            { label: 'Home', to: '/' },
            { label: 'Terms and Conditions', to: '/terms-and-conditions' },
          ]),
        ],
      },
    },
    {
      urlPath: '/disclaimer',
      outputFile: 'disclaimer.html',
      indexable: true,
      priority: '0.5',
      changefreq: 'monthly',
      meta: {
        title: 'Disclaimer | ReelText – By Saiyam Jain',
        description:
          'Read the official ReelText disclaimer covering AI caption accuracy, local browser video processing, user-owned API keys, and advertising disclosures.',
        canonicalUrl: buildCanonicalUrl('/disclaimer'),
        robots: 'index, follow',
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE_URL,
        ogImageAlt: DEFAULT_OG_IMAGE_ALT,
        schemaGraph: [
          buildBreadcrumbSchema([
            { label: 'Home', to: '/' },
            { label: 'Disclaimer', to: '/disclaimer' },
          ]),
        ],
      },
    },
    // Private workspaces (HTTP 200 HTML shell with noindex, follow; excluded from sitemap)
    {
      urlPath: '/dashboard',
      outputFile: 'dashboard.html',
      indexable: false,
      meta: {
        title: `Dashboard | ${BRAND.name} ${BRAND.attributionTitle}`,
        description: 'ReelText browser studio dashboard for uploading videos and generating captions.',
        canonicalUrl: buildCanonicalUrl('/dashboard'),
        robots: 'noindex, follow',
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE_URL,
        ogImageAlt: DEFAULT_OG_IMAGE_ALT,
        schemaGraph: [],
      },
    },
    {
      urlPath: '/upload',
      outputFile: 'upload.html',
      indexable: false,
      meta: {
        title: `Upload Video | ${BRAND.name} ${BRAND.attributionTitle}`,
        description: 'Upload MP4, MOV, or WebM clips locally in your browser to start captioning.',
        canonicalUrl: buildCanonicalUrl('/upload'),
        robots: 'noindex, follow',
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE_URL,
        ogImageAlt: DEFAULT_OG_IMAGE_ALT,
        schemaGraph: [],
      },
    },
    {
      urlPath: '/editor',
      outputFile: 'editor.html',
      indexable: false,
      meta: {
        title: `Caption Editor | ${BRAND.name} ${BRAND.attributionTitle}`,
        description: 'Interactive video caption editor and style customizer.',
        canonicalUrl: buildCanonicalUrl('/editor'),
        robots: 'noindex, follow',
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE_URL,
        ogImageAlt: DEFAULT_OG_IMAGE_ALT,
        schemaGraph: [],
      },
    },
    {
      urlPath: '/export',
      outputFile: 'export.html',
      indexable: false,
      meta: {
        title: `Export Video | ${BRAND.name} ${BRAND.attributionTitle}`,
        description: 'Export captioned MP4 videos and SRT/VTT subtitle files locally.',
        canonicalUrl: buildCanonicalUrl('/export'),
        robots: 'noindex, follow',
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE_URL,
        ogImageAlt: DEFAULT_OG_IMAGE_ALT,
        schemaGraph: [],
      },
    },
    // Branded 404 static fallback
    {
      urlPath: '/404',
      outputFile: '404.html',
      indexable: false,
      meta: {
        title: '404 – Page Not Found | ReelText',
        description:
          'The requested ReelText page could not be found. Return to the Free AI Auto Caption Generator homepage, specialized tools, or blog.',
        canonicalUrl: buildCanonicalUrl('/404'),
        robots: 'noindex, nofollow',
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE_URL,
        ogImageAlt: DEFAULT_OG_IMAGE_ALT,
        schemaGraph: [],
      },
    },
  ];

  return routes;
}

export function renderRouteHtml(urlPath: string): string {
  return renderToString(
    <StaticRouter location={urlPath}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        {SEO_LANDING_PAGES.map((page) => (
          <Route key={page.slug} path={page.slug} element={<SeoLandingPage config={page} />} />
        ))}
        <Route path="/blog" element={<BlogIndexPage />} />
        <Route path="/blog/:slug" element={<BlogArticlePage />} />
        <Route path="/guides" element={<GuidesPage />} />
        <Route path="/guides/instagram-reels-captions" element={<ReelsCaptionsGuidePage />} />
        <Route path="/guides/hindi-hinglish-subtitles" element={<HinglishSubtitlesGuidePage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy-policy" element={<PrivacyPage />} />
        <Route path="/terms-and-conditions" element={<TermsPage />} />
        <Route path="/disclaimer" element={<DisclaimerPage />} />
        <Route
          path="/dashboard"
          element={<WorkspaceShell title="Dashboard | ReelText by Saiyam Jain" canonicalPath="/dashboard" />}
        />
        <Route
          path="/upload"
          element={<WorkspaceShell title="Upload Video | ReelText by Saiyam Jain" canonicalPath="/upload" />}
        />
        <Route
          path="/editor"
          element={<WorkspaceShell title="Caption Editor | ReelText by Saiyam Jain" canonicalPath="/editor" />}
        />
        <Route
          path="/export"
          element={<WorkspaceShell title="Export Video | ReelText by Saiyam Jain" canonicalPath="/export" />}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </StaticRouter>,
  );
}
