import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const DIST_DIR = path.resolve(ROOT, 'dist');
const SSR_DIR = path.resolve(ROOT, 'node_modules', '.cache', 'reeltext-ssr');
const PUBLIC_DIR = path.resolve(ROOT, 'public');

function escapeAttr(val) {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeText(val) {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function applyRouteTemplate(templateHtml, appHtml, meta) {
  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeText(meta.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta\n      name="description"\n      content="${escapeAttr(meta.description)}"\n    />`,
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/,
    `<meta name="robots" content="${escapeAttr(meta.robots)}" />`,
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${escapeAttr(meta.canonicalUrl)}" />`,
  );

  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:type" content="${escapeAttr(meta.ogType)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta\n      property="og:description"\n      content="${escapeAttr(meta.description)}"\n    />`,
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${escapeAttr(meta.canonicalUrl)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:image" content="${escapeAttr(meta.ogImage)}" />`,
  );
  const isArticleImg = String(meta.ogImage).includes('/images/');
  html = html.replace(
    /<meta\s+property="og:image:width"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:image:width" content="${isArticleImg ? '800' : '1200'}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:image:height"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:image:height" content="${isArticleImg ? '450' : '630'}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:image:alt" content="${escapeAttr(meta.ogImageAlt)}" />`,
  );

  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta\n      name="twitter:description"\n      content="${escapeAttr(meta.description)}"\n    />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:image" content="${escapeAttr(meta.ogImage)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:image:alt" content="${escapeAttr(meta.ogImageAlt)}" />`,
  );

  // Inject optional Google Search Console verification if configured via env
  const gscToken = (process.env.VITE_GSC_VERIFICATION || '').trim();
  if (/^[A-Za-z0-9_-]{16,128}$/.test(gscToken) && !html.includes('google-site-verification')) {
    html = html.replace(
      '</head>',
      `  <meta name="google-site-verification" content="${escapeAttr(gscToken)}" />\n  </head>`,
    );
  }

  // Replace JSON-LD block cleanly
  const jsonLdScript =
    meta.schemaGraph && meta.schemaGraph.length > 0
      ? `<script type="application/ld+json" data-rt-seo="true">${JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': meta.schemaGraph,
        })}</script>`
      : '';

  html = html.replace(
    /<script\s+type="application\/ld\+json"\s+data-rt-seo="true">[\s\S]*?<\/script>/,
    jsonLdScript,
  );

  html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  return html;
}

function buildSitemapXml(routes) {
  const today = new Date().toISOString().slice(0, 10);
  const items = routes
    .filter((r) => r.indexable)
    .map(
      (r) => `  <url>
    <loc>${escapeText(r.meta.canonicalUrl)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq || 'monthly'}</changefreq>
    <priority>${r.priority || '0.7'}</priority>
  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items}
</urlset>
`;
}

async function run() {
  const ssrEntry = pathToFileURL(path.join(SSR_DIR, 'entry-prerender.js')).href;
  const { getPrerenderRoutes, renderRouteHtml } = await import(ssrEntry);

  const templateHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
  const routes = getPrerenderRoutes();

  for (const route of routes) {
    const appHtml = renderRouteHtml(route.urlPath);
    const fullHtml = applyRouteTemplate(templateHtml, appHtml, route.meta);
    const outPath = path.join(DIST_DIR, route.outputFile);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, fullHtml, 'utf8');
  }

  const sitemapXml = buildSitemapXml(routes);
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  try {
    fs.rmSync(SSR_DIR, { recursive: true, force: true });
  } catch {
    // Non-fatal on Windows if a watcher briefly holds a handle
  }

  const indexableCount = routes.filter((r) => r.indexable).length;
  console.log(
    `Prerendered ${routes.length} routes (${indexableCount} indexable in sitemap.xml).`,
  );
}

run().catch((err) => {
  console.error('SEO prerender failed:', err);
  process.exit(1);
});
