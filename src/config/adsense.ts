export type AdPlacement =
  | 'header-banner'
  | 'between-sections'
  | 'bottom-banner'
  | 'desktop-sidebar'
  | 'below-editor';

const PUBLISHER_ID_RE = /^ca-pub-\d{10,20}$/;
const SLOT_ID_RE = /^\d{6,20}$/;

function readEnv(key: string): string {
  const val = import.meta.env[key] as string | undefined;
  return val?.trim() ?? '';
}

export function normalizePublisherId(rawId: string): string {
  const cleaned = rawId.trim();
  if (!cleaned) return '';
  if (cleaned.startsWith('ca-pub-')) return cleaned;
  if (cleaned.startsWith('pub-')) return `ca-${cleaned}`;
  if (/^\d{10,20}$/.test(cleaned)) return `ca-pub-${cleaned}`;
  return cleaned;
}

export function toAdsTxtPublisherId(rawId: string): string {
  const normalized = normalizePublisherId(rawId);
  return normalized.startsWith('ca-') ? normalized.slice(3) : normalized;
}

export const ADSENSE_CONFIG = {
  /**
   * Your Google AdSense Publisher ID.
   * Override anytime via VITE_ADSENSE_PUBLISHER_ID in Vercel Environment Variables.
   */
  publisherId: normalizePublisherId(readEnv('VITE_ADSENSE_PUBLISHER_ID') || 'ca-pub-2791898546368668'),

  /**
   * Master switch for visible ad containers.
   * Remains FALSE by default so no ads display until AdSense approves your site
   * and you set VITE_ADSENSE_ADS_ENABLED=true in Vercel Environment Variables.
   */
  adsEnabled: readEnv('VITE_ADSENSE_ADS_ENABLED').toLowerCase() === 'true',

  /**
   * Optional per-placement Ad Unit Slot IDs from your AdSense dashboard.
   */
  slots: {
    'header-banner': readEnv('VITE_ADSENSE_SLOT_HEADER'),
    'between-sections': readEnv('VITE_ADSENSE_SLOT_BETWEEN'),
    'bottom-banner': readEnv('VITE_ADSENSE_SLOT_BOTTOM'),
    'desktop-sidebar': readEnv('VITE_ADSENSE_SLOT_SIDEBAR'),
    'below-editor': readEnv('VITE_ADSENSE_SLOT_EDITOR'),
  } as Record<AdPlacement, string>,
} as const;

export function isValidPublisherId(publisherId = ADSENSE_CONFIG.publisherId): boolean {
  return PUBLISHER_ID_RE.test(publisherId.trim());
}

export function isValidAdSlotId(slotId: string): boolean {
  return SLOT_ID_RE.test(slotId.trim());
}

export function shouldRenderAdPlacement(
  placement: AdPlacement,
  config = ADSENSE_CONFIG,
): boolean {
  if (!config.adsEnabled) return false;
  if (!isValidPublisherId(config.publisherId)) return false;
  const slot = config.slots[placement];
  return isValidAdSlotId(slot);
}
