import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Sparkles } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { ButtonLink } from '@/components/ui/Button';
import { HEADER_NAV_LINKS } from '@/data/navigation';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#A78BFA]/15 bg-[#08060D]/85 backdrop-blur-xl">
      <a href="#main-content" className="rt-skip-link">
        Skip to main content
      </a>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          <ul className="flex items-center gap-1">
            {HEADER_NAV_LINKS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `inline-flex min-h-10 items-center rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#191025] text-[#C4B5FD] ring-1 ring-[#A78BFA]/30'
                        : 'text-[#D4D4D8] hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/upload"
            className="inline-flex min-h-10 items-center rounded-xl px-3.5 py-2 text-sm font-medium text-[#D4D4D8] transition-colors hover:bg-white/5 hover:text-white"
          >
            Upload Video
          </Link>
          <ButtonLink to="/dashboard" size="sm">
            <Sparkles className="size-4" aria-hidden="true" />
            <span>Start Creating Free</span>
          </ButtonLink>
        </div>

        <button
          type="button"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#A78BFA]/25 bg-[#100B19] text-white md:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-primary-nav"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Menu className="size-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-primary-nav"
          className="border-t border-[#A78BFA]/15 bg-[#08060D] px-4 py-4 md:hidden"
        >
          <nav aria-label="Mobile">
            <ul className="flex flex-col gap-1.5">
              {HEADER_NAV_LINKS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex min-h-11 items-center rounded-xl px-4 py-2.5 text-sm font-medium ${
                        isActive
                          ? 'bg-[#191025] text-[#C4B5FD] ring-1 ring-[#A78BFA]/30'
                          : 'text-[#D4D4D8] hover:bg-white/5 hover:text-white'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
              <li>
                <NavLink
                  to="/upload"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 items-center rounded-xl px-4 py-2.5 text-sm font-medium text-[#D4D4D8] hover:bg-white/5 hover:text-white"
                >
                  Upload Video
                </NavLink>
              </li>
            </ul>
          </nav>
          <div className="mt-4 pt-3 border-t border-white/10">
            <ButtonLink
              to="/dashboard"
              className="w-full"
              onClick={() => setMobileOpen(false)}
            >
              <Sparkles className="size-4" aria-hidden="true" />
              <span>Start Creating Free</span>
            </ButtonLink>
          </div>
        </div>
      )}
    </header>
  );
}
