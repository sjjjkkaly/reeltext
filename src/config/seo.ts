import { BRAND } from '@/config/brand';

export const CANONICAL_ORIGIN = 'https://reeltext.jainsaiyam.in';
export const DEFAULT_OG_IMAGE_URL = `${CANONICAL_ORIGIN}/og-reeltext.png`;
export const DEFAULT_OG_IMAGE_ALT = 'ReelText – Free AI Auto Caption Generator by Saiyam Jain';

export interface BreadcrumbItem {
  label: string;
  to: string;
}

export interface ArticleSchemaInput {
  headline: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified: string;
  imageUrl?: string;
}

/**
 * Normalizes public URLs so subpaths have no trailing slash and homepage ends with "/".
 */
export function buildCanonicalUrl(path: string): string {
  const cleaned = path.split('?')[0].split('#')[0].trim();
  if (!cleaned || cleaned === '/') {
    return `${CANONICAL_ORIGIN}/`;
  }
  const withLeading = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  const withoutTrailing = withLeading.replace(/\/+$/, '');
  return `${CANONICAL_ORIGIN}${withoutTrailing}`;
}

export function buildOrganizationSchema(): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': `${CANONICAL_ORIGIN}/#organization`,
    name: BRAND.name,
    url: `${CANONICAL_ORIGIN}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${CANONICAL_ORIGIN}/favicon.svg`,
    },
    founder: {
      '@id': `${CANONICAL_ORIGIN}/#author`,
    },
  };
}

export function buildPersonSchema(): Record<string, unknown> {
  return {
    '@type': 'Person',
    '@id': `${CANONICAL_ORIGIN}/#author`,
    name: 'Saiyam Jain',
    url: BRAND.mainDomain,
  };
}

export function buildWebsiteSchema(): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': `${CANONICAL_ORIGIN}/#website`,
    name: 'ReelText',
    alternateName: 'ReelText by Saiyam Jain',
    url: `${CANONICAL_ORIGIN}/`,
    publisher: {
      '@id': `${CANONICAL_ORIGIN}/#organization`,
    },
  };
}

export function buildSoftwareApplicationSchema(
  description = 'Free AI-powered automatic video caption generator supporting Hindi, English, and Hinglish subtitles with 10 templates and browser-based MP4, SRT, and VTT export.',
): Record<string, unknown> {
  return {
    '@type': ['SoftwareApplication', 'WebApplication'],
    '@id': `${CANONICAL_ORIGIN}/#application`,
    name: BRAND.name,
    url: `${CANONICAL_ORIGIN}/`,
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Web Browser',
    browserRequirements: 'Requires JavaScript and HTML5 Web APIs',
    inLanguage: ['en', 'hi'],
    author: {
      '@id': `${CANONICAL_ORIGIN}/#author`,
    },
    publisher: {
      '@id': `${CANONICAL_ORIGIN}/#organization`,
    },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    description,
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.label,
      item: buildCanonicalUrl(item.to),
    })),
  };
}

export function buildArticleSchema(input: ArticleSchemaInput): Record<string, unknown> {
  return {
    '@type': 'Article',
    headline: input.headline,
    description: input.description,
    image: input.imageUrl ?? DEFAULT_OG_IMAGE_URL,
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': input.url,
    },
    author: buildPersonSchema(),
    publisher: buildOrganizationSchema(),
  };
}
