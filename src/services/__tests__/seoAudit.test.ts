import { describe, expect, it } from 'vitest';
import {
  buildCanonicalUrl,
  buildOrganizationSchema,
  buildSoftwareApplicationSchema,
  CANONICAL_ORIGIN,
} from '@/config/seo';
import { isValidGa4Id, isValidGscToken, isValidGtmId } from '@/config/analytics';
import { BLOG_ARTICLES } from '@/data/blogArticles';
import { SEO_LANDING_PAGES } from '@/data/seoLandingPages';
import { getPrerenderRoutes } from '@/entry-prerender';

describe('Technical SEO Architecture Audit', () => {
  it('enforces the canonical https://reeltext.jainsaiyam.in domain without duplicate trailing slashes', () => {
    expect(CANONICAL_ORIGIN).toBe('https://reeltext.jainsaiyam.in');
    expect(buildCanonicalUrl('/')).toBe('https://reeltext.jainsaiyam.in/');
    expect(buildCanonicalUrl('/ai-caption-generator/')).toBe(
      'https://reeltext.jainsaiyam.in/ai-caption-generator',
    );
    expect(buildCanonicalUrl('/blog/test-post?utm=social#top')).toBe(
      'https://reeltext.jainsaiyam.in/blog/test-post',
    );
  });

  it('defines 10 distinct SEO landing pages with unique titles, descriptions, and H1s', () => {
    expect(SEO_LANDING_PAGES).toHaveLength(10);
    const titles = new Set(SEO_LANDING_PAGES.map((p) => p.title));
    const descriptions = new Set(SEO_LANDING_PAGES.map((p) => p.description));
    const h1s = new Set(SEO_LANDING_PAGES.map((p) => p.h1));
    const slugs = new Set(SEO_LANDING_PAGES.map((p) => p.slug));

    expect(titles.size).toBe(10);
    expect(descriptions.size).toBe(10);
    expect(h1s.size).toBe(10);
    expect(slugs.size).toBe(10);
  });

  it('defines all 12 original blog articles authored by Saiyam Jain with unique metadata', () => {
    expect(BLOG_ARTICLES).toHaveLength(12);
    const slugs = new Set(BLOG_ARTICLES.map((a) => a.slug));
    const titles = new Set(BLOG_ARTICLES.map((a) => a.metaTitle));
    const descriptions = new Set(BLOG_ARTICLES.map((a) => a.description));

    expect(slugs.size).toBe(12);
    expect(titles.size).toBe(12);
    expect(descriptions.size).toBe(12);
    for (const article of BLOG_ARTICLES) {
      expect(article.author).toBe('Saiyam Jain');
      expect(article.sections.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('keeps public prerendered routes indexable with unique metadata and marks workspaces noindex', () => {
    const routes = getPrerenderRoutes();
    const indexable = routes.filter((r) => r.indexable);
    const nonIndexable = routes.filter((r) => !r.indexable);

    expect(indexable.length).toBe(33);
    expect(nonIndexable.length).toBeGreaterThanOrEqual(5);

    const titles = new Set(indexable.map((r) => r.meta.title));
    const descriptions = new Set(indexable.map((r) => r.meta.description));
    const canonicals = new Set(indexable.map((r) => r.meta.canonicalUrl));

    expect(titles.size).toBe(indexable.length);
    expect(descriptions.size).toBe(indexable.length);
    expect(canonicals.size).toBe(indexable.length);

    for (const r of indexable) {
      expect(r.meta.robots).toBe('index, follow');
    }
    for (const r of nonIndexable) {
      expect(r.meta.robots.startsWith('noindex')).toBe(true);
    }
  });

  it('emits only factual structured data without invented ratings or reviews', () => {
    const appSchema = buildSoftwareApplicationSchema();
    const orgSchema = buildOrganizationSchema();

    expect(appSchema.name).toBe('ReelText');
    expect(appSchema.url).toBe('https://reeltext.jainsaiyam.in/');
    expect(appSchema.applicationCategory).toBe('MultimediaApplication');
    expect(appSchema.aggregateRating).toBeUndefined();
    expect(appSchema.review).toBeUndefined();
    expect(orgSchema.name).toBe('ReelText');
  });

  it('validates analytics and Search Console placeholders without fake IDs', () => {
    expect(isValidGa4Id('')).toBe(false);
    expect(isValidGa4Id('G-FAKE')).toBe(false);
    expect(isValidGa4Id('G-ABC1234567')).toBe(true);
    expect(isValidGtmId('')).toBe(false);
    expect(isValidGtmId('GTM-AB12CD3')).toBe(true);
    expect(isValidGscToken('')).toBe(false);
  });
});
