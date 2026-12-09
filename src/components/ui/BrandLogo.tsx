import { Link } from 'react-router-dom';
import { BRAND } from '@/config/brand';

interface BrandLogoProps {
  compact?: boolean;
  linkToHome?: boolean;
}

export function BrandLogo({ compact = false, linkToHome = true }: BrandLogoProps) {
  const content = (
    <span className="inline-flex items-center gap-3 group">
      <span
        aria-hidden="true"
        className="relative flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6D28D9] via-[#7C3AED] to-[#9333EA] shadow-[0_0_24px_rgba(124,58,237,0.45)] ring-1 ring-white/20"
      >
        <svg viewBox="0 0 24 24" className="size-5 text-white" fill="none" aria-hidden="true">
          <path
            d="M5 5.5H13.5C15.9853 5.5 18 7.51472 18 10C18 11.9825 16.7176 13.6656 14.9371 14.2654L18.2 17.5H14.6L11.6 14.5H8V17.5H5V5.5ZM8 8.3V11.8H13.2C14.3046 11.8 15.2 10.9941 15.2 10C15.2 9.00589 14.3046 8.3 13.2 8.3H8Z"
            fill="currentColor"
          />
          <rect x="5" y="19.2" width="13.5" height="2" rx="1" fill="#C4B5FD" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-lg font-extrabold tracking-tight text-white">
          Reel<span className="text-[#A78BFA]">Text</span>
        </span>
        {!compact && (
          <span className="mt-0.5 text-[11px] font-medium tracking-wide text-[#A1A1AA]">
            {BRAND.attribution}
          </span>
        )}
      </span>
    </span>
  );

  if (!linkToHome) {
    return content;
  }

  return (
    <Link
      to="/"
      className="inline-flex items-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4"
      aria-label="ReelText by Saiyam Jain — Home"
    >
      {content}
    </Link>
  );
}
