import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Edit3,
  FileText,
  Film,
  Globe,
  Highlighter,
  Languages,
  Lock,
  MessageSquareText,
  Palette,
  ShieldCheck,
  Sliders,
  Sparkles,
  Users,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AdSlot } from '@/components/ui/AdSlot';
import { HeroProductPreview } from '@/components/landing/HeroProductPreview';
import { CaptionTemplateCard } from '@/components/landing/CaptionTemplateCard';
import {
  buildOrganizationSchema,
  buildPersonSchema,
  buildSoftwareApplicationSchema,
  buildWebsiteSchema,
} from '@/config/seo';
import { trackEvent } from '@/services/analytics';
import { CAPTION_TEMPLATES } from '@/data/templates';
import { FOOTER_SEO_TOOL_LINKS } from '@/data/navigation';
import {
  FAQ_ITEMS,
  HOW_IT_WORKS_STEPS,
  LANDING_FEATURES,
  WHY_REELTEXT_ITEMS,
  type FeatureItem,
} from '@/data/landingContent';
import { BRAND } from '@/config/brand';
import type { CaptionTemplatePreset } from '@/types/caption';

const HOMEPAGE_SCHEMA = [
  buildOrganizationSchema(),
  buildPersonSchema(),
  buildWebsiteSchema(),
  buildSoftwareApplicationSchema(),
];

const CREATOR_AUDIENCES = [
  {
    title: 'Instagram Reels Creators',
    description:
      'Add punchy 9:16 captions in Hindi, English, or Roman Hinglish so viewers scrolling on mute understand your hook right away.',
  },
  {
    title: 'YouTube Shorts & Long-Form Channels',
    description:
      'Render burned-in Shorts captions or download time-coded SRT and VTT subtitle tracks for multi-language YouTube uploads.',
  },
  {
    title: 'Podcasters & Interviewers',
    description:
      'Turn talking-head podcast clips into scroll-stopping social reels with clean Podcast and Classic lower-third templates.',
  },
  {
    title: 'Educators, Coaches & Businesses',
    description:
      'Improve lecture clarity, product demos, and training videos with accessible subtitles and zero monthly SaaS overhead.',
  },
] as const;

const SUBTITLE_BENEFITS = [
  'Keeps viewers engaged when social feeds autoplay muted by default.',
  'Makes spoken Hindi, English, and Indian code-switched Hinglish accessible to hearing-impaired viewers and non-native listeners.',
  'Eliminates tedious manual typing and timing adjustments with word-by-word AI segmentation.',
  'Lets you repurpose one video cleanly across 9:16 Reels, 16:9 YouTube, and 1:1 square social feeds.',
] as const;

function FeatureIcon({ name }: { name: FeatureItem['iconName'] }) {
  const cls = 'size-5 text-[#C4B5FD]';
  switch (name) {
    case 'sparkles':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'languages':
      return <Languages className={cls} aria-hidden="true" />;
    case 'globe':
      return <Globe className={cls} aria-hidden="true" />;
    case 'message':
      return <MessageSquareText className={cls} aria-hidden="true" />;
    case 'palette':
      return <Palette className={cls} aria-hidden="true" />;
    case 'highlighter':
      return <Highlighter className={cls} aria-hidden="true" />;
    case 'edit':
      return <Edit3 className={cls} aria-hidden="true" />;
    case 'sliders':
      return <Sliders className={cls} aria-hidden="true" />;
    case 'film':
      return <Film className={cls} aria-hidden="true" />;
    case 'file-text':
      return <FileText className={cls} aria-hidden="true" />;
    case 'shield-check':
      return <ShieldCheck className={cls} aria-hidden="true" />;
  }
}

export default function LandingPage() {
  const [selectedTemplate, setSelectedTemplate] = useState<CaptionTemplatePreset>(
    CAPTION_TEMPLATES[0],
  );

  return (
    <AppLayout
      title="Free AI Auto Caption Generator Online | ReelText"
      description="Generate accurate Hindi, English and Hinglish video captions automatically with ReelText. Create stylish subtitles for Instagram Reels and YouTube Shorts."
      canonicalPath="/"
      pageType="homepage"
      schemaGraph={HOMEPAGE_SCHEMA}
    >
      {/* HERO SECTION */}
      <section className="rt-hero-mesh relative overflow-hidden border-b border-white/10">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:px-8 lg:py-24">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A78BFA]/30 bg-[#191025]/90 px-3.5 py-1.5 text-xs font-semibold text-[#C4B5FD]">
              <Sparkles className="size-3.5 text-[#A78BFA]" aria-hidden="true" />
              <span>{BRAND.name} {BRAND.attributionTitle} &middot; 100% Free &middot; Browser-Based</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08] [text-wrap:balance]">
              Free AI Auto Caption Generator{' '}
              <span className="bg-gradient-to-r from-[#A78BFA] via-[#C4B5FD] to-[#9333EA] bg-clip-text text-transparent">
                for Videos
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#D4D4D8] sm:text-lg [text-wrap:pretty]">
              Generate stunning Hindi, English and Hinglish captions in seconds. Choose 10 trending
              styles for Instagram Reels and YouTube Shorts, customize every word, and export
              captioned MP4, SRT, or VTT locally.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <ButtonLink
                to="/dashboard"
                size="lg"
                onClick={() =>
                  trackEvent('cta_click', {
                    cta_label: 'Start Creating Free',
                    destination: '/dashboard',
                    source_path: '/',
                  })
                }
              >
                <span>Start Creating Free</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonAnchor
                href="#caption-styles"
                variant="secondary"
                size="lg"
                onClick={() =>
                  trackEvent('cta_click', {
                    cta_label: 'Explore Caption Styles',
                    destination: '#caption-styles',
                    source_path: '/',
                  })
                }
              >
                Explore Caption Styles
              </ButtonAnchor>
            </div>

            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-[#A1A1AA]">
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-[#A78BFA]" aria-hidden="true" />
                100% free &middot; no login required
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Lock className="size-4 text-[#A78BFA]" aria-hidden="true" />
                Videos stay in your browser
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Film className="size-4 text-[#A78BFA]" aria-hidden="true" />
                MP4, SRT &amp; VTT export
              </li>
            </ul>
          </div>

          <div>
            <HeroProductPreview />
          </div>
        </div>
      </section>

      <AdSlot placement="header-banner" />

      {/* SECTION: WHAT IS REELTEXT & LANGUAGE ENGINE */}
      <section
        id="what-is-reeltext"
        aria-labelledby="what-is-heading"
        className="mx-auto max-w-7xl px-4 pt-16 pb-8 sm:px-6 lg:px-8"
      >
        <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
              What Is ReelText?
            </p>
            <h2 id="what-is-heading" className="text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              An AI Video Caption Maker Built for Hindi, English &amp; Hinglish Creators
            </h2>
            <p className="text-base leading-relaxed text-[#D4D4D8] [text-wrap:pretty]">
              ReelText is an online subtitle and caption studio built by Saiyam Jain. Instead of
              uploading heavy raw footage to subscription servers, ReelText extracts your clip&rsquo;s
              audio in the browser, generates word-timed transcripts using your own free Google Gemini
              or OpenAI API key, and renders finalized MP4 videos locally.
            </p>
            <p className="text-base leading-relaxed text-[#A1A1AA] [text-wrap:pretty]">
              Creators can switch cleanly between <strong className="text-white">Hindi</strong>{' '}
              (Devanagari), <strong className="text-white">English</strong>, and authentic{' '}
              <strong className="text-white">Roman Hinglish</strong>—preserving phrases like{' '}
              <em>&ldquo;Guys, aaj main aapko ek amazing AI tool dikhane wala hoon&rdquo;</em>{' '}
              without awkward translation.
            </p>
          </div>

          <Card className="overflow-hidden p-3">
            <picture>
              <source srcSet="/images/reeltext-studio-preview.webp" type="image/webp" />
              <img
                src="/images/reeltext-studio-preview.png"
                alt="ReelText 3-step AI auto caption generator workflow showing local upload, Hindi and Hinglish AI transcription, and MP4 or SRT export"
                width={800}
                height={450}
                loading="lazy"
                className="h-auto w-full rounded-xl object-cover"
              />
            </picture>
          </Card>
        </div>
      </section>

      {/* SECTION A: FEATURES */}
      <section
        id="features"
        aria-labelledby="features-heading"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
            Built For Modern Creators
          </p>
          <h2 id="features-heading" className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Everything you need to caption, style, and ship faster
          </h2>
          <p className="mt-3 text-base text-[#A1A1AA]">
            Professional subtitle workflows without monthly subscriptions or uploading your raw
            footage to unknown servers.
          </p>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LANDING_FEATURES.map((feature) => (
            <li key={feature.id}>
              <Card className="h-full p-5 transition-colors hover:border-[#A78BFA]/35">
                <div className="flex size-10 items-center justify-center rounded-xl border border-[#A78BFA]/25 bg-[#6D28D9]/20">
                  <FeatureIcon name={feature.iconName} />
                </div>
                <h3 className="mt-4 text-base font-bold text-white">{feature.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
                  {feature.description}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      {/* SECTION B: HOW IT WORKS */}
      <section
        id="how-it-works"
        aria-labelledby="how-heading"
        className="border-y border-white/10 bg-[#100B19]/60"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
              5-Step Browser Workflow
            </p>
            <h2 id="how-heading" className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              How automatic video caption generation works
            </h2>
          </div>

          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <li key={item.step}>
                <Card className="relative h-full p-5">
                  <span className="inline-flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#6D28D9] to-[#9333EA] text-sm font-extrabold text-white">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-base font-bold text-white">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
                    {item.description}
                  </p>
                </Card>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* SECTION C: CAPTION STYLES */}
      <section
        id="caption-styles"
        aria-labelledby="styles-heading"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
              10 Functional Templates
            </p>
            <h2 id="styles-heading" className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Trending subtitle styles ready for preview and MP4 export
            </h2>
            <p className="mt-3 text-base text-[#A1A1AA]">
              Every style preset works live in the editor and renders into your exported video.
              Selected preset: <strong className="text-[#C4B5FD]">{selectedTemplate.name} Style</strong>.
            </p>
          </div>
          <ButtonLink to="/dashboard" variant="secondary" size="md">
            Try Templates in Studio
          </ButtonLink>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {CAPTION_TEMPLATES.map((preset) => (
            <CaptionTemplateCard
              key={preset.id}
              preset={preset}
              isSelected={selectedTemplate.id === preset.id}
              onSelect={setSelectedTemplate}
            />
          ))}
        </div>
      </section>

      <AdSlot placement="between-sections" />

      {/* SECTION: WHO SHOULD USE & BENEFITS */}
      <section
        id="who-uses-reeltext"
        aria-labelledby="who-uses-heading"
        className="border-t border-white/10 bg-[#100B19]/40"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
                <Users className="size-3.5" aria-hidden="true" />
                <span>Who Should Use ReelText</span>
              </p>
              <h2 id="who-uses-heading" className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                Designed for short-form creators, educators &amp; podcasters
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {CREATOR_AUDIENCES.map((aud) => (
                  <Card key={aud.title} className="p-4">
                    <h3 className="text-sm font-bold text-white">{aud.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                      {aud.description}
                    </p>
                  </Card>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
                Why Subtitles Matter
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                Benefits of automatic video captions
              </h2>
              <Card className="mt-6 space-y-4 p-6">
                <ul className="space-y-3 text-sm leading-relaxed text-[#D4D4D8]">
                  {SUBTITLE_BENEFITS.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2">
                  <ButtonLink to="/upload" size="md">
                    <span>Upload a Video to Caption</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </ButtonLink>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION D: WHY REELTEXT */}
      <section
        id="why-reeltext"
        aria-labelledby="why-heading"
        className="border-y border-white/10 bg-[#100B19]/60"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
              Why ReelText
            </p>
            <h2 id="why-heading" className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              100% free platform powered by your own free AI key
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {WHY_REELTEXT_ITEMS.map((item) => (
              <Card key={item.title} className="p-6">
                <span className="inline-block rounded-full border border-[#A78BFA]/25 bg-[#6D28D9]/20 px-3 py-1 text-xs font-semibold text-[#C4B5FD]">
                  {item.badge}
                </span>
                <h3 className="mt-4 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{item.description}</p>
              </Card>
            ))}

            <Card glow className="flex flex-col justify-between p-6">
              <div>
                <span className="inline-block rounded-full border border-[#A78BFA]/35 bg-[#7C3AED]/30 px-3 py-1 text-xs font-semibold text-white">
                  Ready to Start?
                </span>
                <h3 className="mt-4 text-lg font-bold text-white">
                  {BRAND.tagline}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">
                  Launch the ReelText workspace right now—no credit card, no watermarked paywall, no
                  account required.
                </p>
              </div>
              <div className="mt-6">
                <ButtonLink to="/dashboard" className="w-full">
                  <span>Start Creating Free</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* INTERNAL LINKING HUB: DEDICATED TOOLS & BLOG */}
      <section
        id="caption-tools-hub"
        aria-labelledby="tools-hub-heading"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
              Dedicated Tools &amp; Resources
            </p>
            <h2 id="tools-hub-heading" className="mt-1 text-2xl font-bold text-white sm:text-3xl">
              Explore Caption Generators &amp; Creator Articles
            </h2>
          </div>
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C4B5FD] hover:text-white"
          >
            <BookOpen className="size-4" aria-hidden="true" />
            <span>Visit the ReelText Blog</span>
          </Link>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {FOOTER_SEO_TOOL_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-xl border border-white/10 bg-[#100B19]/80 px-4 py-3 text-sm font-medium text-[#D4D4D8] transition-colors hover:border-[#A78BFA]/45 hover:bg-[#191025] hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION E: FAQ */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8"
      >
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
            Questions &amp; Answers
          </p>
          <h2 id="faq-heading" className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-base text-[#A1A1AA]">
            Clear details on supported languages, browser limits, privacy, exporting, and BYO AI.
          </p>
        </div>

        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.map((item) => (
            <details key={item.id} className="rt-faq-item">
              <summary className="rt-faq-summary text-base">{item.question}</summary>
              <div className="px-5 pb-5 ps-11 text-sm leading-relaxed text-[#D4D4D8]">
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      </section>

      <AdSlot placement="bottom-banner" />
    </AppLayout>
  );
}
