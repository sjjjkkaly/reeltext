import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Layers, Sparkles } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AdSlot } from '@/components/ui/AdSlot';
import { trackEvent } from '@/services/analytics';
import {
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  buildPersonSchema,
  buildSoftwareApplicationSchema,
} from '@/config/seo';
import { HOW_IT_WORKS_STEPS } from '@/data/landingContent';
import {
  SEO_LANDING_PAGE_MAP,
  type SeoLandingPageConfig,
} from '@/data/seoLandingPages';
import { BLOG_ARTICLE_MAP } from '@/data/blogArticles';

interface SeoLandingPageProps {
  config: SeoLandingPageConfig;
}

export default function SeoLandingPage({ config }: SeoLandingPageProps) {
  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: config.navLabel, to: config.slug },
  ];

  const relatedLanding = config.relatedSlugs
    .map((slug) => SEO_LANDING_PAGE_MAP.get(slug))
    .filter((item): item is SeoLandingPageConfig => Boolean(item));

  const relatedArticles = config.relatedBlogSlugs
    .map((slug) => BLOG_ARTICLE_MAP.get(slug))
    .filter((item) => item !== undefined);

  return (
    <AppLayout
      title={config.title}
      description={config.description}
      canonicalPath={config.slug}
      pageType="seo-landing"
      schemaGraph={[
        buildOrganizationSchema(),
        buildPersonSchema(),
        buildSoftwareApplicationSchema(config.description),
        buildBreadcrumbSchema(breadcrumbs),
      ]}
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumbs items={breadcrumbs} />

        {/* HERO */}
        <section className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#A78BFA]/30 bg-[#191025] px-3.5 py-1.5 text-xs font-semibold text-[#C4B5FD]">
              <Sparkles className="size-3.5 text-[#A78BFA]" aria-hidden="true" />
              <span>{config.badge}</span>
            </span>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.12] [text-wrap:balance]">
              {config.h1}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#D4D4D8] [text-wrap:pretty]">
              {config.heroSummary}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <ButtonLink
                to={config.ctaTarget}
                size="lg"
                onClick={() =>
                  trackEvent('cta_click', {
                    cta_label: config.ctaLabel,
                    destination: config.ctaTarget,
                    source_path: config.slug,
                  })
                }
              >
                <span>{config.ctaLabel}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink to="/#caption-styles" variant="secondary" size="lg">
                Preview 10 Styles
              </ButtonLink>
            </div>
          </div>

          <Card className="overflow-hidden p-3">
            <picture>
              <source srcSet={config.visualWebp} type="image/webp" />
              <img
                src={config.visualFallback}
                alt={config.visualAlt}
                width={800}
                height={450}
                fetchPriority="high"
                className="h-auto w-full rounded-xl object-cover"
              />
            </picture>
          </Card>
        </section>

        <AdSlot placement="header-banner" />

        {/* HIGHLIGHTS */}
        <section className="mt-12" aria-labelledby="highlights-heading">
          <Card className="p-6 sm:p-8">
            <h2 id="highlights-heading" className="text-2xl font-bold text-white [text-wrap:balance]">
              {config.highlightsTitle}
            </h2>
            <ul className="mt-5 grid gap-3.5 sm:grid-cols-2">
              {config.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#D4D4D8]">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/10 pt-5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#C4B5FD]">
                <Layers className="size-3.5" aria-hidden="true" />
                Recommended templates:
              </span>
              {config.recommendedTemplates.map((tpl) => (
                <span
                  key={tpl}
                  className="rounded-full border border-[#A78BFA]/25 bg-[#191025] px-2.5 py-1 text-[#D4D4D8]"
                >
                  {tpl}
                </span>
              ))}
            </div>
          </Card>
        </section>

        {/* DEEP-DIVE EDITORIAL SECTIONS */}
        <section className="mt-12 grid gap-6 md:grid-cols-2" aria-label="Feature workflow details">
          {config.sections.map((section) => (
            <Card key={section.heading} className="space-y-4 p-6">
              <h2 className="text-xl font-bold text-white [text-wrap:balance]">
                {section.heading}
              </h2>
              {section.paragraphs.map((p) => (
                <p key={p} className="text-sm leading-relaxed text-[#D4D4D8] [text-wrap:pretty]">
                  {p}
                </p>
              ))}
              {section.bullets && (
                <ul className="space-y-2 text-sm text-[#A1A1AA]">
                  {section.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          ))}
        </section>

        <AdSlot placement="between-sections" />

        {/* HOW IT WORKS */}
        <section className="mt-12" aria-labelledby="seo-how-heading">
          <h2 id="seo-how-heading" className="text-2xl font-bold text-white [text-wrap:balance]">
            How to Generate Captions in Five Browser Steps
          </h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <li key={step.step}>
                <Card className="h-full p-4">
                  <span className="inline-flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#6D28D9] to-[#9333EA] text-xs font-extrabold text-white">
                    {step.step}
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-white">{step.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">{step.description}</p>
                </Card>
              </li>
            ))}
          </ol>
        </section>

        {/* FAQS */}
        <section className="mt-12" aria-labelledby="seo-faq-heading">
          <h2 id="seo-faq-heading" className="text-2xl font-bold text-white">
            Frequently Asked Questions
          </h2>
          <div className="mt-5 space-y-3">
            {config.faqs.map((faq) => (
              <details key={faq.question} className="rt-faq-item">
                <summary className="rt-faq-summary text-sm sm:text-base">{faq.question}</summary>
                <div className="px-5 pb-5 ps-11 text-sm leading-relaxed text-[#D4D4D8]">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* INTERNAL LINKS TO RELATED TOOLS & BLOG */}
        <section className="mt-12 grid gap-6 md:grid-cols-2" aria-label="Related ReelText pages">
          <Card className="p-6">
            <h2 className="text-base font-bold text-white">Related Caption Tools</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {relatedLanding.map((item) => (
                <li key={item.slug}>
                  <Link
                    to={item.slug}
                    className="inline-flex items-center gap-1.5 text-[#C4B5FD] hover:text-white underline decoration-[#A78BFA]/35 underline-offset-4"
                  >
                    <span>{item.navLabel}</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <BookOpen className="size-4 text-[#A78BFA]" aria-hidden="true" />
              <span>Helpful Guides &amp; Articles</span>
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {relatedArticles.map((article) => (
                <li key={article.slug}>
                  <Link
                    to={`/blog/${article.slug}`}
                    className="inline-flex items-center gap-1.5 text-[#C4B5FD] hover:text-white underline decoration-[#A78BFA]/35 underline-offset-4"
                  >
                    <span>{article.title}</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#C4B5FD]"
                >
                  <span>Browse all ReelText articles</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </Card>
        </section>

        <AdSlot placement="bottom-banner" />
      </div>
    </AppLayout>
  );
}
