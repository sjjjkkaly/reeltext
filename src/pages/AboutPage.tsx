import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/Card';
import { BRAND } from '@/config/brand';

export default function AboutPage() {
  return (
    <AppLayout title="About ReelText | By Saiyam Jain">
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
          {BRAND.name} {BRAND.attributionTitle}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
          Built for Creators Who Need Accurate Hindi, English &amp; Hinglish Captions
        </h1>

        <Card className="mt-8 space-y-5 p-7 text-sm leading-relaxed text-[#D4D4D8]">
          <p>
            <strong className="text-white">{BRAND.name}</strong> ({BRAND.websiteDisplay}) is a
            free-first video captioning studio created by{' '}
            <strong className="text-white">Saiyam Jain</strong> (
            <a
              href={BRAND.mainDomain}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#C4B5FD] underline underline-offset-4 hover:text-white"
            >
              {BRAND.mainDomainDisplay}
            </a>
            ).
          </p>
          <p>
            Most subtitle tools either lock basic exports behind expensive monthly subscriptions or
            butcher natural Indian code-switching by translating Hinglish speech into stiff English.
            ReelText solves both by running multilingual speech recognition locally in the browser
            and giving creators full word-level editing control.
          </p>
          <p>
            Whether you publish Instagram Reels, YouTube Shorts, podcasts, or educational videos,
            ReelText gives you trending caption presets, custom typography, and local MP4/SRT/VTT
            export with zero mandatory sign-up.
          </p>
        </Card>
      </section>
    </AppLayout>
  );
}
