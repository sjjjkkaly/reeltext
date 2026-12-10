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
  { label: 'Instagram Reels Captions', to: '/guides/instagram-reels-captions' },
];

export default function ReelsCaptionsGuidePage() {
  return (
    <AppLayout
      title="How to Write Viral Instagram Reels Captions | ReelText Guides"
      description="Complete creator guide to Instagram Reels captions: 9:16 UI safe zones, 3-second hook text, word-by-word highlight pacing, and color contrast tips."
      canonicalPath="/guides/instagram-reels-captions"
      ogType="article"
      schemaGraph={[
        buildBreadcrumbSchema(BREADCRUMBS),
        buildArticleSchema({
          headline: 'How to Design High-Retention Instagram Reels Captions',
          description:
            'Complete creator guide to Instagram Reels captions: 9:16 UI safe zones, 3-second hook text, word-by-word highlight pacing, and color contrast tips.',
          url: buildCanonicalUrl('/guides/instagram-reels-captions'),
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
                Instagram Reels &amp; YouTube Shorts
              </p>
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                How to Design High-Retention Instagram Reels Captions
              </h1>
              <p className="text-sm text-[#A1A1AA]">
                By Saiyam Jain &middot; 6 min read &middot; Updated for 9:16 mobile feeds
              </p>
            </header>

            <section className="space-y-3">
              <h2 className="text-2xl font-bold text-white [text-wrap:balance]">
                1. Why On-Screen Captions Decide Your First 3 Seconds
              </h2>
              <p className="[text-wrap:pretty]">
                A large share of Instagram Reels and YouTube Shorts viewers scroll in public spaces,
                classrooms, or commutes with sound muted or turned low. Without immediate, readable
                captions, viewers swipe away before hearing your opening sentence.
              </p>
              <p className="[text-wrap:pretty]">
                Strong captions do two jobs at once: they act as a visual hook in the first two
                seconds and keep eyes anchored to the center of the frame as your speech speeds up.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl font-bold text-white [text-wrap:balance]">
                2. Respect the 9:16 Reels Safe Zone
              </h2>
              <p className="[text-wrap:pretty]">
                One of the most common mistakes creators make is placing subtitles too close to the
                very bottom or right edge of a 9:16 vertical frame. On Instagram Reels, the bottom
                20% is covered by your username, audio ticker, and post description, while the right
                margin holds the Like, Comment, Share, and Save buttons.
              </p>
              <ul className="space-y-2 text-sm text-[#D4D4D8]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                  <span>
                    Set vertical margin between <strong>18% and 28%</strong> from the bottom, or
                    place Hormozi-style hooks in the <strong>middle</strong> position.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                  <span>
                    Keep horizontal side margins at <strong>8%–12%</strong> so words never collide
                    with right-side engagement icons.
                  </span>
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl font-bold text-white [text-wrap:balance]">
                3. Ideal Pacing: 3 to 4 Words Per Line
              </h2>
              <p className="[text-wrap:pretty]">
                Dense three-line paragraphs force viewers to pause reading and miss your facial
                expressions. Instead, split transcripts into punchy 3–4 word phrases (around 22–28
                characters max) and enable word-by-word highlighting so the eye tracks your exact
                cadence effortlessly.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl font-bold text-white [text-wrap:balance]">
                4. Contrast, Outlines &amp; Font Choice
              </h2>
              <p className="[text-wrap:pretty]">
                Bright video backgrounds wash out thin white text. Pair bold sans-serif weights
                (700–900 in Montserrat, Inter, or Space Grotesk) with either a dark 3–4 px text
                outline and drop shadow, or a translucent dark pill backdrop (like ReelText&rsquo;s
                Podcast or Classic templates). Use a high-contrast accent color—such as electric
                purple or yellow—strictly on the active spoken word.
              </p>
            </section>

            <Card className="p-6">
              <h2 className="text-lg font-bold text-white">Try These Settings in ReelText</h2>
              <p className="mt-1.5 text-sm text-[#A1A1AA]">
                ReelText&rsquo;s Hormozi, Karaoke, and Creator templates already pre-configure safe
                margins, bold outlines, and 3–4 word line pacing.
              </p>
              <div className="mt-4">
                <ButtonLink to="/dashboard" size="sm">
                  <span>Caption a Reel Free</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </Card>
          </article>

          <aside className="space-y-6">
            <Card className="p-5 space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#C4B5FD]">
                Quick Reels Checklist
              </h2>
              <ul className="space-y-2 text-xs text-[#D4D4D8]">
                <li>&bull; Aspect ratio: 9:16 (1080 &times; 1920)</li>
                <li>&bull; Words per line: 3–4 words</li>
                <li>&bull; Position: Middle or Bottom (18%+ margin)</li>
                <li>&bull; Outline: 3px+ dark stroke or pill backdrop</li>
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
