import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, Clock, Search, Sparkles } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';
import { AdSlot } from '@/components/ui/AdSlot';
import { BLOG_ARTICLES, type BlogArticle } from '@/data/blogArticles';
import { buildBreadcrumbSchema } from '@/config/seo';

const CATEGORIES: readonly ('All' | BlogArticle['category'])[] = [
  'All',
  'Instagram Reels',
  'YouTube Shorts',
  'Hindi & Hinglish',
  'Workflows & Styles',
  'Accessibility & AI',
];

const BREADCRUMBS = [
  { label: 'Home', to: '/' },
  { label: 'Blog', to: '/blog' },
];

export default function BlogIndexPage() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | BlogArticle['category']>('All');
  const [query, setQuery] = useState('');

  const filteredArticles = BLOG_ARTICLES.filter((article) => {
    const matchesCategory =
      selectedCategory === 'All' || article.category === selectedCategory;
    const normalized = query.trim().toLowerCase();
    const matchesQuery =
      normalized.length === 0 ||
      article.title.toLowerCase().includes(normalized) ||
      article.description.toLowerCase().includes(normalized);
    return matchesCategory && matchesQuery;
  });

  return (
    <AppLayout
      title="ReelText Blog – AI Video Captions, Reels & Hinglish Guides"
      description="Read practical guides from Saiyam Jain on adding automatic captions to Instagram Reels and YouTube Shorts, generating Hindi and Hinglish subtitles, and exporting SRT/VTT."
      canonicalPath="/blog"
      pageType="blog-index"
      schemaGraph={[buildBreadcrumbSchema(BREADCRUMBS)]}
    >
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumbs items={BREADCRUMBS} />

        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
            <BookOpen className="size-3.5" aria-hidden="true" />
            <span>ReelText Creator Blog</span>
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
            Video Captions, Reels Growth &amp; Multilingual Subtitling Guides
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#D4D4D8] [text-wrap:pretty]">
            Practical tutorials by Saiyam Jain on automatic video captions, Hindi &amp; Roman
            Hinglish transcription, 9:16 safe-zone styling, and clean MP4, SRT, and VTT workflows.
          </p>
        </div>

        <AdSlot placement="header-banner" />

        {/* Filter & Search Bar */}
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#100B19]/80 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter articles by category">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-9 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#7C3AED] text-white'
                      : 'bg-white/5 text-[#D4D4D8] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <search className="relative w-full sm:w-64">
            <label htmlFor="blog-search" className="sr-only">
              Search ReelText blog articles
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#A1A1AA]"
              aria-hidden="true"
            />
            <input
              id="blog-search"
              type="search"
              placeholder="Search articles..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-h-10 w-full rounded-xl border border-white/15 bg-[#08060D] pl-9 pr-3 text-sm text-white placeholder:text-[#A1A1AA]"
            />
          </search>
        </div>

        {/* Articles Grid */}
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredArticles.map((article) => (
            <Card key={article.slug} className="flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-full border border-[#A78BFA]/25 bg-[#6D28D9]/20 px-2.5 py-1 font-semibold text-[#C4B5FD]">
                    {article.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#A1A1AA]">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {article.readTime}
                  </span>
                </div>

                <h2 className="mt-4 text-lg font-bold text-white [text-wrap:balance]">
                  <Link
                    to={`/blog/${article.slug}`}
                    className="hover:text-[#C4B5FD] transition-colors"
                  >
                    {article.title}
                  </Link>
                </h2>

                <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA] [text-wrap:pretty]">
                  {article.description}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#A1A1AA]">
                  <Calendar className="size-3.5" aria-hidden="true" />
                  {article.publishedAt}
                </span>
                <Link
                  to={`/blog/${article.slug}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#C4B5FD] hover:text-white"
                >
                  <span>Read Article</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          ))}
        </div>

        {filteredArticles.length === 0 && (
          <Card className="mt-8 p-8 text-center">
            <p className="text-sm text-[#D4D4D8]">
              No articles matched your search. Clear filters to view all {BLOG_ARTICLES.length}{' '}
              ReelText creator guides.
            </p>
          </Card>
        )}

        <AdSlot placement="between-sections" />

        <Card glow className="mt-10 flex flex-col items-start justify-between gap-6 p-7 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <h2 className="flex items-center gap-2 text-xl font-bold text-white">
              <Sparkles className="size-5 text-[#A78BFA]" aria-hidden="true" />
              <span>Ready to caption your next video?</span>
            </h2>
            <p className="mt-1.5 text-sm text-[#D4D4D8]">
              Generate Hindi, English, or Roman Hinglish captions right in your browser with zero
              watermarks.
            </p>
          </div>
          <ButtonLink to="/dashboard">Open ReelText Studio</ButtonLink>
        </Card>

        <AdSlot placement="bottom-banner" />
      </section>
    </AppLayout>
  );
}
