import { AppLayout } from '@/components/layout/AppLayout';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';
import { HOW_IT_WORKS_STEPS } from '@/data/landingContent';
import { buildBreadcrumbSchema } from '@/config/seo';

const BREADCRUMBS = [
  { label: 'Home', to: '/' },
  { label: 'How It Works', to: '/how-it-works' },
];

export default function HowItWorksPage() {
  return (
    <AppLayout
      title="How ReelText Works | Free AI Auto Caption Workflow"
      description="See how ReelText stays free by combining your own free Google Gemini API key with browser-based editing and local MP4, SRT, and VTT export."
      canonicalPath="/how-it-works"
      schemaGraph={[buildBreadcrumbSchema(BREADCRUMBS)]}
    >
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <Breadcrumbs items={BREADCRUMBS} />
        <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
          100% Free Creator Workflow
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
          How ReelText Works with Your Free AI Key
        </h1>
        <p className="mt-3 text-base text-[#D4D4D8]">
          ReelText keeps your videos, edits, and MP4 rendering in your browser while using your own
          free Google Gemini API key (or OpenAI key) for ultra-accurate Hindi, English, and
          Hinglish transcription.
        </p>

        <ol className="mt-10 space-y-4">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <li key={item.step}>
              <Card className="flex flex-col gap-3 p-6 sm:flex-row sm:items-start">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6D28D9] to-[#9333EA] font-extrabold text-white">
                  {item.step}
                </span>
                <div>
                  <h2 className="text-lg font-bold text-white">{item.title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-[#A1A1AA]">
                    {item.description}
                  </p>
                </div>
              </Card>
            </li>
          ))}
        </ol>

        <div className="mt-10">
          <ButtonLink to="/dashboard">Open ReelText Dashboard</ButtonLink>
        </div>
      </section>
    </AppLayout>
  );
}
