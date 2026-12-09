import { Link } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/Card';
import { BRAND } from '@/config/brand';

export default function PrivacyPage() {
  return (
    <AppLayout
      title="Privacy Policy | ReelText by Saiyam Jain"
      description="Learn how ReelText handles local browser video storage, session-only API keys, direct provider requests, and AdSense preparation."
    >
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">Privacy Policy</h1>
        <p className="mt-2 text-sm text-[#A1A1AA]">
          {BRAND.name} {BRAND.attribution} &middot; {BRAND.websiteDisplay}
        </p>

        <Card className="mt-8 space-y-6 p-7 text-sm leading-relaxed text-[#D4D4D8]">
          <div>
            <h2 className="text-lg font-bold text-white">1. Local Video Editing &amp; Rendering</h2>
            <p className="mt-2">
              Your uploaded video files stay inside your browser for playback, caption editing,
              IndexedDB autosave, and local FFmpeg.wasm MP4 rendering. ReelText does not have a
              backend server storing your videos.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">2. Local Project Storage &amp; Deletion</h2>
            <p className="mt-2">
              Project metadata, captions, and video blobs are saved locally in your browser using
              IndexedDB (with small UI preferences in LocalStorage). You can delete any project
              anytime from the{' '}
              <Link to="/dashboard" className="text-[#C4B5FD] underline underline-offset-4 hover:text-white">
                Dashboard
              </Link>{' '}
              or by clearing browser storage.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">3. Bring Your Own AI Key (Session Only)</h2>
            <p className="mt-2">
              To generate captions, you enter your own API key (such as a free Google Gemini API
              key or OpenAI key). Your key is kept strictly in browser session memory—never
              persisted to LocalStorage and never sent to any ReelText server. When you run
              transcription, only the lightweight extracted audio track is sent directly from your
              browser to your selected AI provider, subject to that provider’s privacy and billing
              terms.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">4. Advertising Readiness</h2>
            <p className="mt-2">
              Google AdSense is disabled during development and only activates if a valid publisher
              ID is configured in production. If enabled, Google’s standard advertising cookies and
              consent notices apply.
            </p>
          </div>
        </Card>
      </section>
    </AppLayout>
  );
}
