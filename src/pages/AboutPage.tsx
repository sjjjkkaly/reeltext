import { Link } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';
import { BRAND } from '@/config/brand';
import {
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  buildPersonSchema,
} from '@/config/seo';

const BREADCRUMBS = [
  { label: 'Home', to: '/' },
  { label: 'About ReelText', to: '/about' },
];

export default function AboutPage() {
  return (
    <AppLayout
      title="About ReelText – By Saiyam Jain | AI Video Caption Platform"
      description="ReelText is an AI-powered caption generation platform created by Saiyam Jain to help content creators generate Hindi, English, and Hinglish subtitles."
      canonicalPath="/about"
      schemaGraph={[
        buildOrganizationSchema(),
        buildPersonSchema(),
        buildBreadcrumbSchema(BREADCRUMBS),
      ]}
    >
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <Breadcrumbs items={BREADCRUMBS} />

        <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
          {BRAND.name} {BRAND.attributionTitle}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl [text-wrap:balance]">
          About ReelText – AI Video Captioning Built by Saiyam Jain
        </h1>

        <Card className="mt-8 space-y-5 p-7 text-sm leading-relaxed text-[#D4D4D8]">
          <p>
            <strong className="text-white">ReelText</strong> ({BRAND.websiteDisplay}) is an
            AI-powered caption generation platform created by{' '}
            <strong className="text-white">Saiyam Jain</strong> (
            <a
              href={BRAND.mainDomain}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#C4B5FD] underline underline-offset-4 hover:text-white"
            >
              {BRAND.mainDomainDisplay}
            </a>
            ) to help content creators generate video subtitles more easily.
          </p>
          <p>
            Many existing subtitle platforms gate basic exports behind recurring monthly fees or
            struggle with Indian code-switching by translating natural Hinglish speech into unnatural
            textbook English. ReelText was built so creators can transcribe Hindi, English, and
            Roman Hinglish videos directly from their browser using their own API key (such as a
            free-tier Google Gemini key).
          </p>
          <h2 className="pt-2 text-lg font-bold text-white">
            What ReelText Currently Supports &amp; Known Limitations
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-[#D4D4D8]">
            <li>
              <strong>Supported languages:</strong> Hindi (Devanagari), English, and Roman Hinglish
              with word-level editing and segment timing tools.
            </li>
            <li>
              <strong>Local processing:</strong> Videos are stored locally in browser IndexedDB and
              rendered into MP4s directly on your device via WebCodecs and FFmpeg.wasm. Default
              limits (5 minutes, 200 MB) keep browser memory stable.
            </li>
            <li>
              <strong>AI accuracy notice:</strong> Speech recognition relies on your chosen external
              AI provider (Gemini or OpenAI) and can be affected by background music or overlapping
              speakers, so quick manual review inside the Caption Editor is always recommended.
            </li>
          </ul>
          <div className="flex flex-wrap gap-3 pt-2">
            <ButtonLink to="/dashboard">Open ReelText Studio</ButtonLink>
            <Link
              to="/contact"
              className="inline-flex min-h-11 items-center rounded-xl border border-white/15 px-4 text-sm font-semibold text-[#C4B5FD] hover:text-white"
            >
              Contact Saiyam Jain
            </Link>
          </div>
        </Card>
      </section>
    </AppLayout>
  );
}
