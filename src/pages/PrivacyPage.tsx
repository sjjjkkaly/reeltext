import { Link } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { BRAND } from '@/config/brand';
import { buildBreadcrumbSchema } from '@/config/seo';

const BREADCRUMBS = [
  { label: 'Home', to: '/' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
];

export default function PrivacyPage() {
  return (
    <AppLayout
      title="Privacy Policy | ReelText – By Saiyam Jain"
      description="Read ReelText's Privacy Policy covering local browser video storage, session-only API keys, Google Analytics, Google AdSense cookies, and user controls."
      canonicalPath="/privacy-policy"
      schemaGraph={[buildBreadcrumbSchema(BREADCRUMBS)]}
    >
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <Breadcrumbs items={BREADCRUMBS} />
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">Privacy Policy</h1>
        <p className="mt-2 text-sm text-[#A1A1AA]">
          {BRAND.name} &ndash; {BRAND.attribution} &middot; {BRAND.websiteDisplay}
        </p>

        <Card className="mt-8 space-y-6 p-7 text-sm leading-relaxed text-[#D4D4D8]">
          <div>
            <h2 className="text-lg font-bold text-white">1. Local Video Editing &amp; Rendering</h2>
            <p className="mt-2">
              Your uploaded video files stay inside your web browser for playback, caption editing,
              IndexedDB autosave, and local MP4 rendering. ReelText does not operate a backend
              server that collects or stores your videos.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white">2. Local Browser Storage &amp; Deletion</h2>
            <p className="mt-2">
              Project metadata, captions, and video blobs are saved locally on your device using
              IndexedDB (with basic UI preferences in LocalStorage). You can delete any project
              anytime from the{' '}
              <Link to="/dashboard" className="text-[#C4B5FD] underline underline-offset-4 hover:text-white">
                Dashboard
              </Link>{' '}
              or by clearing your browser storage.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white">3. Bring Your Own AI Key (Session Only)</h2>
            <p className="mt-2">
              To generate AI captions, you provide your own API key (such as a free Google Gemini
              API key or OpenAI key). Your key is stored strictly in browser session memory—never
              saved to LocalStorage and never sent to any ReelText server. When you run
              transcription, only the lightweight extracted audio track is transmitted directly from
              your browser to your selected AI provider under that provider&rsquo;s privacy policy.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white">4. Privacy-Safe Usage Analytics</h2>
            <p className="mt-2">
              When enabled, aggregated usage analytics track high-level interactions (such as page
              views, selected caption language mode, and export format). ReelText never transmits
              video content, filenames, transcripts, API keys, or personal identifiers to analytics.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white">5. Google AdSense &amp; Advertising Cookies</h2>
            <p className="mt-2">
              ReelText prepares for Google AdSense to keep the platform free. Third-party vendors,
              including Google, may use cookies to serve ads based on prior visits to this site or
              other websites. Users may opt out of personalized advertising by visiting{' '}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#C4B5FD] underline underline-offset-4 hover:text-white"
              >
                Google Ads Settings
              </a>{' '}
              or{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#C4B5FD] underline underline-offset-4 hover:text-white"
              >
                aboutads.info
              </a>
              .
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white">6. Contact</h2>
            <p className="mt-2">
              If you have privacy questions, contact us at{' '}
              <a
                href={`mailto:${BRAND.contactEmail}`}
                className="text-[#C4B5FD] underline underline-offset-4 hover:text-white"
              >
                {BRAND.contactEmail}
              </a>{' '}
              or via our{' '}
              <Link to="/contact" className="text-[#C4B5FD] underline underline-offset-4 hover:text-white">
                Contact Us
              </Link>{' '}
              page.
            </p>
          </div>
        </Card>
      </section>
    </AppLayout>
  );
}
