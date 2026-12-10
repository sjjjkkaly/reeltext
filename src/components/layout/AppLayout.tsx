import { type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { SeoHead } from '@/components/seo/SeoHead';

interface AppLayoutProps {
  title: string;
  description?: string;
  canonicalPath?: string;
  robots?: 'index, follow' | 'noindex, follow' | 'noindex, nofollow';
  ogType?: 'website' | 'article';
  ogImage?: string;
  ogImageAlt?: string;
  schemaGraph?: Record<string, unknown>[];
  pageType?: string;
  children: ReactNode;
}

const DEFAULT_DESCRIPTION =
  'Generate accurate Hindi, English and Hinglish video captions automatically with ReelText. Create stylish subtitles for Instagram Reels and YouTube Shorts.';

export function AppLayout({
  title,
  description = DEFAULT_DESCRIPTION,
  canonicalPath,
  robots = 'index, follow',
  ogType = 'website',
  ogImage,
  ogImageAlt,
  schemaGraph,
  pageType,
  children,
}: AppLayoutProps) {
  const location = useLocation();
  const resolvedCanonicalPath = canonicalPath ?? location.pathname;

  return (
    <div className="flex min-h-dvh flex-col bg-[#08060D] text-white">
      <SeoHead
        title={title}
        description={description}
        canonicalPath={resolvedCanonicalPath}
        robots={robots}
        ogType={ogType}
        ogImage={ogImage}
        ogImageAlt={ogImageAlt}
        schemaGraph={schemaGraph}
        pageType={pageType}
      />
      <Navbar />
      <main id="main-content" className="flex-1" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
