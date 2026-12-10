import { useEffect } from 'react';
import {
  buildCanonicalUrl,
  DEFAULT_OG_IMAGE_ALT,
  DEFAULT_OG_IMAGE_URL,
} from '@/config/seo';
import { trackEvent } from '@/services/analytics';

export interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath: string;
  robots?: 'index, follow' | 'noindex, follow' | 'noindex, nofollow';
  ogType?: 'website' | 'article';
  ogImage?: string;
  ogImageAlt?: string;
  schemaGraph?: Record<string, unknown>[];
  pageType?: string;
}

function upsertMeta(selector: string, attrs: Record<string, string>, content: string): void {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Synchronizes document <head> SEO tags, canonical URL, Open Graph, Twitter cards, and JSON-LD
 * during client-side navigation. Paired at build time with static route prerendering.
 */
export function SeoHead({
  title,
  description,
  canonicalPath,
  robots = 'index, follow',
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE_URL,
  ogImageAlt = DEFAULT_OG_IMAGE_ALT,
  schemaGraph,
  pageType = 'public',
}: SeoHeadProps) {
  const canonicalUrl = buildCanonicalUrl(canonicalPath);

  useEffect(() => {
    document.title = title;

    upsertMeta('meta[name="description"]', { name: 'description' }, description);
    upsertMeta('meta[name="robots"]', { name: 'robots' }, robots);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    upsertMeta('meta[property="og:type"]', { property: 'og:type' }, ogType);
    upsertMeta('meta[property="og:title"]', { property: 'og:title' }, title);
    upsertMeta('meta[property="og:description"]', { property: 'og:description' }, description);
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl);
    upsertMeta('meta[property="og:image"]', { property: 'og:image' }, ogImage);
    upsertMeta('meta[property="og:image:alt"]', { property: 'og:image:alt' }, ogImageAlt);

    upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card' }, 'summary_large_image');
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, title);
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, description);
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image' }, ogImage);
    upsertMeta('meta[name="twitter:image:alt"]', { name: 'twitter:image:alt' }, ogImageAlt);

    const existingJsonLd = document.querySelector('script[data-rt-seo="true"]');
    if (schemaGraph && schemaGraph.length > 0) {
      const payload = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': schemaGraph,
      });
      if (existingJsonLd) {
        existingJsonLd.textContent = payload;
      } else {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-rt-seo', 'true');
        script.textContent = payload;
        document.head.appendChild(script);
      }
    } else if (existingJsonLd) {
      existingJsonLd.remove();
    }

    if (robots.startsWith('index')) {
      trackEvent('page_view', {
        page_path: canonicalPath || '/',
        page_type: pageType,
      });
    }
  }, [
    title,
    description,
    canonicalUrl,
    canonicalPath,
    robots,
    ogType,
    ogImage,
    ogImageAlt,
    schemaGraph,
    pageType,
  ]);

  return null;
}
