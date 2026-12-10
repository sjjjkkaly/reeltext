import {
  ANALYTICS_CONFIG,
  isValidGa4Id,
  isValidGscToken,
  isValidGtmId,
} from '@/config/analytics';

export type AnalyticsEventName =
  | 'page_view'
  | 'cta_click'
  | 'video_uploaded'
  | 'language_selected'
  | 'caption_generation_started'
  | 'caption_generation_completed'
  | 'download_completed';

export type AnalyticsParams = Record<string, string | number | boolean>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initialized = false;

/**
 * Loads GA4 / GTM / Search Console verification strictly when valid env IDs are configured.
 * Never injects scripts with placeholder or fabricated tracking IDs.
 */
export function initAnalytics(): void {
  if (initialized || typeof document === 'undefined' || typeof window === 'undefined') {
    return;
  }
  initialized = true;

  const { gscVerificationToken, ga4MeasurementId, gtmContainerId } = ANALYTICS_CONFIG;

  if (isValidGscToken(gscVerificationToken)) {
    let meta = document.querySelector('meta[name="google-site-verification"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'google-site-verification');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', gscVerificationToken);
  }

  if (isValidGa4Id(ga4MeasurementId)) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', ga4MeasurementId, {
      send_page_view: false,
      anonymize_ip: true,
    });

    const gaScript = document.createElement('script');
    gaScript.async = true;
    gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4MeasurementId)}`;
    document.head.appendChild(gaScript);
  }

  if (isValidGtmId(gtmContainerId)) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      'gtm.start': Date.now(),
      event: 'gtm.js',
    });
    const gtmScript = document.createElement('script');
    gtmScript.async = true;
    gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmContainerId)}`;
    document.head.appendChild(gtmScript);
  }
}

/**
 * Emits privacy-safe product telemetry without filenames, video blobs, transcript text, or PII.
 */
export function trackEvent(eventName: AnalyticsEventName, params: AnalyticsParams = {}): void {
  if (typeof window === 'undefined') return;
  initAnalytics();

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }

  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: eventName, ...params });
  }
}

export function bucketFileSizeMb(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb <= 10) return '0-10MB';
  if (mb <= 50) return '10-50MB';
  if (mb <= 100) return '50-100MB';
  return '100-200MB';
}

export function bucketDurationSeconds(seconds: number): string {
  if (seconds <= 30) return '0-30s';
  if (seconds <= 60) return '30-60s';
  if (seconds <= 180) return '1-3m';
  return '3-5m';
}
