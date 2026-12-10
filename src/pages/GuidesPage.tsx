import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Film, Languages, Sparkles } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';
import { AdSlot } from '@/components/ui/AdSlot';
import { buildBreadcrumbSchema } from '@/config/seo';

const BREADCRUMBS = [
  { label: 'Home', to: '/' },
  { label: 'Creator Guides', to: '/guides' },
];

const GUIDES = [
  {
    slug: '/guides/instagram-reels-captions',
    title: 'How to Design High-Retention Instagram Reels Captions',
    readTime: '6 min read',
    tag: 'Instagram Reels & Shorts',
    summary:
      'Learn 9:16 safe-zone framing, 3-second hook pacing, ideal words-per-line ratios, and high-contrast typography so viewers watch till the end—even on mute.',
    icon: Film,
  },
  {
    slug: '/guides/hindi-hinglish-subtitles',
    title: 'Hindi vs Roman Hinglish Subtitles: A Practical Creator Guide',
    readTime: '5 min read',
    tag: 'Hindi & Hinglish',
    summary:
      'Discover when to keep natural code-switching in Roman Hinglish vs Devanagari Hindi, how to avoid robotic translations, and when to export MP4 vs SRT/VTT.',
    icon: Languages,
  },
] as const;

export default function GuidesPage() {
  return (
    <AppLayout
      title="Creator Guides for Video Captions & Reels | ReelText"
      description="Free creator guides on Instagram Reels captions, watch-time hooks, safe-zone typography, Hindi Devanagari vs Roman Hinglish subtitles, and SRT/VTT workflows."
      canonicalPath="/guides"
      schemaGraph={[buildBreadcrumbSchema(BREADCRUMBS)]}
    >
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <Breadcrumbs items={BREADCRUMBS} />
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
            <BookOpen className="size-3.5" aria-hidden="true" />
            <span>Creator Knowledge Base</span>
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
            Video Captions &amp; Instagram Reels Guides
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#D4D4D8] [text-wrap:pretty]">
            Actionable playbooks for creators, educators, and podcasters looking to boost watch
            time with readable, well-timed subtitles.
          </p>
        </div>

        <AdSlot placement="header-banner" />

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {GUIDES.map((guide) => {
            const Icon = guide.icon;
            return (
              <Card key={guide.slug} className="flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A78BFA]/25 bg-[#6D28D9]/20 px-3 py-1 text-xs font-semibold text-[#C4B5FD]">
                      <Icon className="size-3.5" aria-hidden="true" />
                      {guide.tag}
                    </span>
                    <span className="text-xs text-[#A1A1AA]">{guide.readTime}</span>
                  </div>
                  <h2 className="mt-4 text-xl font-bold text-white [text-wrap:balance]">
                    {guide.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA] [text-wrap:pretty]">
                    {guide.summary}
                  </p>
                </div>
                <div className="mt-6">
                  <Link
                    to={guide.slug}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C4B5FD] hover:text-white"
                  >
                    <span>Read Full Guide</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>

        <AdSlot placement="between-sections" />

        <Card glow className="mt-10 flex flex-col items-start justify-between gap-6 p-7 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <h2 className="flex items-center gap-2 text-xl font-bold text-white">
              <Sparkles className="size-5 text-[#A78BFA]" aria-hidden="true" />
              <span>Ready to apply these tips on your next clip?</span>
            </h2>
            <p className="mt-1.5 text-sm text-[#D4D4D8]">
              Open ReelText, connect your free Gemini API key, and test all 10 templates on your
              video in seconds.
            </p>
          </div>
          <ButtonLink to="/dashboard">Open ReelText Studio</ButtonLink>
        </Card>

        <AdSlot placement="bottom-banner" />
      </section>
    </AppLayout>
  );
}
