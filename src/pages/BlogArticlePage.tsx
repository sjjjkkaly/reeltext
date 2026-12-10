import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, Clock, Sparkles, User } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';
import { AdSlot } from '@/components/ui/AdSlot';
import { BLOG_ARTICLE_MAP } from '@/data/blogArticles';
import { SEO_LANDING_PAGE_MAP } from '@/data/seoLandingPages';
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildCanonicalUrl,
  CANONICAL_ORIGIN,
} from '@/config/seo';
import NotFoundPage from '@/pages/NotFoundPage';

export default function BlogArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const article = slug ? BLOG_ARTICLE_MAP.get(slug) : undefined;

  if (!article) {
    return <NotFoundPage />;
  }

  const canonicalPath = `/blog/${article.slug}`;
  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Blog', to: '/blog' },
    { label: article.title, to: canonicalPath },
  ];

  const relatedTools = article.relatedToolSlugs
    .map((s) => SEO_LANDING_PAGE_MAP.get(s))
    .filter((item) => item !== undefined);

  const relatedPosts = article.relatedPostSlugs
    .map((s) => BLOG_ARTICLE_MAP.get(s))
    .filter((item) => item !== undefined);

  return (
    <AppLayout
      title={article.metaTitle}
      description={article.description}
      canonicalPath={canonicalPath}
      ogType="article"
      ogImage={`${CANONICAL_ORIGIN}${article.imageFallback}`}
      ogImageAlt={article.imageAlt}
      pageType="blog-article"
      schemaGraph={[
        buildBreadcrumbSchema(breadcrumbs),
        buildArticleSchema({
          headline: article.title,
          description: article.description,
          url: buildCanonicalUrl(canonicalPath),
          datePublished: article.publishedAt,
          dateModified: article.updatedAt,
          imageUrl: `${CANONICAL_ORIGIN}${article.imageFallback}`,
        }),
      ]}
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumbs items={breadcrumbs} />

        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C4B5FD] hover:text-white"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>Back to All Blog Articles</span>
        </Link>

        <AdSlot placement="header-banner" />

        <div className="mt-6 grid gap-10 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start">
          <article className="max-w-[65ch] space-y-8 text-base leading-relaxed text-[#D4D4D8] [overflow-wrap:break-word]">
            <header className="space-y-4">
              <span className="inline-block rounded-full border border-[#A78BFA]/25 bg-[#6D28D9]/20 px-3 py-1 text-xs font-semibold text-[#C4B5FD]">
                {article.category}
              </span>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                {article.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#A1A1AA]">
                <span className="inline-flex items-center gap-1.5">
                  <User className="size-3.5 text-[#A78BFA]" aria-hidden="true" />
                  <span>By {article.author}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-[#A78BFA]" aria-hidden="true" />
                  <time dateTime={article.publishedAt}>Published {article.publishedAt}</time>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5 text-[#A78BFA]" aria-hidden="true" />
                  <span>{article.readTime}</span>
                </span>
              </div>
            </header>

            <p className="text-lg leading-relaxed text-[#E4E4E7] [text-wrap:pretty]">
              {article.intro}
            </p>

            <Card className="overflow-hidden p-2.5">
              <picture>
                <source srcSet={article.imageWebp} type="image/webp" />
                <img
                  src={article.imageFallback}
                  alt={article.imageAlt}
                  width={800}
                  height={450}
                  fetchPriority="high"
                  className="h-auto w-full rounded-xl object-cover"
                />
              </picture>
            </Card>

            {article.sections.map((section) => (
              <section key={section.heading} className="space-y-3">
                <h2 className="text-2xl font-bold text-white [text-wrap:balance]">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p) => (
                  <p key={p} className="[text-wrap:pretty]">
                    {p}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="space-y-2.5 pt-1 text-sm text-[#D4D4D8]">
                    {section.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 size-4 shrink-0 text-[#A78BFA]"
                          aria-hidden="true"
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <Card className="space-y-3 p-6">
              <h2 className="text-lg font-bold text-white">Key Takeaways</h2>
              <ul className="space-y-2 text-sm text-[#D4D4D8]">
                {article.keyTakeaways.map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card glow className="space-y-3 p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                <Sparkles className="size-4 text-[#A78BFA]" aria-hidden="true" />
                <span>Try This Workflow Free in ReelText</span>
              </h2>
              <p className="text-sm text-[#D4D4D8]">
                Upload an MP4, MOV, or WebM video, generate Hindi, English, or Hinglish subtitles
                with your free AI key, and export cleanly in your browser.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <ButtonLink to="/upload">Upload Video to Caption</ButtonLink>
                {relatedTools[0] && (
                  <ButtonLink to={relatedTools[0].slug} variant="secondary">
                    {relatedTools[0].navLabel}
                  </ButtonLink>
                )}
              </div>
            </Card>

            {/* Related Internal Links */}
            <div className="grid gap-5 sm:grid-cols-2">
              <Card className="p-5">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#C4B5FD]">
                  Related Caption Tools
                </h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {relatedTools.map((tool) => (
                    <li key={tool.slug}>
                      <Link
                        to={tool.slug}
                        className="inline-flex items-center gap-1.5 text-[#D4D4D8] underline decoration-[#A78BFA]/35 underline-offset-4 hover:text-white"
                      >
                        <span>{tool.navLabel}</span>
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card className="p-5">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#C4B5FD]">
                  Continue Reading
                </h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {relatedPosts.map((post) => (
                    <li key={post.slug}>
                      <Link
                        to={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1.5 text-[#D4D4D8] underline decoration-[#A78BFA]/35 underline-offset-4 hover:text-white"
                      >
                        <span>{post.title}</span>
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </article>

          <aside className="space-y-6">
            <AdSlot placement="desktop-sidebar" />
            <Card className="p-5 text-xs leading-relaxed text-[#A1A1AA]">
              <h2 className="text-sm font-bold text-white">About the Author</h2>
              <p className="mt-2">
                <strong className="text-white">Saiyam Jain</strong> builds ReelText to give
                Hindi, English, and Hinglish creators free browser-based video subtitling tools.
              </p>
              <Link
                to="/about"
                className="mt-3 inline-block font-semibold text-[#C4B5FD] underline underline-offset-4 hover:text-white"
              >
                About ReelText
              </Link>
            </Card>
          </aside>
        </div>

        <AdSlot placement="between-sections" />
        <AdSlot placement="bottom-banner" />
      </div>
    </AppLayout>
  );
}
