import { useState } from 'react';
import {
  ArrowRight,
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
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AdSlot } from '@/components/ui/AdSlot';
import { HeroProductPreview } from '@/components/landing/HeroProductPreview';
import { CaptionTemplateCard } from '@/components/landing/CaptionTemplateCard';
import { CAPTION_TEMPLATES } from '@/data/templates';
import {
  FAQ_ITEMS,
  HOW_IT_WORKS_STEPS,
  LANDING_FEATURES,
  WHY_REELTEXT_ITEMS,
  type FeatureItem,
} from '@/data/landingContent';
import { BRAND } from '@/config/brand';
import type { CaptionTemplatePreset } from '@/types/caption';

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
    <AppLayout title="ReelText — Your Videos Deserve Better Captions. | By Saiyam Jain">
      {/* HERO SECTION */}
      <section className="rt-hero-mesh relative overflow-hidden border-b border-white/10">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:px-8 lg:py-24">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A78BFA]/30 bg-[#191025]/90 px-3.5 py-1.5 text-xs font-semibold text-[#C4B5FD]">
              <Sparkles className="size-3.5 text-[#A78BFA]" aria-hidden="true" />
              <span>{BRAND.name} {BRAND.attributionTitle} &middot; 100% Free &middot; Bring Your Own Free AI Key</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
              Your Videos Deserve{' '}
              <span className="bg-gradient-to-r from-[#A78BFA] via-[#C4B5FD] to-[#9333EA] bg-clip-text text-transparent">
                Better Captions.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#D4D4D8] sm:text-lg">
              Generate stunning Hindi, English and Hinglish captions in seconds. Choose trending
              styles, customize everything and export your videos.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <ButtonLink to="/dashboard" size="lg">
                <span>Start Creating Free</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonAnchor href="#caption-styles" variant="secondary" size="lg">
                Explore Caption Styles
              </ButtonAnchor>
            </div>

            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-[#A1A1AA]">
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-[#A78BFA]" aria-hidden="true" />
                100% free &middot; no login
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Lock className="size-4 text-[#A78BFA]" aria-hidden="true" />
                Runs on your free Gemini API key
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Film className="size-4 text-[#A78BFA]" aria-hidden="true" />
                Local MP4, SRT &amp; VTT export
              </li>
            </ul>
          </div>

          <div>
            <HeroProductPreview />
          </div>
        </div>
      </section>

      <AdSlot placement="header-banner" />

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
              From raw video to viral captions in five steps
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
              Trending caption templates ready for preview and MP4 export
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
