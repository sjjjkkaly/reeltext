import { Link } from 'react-router-dom';
import type { BreadcrumbItem } from '@/config/seo';

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className = '' }: BreadcrumbsProps) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumbs" className={`rt-breadcrumb mb-6 ${className}`}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm">
        {items.map((item, idx) => {
          const isCurrent = idx === items.length - 1;
          return (
            <li key={item.to} className="inline-flex items-center">
              <Link
                to={item.to}
                aria-current={isCurrent ? 'page' : undefined}
                className={
                  isCurrent
                    ? 'font-semibold text-white no-underline hover:underline underline-offset-4'
                    : 'text-[#C4B5FD] underline decoration-[#A78BFA]/45 underline-offset-4 hover:text-white'
                }
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
