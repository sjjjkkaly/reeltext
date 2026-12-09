import { useEffect, useRef } from 'react';
import {
  ADSENSE_CONFIG,
  shouldRenderAdPlacement,
  type AdPlacement,
} from '@/config/adsense';

export type { AdPlacement };

interface AdSlotProps {
  placement: AdPlacement;
  className?: string;
}

const PLACEMENT_CLASSES: Record<AdPlacement, string> = {
  'header-banner': 'mx-auto my-8 w-full max-w-5xl',
  'between-sections': 'mx-auto my-10 w-full max-w-5xl',
  'bottom-banner': 'mx-auto my-10 w-full max-w-5xl',
  'desktop-sidebar': 'hidden xl:block w-full',
  'below-editor': 'mx-auto mt-10 mb-6 w-full max-w-5xl',
};

/**
 * Reusable Google AdSense placement component.
 * Uses the centralized config in src/config/adsense.ts.
 * Remains completely hidden (returns null) until VITE_ADSENSE_ADS_ENABLED="true"
 * and a valid Ad Unit Slot ID is provided after site approval.
 * The AdSense script itself is loaded once in index.html <head>.
 */
export function AdSlot({ placement, className = '' }: AdSlotProps) {
  const enabled = shouldRenderAdPlacement(placement);
  const slotId = ADSENSE_CONFIG.slots[placement];
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!enabled || pushedRef.current) return;
    pushedRef.current = true;
    try {
      const win = window as unknown as { adsbygoogle?: unknown[] };
      win.adsbygoogle = win.adsbygoogle || [];
      win.adsbygoogle.push({});
    } catch {
      // Ignore ad blocker or uninitialized queue errors
    }
  }, [enabled]);

  if (!enabled) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      data-ad-placement={placement}
      className={`rounded-2xl border border-[#A78BFA]/15 bg-[#100B19]/65 p-4 text-center ${PLACEMENT_CLASSES[placement]} ${className}`}
    >
      <span className="mb-2 block text-[10px] font-medium uppercase tracking-widest text-[#A1A1AA]">
        Advertisement
      </span>
      <ins
        className={`adsbygoogle block ${
          placement === 'desktop-sidebar' ? 'min-h-[250px]' : 'min-h-[90px]'
        }`}
        data-ad-client={ADSENSE_CONFIG.publisherId}
        data-ad-slot={slotId}
        data-ad-format={placement === 'desktop-sidebar' ? 'rectangle' : 'auto'}
        data-full-width-responsive={placement === 'desktop-sidebar' ? 'false' : 'true'}
      />
    </aside>
  );
}
