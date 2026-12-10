import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';
import { AdSlot } from '@/components/ui/AdSlot';
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildCanonicalUrl,
} from '@/config/seo';

const BREADCRUMBS = [
  { label: 'Home', to: '/' },
  { label: 'Creator Guides', to: '/guides' },
  { label: 'Hindi & Hinglish Subtitles', to: '/guides/hindi-hinglish-subtitles' },
];

export default function HinglishSubtitlesGuidePage() {
  return (
    <AppLayout
      title="Hindi & Hinglish Video Subtitles Guide | ReelText Guides"
      description="Learn when to use Roman Hinglish vs Hindi Devanagari subtitles, how to preserve natural code-switching, and when to export MP4 vs SRT and VTT."
      canonicalPath="/guides/hindi-hinglish-subtitles"
      ogType="article"
      schemaGraph={[
        buildBreadcrumbSchema(BREADCRUMBS),
        buildArticleSchema({
          headline: 'Hindi vs Roman Hinglish Subtitles: Preserving Authentic Code-Switching',
          description:
            'Learn when to use Roman Hinglish vs Hindi Devanagari subtitles, how to preserve natural code-switching, and when to export MP4 vs SRT and VTT.',
          url: buildCanonicalUrl('/guides/hindi-hinglish-subtitles'),
          datePublished: '2026-12-09',
          dateModified: '2026-12-10',
        }),
      ]}
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumbs items={BREADCRUMBS} />
        <Link
          to="/guides"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C4B5FD] hover:text-white"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>All Creator Guides</span>
        </Link>

        <AdSlot placement="header-banner" />

        <div className="mt-6 grid gap-10 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start">
          <article className="max-w-[65ch] space-y-8 text-base leading-relaxed text-[#D4D4D8] [overflow-wrap:break-word]">
            <header className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
                Multilingual Creators
              </p>
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                Hindi vs Roman Hinglish Subtitles: Preserving Authentic Code-Switching
              </h1>
              <p className="text-sm text-[#A1A1AA]">
                By Saiyam Jain &middot; 5 min read &middot; Hindi, English &amp; Hinglish
              </p>
            </header>

            <section className="space-y-3">
              <h2 className="text-2xl font-bold text-white [text-wrap:balance]">
                1. Why Most Caption Apps Break Indian Creator Speech
              </h2>
              <p className="[text-wrap:pretty]">
                Indian creators naturally mix Hindi grammar with English nouns and tech phrases:
                <em> &ldquo;Guys, aaj main aapko ek amazing AI tool dikhane wala hoon.&rdquo;</em>{' '}
                Generic subtitle tools either translate that sentence into stiff textbook English
                or scramble English product names inside Devanagari phonetics.
              </p>
              <p className="[text-wrap:pretty]">
                Preserving natural code-switching keeps your voice relatable and boosts viewer trust
                on Instagram, YouTube, and LinkedIn.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl font-bold text-white [text-wrap:balance]">
                2. When to Pick Roman Hinglish vs Devanagari Hindi
              </h2>
              <ul className="space-y-2.5 text-sm text-[#D4D4D8]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                  <span>
                    <strong>Roman Hinglish:</strong> Best for tech reviews, creator tips, podcasts,
                    and urban Gen-Z Reels where viewers read Latin script fastest on mobile.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                  <span>
                    <strong>Hindi (Devanagari):</strong> Best for storytelling, poetry, news
                    commentary, education, and regional audiences who prefer pure हिंदी script.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                  <span>
                    <strong>English:</strong> Best for global tutorials, SaaS demos, and
                    international YouTube channels.
                  </span>
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl font-bold text-white [text-wrap:balance]">
                3. Burned-In MP4 vs SRT &amp; VTT Subtitle Files
              </h2>
              <p className="[text-wrap:pretty]">
                Export a <strong>burned-in MP4</strong> when publishing to Instagram Reels, TikTok,
                or YouTube Shorts where styled word-by-word animations (Hormozi, Karaoke, Neon)
                drive retention. Export <strong>.SRT</strong> or <strong>.VTT</strong> files when
                uploading long-form YouTube videos, courses, or Premiere Pro timelines so viewers
                can toggle closed captions natively and search engines can index your dialogue.
              </p>
            </section>

            <Card className="p-6">
              <h2 className="text-lg font-bold text-white">Generate Hinglish Captions in Seconds</h2>
              <p className="mt-1.5 text-sm text-[#A1A1AA]">
                ReelText lets you switch between Roman Hinglish, Hindi Devanagari, and English and
                edit any individual word before exporting MP4, SRT, or VTT.
              </p>
              <div className="mt-4">
                <ButtonLink to="/dashboard" size="sm">
                  <span>Start in ReelText</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </Card>
          </article>

          <aside className="space-y-6">
            <Card className="p-5 space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#C4B5FD]">
                Export Format Cheat Sheet
              </h2>
              <ul className="space-y-2 text-xs text-[#D4D4D8]">
                <li>&bull; <strong>MP4:</strong> Styled burned-in Reels &amp; Shorts</li>
                <li>&bull; <strong>SRT:</strong> YouTube, Premiere, CapCut, DaVinci</li>
                <li>&bull; <strong>VTT:</strong> HTML5 web players &amp; LMS courses</li>
              </ul>
            </Card>

            <AdSlot placement="desktop-sidebar" />
          </aside>
        </div>

        <AdSlot placement="bottom-banner" />
      </div>
    </AppLayout>
  );
}
