import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import esbuild from 'esbuild';

const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const distDir = path.join(rootDir, 'dist');
const distIndexPath = path.join(distDir, 'index.html');
const prerenderDir = path.join(distDir, 'prerendered');
const tmpBundlePath = path.join(rootDir, 'scripts', '.tmp-prerender-data.mjs');

if (!fs.existsSync(distIndexPath)) {
  console.error('[prerender] dist/index.html not found. Run vite build first.');
  process.exit(1);
}

// Map compiled dist/assets/<name>-<hash>.<ext> files back to source asset filenames
function buildAssetMap() {
  const assetsDir = path.join(distDir, 'assets');
  const map = new Map();
  if (!fs.existsSync(assetsDir)) return map;
  for (const file of fs.readdirSync(assetsDir)) {
    const ext = path.extname(file);
    const base = path.basename(file, ext);
    // Strip Vite 8-char content hash suffix
    const stripped = base.replace(/-[A-Za-z0-9_-]{6,12}$/, '');
    map.set(`${stripped}${ext}`, `/assets/${file}`);
  }
  return map;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const WORKSPACE_VIEW_IDS = new Set(['customizer', 'batch', 'converter', 'scanner', 'agent', 'sms-generator', 'gps-generator']);
const TOOL_ALIAS_MAP = {
  'google-review': 'reviews',
  calendar: 'event',
  barcode: 'sku',
  product: 'sku',
  location: 'geo',
};

function formatInlineMarkdown(text, resolvers = {}) {
  const { postIdToSlug = {}, legacySlugs = {} } = resolvers;
  let s = escapeHtml(text);
  // Inline code `code`
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Bold **text**
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic *text*
  s = s.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
  // Internal custom links [label](tool:id) / (view:id) / (post:id) resolved to canonical URLs
  s = s.replace(/\[([^\]]+)\]\((tool|view|post):([^)]+)\)/g, (_m, label, type, rawTarget) => {
    const target = String(rawTarget || '').trim();
    let href = '/';
    if (type === 'tool') {
      const mapped = TOOL_ALIAS_MAP[target] || target;
      href = WORKSPACE_VIEW_IDS.has(mapped)
        ? `/${encodeURIComponent(mapped)}`
        : `/tools/${encodeURIComponent(mapped)}`;
    } else if (type === 'view') {
      const mappedView = target === 'decoder' ? 'scanner' : target;
      href = `/${encodeURIComponent(mappedView)}`;
    } else {
      const canonicalSlug = legacySlugs[target] || postIdToSlug[target] || target;
      href = `/blog/${encodeURIComponent(canonicalSlug)}`;
    }
    return `<a href="${href}">${label}</a>`;
  });
  // Standard markdown links [label](https://...)
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, (_m, label, url) => {
    return `<a href="${url}" rel="noopener noreferrer">${label}</a>`;
  });
  return s;
}

function markdownToSemanticHtml(md, resolvers = {}) {
  const blocks = String(md || '').split(/\n\n+/);
  const out = [];
  for (const rawBlock of blocks) {
    const block = rawBlock.trim();
    if (!block) continue;
    const imgMatch = block.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      const altText = escapeHtml(imgMatch[1]);
      const imgSrc = escapeHtml(imgMatch[2].trim());
      out.push(
        `<figure class="my-6"><img src="${imgSrc}" alt="${altText}" loading="lazy" decoding="async" referrerpolicy="no-referrer" class="w-full h-auto rounded-2xl border border-[#DFC7A0]" />${
          altText ? `<figcaption class="text-xs text-stone-700 mt-2">${altText}</figcaption>` : ''
        }</figure>`
      );
      continue;
    }
    if (block === '---') {
      out.push('<hr />');
      continue;
    }
    if (block.startsWith('```') && block.endsWith('```')) {
      const lines = block.split('\n');
      const codeBody = lines.slice(1, -1).join('\n');
      out.push(`<pre><code>${escapeHtml(codeBody)}</code></pre>`);
      continue;
    }
    if (block.startsWith('### ')) {
      out.push(`<h2>${formatInlineMarkdown(block.slice(4), resolvers)}</h2>`);
      continue;
    }
    if (block.startsWith('#### ')) {
      out.push(`<h3>${formatInlineMarkdown(block.slice(5), resolvers)}</h3>`);
      continue;
    }
    if (block.startsWith('- ')) {
      const items = block.split(/\n- /).map((item) => `<li>${formatInlineMarkdown(item.replace(/^- /, ''), resolvers)}</li>`);
      out.push(`<ul>${items.join('')}</ul>`);
      continue;
    }
    if (/^\d+\.\s/.test(block)) {
      const items = block.split(/\n(?=\d+\.\s)/).map((item) => `<li>${formatInlineMarkdown(item.replace(/^\d+\.\s/, ''), resolvers)}</li>`);
      out.push(`<ol>${items.join('')}</ol>`);
      continue;
    }
    if (block.startsWith('| ')) {
      const rows = block.split('\n').filter((r) => !r.includes(':---'));
      if (rows.length > 0) {
        const rowsHtml = rows
          .map((row, idx) => {
            const cols = row
              .split('|')
              .filter((_, cIdx, arr) => cIdx > 0 && cIdx < arr.length - 1);
            const tag = idx === 0 ? 'th' : 'td';
            return `<tr>${cols.map((col) => `<${tag}>${formatInlineMarkdown(col.trim(), resolvers)}</${tag}>`).join('')}</tr>`;
          })
          .join('');
        out.push(`<table><tbody>${rowsHtml}</tbody></table>`);
        continue;
      }
    }
    out.push(`<p>${formatInlineMarkdown(block, resolvers)}</p>`);
  }
  return out.join('\n');
}

function buildShellHtml(mainContentHtml, { totalTools, totalGuides, lastUpdatedHuman }) {
  return `<div class="min-h-screen flex flex-col bg-[#F7E7CE] text-stone-900">
        <header class="border-b border-[#DFC7A0] bg-[#FFFDF9]/90 px-4 py-3">
          <div class="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <a href="/" class="inline-flex items-center gap-2 text-lg font-extrabold tracking-tight text-stone-900 no-underline"><img src="/favicon.svg" alt="2qrcode.com Free Static QR Code Generator logo" width="28" height="28" class="w-7 h-7 rounded-lg" /><span>2qrcode.com</span></a>
            <nav aria-label="Primary Navigation" class="flex flex-wrap items-center gap-4 text-xs font-bold text-stone-700">
              <a href="/" class="hover:text-amber-900">${totalTools} Generators</a>
              <a href="/batch" class="hover:text-amber-900">Batch CSV</a>
              <a href="/customizer" class="hover:text-amber-900">Studio</a>
              <a href="/converter" class="hover:text-amber-900">Print Math</a>
              <a href="/scanner" class="hover:text-amber-900">Scanner</a>
              <a href="/blog" class="hover:text-amber-900">Blog (${totalGuides})</a>
              <a href="/about" class="hover:text-amber-900">About</a>
              <a href="/faqs" class="hover:text-amber-900">FAQs</a>
            </nav>
          </div>
        </header>
        <main class="flex-1 max-w-5xl mx-auto w-full px-4 py-10 space-y-8">
          ${mainContentHtml}
        </main>
        <footer class="border-t border-[#DFC7A0] bg-[#EFE0C4]/90 px-4 py-6 text-xs text-stone-700">
          <div class="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <span>&copy; 2026 2qrcode.com &middot; Founder: Naveed Afzal &middot; Updated ${escapeHtml(lastUpdatedHuman)}</span>
            <nav aria-label="Footer Navigation" class="flex flex-wrap items-center gap-4 font-semibold">
              <a href="/" class="hover:text-amber-900">All ${totalTools} Tools</a>
              <a href="/about" class="hover:text-amber-900">About Us</a>
              <a href="/reviews" class="hover:text-amber-900">Feedback</a>
              <a href="/faqs" class="hover:text-amber-900">FAQs</a>
              <a href="/blog" class="hover:text-amber-900">${totalGuides} Guides</a>
              <a href="/agent" class="hover:text-amber-900">Tool Finder</a>
              <a href="/privacy" class="hover:text-amber-900">Privacy Policy</a>
              <a href="/cookies" class="hover:text-amber-900">Cookie Policy</a>
              <a href="/terms" class="hover:text-amber-900">Terms</a>
              <a href="/contact" class="hover:text-amber-900">Contact</a>
              <a href="https://naviseo.org/" target="_blank" rel="noopener" class="hover:text-amber-900">NAVISEO</a>
              <a href="https://fixpdf.org/" target="_blank" rel="noopener" class="hover:text-amber-900">FixPDF</a>
              <a href="/sitemap.html" class="hover:text-amber-900">HTML Sitemap</a>
              <a href="/sitemap.xml" class="hover:text-amber-900">XML Sitemap</a>
            </nav>
          </div>
        </footer>
      </div>`;
}

function injectRouteIntoTemplate(templateHtml, route, optimizers) {
  let html = templateHtml;
  const rawTitle = route.title;
  const rawDesc = route.description;
  const finalTitle = optimizers ? optimizers.optimizeSeoTitle(rawTitle, 60) : rawTitle;
  const finalDesc = optimizers ? optimizers.optimizeMetaDescription(rawDesc) : rawDesc;
  const safeTitle = escapeHtml(finalTitle);
  const safeDesc = escapeHtml(finalDesc);
  const safeCanonical = escapeHtml(route.canonical);
  const safeOgImage = escapeHtml(route.ogImage || 'https://2qrcode.com/images/blog/post25-hero.svg');
  const safeOgType = escapeHtml(route.ogType || 'website');
  const safeRobots = escapeHtml(
    route.robots || 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
  );

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  html = html.replace(
    /<meta id="robots-meta"[^>]*>/i,
    `<meta id="robots-meta" name="robots" content="${safeRobots}" />`
  );
  html = html.replace(
    /<link id="canonical-link"[^>]*>/i,
    `<link id="canonical-link" rel="canonical" href="${safeCanonical}" />`
  );
  html = html.replace(
    /<link id="hreflang-en"[^>]*>/i,
    `<link id="hreflang-en" rel="alternate" hreflang="en" href="${safeCanonical}" />`
  );
  html = html.replace(
    /<link id="hreflang-xdefault"[^>]*>/i,
    `<link id="hreflang-xdefault" rel="alternate" hreflang="x-default" href="${safeCanonical}" />`
  );
  html = html.replace(
    /<meta name="description"[^>]*>/i,
    `<meta name="description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta property="og:type"[^>]*>/i,
    `<meta property="og:type" content="${safeOgType}" />`
  );
  html = html.replace(
    /<meta id="og-url-meta"[^>]*>/i,
    `<meta id="og-url-meta" property="og:url" content="${safeCanonical}" />`
  );
  html = html.replace(
    /<meta property="og:title"[^>]*>/i,
    `<meta property="og:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta property="og:description"[^>]*>/i,
    `<meta property="og:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta property="og:image"[^>]*>/i,
    `<meta property="og:image" content="${safeOgImage}" />`
  );
  html = html.replace(
    /<meta name="twitter:title"[^>]*>/i,
    `<meta name="twitter:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta name="twitter:description"[^>]*>/i,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta name="twitter:image"[^>]*>/i,
    `<meta name="twitter:image" content="${safeOgImage}" />`
  );

  if (route.schemaGraph) {
    const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@graph': route.schemaGraph });
    html = html.replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script type="application/ld+json">${jsonLd}</script>`
    );
  }

  // Swap pre-rendered <div id="root">...</div> body right before </body>
  const rootStartMarker = '<div id="root">';
  const rootStart = html.indexOf(rootStartMarker);
  const bodyCloseIdx = html.indexOf('</body>', rootStart);
  const rootCloseIdx = bodyCloseIdx !== -1 ? html.lastIndexOf('</div>', bodyCloseIdx) : -1;
  if (rootStart === -1 || rootCloseIdx <= rootStart) {
    throw new Error(`[prerender] Failed to locate <div id="root">...</div> container in dist/index.html for ${route.canonical}`);
  }
  html =
    html.slice(0, rootStart + rootStartMarker.length) +
    '\n      ' +
    route.rootHtml +
    '\n    ' +
    html.slice(rootCloseIdx);

  return html;
}

async function main() {
  const assetMap = buildAssetMap();

  const assetStubPlugin = {
    name: 'asset-stub-resolver',
    setup(build) {
      build.onResolve({ filter: /\.(jpg|jpeg|png|webp|svg|gif|mp3|mp4)$/i }, (args) => {
        const filename = path.basename(args.path);
        const mapped = assetMap.get(filename) || '/images/blog/post25-hero.svg';
        return { path: mapped, namespace: 'asset-stub' };
      });
      build.onLoad({ filter: /.*/, namespace: 'asset-stub' }, (args) => ({
        contents: `export default ${JSON.stringify(args.path)};`,
        loader: 'js',
      }));
    },
  };

  await esbuild.build({
    stdin: {
      contents: `
        export { QR_GENERATORS } from './src/data/generators.ts';
        export { getToolTechnicalProfile, getWorkspaceProfile } from './src/data/toolExtendedProfiles.ts';
        export { BLOG_POSTS } from './src/data/blogPosts.ts';
        export { SISTER_SITES } from './src/data/sisterSites.ts';
        export { POST_ID_TO_SLUG, LEGACY_POST_SLUG_MAP } from './src/data/postSlugMap.ts';
        export { optimizeSeoTitle, optimizeMetaDescription } from './src/utils/seoMeta.ts';
        export {
          SITE_URL,
          BRAND_NAME,
          FOUNDER_NAME,
          FOUNDER_PORTRAIT,
          CONTACT_EMAIL,
          LAST_UPDATED_ISO,
          LAST_UPDATED_HUMAN,
          TOTAL_TOOLS_COUNT,
          TOTAL_GUIDES_COUNT,
          VIEW_SEO_META,
        } from './src/data/siteMetadata.ts';
      `,
      resolveDir: rootDir,
      loader: 'ts',
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: tmpBundlePath,
    plugins: [assetStubPlugin],
    logLevel: 'silent',
  });

  try {
    const dataMod = await import(pathToFileURL(tmpBundlePath).href);
    const {
      QR_GENERATORS,
      getToolTechnicalProfile,
      getWorkspaceProfile,
      BLOG_POSTS,
      SISTER_SITES,
      POST_ID_TO_SLUG,
      LEGACY_POST_SLUG_MAP,
      optimizeSeoTitle,
      optimizeMetaDescription,
      SITE_URL,
      FOUNDER_NAME,
      FOUNDER_PORTRAIT,
      CONTACT_EMAIL,
      LAST_UPDATED_ISO,
      LAST_UPDATED_HUMAN,
      TOTAL_TOOLS_COUNT,
      TOTAL_GUIDES_COUNT,
      VIEW_SEO_META,
    } = dataMod;
    const seoOptimizers = { optimizeSeoTitle, optimizeMetaDescription };

    const templateHtml = fs.readFileSync(distIndexPath, 'utf-8');

    const viewOutDir = path.join(prerenderDir, 'view');
    const toolOutDir = path.join(prerenderDir, 'tool');
    const blogOutDir = path.join(prerenderDir, 'blog');
    fs.mkdirSync(viewOutDir, { recursive: true });
    fs.mkdirSync(toolOutDir, { recursive: true });
    fs.mkdirSync(blogOutDir, { recursive: true });

    const commonStats = {
      totalTools: TOTAL_TOOLS_COUNT,
      totalGuides: TOTAL_GUIDES_COUNT,
      lastUpdatedHuman: LAST_UPDATED_HUMAN,
    };

    const orgPublisher = {
      '@type': 'Organization',
      name: '2qrcode.com',
      url: `${SITE_URL}/`,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/favicon.svg` },
    };
    const founderPerson = {
      '@type': 'Person',
      name: FOUNDER_NAME,
      jobTitle: 'Founder',
      url: `${SITE_URL}/about`,
      image: `${SITE_URL}${FOUNDER_PORTRAIT}`,
    };

    // 1. Prerender Core Views (13 views excluding 'directory' which is /index.html)
    const viewDetailsCopy = {
      customizer: () => {
        const p = getWorkspaceProfile('customizer');
        return `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
          <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">QR Design Workspace &middot; Browser-Local</p>
          <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.customizer.h1)}</h1>
          <p class="text-sm text-stone-700 leading-relaxed"><strong>Direct Answer:</strong> ${escapeHtml(p.technicalOverview)}</p>
          <p class="text-xs text-stone-700">Protocol: ${escapeHtml(p.protocolStandard)} &middot; Recommended Error Correction: ${escapeHtml(p.recommendedEc)} &middot; Min Print Size: ${escapeHtml(p.minPrintSize)}</p>
          <section class="space-y-2"><h2>Frequently Asked Questions</h2>${p.extraFaqs.map((f) => `<div><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></div>`).join('')}</section>
        </article>`;
      },
      batch: () => {
        const p = getWorkspaceProfile('batch');
        return `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
          <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Bulk CSV-to-ZIP Workspace &middot; Browser-Local</p>
          <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.batch.h1)}</h1>
          <p class="text-sm text-stone-700 leading-relaxed"><strong>Direct Answer:</strong> ${escapeHtml(p.technicalOverview)}</p>
          <p class="text-xs text-stone-700">Protocol: ${escapeHtml(p.protocolStandard)} &middot; Recommended Error Correction: ${escapeHtml(p.recommendedEc)} &middot; Min Print Size: ${escapeHtml(p.minPrintSize)}</p>
          <section class="space-y-2"><h2>Frequently Asked Questions</h2>${p.extraFaqs.map((f) => `<div><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></div>`).join('')}</section>
        </article>`;
      },
      converter: () => {
        const p = getWorkspaceProfile('converter');
        return `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
          <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">ISO/IEC 18004 Print Metrology</p>
          <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.converter.h1)}</h1>
          <p class="text-sm text-stone-700 leading-relaxed"><strong>Direct Answer:</strong> ${escapeHtml(p.technicalOverview)}</p>
          <p class="text-xs text-stone-700">Protocol: ${escapeHtml(p.protocolStandard)} &middot; Minimum Print Size: ${escapeHtml(p.minPrintSize)}</p>
          <section class="space-y-2"><h2>Frequently Asked Questions</h2>${p.extraFaqs.map((f) => `<div><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></div>`).join('')}</section>
        </article>`;
      },
      scanner: () => {
        const p = getWorkspaceProfile('scanner');
        return `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
          <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Browser-Local QR Scanner &amp; iCalendar Decoder</p>
          <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.scanner.h1)}</h1>
          <p class="text-sm text-stone-700 leading-relaxed"><strong>Direct Answer:</strong> ${escapeHtml(p.technicalOverview)}</p>
          <p class="text-xs text-stone-700">Protocol: ${escapeHtml(p.protocolStandard)} &middot; Offline Behavior: ${escapeHtml(p.offlineNote)}</p>
          <section class="space-y-2"><h2>Frequently Asked Questions</h2>${p.extraFaqs.map((f) => `<div><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></div>`).join('')}</section>
        </article>`;
      },
      blog: () => {
        const getPostNum = (id) => {
          const m = String(id).match(/(\d+)$/);
          return m ? parseInt(m[1], 10) : 0;
        };
        const sortedPosts = [...BLOG_POSTS].sort((a, b) => getPostNum(b.id) - getPostNum(a.id));
        const listHtml = sortedPosts.map(
          (post) =>
            `<li><a href="/blog/${escapeHtml(post.slug)}"><strong>${escapeHtml(post.title)}</strong></a> — <span>${escapeHtml(post.category)} (${escapeHtml(post.date)})</span><p>${escapeHtml(post.excerpt)}</p></li>`
        ).join('\n');
        return `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
          <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Engineering Guides Archive &middot; Updated ${escapeHtml(LAST_UPDATED_HUMAN)}</p>
          <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.blog.h1)}</h1>
          <p class="text-sm text-stone-700 leading-relaxed">${escapeHtml(VIEW_SEO_META.blog.description)}</p>
          <ul class="space-y-3 text-sm">${listHtml}</ul>
        </article>`;
      },
      reviews: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Workflow Examples &amp; Local User Notes</p>
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.reviews.h1)}</h1>
        <p class="text-sm text-stone-700 leading-relaxed"><strong>Direct Answer:</strong> ${escapeHtml(VIEW_SEO_META.reviews.description)} Small businesses, cafes, clinics, freelancers, schools, and logistics teams rely on 2qrcode.com to print permanent static QR codes for table tents, guest Wi-Fi placards, conference name badges, product packaging inserts, and warehouse shelf labels with zero monthly fees and zero third-party redirect dependencies.</p>
        <section class="space-y-2">
          <h2>Most Popular Static QR Deployments</h2>
          <ul>
            <li><a href="/tools/menu">Restaurant Digital Menu QR</a> &amp; <a href="/tools/wifi">Offline Guest Wi-Fi QR</a> for cafes, hotels, and hospitality counters.</li>
            <li><a href="/tools/vcard">vCard 3.0 Business Card QR</a> &amp; <a href="/batch">Batch CSV ZIP Generator</a> for trade shows and team badges.</li>
            <li><a href="/customizer">QR Customizer Studio</a> &amp; <a href="/converter">300 DPI Metric Print Calculator</a> for branded packaging SVG exports.</li>
            <li><a href="/scanner">Client-Side QR Scanner &amp; iCalendar Decoder</a> for inspecting printed QR artwork and decoding calendar files locally.</li>
            <li><a href="/tools/reviews">Google Reviews Booster QR</a> &amp; <a href="/tools/pix">Brazil PIX Instant Payment QR</a> for retail checkout counters.</li>
          </ul>
        </section>
        <section class="space-y-2">
          <h2>Why Teams Switch From Paid Dynamic QR Subscriptions</h2>
          <p class="text-sm text-stone-700 leading-relaxed">Traditional subscription QR platforms often wrap simple links behind proprietary short URLs that expire when a 14-day trial ends. Because every symbol exported on 2qrcode.com compiles strictly as static ISO/IEC 18004 Model 2 geometry inside browser RAM, printed menus, packaging boxes, and storefront decals remain scannable for decades with unlimited lifetime scans.</p>
          <p class="text-sm text-stone-700 leading-relaxed">Explore step-by-step case studies in our <a href="/blog">${TOTAL_GUIDES_COUNT} Engineering Guides</a> or test any existing printed graphic inside the <a href="/scanner">Private Browser QR Scanner</a> before your next print run.</p>
        </section>
      </article>`,
      about: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Creator Profile</p>
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.about.h1)}</h1>
        <p class="text-sm text-stone-700 leading-relaxed"><strong>Naveed Afzal</strong> is the founder of <strong>2qrcode.com</strong>, bringing <strong>15 years of hands-on computer ability</strong> and practical experience in the languages used to build clean web tools (HTML5, JavaScript, TypeScript, Java, and CSS3). 2qrcode.com is a browser-local suite of ${TOTAL_TOOLS_COUNT} permanent ISO/IEC 18004 static QR code generators, Batch CSV-to-ZIP tools, Client-Side QR Scanner &amp; iCalendar Decoder, and ${TOTAL_GUIDES_COUNT} guides designed to give individuals and small businesses dependable print-ready codes with zero subscription traps.</p>
        <section class="space-y-2">
          <h2>Core Technical Standards &amp; Engineering Philosophy</h2>
          <ul>
            <li>ISO/IEC 18004:2024 static QR Model 2 generation compiled locally in browser RAM without user accounts or redirect servers.</li>
            <li>Zero server payload storage for sensitive inputs including Wi-Fi WPA passwords, vCard 3.0 contacts, Medical Alert ICE tags, Lost Pet collar tags, 2FA TOTP secrets, WireGuard configs, Matter pairing tags, and SEPA EPC069-12 invoices.</li>
            <li>Print quality tooling enforcing 4:1+ WCAG luminance contrast checks, Reed-Solomon Level H logo protection, 4-module blank Quiet Zones, and razor-sharp vector SVG fidelity.</li>
            <li>Transparent honest limits: static matrices cannot be rewritten once printed unless pointing to a domain URL under your own control.</li>
          </ul>
        </section>
        <section class="space-y-2">
          <h2>Other Free Platforms Built by Naveed Afzal</h2>
          <ul>
            <li><a href="https://naviseo.org/" target="_blank" rel="noopener">NAVISEO (naviseo.org)</a> &mdash; Technical SEO audits, crawlability &amp; indexing checks, H1/meta structure, and Core Web Vitals optimization.</li>
            <li><a href="https://fixpdf.org/" target="_blank" rel="noopener">FixPDF (fixpdf.org)</a> &mdash; Free PDF repair, compression, optimization, and conversion tools to prepare lightweight mobile-ready documents for QR links.</li>
          </ul>
        </section>
        <section class="space-y-2">
          <h2>Editorial Review &amp; Direct Support</h2>
          <p class="text-sm text-stone-700 leading-relaxed">Every protocol specification, sizing ratio, and troubleshooting article on 2qrcode.com is written and checked directly against real-world iOS Camera, Android Google Lens, and thermal label printer behavior. Reach out anytime at <a href="mailto:${escapeHtml(CONTACT_EMAIL)}">${escapeHtml(CONTACT_EMAIL)}</a>, browse all <a href="/">${TOTAL_TOOLS_COUNT} Free Static QR Generators</a>, or review our <a href="/privacy">Privacy Policy</a> and <a href="/faqs">FAQs</a>.</p>
        </section>
      </article>`,
      faqs: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Documentation &amp; Help Center</p>
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.faqs.h1)}</h1>
        <p class="text-sm text-stone-700 leading-relaxed">${escapeHtml(VIEW_SEO_META.faqs.description)} Below are straightforward technical answers covering expiration, offline protocols, logo safety, print DPI, commercial licensing, and local browser privacy.</p>
        <section class="space-y-4">
          <div><h2>Do static QR codes created on 2qrcode.com expire?</h2><p>No. Static QR payloads encode data directly into ISO/IEC 18004 geometric modules with zero intermediary redirect servers, so printed codes never expire and carry zero scan caps.</p></div>
          <div><h2>Which QR code formats work completely offline?</h2><p>Wi-Fi (WIFI:T:WPA), vCard 3.0 contacts, Calendar iCal events (RFC 5545), MeCard, SEPA GiroCode, PIX BR Code formatting, 2FA TOTP, WireGuard, Matter pairing strings, and Plain Text decode directly inside smartphone cameras or compatible apps without internet.</p></div>
          <div><h2>What export format is recommended for printing?</h2><p>Use crisp vector SVG for commercial packaging, offset lithography, posters, and flyers, or 300 DPI PNG at a minimum 20 x 20 mm footprint with a 4-module blank Quiet Zone. Calculate exact dimensions using our <a href="/converter">10:1 Metric Print Calculator</a>.</p></div>
          <div><h2>How safely can I add a logo to the center of a QR code?</h2><p>Switch to Error Correction Level H (30% Reed-Solomon recovery) inside our <a href="/customizer">QR Customizer Studio</a>, keep the centered emblem between 18% and 24% of total width with a solid backing mask, and never obstruct the three corner finder squares.</p></div>
          <div><h2>Can I scan and verify a QR code before printing?</h2><p>Yes. Open the <a href="/scanner">Browser-Local QR Scanner &amp; Decoder</a> to inspect PNG, JPG, SVG, or live webcam QR payloads locally in RAM before going to press.</p></div>
        </section>
      </article>`,
      privacy: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.privacy.h1)}</h1>
        <p class="text-xs text-stone-600">Effective Date: ${escapeHtml(LAST_UPDATED_HUMAN)} &middot; Publisher: ${escapeHtml(FOUNDER_NAME)}</p>
        <p class="text-sm text-stone-700 leading-relaxed">All ${TOTAL_TOOLS_COUNT} QR generators, the Customizer Studio, the Batch CSV QR builder, and the Client-Side QR Scanner compile and decode matrices directly inside your web browser using local JavaScript, HTML5 Canvas, and vector SVG. URLs, Wi-Fi passwords, vCards, 2FA TOTP secrets, WireGuard private keys, Matter pairing codes, and uploaded CSV spreadsheets are never transmitted to or stored on 2qrcode.com servers.</p>
        <section class="space-y-2">
          <h2>Key Privacy Safeguards</h2>
          <ul>
            <li>Zero account registration, zero cloud credential vaults, and zero user payload databases.</li>
            <li>Offline-capable workflows: load tools like <a href="/tools/2fa">2FA TOTP</a>, <a href="/tools/wifi">Wi-Fi QR</a>, or <a href="/scanner">QR Scanner</a> and disconnect Wi-Fi before entering sensitive secrets.</li>
            <li>Browser-local 2 MB SVG sanitization stripping scripts and inline event handlers from uploaded brand emblems.</li>
            <li>Privacy-minimal aggregate analytics and transparent advertising disclosure—see our <a href="/cookies">Cookie &amp; Advertising Policy</a> for full GDPR/EU consent controls.</li>
          </ul>
        </section>
        <section class="space-y-2">
          <h2>Your Questions &amp; Data Inquiries</h2>
          <p class="text-sm text-stone-700 leading-relaxed">Because 2qrcode.com stores no user QR payloads on remote servers, there is no server-side profile to request or delete. Local interface preferences (language, tone, bookmarks) stay inside your browser storage and can be cleared anytime in browser settings. Contact <a href="mailto:${escapeHtml(CONTACT_EMAIL)}">${escapeHtml(CONTACT_EMAIL)}</a> or visit <a href="/contact">Contact Support</a> for any privacy questions.</p>
          <h3>Does 2qrcode.com log Wi-Fi passwords, vCards, or 2FA secrets?</h3>
          <p class="text-sm text-stone-700 leading-relaxed">No. All QR generation executes inside local browser RAM using client-side JavaScript and HTML5 Canvas/SVG. You can load sensitive tools such as Wi-Fi, 2FA TOTP, WireGuard, or Signal and turn off your internet connection before entering values.</p>
        </section>
      </article>`,
      cookies: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.cookies.h1)}</h1>
        <p class="text-xs text-stone-600">Effective Date: ${escapeHtml(LAST_UPDATED_HUMAN)} &middot; Publisher: ${escapeHtml(FOUNDER_NAME)}</p>
        <p class="text-sm text-stone-700 leading-relaxed">2qrcode.com uses browser local storage strictly for saving your interface language, visual theme tone, and optional personal tool notes, alongside Google AdSense (ca-pub-8358033803354457) with GDPR/EU consent controls so visitors can manage advertising and cookie preferences at any time while keeping all ${TOTAL_TOOLS_COUNT} QR tools 100% free.</p>
        <section class="space-y-2">
          <h2>Categories of Browser Storage &amp; Cookies</h2>
          <ul>
            <li><strong>Essential Local Preferences:</strong> Interface language, visual comfort settings, and optional local favorites stored solely on your device. These never hold QR payloads, passwords, or contact data.</li>
            <li><strong>Zero QR Tracking Cookies:</strong> All static QR matrix generation, <a href="/batch">Batch CSV exports</a>, and <a href="/scanner">Scanner decoding</a> run purely in browser RAM with zero tracking cookies placed on exported graphics or scanned codes.</li>
            <li><strong>Advertising &amp; Consent Choices:</strong> Google AdSense may serve contextual or personalized ads depending on your region and consent banner selection. You may opt out of personalized advertising or clear cookies directly inside your browser privacy settings.</li>
          </ul>
        </section>
        <section class="space-y-2">
          <h2>Managing Preferences &amp; Further Documentation</h2>
          <p class="text-sm text-stone-700 leading-relaxed">Read our complete <a href="/privacy">Privacy Policy</a>, check our <a href="/terms">Terms of Service</a>, or write to <a href="mailto:${escapeHtml(CONTACT_EMAIL)}">${escapeHtml(CONTACT_EMAIL)}</a> with any questions about cookie usage or GDPR compliance.</p>
          <h3>How do I clear local storage preferences?</h3>
          <p class="text-sm text-stone-700 leading-relaxed">Open your browser site settings for 2qrcode.com and clear cookies and local storage anytime. Clearing storage removes only your language choice, visual theme, and optional local favorites—it never affects printed QR codes, which remain permanently scannable.</p>
        </section>
      </article>`,
      terms: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.terms.h1)}</h1>
        <p class="text-xs text-stone-600">Effective Date: ${escapeHtml(LAST_UPDATED_HUMAN)} &middot; Publisher: ${escapeHtml(FOUNDER_NAME)}</p>
        <p class="text-sm text-stone-700 leading-relaxed">All static PNG, JPG, and SVG QR codes exported from 2qrcode.com carry a perpetual, royalty-free commercial and personal usage license with zero scan limits and zero recurring subscriptions. Whether printing 10 cafe table tents or 100,000 retail packaging sleeves, you retain full ownership and usage freedom over the generated graphic files.</p>
        <section class="space-y-2">
          <h2>Commercial Usage &amp; Pre-Press Responsibility</h2>
          <ul>
            <li>Unlimited lifetime scans across packaging, flyers, signage, restaurant menus, event badges, and digital assets at $0/month.</li>
            <li>Static QR codes encode your literal text or URL directly in the matrix; always test printed proofs across iOS and Android cameras before commissioning commercial press runs.</li>
            <li>Verify sizing, 4-module Quiet Zone clearance, and contrast via our <a href="/converter">Metric Print Calculator</a> and <a href="/scanner">Client-Side QR Scanner</a> prior to mass printing.</li>
            <li>Users are solely responsible for the legality, safety, and destination accuracy of encoded URLs, payment addresses, and contact records.</li>
          </ul>
        </section>
        <section class="space-y-2">
          <h2>No Warranty &amp; Contact Information</h2>
          <p class="text-sm text-stone-700 leading-relaxed">Tools and engineering documentation are provided as-is without implied warranties for third-party destination uptime or print substrate durability. Review our <a href="/privacy">Privacy Policy</a>, <a href="/cookies">Cookie Policy</a>, or reach <a href="mailto:${escapeHtml(CONTACT_EMAIL)}">${escapeHtml(CONTACT_EMAIL)}</a> for legal and licensing questions.</p>
          <h3>Are commercial packaging and client resale runs allowed?</h3>
          <p class="text-sm text-stone-700 leading-relaxed">Yes. Designers, print shops, agencies, and product brands may embed exported SVG, PNG, and JPG QR codes on retail boxes, billboards, menus, and client deliverables with zero royalties, zero watermarks, and zero attribution required.</p>
        </section>
      </article>`,
      contact: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Direct Editorial &amp; Engineering Support</p>
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.contact.h1)}</h1>
        <p class="text-sm text-stone-700 leading-relaxed">Reach founder <strong>${escapeHtml(FOUNDER_NAME)}</strong> and technical editorial support directly at <a href="mailto:${escapeHtml(CONTACT_EMAIL)}">${escapeHtml(CONTACT_EMAIL)}</a> for bug reports, ISO/IEC 18004 pre-press print engineering questions, GS1 Digital Link troubleshooting, accessibility feedback, or educational partnership inquiries. We aim to review technical feedback and broken-scan examples thoroughly so our free tools stay reliable for everyone.</p>
        <section class="space-y-2">
          <h2>What We Can Help You With</h2>
          <ul>
            <li><strong>Pre-Press &amp; Print Sizing Questions:</strong> Guidance on 203 DPI thermal labels, 300 DPI commercial flyers, quiet zone clearances, substrate glare reduction, and center-logo Error Correction Level H recovery.</li>
            <li><strong>Bug Reports &amp; Protocol Support:</strong> Reporting edge-case scanning issues across iOS Camera, Android Google Lens, Wi-Fi WPA/SAE routers, vCard 3.0, iCalendar RFC 5545, PIX BR Code, or SEPA GiroCode banking apps.</li>
            <li><strong>Privacy &amp; Compliance Inquiries:</strong> Questions regarding client-side browser generation, GDPR/AdSense preferences, and perpetual commercial licensing rights.</li>
          </ul>
        </section>
        <section class="space-y-2">
          <h2>Helpful Self-Service Resources</h2>
          <ul>
            <li><a href="/">Browse all ${TOTAL_TOOLS_COUNT} Free Static QR Generators</a> (URL, Wi-Fi, vCard, Menu, PDF, SEPA, 2FA, Batch CSV).</li>
            <li><a href="/scanner">Open Client-Side QR Scanner &amp; iCalendar Decoder</a> to inspect any printed or digital code locally in RAM.</li>
            <li><a href="/converter">Check the 10:1 Print Size Metric Converter</a> before ordering vinyl decals, yard signs, or retail packaging.</li>
            <li><a href="/blog">Read ${TOTAL_GUIDES_COUNT} Step-by-Step QR Engineering Guides</a> or visit <a href="/faqs">General FAQs</a> and <a href="/about">About ${escapeHtml(FOUNDER_NAME)}</a>.</li>
          </ul>
        </section>
      </article>`,
      video: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Short-Form Video &amp; Countertop Promotion Studio</p>
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.video.h1)}</h1>
        <p class="text-sm text-stone-700 leading-relaxed"><strong>Direct Answer:</strong> ${escapeHtml(VIEW_SEO_META.video.description)} Built for cafes, retail counters, product unboxings, YouTube Shorts, Instagram Reels, and TikTok creators pairing high-contrast scannable QR codes with animated vertical framing and clear visual calls to action—rendered right in your browser with no account required.</p>
        <section class="space-y-2">
          <h2>Ready-to-Use Video QR Pairing Tools</h2>
          <ul>
            <li><a href="/tools/youtube">YouTube Channel &amp; Video QR</a> and <a href="/tools/video">Vimeo / Unboxing Video QR</a> for tutorials and demo loops.</li>
            <li><a href="/tools/tiktok">TikTok Profile &amp; Challenge QR</a> and <a href="/tools/instagram">Instagram Profile QR</a> for cross-channel audience growth.</li>
            <li><a href="/customizer">Customize Frames &amp; Brand Logos in SVG/PNG</a> before embedding codes inside video end-screens or retail counter displays.</li>
            <li><a href="/blog/video-qr-code-generator-free-online-no-expiry">Read our Free Online Video QR Guide</a> for hosting tips, frame copy ideas, and packaging sizing rules.</li>
          </ul>
        </section>
        <section class="space-y-2">
          <h2>Screen Scannability Tips for Vertical Video</h2>
          <p class="text-sm text-stone-700 leading-relaxed">Keep the QR frame parked steadily on screen for at least 5–8 seconds with a solid white background box and generous 4-module Quiet Zone padding so viewers watching on laptops or TVs can lift their smartphone and scan effortlessly before the clip loops.</p>
          <h3>Recommended Export Settings for Reels, Shorts &amp; Counter Displays</h3>
          <ul>
            <li>Use high contrast dark modules on a solid pure white card so compression artifacts in H.264/MP4 uploads do not blur square edges.</li>
            <li>Pair your end-screen with a short 3-word CTA banner such as &ldquo;SCAN FOR MENU&rdquo; or &ldquo;FOLLOW ON INSTAGRAM&rdquo;.</li>
            <li>Test playback on a standard 1080p laptop screen from 1–1.5 meters away using both iOS Camera and Android Google Lens before publishing.</li>
          </ul>
        </section>
      </article>`,
      agent: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Deterministic Keyword &amp; Workflow Matcher</p>
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.agent.h1)}</h1>
        <p class="text-sm text-stone-700 leading-relaxed"><strong>Direct Answer:</strong> ${escapeHtml(VIEW_SEO_META.agent.description)} Describe any real-world goal—such as restaurant table menus, guest Wi-Fi logins, warehouse SKU CSV batches, SEPA or PIX bank invoices, offline Matter smart-home backups, or iCalendar event invites—to jump straight to the exact matched static generator and engineering guide.</p>
        <section class="space-y-2">
          <h2>Popular Intent-to-Tool Shortcuts</h2>
          <ul>
            <li><strong>Hospitality &amp; Guest Access:</strong> <a href="/tools/menu">Digital Menu</a>, <a href="/tools/wifi">Guest Wi-Fi</a>, <a href="/tools/airbnb">Airbnb Welcome</a>, and <a href="/tools/reviews">Google Reviews Booster</a>.</li>
            <li><strong>Contacts, Support &amp; Hiring:</strong> <a href="/tools/vcard">vCard 3.0</a>, <a href="/tools/whatsapp">WhatsApp Chat</a>, <a href="/tools/viber">Viber Support</a>, <a href="/tools/facetime">FaceTime Call</a>, and <a href="/tools/job">Now Hiring Window QR</a>.</li>
            <li><strong>Payments &amp; Logistics:</strong> <a href="/tools/sepa">SEPA GiroCode</a>, <a href="/tools/pix">Brazil PIX BR Code</a>, <a href="/tools/upi">India UPI</a>, <a href="/tools/boardingpass">Boarding Pass</a>, and <a href="/tools/sku">GS1 SKU QR</a>.</li>
            <li><strong>Privacy &amp; DevOps:</strong> <a href="/tools/2fa">Offline 2FA TOTP</a>, <a href="/tools/wireguard">WireGuard VPN</a>, <a href="/tools/ssh">SSH Server</a>, and <a href="/tools/matter">Matter Pairing Backup</a>.</li>
          </ul>
        </section>
        <section class="space-y-2">
          <h2>Core Studio Workspaces</h2>
          <p class="text-sm text-stone-700 leading-relaxed"><a href="/">All ${TOTAL_TOOLS_COUNT} Generators</a> &middot; <a href="/customizer">Customizer Studio</a> &middot; <a href="/batch">Batch CSV ZIP</a> &middot; <a href="/converter">10:1 Print Converter</a> &middot; <a href="/scanner">QR Scanner &amp; Decoder</a> &middot; <a href="/blog">All ${TOTAL_GUIDES_COUNT} Guides</a></p>
          <h3>How does intent matching work without sending data to a server?</h3>
          <p class="text-sm text-stone-700 leading-relaxed">All keyword scoring runs deterministically inside your browser over our structured library of ${TOTAL_TOOLS_COUNT} static generators, protocol specifications, FAQs, and ${TOTAL_GUIDES_COUNT} engineering guides. No search query is logged or sent to external tracking APIs, and every recommended tool stays 100% free with zero signup.</p>
        </section>
      </article>`,
      'sms-generator': () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Browser-Local SMS Composer &amp; Segment Checker</p>
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META['sms-generator'].h1)}</h1>
        <p class="text-sm text-stone-700 leading-relaxed"><strong>Direct Answer:</strong> ${escapeHtml(VIEW_SEO_META['sms-generator'].description)} Paste or draft any SMS message locally in your browser to inspect GSM-7 septet counts (160 single / 153 multi-part) versus UCS-2 Unicode counts (70 single / 67 multi-part), catch smart punctuation that triggers extra segments, copy RFC 5724 <code>sms:</code> URIs or <code>smsto:</code> QR payloads, and jump straight into the <a href="/tools/sms">SMS QR Code Generator</a>.</p>
        <section class="space-y-2">
          <h2>Key Features of the SMS Text Message Generator</h2>
          <ul>
            <li><strong>GSM-7 &amp; UCS-2 Segment Counter:</strong> Distinguishes standard GSM-7 characters (1 septet), extended GSM-7 characters (2 septets: <code>^ { } \\ [ ~ ] | €</code>), and non-GSM Unicode characters (switching limits from 160 to 70 characters).</li>
            <li><strong>Smart Punctuation Cleanup:</strong> Detects curly quotes, em dashes, en dashes, ellipses, and non-breaking spaces and converts them to plain GSM-7 equivalents on demand.</li>
            <li><strong>Starter Templates:</strong> Includes illustrative templates for appointment reminders, pickup notices, support replies, delivery windows, opt-in confirmations, and feedback asks.</li>
            <li><strong>Dual Link Export &amp; QR Handoff:</strong> Copy plain text, download a <code>.txt</code> draft, copy an RFC 5724 <code>sms:</code> URI, copy a <code>smsto:</code> QR payload, or open the pre-filled <a href="/tools/sms">SMS QR Tool</a>.</li>
          </ul>
        </section>
        <section class="space-y-2">
          <h2>Honest Scope &amp; Related Guides</h2>
          <p class="text-sm text-stone-700 leading-relaxed">This workspace does not send messages, verify phone numbers, or enforce messaging regulations such as TCPA or GDPR consent. Segment counts are standard-based estimates; final splitting and billing depend on your SMS provider and recipient carrier. Read our full <a href="/blog/sms-text-message-generator-gsm7-unicode-segments-guide">SMS Text Message Generator Guide</a> or explore all <a href="/blog">${TOTAL_GUIDES_COUNT} Guides</a> and <a href="/">${TOTAL_TOOLS_COUNT} QR Tools</a>.</p>
        </section>
      </article>`,
      'gps-generator': () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Browser-Local GPS Coordinate &amp; Geo URI Generator</p>
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META['gps-generator'].h1)}</h1>
        <p class="text-sm text-stone-700 leading-relaxed"><strong>Direct Answer:</strong> ${escapeHtml(VIEW_SEO_META['gps-generator'].description)} Paste or type latitude and longitude coordinates locally in your browser to convert Decimal Degrees (DD), Degrees-Minutes-Seconds (DMS), Degrees-Decimal-Minutes (DDM), RFC 5870 <code>geo:</code> URIs, GeoJSON Point objects (<code>[lon, lat]</code> order), GPX 1.1 waypoints, and universal map links, calculate great-circle distance and initial bearing via the Haversine formula, and send coordinates straight to the <a href="/tools/geo">GPS Location QR Code Generator</a>.</p>
        <section class="space-y-2">
          <h2>Key Capabilities of the GPS Generator Workspace</h2>
          <ul>
            <li><strong>Multi-Format Conversion:</strong> Converts simultaneously between DD, DMS, DDM, RFC 5870 <code>geo:</code> URIs (with optional altitude and <code>;u=</code> uncertainty), RFC 7946 GeoJSON, Google Maps URLs, Apple Maps, OpenStreetMap, and Waze deep links.</li>
            <li><strong>Smart Paste &amp; Optional Geolocation:</strong> Parses pasted <code>lat, lon</code>, <code>geo:</code> URIs, or DMS strings, includes 5 landmark presets plus a random sample point generator, and offers an opt-in <em>Use My Location</em> button.</li>
            <li><strong>Distance &amp; Bearing Calculator:</strong> Computes great-circle distance (km, miles, meters, nautical miles) and initial compass bearing between Point A and Point B using a spherical Earth approximation (mean radius 6,371 km).</li>
            <li><strong>File Export &amp; QR Handoff:</strong> Download a <code>.gpx</code> waypoint or <code>.txt</code> summary, or open the pre-filled <a href="/tools/geo">GPS Location QR Tool</a>.</li>
          </ul>
        </section>
        <section class="space-y-2">
          <h2>Honest Scope &amp; Related Guides</h2>
          <p class="text-sm text-stone-700 leading-relaxed">Coordinate math runs locally inside your browser without uploading points to a 2qrcode.com backend. Because Haversine uses a spherical Earth model, avoid relying on it for aviation, maritime navigation, land surveying, or emergency dispatch. Read our full <a href="/blog/gps-generator-coordinates-dms-geo-uri-gpx-guide">GPS Generator Guide</a> or browse all <a href="/blog">${TOTAL_GUIDES_COUNT} Guides</a> and <a href="/">${TOTAL_TOOLS_COUNT} QR Tools</a>.</p>
        </section>
      </article>`,
      pricing: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Pricing &amp; Plans &middot; EUR Billing via Stripe</p>
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.pricing.h1)}</h1>
        <p class="text-sm text-stone-700 leading-relaxed"><strong>Direct Answer:</strong> All ${TOTAL_TOOLS_COUNT} static QR code generators on 2qrcode.com stay 100% free forever with no signup, no watermark, and no expiration. Paid plans (Pro €9/month or €90/year; Business €39/month or €390/year; Enterprise Custom) cover server-managed dynamic editable QR codes, scan analytics, printable Bulk PDF/Avery label sheets, custom branded domains, team workspaces, and compliance workflows.</p>
        <section class="space-y-2">
          <h2>Plan Summary</h2>
          <ul>
            <li><strong>Free Forever (€0):</strong> Unlimited static QR codes across all ${TOTAL_TOOLS_COUNT} tools, PNG/SVG/JPG downloads, Customizer, Scanner, Print Calculator, and 3 free dynamic QR codes to try on launch.</li>
            <li><strong>Pro (€9/month or €90/year):</strong> Up to 100 dynamic editable QR codes, scan analytics &amp; CSV export, printable PDF / Avery label sheets, saved brand kits, UTM builder, and Bulk CSV runs up to 5,000 rows.</li>
            <li><strong>Business (€39/month or €390/year):</strong> Up to 1,000 dynamic QR codes, 3 custom branded domains, team workspaces (up to 10 seats), bulk employee vCard manager, broken-URL alerts, and GS1 QA PDF reports.</li>
            <li><strong>Enterprise (Custom):</strong> Unlimited dynamic QR codes &amp; seats, REST API &amp; webhooks, SSO/SAML, audit logs, serialized anti-counterfeit tags, and annual SEPA / bank transfer invoicing.</li>
          </ul>
        </section>
        <p class="text-xs text-stone-600"><a href="/">Explore All ${TOTAL_TOOLS_COUNT} Free Static Generators</a> &middot; <a href="/contact">Contact for Enterprise / SEPA Invoice</a></p>
      </article>`,
    };

    let viewCount = 0;
    for (const [viewKey, meta] of Object.entries(VIEW_SEO_META)) {
      if (viewKey === 'directory') continue;
      const bodyHtml = viewDetailsCopy[viewKey] ? viewDetailsCopy[viewKey]() : `<h1>${escapeHtml(meta.h1)}</h1><p>${escapeHtml(meta.description)}</p>`;
      const pageHtml = injectRouteIntoTemplate(templateHtml, {
        title: meta.title,
        description: meta.description,
        canonical: meta.canonical,
        schemaGraph: [
          {
            '@type': 'WebPage',
            '@id': meta.canonical,
            url: meta.canonical,
            name: meta.title,
            description: meta.description,
            dateModified: LAST_UPDATED_ISO,
            isPartOf: { '@id': `${SITE_URL}/#website` },
            author: founderPerson,
            publisher: orgPublisher,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: meta.h1, item: meta.canonical },
            ],
          },
        ],
        rootHtml: buildShellHtml(bodyHtml, commonStats),
      }, seoOptimizers);
      fs.writeFileSync(path.join(viewOutDir, `${viewKey}.html`), pageHtml, 'utf-8');
      viewCount += 1;
    }

    // 2. Prerender All 82 Individual Tool Pages
    const toolManifest = {};
    let toolCount = 0;
    for (const tool of QR_GENERATORS) {
      const profile = getToolTechnicalProfile(tool);
      const canonical = `${SITE_URL}/tools/${tool.id}`;
      const title = profile.seoTitle || `Create Free ${tool.name} QR Code — No Signup, Never Expires | 2qrcode.com`;
      const description = profile.metaDescription || tool.detailedDescription;
      const allFaqs = [...(tool.guide?.faqs || []), ...(profile.extraFaqs || [])];
      const related = QR_GENERATORS.filter((g) => g.category === tool.category && g.id !== tool.id).slice(0, 6);

      const fieldsList = (tool.fields || [])
        .map((f) => `<li><strong>${escapeHtml(f.label)}</strong>${f.helperText ? ` — ${escapeHtml(f.helperText)}` : ''}</li>`)
        .join('');
      const whereList = (tool.guide?.whereToUse || []).map((w) => `<li>${escapeHtml(w)}</li>`).join('');
      const howSteps = (tool.guide?.howToUse || []).map((step) => `<li>${escapeHtml(step)}</li>`).join('');
      const profitList = (tool.guide?.whoCanProfit || [])
        .map((p) => `<li><strong>${escapeHtml(p.role)}:</strong> ${escapeHtml(p.benefit)}</li>`)
        .join('');
      const faqHtml = allFaqs
        .map((f) => `<div><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></div>`)
        .join('');
      const relatedHtml = related
        .map((r) => `<a href="/tools/${escapeHtml(r.id)}">${escapeHtml(r.name)} QR</a>`)
        .join(' &middot; ');
      const matchingGuides = BLOG_POSTS.filter((p) =>
        (p.relatedToolIds || []).some((tid) => (TOOL_ALIAS_MAP[tid] || tid) === tool.id)
      ).slice(0, 4);
      const matchingGuidesHtml = matchingGuides
        .map((g) => `<li><a href="/blog/${escapeHtml(g.slug || g.id)}">${escapeHtml(g.title)}</a></li>`)
        .join('');

      const toolArticleHtml = `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-stone-600"><a href="/">Home</a> &rsaquo; <a href="/">All ${TOTAL_TOOLS_COUNT} Tools</a> &rsaquo; <span>${escapeHtml(tool.name)}</span></nav>
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">ISO/IEC 18004 &middot; Static &middot; Browser-Local &middot; $0 Forever</p>
        <h1 class="text-3xl font-extrabold text-stone-900">Free Static ${escapeHtml(tool.name)} QR Code Generator</h1>
        <p class="text-sm text-stone-700 leading-relaxed"><strong>Direct Answer:</strong> ${escapeHtml(tool.detailedDescription)} ${escapeHtml(profile.technicalOverview)}</p>
        <p class="text-xs text-stone-700 leading-relaxed"><strong>Summary (${escapeHtml(LAST_UPDATED_HUMAN)}):</strong> Free static ${escapeHtml(tool.name)} QR codes built directly in your browser with no signup, no expiration, and PNG, JPG, or SVG downloads.</p>
        <p class="text-xs text-stone-600">Reviewed by <strong>${escapeHtml(FOUNDER_NAME)}</strong> &middot; Updated ${escapeHtml(LAST_UPDATED_HUMAN)}</p>

        <section class="space-y-2">
          <h2>Technical Specifications &amp; Print Requirements</h2>
          <ul>
            <li><strong>Protocol / Format:</strong> ${escapeHtml(profile.protocolStandard)}</li>
            <li><strong>Encoding Mode:</strong> ${escapeHtml(profile.encodingMode)}</li>
            <li><strong>Recommended Error Correction:</strong> ${escapeHtml(profile.recommendedEc)}</li>
            <li><strong>Minimum Print Footprint:</strong> ${escapeHtml(profile.minPrintSize)}</li>
            <li><strong>Offline Behavior:</strong> ${escapeHtml(profile.offlineNote)}</li>
            <li><strong>Compatible Apps &amp; Scanners:</strong> ${escapeHtml(profile.supportedApps)}</li>
          </ul>
        </section>

        ${fieldsList ? `<section class="space-y-2"><h2>Supported Input Parameters</h2><ul>${fieldsList}</ul></section>` : ''}

        <section class="space-y-2">
          <h2>How to Generate a Permanent ${escapeHtml(tool.name)} QR Code</h2>
          <ol>${howSteps}</ol>
        </section>

        <section class="space-y-2">
          <h2>Primary Use Case &amp; Physical Placement</h2>
          <p>${escapeHtml(tool.guide?.wayToUse || '')}</p>
          <ul>${whereList}</ul>
        </section>

        <section class="space-y-2">
          <h2>Who Benefits Most From ${escapeHtml(tool.name)} QR Codes</h2>
          <ul>${profitList}</ul>
        </section>

        <section class="space-y-2">
          <h2>Honest Limitations &amp; Trade-offs</h2>
          <ul>
            <li>Static payloads write directly into QR modules inside browser memory; once printed, the encoded text or URL cannot be changed unless linking to a domain URL you control.</li>
            <li>No proprietary third-party tracking server or redirect dashboard; add standard UTM tags to web links if using external web analytics.</li>
          </ul>
        </section>

        <section class="space-y-3">
          <h2>Frequently Asked Questions About ${escapeHtml(tool.name)} QR Codes</h2>
          ${faqHtml}
        </section>

        ${relatedHtml ? `<section class="space-y-2"><h2>Related Free QR Generators</h2><p>${relatedHtml}</p></section>` : ''}
        ${matchingGuidesHtml ? `<section class="space-y-2"><h2>Step-by-Step Guides Using This Tool</h2><ul>${matchingGuidesHtml}</ul></section>` : ''}
      </article>`;

      const pageHtml = injectRouteIntoTemplate(templateHtml, {
        title,
        description,
        canonical,
        schemaGraph: [
          {
            '@type': 'SoftwareApplication',
            name: `2QRCode – ${tool.name} QR Code Generator`,
            url: canonical,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Web',
            dateModified: LAST_UPDATED_ISO,
            description,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          },
          {
            '@type': 'HowTo',
            name: `How to Create a Free ${tool.name} QR Code`,
            description: tool.guide?.wayToUse || description,
            step: (tool.guide?.howToUse || []).map((stepText, idx) => ({
              '@type': 'HowToStep',
              position: idx + 1,
              name: `Step ${idx + 1}`,
              text: stepText,
            })),
          },
          {
            '@type': ['Article', 'TechArticle'],
            mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
            headline: `Free Static ${tool.name} QR Code Generator: Protocol Specs & Print Guide`,
            description,
            datePublished: '2026-11-19',
            dateModified: LAST_UPDATED_ISO,
            author: founderPerson,
            publisher: orgPublisher,
          },
          {
            '@type': 'FAQPage',
            mainEntity: allFaqs.map((f) => ({
              '@type': 'Question',
              name: f.question,
              acceptedAnswer: { '@type': 'Answer', text: f.answer },
            })),
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: `${tool.name} QR`, item: canonical },
            ],
          },
        ],
        rootHtml: buildShellHtml(toolArticleHtml, commonStats),
      }, seoOptimizers);

      fs.writeFileSync(path.join(toolOutDir, `${tool.id}.html`), pageHtml, 'utf-8');
      toolManifest[tool.id] = {
        name: tool.name,
        title: optimizeSeoTitle(title, 60),
        description: optimizeMetaDescription(description),
        canonical,
      };
      toolCount += 1;
    }

    // 3. Prerender All Editorial Blog Guides
    const postManifest = {};
    const validToolIdSet = new Set(QR_GENERATORS.map((g) => g.id));
    const linkResolvers = { postIdToSlug: POST_ID_TO_SLUG, legacySlugs: LEGACY_POST_SLUG_MAP };
    let postCount = 0;
    for (const post of BLOG_POSTS) {
      const slug = post.slug || post.id;
      const canonical = `${SITE_URL}/blog/${slug}`;
      const title = post.seoTitle || `${post.title} | 2qrcode.com`;
      const description = post.metaDescription || post.excerpt;
      const ogImage = post.featuredImage
        ? post.featuredImage.startsWith('http')
          ? post.featuredImage
          : `${SITE_URL}${post.featuredImage}`
        : `${SITE_URL}${FOUNDER_PORTRAIT}`;
      const publishedParsed = new Date(post.date);
      const isoDate = Number.isNaN(publishedParsed.getTime())
        ? '2026-11-19'
        : publishedParsed.toISOString().split('T')[0];

      const takeawaysHtml = (post.keyTakeaways || []).map((k) => `<li>${escapeHtml(k)}</li>`).join('');
      const bodyHtml = markdownToSemanticHtml(post.content, linkResolvers);
      const faqHtml = (post.faqs || [])
        .map((f) => `<div><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></div>`)
        .join('');
      const seenRelated = new Set();
      const relatedLinks = (post.relatedToolIds || [])
        .map((rawTid) => {
          const tid = TOOL_ALIAS_MAP[rawTid] || rawTid;
          if (seenRelated.has(tid)) return null;
          seenRelated.add(tid);
          if (WORKSPACE_VIEW_IDS.has(tid)) {
            const labelMap = {
              customizer: 'QR Customizer Studio',
              batch: 'Batch CSV QR Generator',
              converter: '300 DPI Metric Print Calculator',
              scanner: 'Client-Side QR Scanner & Decoder',
              agent: 'Semantic Tool Finder',
              video: 'Promo Video Studio',
            };
            return `<a href="/${escapeHtml(tid)}">${escapeHtml(labelMap[tid] || tid)}</a>`;
          }
          if (!validToolIdSet.has(tid)) return null;
          return `<a href="/tools/${escapeHtml(tid)}">${escapeHtml(tid.toUpperCase())} QR Generator</a>`;
        })
        .filter(Boolean)
        .join(' &middot; ');

      const articleHtml = `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-stone-600"><a href="/">Home</a> &rsaquo; <a href="/blog">Engineering Blog (${TOTAL_GUIDES_COUNT})</a> &rsaquo; <span>${escapeHtml(post.category)}</span></nav>
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">${escapeHtml(post.category)} &middot; ${escapeHtml(post.readTime)} &middot; Updated ${escapeHtml(LAST_UPDATED_HUMAN)}</p>
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(post.title)}</h1>
        <p class="text-xs text-stone-600">By <strong>${escapeHtml(post.author || FOUNDER_NAME)}</strong> (${escapeHtml(post.authorRole || 'Founder & Senior QR Systems Architect')}) &middot; Published ${escapeHtml(post.date)}</p>
        <p class="text-sm text-stone-800 leading-relaxed font-medium">${escapeHtml(post.excerpt)}</p>

        ${takeawaysHtml ? `<section class="space-y-2"><h2>Key Engineering Takeaways</h2><ul>${takeawaysHtml}</ul></section>` : ''}

        <section class="space-y-4 text-sm leading-relaxed text-stone-800">
          ${bodyHtml}
        </section>

        ${faqHtml ? `<section class="space-y-3"><h2>Frequently Asked Questions</h2>${faqHtml}</section>` : ''}

        ${relatedLinks ? `<section class="space-y-2"><h2>Related Free QR Tools</h2><p>${relatedLinks}</p></section>` : ''}

        <section aria-label="Companion Free Tools" class="p-5 bg-[#FBF2E3] border border-[#DFC7A0] rounded-2xl space-y-2">
          <h2>Companion Free Tools From Our Network</h2>
          <p class="text-xs text-stone-700">Pair your static QR codes with our free sister utilities built by ${escapeHtml(FOUNDER_NAME)}:</p>
          <ul class="space-y-1.5 text-sm">
            ${SISTER_SITES.map(
              (site) =>
                `<li><a href="${escapeHtml(site.url)}" target="_blank" rel="noopener"><strong>${escapeHtml(site.name)}</strong></a> &mdash; ${escapeHtml(site.description)}</li>`
            ).join('\n            ')}
          </ul>
        </section>
      </article>`;

      const graph = [
        {
          '@type': ['Article', 'TechArticle'],
          mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
          headline: post.title,
          description,
          image: [ogImage],
          datePublished: isoDate,
          dateModified: LAST_UPDATED_ISO,
          articleSection: post.category,
          inLanguage: 'en',
          author: founderPerson,
          publisher: orgPublisher,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Editorial Blog', item: `${SITE_URL}/blog` },
            { '@type': 'ListItem', position: 3, name: post.title, item: canonical },
          ],
        },
      ];
      if (post.faqs && post.faqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          mainEntity: post.faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        });
      }

      const pageHtml = injectRouteIntoTemplate(templateHtml, {
        title,
        description,
        canonical,
        ogType: 'article',
        ogImage,
        schemaGraph: graph,
        rootHtml: buildShellHtml(articleHtml, commonStats),
      }, seoOptimizers);

      fs.writeFileSync(path.join(blogOutDir, `${slug}.html`), pageHtml, 'utf-8');
      postManifest[slug] = {
        id: post.id,
        title: post.title,
        seoTitle: optimizeSeoTitle(title, 60),
        description: optimizeMetaDescription(description),
        canonical,
        ogImage,
      };
      postCount += 1;
    }

    // 4. Emit single source-of-truth runtime manifest for server.mjs
    const manifest = {
      generatedAt: new Date().toISOString(),
      totalToolsCount: TOTAL_TOOLS_COUNT,
      totalGuidesCount: TOTAL_GUIDES_COUNT,
      lastUpdatedIso: LAST_UPDATED_ISO,
      viewMeta: VIEW_SEO_META,
      tools: toolManifest,
      postsBySlug: postManifest,
      postIdToSlug: POST_ID_TO_SLUG,
      legacySlugs: LEGACY_POST_SLUG_MAP,
    };
    fs.writeFileSync(
      path.join(prerenderDir, 'route-manifest.json'),
      JSON.stringify(manifest, null, 2),
      'utf-8'
    );

    // 5a. Generate dist/sitemap.xml from clean canonicals (single source of truth)
    const sitemapUrls = [
      { loc: `${SITE_URL}/`, priority: '1.0', changefreq: 'daily' },
      ...Object.entries(VIEW_SEO_META)
        .filter(([key]) => key !== 'directory')
        .map(([, meta]) => ({ loc: meta.canonical, priority: '0.85', changefreq: 'weekly' })),
      ...QR_GENERATORS.map((tool) => ({
        loc: `${SITE_URL}/tools/${tool.id}`,
        priority: '0.8',
        changefreq: 'weekly',
      })),
      ...BLOG_POSTS.map((post) => ({
        loc: `${SITE_URL}/blog/${post.slug || post.id}`,
        priority: '0.7',
        changefreq: 'monthly',
      })),
    ];
    const sitemapXml =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      sitemapUrls
        .map(
          (u) =>
            `  <url>\n    <loc>${escapeHtml(u.loc)}</loc>\n    <lastmod>${LAST_UPDATED_ISO}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
        )
        .join('\n') +
      '\n</urlset>\n';
    fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');

    // 5. Generate complete crawlable HTML Sitemap (dist/sitemap.html) with 1-click links to all canonical URLs
    const viewLinksHtml = Object.entries(VIEW_SEO_META)
      .filter(([key]) => key !== 'directory')
      .map(
        ([, meta]) =>
          `<li><a href="${escapeHtml(meta.canonical.replace(SITE_URL, ''))}">${escapeHtml(meta.h1)}</a></li>`
      )
      .join('\n          ');
    const toolLinksHtml = QR_GENERATORS.map(
      (tool) =>
        `<li><a href="/tools/${escapeHtml(tool.id)}">${escapeHtml(tool.name)} QR Generator</a></li>`
    ).join('\n          ');
    const blogLinksHtml = BLOG_POSTS.map(
      (post) =>
        `<li><a href="/blog/${escapeHtml(post.slug || post.id)}">${escapeHtml(post.title)}</a> <span class="text-xs text-stone-500">(${escapeHtml(post.category)})</span></li>`
    ).join('\n          ');

    const sitemapMainHtml = `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-6 sm:p-10 space-y-8">
      <div class="space-y-2 border-b border-[#E6D0AC] pb-5">
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Complete Site Directory &middot; Updated ${escapeHtml(LAST_UPDATED_HUMAN)}</p>
        <h1 class="text-3xl font-extrabold text-stone-900">2qrcode.com HTML Sitemap (${1 + viewCount + toolCount + postCount} Canonical Pages)</h1>
        <p class="text-sm text-stone-700">Direct links to every working static QR generator, studio workspace, documentation page, and engineering guide on 2qrcode.com. For search engines, also see <a href="/sitemap.xml" class="font-bold text-amber-900 underline">sitemap.xml</a> and <a href="/llms.txt" class="font-bold text-amber-900 underline">llms.txt</a>.</p>
      </div>
      <section class="space-y-3">
        <h2 class="text-xl font-extrabold text-stone-900">Core Pages &amp; Studio Workspaces (${1 + viewCount})</h2>
        <ul class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm text-amber-900 font-semibold list-disc pl-5">
          <li><a href="/">Homepage &mdash; All ${TOTAL_TOOLS_COUNT} Free Static QR Generators</a></li>
          ${viewLinksHtml}
        </ul>
      </section>
      <section class="space-y-3">
        <h2 class="text-xl font-extrabold text-stone-900">All ${toolCount} Free Static QR Code Generators</h2>
        <ul class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm text-stone-800 list-disc pl-5">
          ${toolLinksHtml}
        </ul>
      </section>
      <section class="space-y-3">
        <h2 class="text-xl font-extrabold text-stone-900">All ${postCount} QR Engineering Guides &amp; Tutorials</h2>
        <ul class="space-y-1.5 text-sm text-stone-800 list-disc pl-5">
          ${blogLinksHtml}
        </ul>
      </section>
    </article>`;

    const sitemapPageHtml = injectRouteIntoTemplate(templateHtml, {
      title: `HTML Sitemap - ${TOTAL_TOOLS_COUNT} Tools & ${TOTAL_GUIDES_COUNT} Guides | 2qrcode.com`,
      description: `Browse every canonical page on 2qrcode.com: ${TOTAL_TOOLS_COUNT} free static QR generators, studio workspaces, legal pages, and ${TOTAL_GUIDES_COUNT} guides in one crawlable directory.`,
      canonical: `${SITE_URL}/sitemap.html`,
      schemaGraph: [
        {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/sitemap.html`,
          url: `${SITE_URL}/sitemap.html`,
          name: '2qrcode.com HTML Sitemap',
          dateModified: LAST_UPDATED_ISO,
          isPartOf: { '@id': `${SITE_URL}/#website` },
          publisher: orgPublisher,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'HTML Sitemap', item: `${SITE_URL}/sitemap.html` },
          ],
        },
      ],
      rootHtml: buildShellHtml(sitemapMainHtml, commonStats),
    }, seoOptimizers);
    fs.writeFileSync(path.join(distDir, 'sitemap.html'), sitemapPageHtml, 'utf-8');

    // 6. Inject auto-generated post-ID -> canonical slug 301 rules into dist/.htaccess for hosting.com Apache/LiteSpeed
    const distHtaccessPath = path.join(distDir, '.htaccess');
    if (fs.existsSync(distHtaccessPath)) {
      const htContent = fs.readFileSync(distHtaccessPath, 'utf-8');
      if (htContent.includes('# [AUTO-POST-ID-REDIRECTS]')) {
        const postRedirectLines = Object.entries(POST_ID_TO_SLUG).map(
          ([postId, slug]) =>
            `  RewriteCond %{QUERY_STRING} (^|&)post=${postId}(&|$) [NC]\n  RewriteRule ^$ /blog/${slug} [R=301,L]`
        );
        const updatedHt = htContent.replace(
          '# [AUTO-POST-ID-REDIRECTS]',
          `# Auto-generated legacy post-ID 301 redirects (${postRedirectLines.length} entries)\n${postRedirectLines.join('\n')}`
        );
        fs.writeFileSync(distHtaccessPath, updatedHt, 'utf-8');
      }
    }

    console.log(
      `[prerender] Built ${viewCount} views + ${toolCount} tools + ${postCount} blog guides + sitemap.html = ${viewCount + toolCount + postCount + 1} static route HTML files.`
    );
  } finally {
    fs.rmSync(tmpBundlePath, { force: true });
  }
}

main().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
