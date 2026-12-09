import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/Card';
import { BRAND } from '@/config/brand';

export default function TermsPage() {
  return (
    <AppLayout title="Terms of Service | ReelText by Saiyam Jain">
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">Terms of Service</h1>
        <p className="mt-2 text-sm text-[#A1A1AA]">
          {BRAND.name} {BRAND.attribution} &middot; {BRAND.websiteDisplay}
        </p>

        <Card className="mt-8 space-y-6 p-7 text-sm leading-relaxed text-[#D4D4D8]">
          <div>
            <h2 className="text-lg font-bold text-white">1. Free Access to ReelText</h2>
            <p className="mt-2">
              ReelText is provided 100% free of charge for creating, editing, and exporting video
              captions in your browser. You retain full ownership and responsibility for all videos,
              audio, and captions you create.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">2. AI Transcription Accuracy</h2>
            <p className="mt-2">
              Automated speech recognition for Hindi, English, and Hinglish may contain occasional
              transcription or timing errors. ReelText provides full manual editing tools so you
              can verify captions before publishing.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">3. Browser Resource Limits</h2>
            <p className="mt-2">
              Video decoding and FFmpeg.wasm MP4 rendering run on your own device CPU and memory, so
              performance depends on your hardware and browser. Default limits (5 minutes, 200 MB)
              help prevent out-of-memory errors.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">4. Your AI Provider Key</h2>
            <p className="mt-2">
              You connect your own AI provider API key (for example, a free-tier Google Gemini API
              key). Any usage quotas, rate limits, or charges are governed by your agreement with
              that AI provider.
            </p>
          </div>
        </Card>
      </section>
    </AppLayout>
  );
}
