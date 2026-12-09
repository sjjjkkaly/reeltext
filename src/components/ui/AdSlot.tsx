import { useEffect } from 'react';
import { ADSENSE_PUBLISHER_ID } from '@/config/limits';

export type AdPlacement = 'landing-banner' | 'dashboard-banner' | 'below-editor' | 'export-page';

interface AdSlotProps {
  placement: AdPlacement;
  className?: string;
}

const VALID_PUBLISHER_RE = /^ca-pub-\d{10,20}$/;

export function isAdSenseEnabled(publisherId = ADSENSE_PUBLISHER_ID): boolean {
  return VALID_PUBLISHER_RE.test(publisherId.trim());
}

/**
 * Reusable AdSense-ready container.
 * Remains completely inert (renders null and loads zero ad scripts) until VITE_ADSENSE_PUBLISHER_ID is configured.
 * Never overlays editor controls or sits adjacent to action buttons.
 */
export function AdSlot({ placement, className = '' }: AdSlotProps) {
  const enabled = isAdSenseEnabled();

  useEffect(() => {
    if (!enabled) return;

    const scriptId = 'reeltext-adsense-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        ADSENSE_PUBLISHER_ID,
      )}`;
      document.head.appendChild(script);
    }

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
      className={`mx-auto my-6 w-full max-w-4xl rounded-2xl border border-[#A78BFA]/15 bg-[#100B19]/60 p-4 text-center text-xs text-[#A1A1AA] ${className}`}
    >
      <span className="block uppercase tracking-widest text-[10px] text-[#A1A1AA]">
        Sponsored
      </span>
      <ins
        className="adsbygoogle block min-h-[90px]"
        data-ad-client={ADSENSE_PUBLISHER_ID}
        data-ad-slot={placement}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
