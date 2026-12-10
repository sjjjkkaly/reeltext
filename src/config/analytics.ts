function cleanEnv(key: string): string {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  return (env[key] ?? '').trim();
}

export const ANALYTICS_CONFIG = {
  /** Google Search Console HTML tag content token (set VITE_GSC_VERIFICATION in Vercel/env) */
  gscVerificationToken: cleanEnv('VITE_GSC_VERIFICATION'),
  /** Google Analytics 4 Measurement ID, e.g. G-XXXXXXXXXX (set VITE_GA4_MEASUREMENT_ID) */
  ga4MeasurementId: cleanEnv('VITE_GA4_MEASUREMENT_ID'),
  /** Optional Google Tag Manager Container ID, e.g. GTM-XXXXXXX (set VITE_GTM_CONTAINER_ID) */
  gtmContainerId: cleanEnv('VITE_GTM_CONTAINER_ID'),
} as const;

export function isValidGa4Id(id: string): boolean {
  return /^G-[A-Z0-9]{6,16}$/i.test(id.trim());
}

export function isValidGtmId(id: string): boolean {
  return /^GTM-[A-Z0-9]{4,12}$/i.test(id.trim());
}

export function isValidGscToken(token: string): boolean {
  return /^[A-Za-z0-9_-]{16,128}$/.test(token.trim());
}
