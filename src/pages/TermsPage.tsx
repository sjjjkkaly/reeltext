import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/Card';
import { BRAND } from '@/config/brand';

export default function TermsPage() {
  return (
    <AppLayout
      title="Terms and Conditions | ReelText – by Saiyam Jain"
      description="Terms and conditions for using ReelText free AI video captioning tools, caption templates, and local MP4/SRT/VTT exports."
    >
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
          Terms and Conditions
        </h1>
        <p className="mt-2 text-sm text-[#A1A1AA]">
          {BRAND.name} &ndash; {BRAND.attribution} &middot; {BRAND.websiteDisplay}
        </p>

        <Card className="mt-8 space-y-6 p-7 text-sm leading-relaxed text-[#D4D4D8]">
          <div>
            <h2 className="text-lg font-bold text-white">1. Acceptance of Terms</h2>
            <p className="mt-2">
              By accessing or using {BRAND.name} ({BRAND.websiteDisplay}), you agree to these Terms
              and Conditions. ReelText is provided 100% free of charge for creating, editing, and
              exporting video captions in your browser.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">2. Content Ownership &amp; Acceptable Use</h2>
            <p className="mt-2">
              You retain 100% ownership and legal responsibility for all videos, audio tracks, and
              captions you create or export with ReelText. You agree not to use the service to
              process unlawful, infringing, or harmful material.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">3. AI Transcription &amp; API Keys</h2>
            <p className="mt-2">
              Automated speech recognition for Hindi, English, and Hinglish may require manual
              review. When you connect your own AI provider API key (such as a free-tier Google
              Gemini key), usage limits, privacy policies, and any provider terms are governed by
              your agreement with that provider.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">4. Browser Processing Limits</h2>
            <p className="mt-2">
              Video decoding and FFmpeg.wasm MP4 rendering run on your device CPU and memory.
              Default limits (5 minutes, 200 MB) help maintain browser stability.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">5. Limitation of Liability</h2>
            <p className="mt-2">
              ReelText is provided &ldquo;as is&rdquo; without warranties of any kind. Neither
              ReelText nor Saiyam Jain shall be liable for data loss in local browser storage or
              interruptions caused by third-party APIs or browser updates.
            </p>
          </div>
        </Card>
      </section>
    </AppLayout>
  );
}
