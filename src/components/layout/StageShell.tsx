import { Link } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';

interface StageShellProps {
  title: string;
  pageName: string;
  stageNumber: number;
  summary: string;
  plannedFeatures: readonly string[];
}

export function StageShell({
  title,
  pageName,
  stageNumber,
  summary,
  plannedFeatures,
}: StageShellProps) {
  return (
    <AppLayout title={`${title} | ReelText by Saiyam Jain`}>
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <Card className="p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#A78BFA]/30 bg-[#6D28D9]/20 px-3 py-1 text-xs font-semibold text-[#C4B5FD]">
            <Layers className="size-3.5" aria-hidden="true" />
            <span>Architecture Route &middot; Stage {stageNumber}</span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold text-white">{pageName}</h1>
          <p className="mt-3 text-base leading-relaxed text-[#D4D4D8]">{summary}</p>

          <ul className="mt-6 space-y-2 text-sm text-[#A1A1AA]">
            {plannedFeatures.map((feat) => (
              <li key={feat} className="flex items-start gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#A78BFA]" aria-hidden="true" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/" variant="secondary">
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Back to Landing Page</span>
            </ButtonLink>
            <Link
              to="/how-it-works"
              className="inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold text-[#C4B5FD] hover:text-white"
            >
              Read How It Works &rarr;
            </Link>
          </div>
        </Card>
      </section>
    </AppLayout>
  );
}
