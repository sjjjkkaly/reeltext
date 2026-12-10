import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { BRAND } from '@/config/brand';
import { FOOTER_LINKS, FOOTER_SEO_TOOL_LINKS } from '@/data/navigation';

export function Footer() {
  return (
    <footer className="border-t border-[#A78BFA]/15 bg-[#08060D]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-sm space-y-3">
            <BrandLogo />
            <p className="text-sm leading-relaxed text-[#A1A1AA]">
              {BRAND.tagline} Free-first, privacy-conscious AI video captioning built in the
              browser for Hindi, English, and Hinglish creators.
            </p>
            <p className="text-xs font-medium text-[#C4B5FD]">
              {BRAND.name} {BRAND.attribution} &middot;{' '}
              <a
                href={BRAND.mainDomain}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#A78BFA]/40 underline-offset-4 hover:text-white"
              >
                {BRAND.mainDomainDisplay}
              </a>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
                Platform
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link to="/dashboard" className="text-[#D4D4D8] hover:text-white">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/upload" className="text-[#D4D4D8] hover:text-white">
                    Upload Video
                  </Link>
                </li>
                <li>
                  <Link to="/editor" className="text-[#D4D4D8] hover:text-white">
                    Caption Editor
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="text-[#D4D4D8] hover:text-white">
                    ReelText Blog
                  </Link>
                </li>
                <li>
                  <Link to="/guides" className="text-[#D4D4D8] hover:text-white">
                    Creator Guides
                  </Link>
                </li>
                <li>
                  <Link to="/how-it-works" className="text-[#D4D4D8] hover:text-white">
                    How It Works
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
                Caption Tools
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {FOOTER_SEO_TOOL_LINKS.slice(0, 5).map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="text-[#D4D4D8] hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
                Use Cases
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {FOOTER_SEO_TOOL_LINKS.slice(5).map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="text-[#D4D4D8] hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
                Company &amp; Legal
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {FOOTER_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="text-[#D4D4D8] hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a
                    href={BRAND.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#D4D4D8] hover:text-white"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <a
                    href={BRAND.social.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#D4D4D8] hover:text-white"
                  >
                    YouTube
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-[#A1A1AA] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {BRAND.name} {BRAND.attribution}. Built for creators
            worldwide.
          </p>
          <p>{BRAND.websiteDisplay}</p>
        </div>
      </div>
    </footer>
  );
}
