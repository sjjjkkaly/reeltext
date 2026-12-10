import { Link } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { BRAND } from '@/config/brand';
import { buildBreadcrumbSchema } from '@/config/seo';

const BREADCRUMBS = [
  { label: 'Home', to: '/' },
  { label: 'Disclaimer', to: '/disclaimer' },
];

export default function DisclaimerPage() {
  return (
    <AppLayout
      title="Disclaimer | ReelText – By Saiyam Jain"
      description="Read the official ReelText disclaimer covering AI caption accuracy, local browser video processing, user-owned API keys, and advertising disclosures."
      canonicalPath="/disclaimer"
      schemaGraph={[buildBreadcrumbSchema(BREADCRUMBS)]}
    >
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <Breadcrumbs items={BREADCRUMBS} />
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">Disclaimer</h1>
        <p className="mt-2 text-sm text-[#A1A1AA]">
          {BRAND.name} &ndash; {BRAND.attribution} &middot; {BRAND.websiteDisplay}
        </p>

        <Card className="mt-8 space-y-6 p-7 text-sm leading-relaxed text-[#D4D4D8]">
          <div>
            <h2 className="text-lg font-bold text-white">1. General Information</h2>
            <p className="mt-2">
              All tools, creator guides, and subtitle templates provided on{' '}
              <strong className="text-white">{BRAND.name}</strong> ({BRAND.websiteDisplay}) are
              offered for general informational and content-creation purposes on an &ldquo;as
              is&rdquo; and &ldquo;as available&rdquo; basis.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white">2. AI Transcription Accuracy</h2>
            <p className="mt-2">
              Automated speech-to-text captions generated through third-party AI providers in Hindi,
              English, or Roman Hinglish may contain spelling variations, punctuation errors, or
              timestamp offsets—especially with background music, overlapping voices, or regional
              accents. Always review and edit your subtitles in the ReelText Caption Editor before
              publishing.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white">3. User Content &amp; Copyright</h2>
            <p className="mt-2">
              ReelText does not upload or store your video files on a central server. You are solely
              responsible for ensuring that you own or hold the necessary permissions and licenses
              for any video, audio, or transcript processed in your browser.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white">4. Third-Party AI Providers &amp; Links</h2>
            <p className="mt-2">
              When you supply your own API key (such as Google Gemini or OpenAI), requests are sent
              directly from your browser to that provider. ReelText has no control over, and assumes
              no liability for, the availability, accuracy, quota limits, pricing changes, or
              privacy practices of external AI providers or linked external websites.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white">5. Advertising Disclosure</h2>
            <p className="mt-2">
              To keep ReelText 100% free for creators worldwide, the website is prepared for Google
              AdSense display advertising once approved. Advertisements, when enabled, are served
              by Google and clearly separated from video upload, caption editing, and export
              controls.
            </p>
          </div>

          <p className="pt-2 text-xs text-[#A1A1AA]">
            Questions about this disclaimer? Visit our{' '}
            <Link to="/contact" className="text-[#C4B5FD] underline underline-offset-4 hover:text-white">
              Contact Us
            </Link>{' '}
            page.
          </p>
        </Card>
      </section>
    </AppLayout>
  );
}
