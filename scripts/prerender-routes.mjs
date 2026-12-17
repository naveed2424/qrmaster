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

const WORKSPACE_VIEW_IDS = new Set(['customizer', 'batch', 'converter', 'scanner', 'agent']);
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
        ? `/?view=${encodeURIComponent(mapped)}`
        : `/?tool=${encodeURIComponent(mapped)}`;
    } else if (type === 'view') {
      const mappedView = target === 'decoder' ? 'scanner' : target;
      href = `/?view=${encodeURIComponent(mappedView)}`;
    } else {
      const canonicalSlug = legacySlugs[target] || postIdToSlug[target] || target;
      href = `/?view=blog&amp;post=${encodeURIComponent(canonicalSlug)}`;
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
    if (!block || /^!\[[^\]]*\]\([^)]+\)$/.test(block)) continue;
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
            <a href="/" class="text-lg font-extrabold tracking-tight text-stone-900 no-underline">2qrcode.com</a>
            <nav aria-label="Primary Navigation" class="flex flex-wrap items-center gap-4 text-xs font-bold text-stone-700">
              <a href="/" class="hover:text-amber-900">${totalTools} Generators</a>
              <a href="/?view=batch" class="hover:text-amber-900">Batch CSV</a>
              <a href="/?view=customizer" class="hover:text-amber-900">Studio</a>
              <a href="/?view=converter" class="hover:text-amber-900">Print Math</a>
              <a href="/?view=scanner" class="hover:text-amber-900">Scanner</a>
              <a href="/?view=blog" class="hover:text-amber-900">Blog (${totalGuides})</a>
              <a href="/?view=about" class="hover:text-amber-900">About</a>
              <a href="/?view=faqs" class="hover:text-amber-900">FAQs</a>
            </nav>
          </div>
        </header>
        <main class="flex-1 max-w-5xl mx-auto w-full px-4 py-10 space-y-8">
          ${mainContentHtml}
        </main>
        <footer class="border-t border-[#DFC7A0] bg-[#EFE0C4]/90 px-4 py-6 text-xs text-stone-700">
          <div class="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <span>&copy; 2026 2qrcode.com &middot; Founder: Afzal Naveed &middot; Updated ${escapeHtml(lastUpdatedHuman)}</span>
            <nav aria-label="Footer Navigation" class="flex flex-wrap items-center gap-4 font-semibold">
              <a href="/" class="hover:text-amber-900">All ${totalTools} Tools</a>
              <a href="/?view=about" class="hover:text-amber-900">About Us</a>
              <a href="/?view=reviews" class="hover:text-amber-900">Feedback</a>
              <a href="/?view=faqs" class="hover:text-amber-900">FAQs</a>
              <a href="/?view=blog" class="hover:text-amber-900">${totalGuides} Guides</a>
              <a href="/?view=agent" class="hover:text-amber-900">Tool Finder</a>
              <a href="/?view=privacy" class="hover:text-amber-900">Privacy Policy</a>
              <a href="/?view=cookies" class="hover:text-amber-900">Cookie Policy</a>
              <a href="/?view=terms" class="hover:text-amber-900">Terms</a>
              <a href="/?view=contact" class="hover:text-amber-900">Contact</a>
              <a href="/sitemap.xml" class="hover:text-amber-900">Sitemap</a>
            </nav>
          </div>
        </footer>
      </div>`;
}

function injectRouteIntoTemplate(templateHtml, route) {
  let html = templateHtml;
  const safeTitle = escapeHtml(route.title);
  const safeDesc = escapeHtml(route.description);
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
        export { POST_ID_TO_SLUG, LEGACY_POST_SLUG_MAP } from './src/data/postSlugMap.ts';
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
      POST_ID_TO_SLUG,
      LEGACY_POST_SLUG_MAP,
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
      jobTitle: 'Founder & Senior QR Systems Architect',
      url: `${SITE_URL}/?view=about`,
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
        const listHtml = BLOG_POSTS.map(
          (post) =>
            `<li><a href="/?view=blog&amp;post=${escapeHtml(post.slug)}"><strong>${escapeHtml(post.title)}</strong></a> — <span>${escapeHtml(post.category)} (${escapeHtml(post.date)})</span><p>${escapeHtml(post.excerpt)}</p></li>`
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
        <p class="text-sm text-stone-700 leading-relaxed"><strong>Direct Answer:</strong> ${escapeHtml(VIEW_SEO_META.reviews.description)} Teams use 2qrcode.com to print permanent static QR codes for restaurant table tents, Wi-Fi guest placards, conference name badges, product packaging inserts, and warehouse shelf labels with zero monthly fees.</p>
        <section class="space-y-2">
          <h2>Most Popular Static QR Deployments</h2>
          <ul>
            <li><a href="/?tool=menu">Restaurant Digital Menu QR</a> &amp; <a href="/?tool=wifi">Offline Guest Wi-Fi QR</a> for cafes, hotels, and hospitality counters.</li>
            <li><a href="/?tool=vcard">vCard 3.0 Business Card QR</a> &amp; <a href="/?view=batch">Batch CSV ZIP Generator</a> for trade shows and team badges.</li>
            <li><a href="/?view=customizer">QR Customizer Studio</a> &amp; <a href="/?view=converter">300 DPI Metric Print Calculator</a> for branded packaging SVG exports.</li>
            <li><a href="/?view=scanner">Client-Side QR Scanner &amp; iCalendar Decoder</a> for inspecting printed QR artwork and decoding calendar files locally.</li>
          </ul>
        </section>
      </article>`,
      about: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Publisher Profile &amp; E-E-A-T Credentials</p>
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.about.h1)}</h1>
        <p class="text-sm text-stone-700 leading-relaxed"><strong>Afzal Naveed</strong> is the Founder &amp; Senior QR Systems Architect of <strong>2qrcode.com</strong>, a browser-local suite of ${TOTAL_TOOLS_COUNT} permanent ISO/IEC 18004 static QR code generators, Batch CSV-to-ZIP tools, Client-Side QR Scanner &amp; iCalendar Decoder, and ${TOTAL_GUIDES_COUNT} engineering guides.</p>
        <section class="space-y-2">
          <h2>Core Technical Standards</h2>
          <ul>
            <li>ISO/IEC 18004:2024 static QR matrix generation compiled locally in browser RAM without user accounts or redirect servers.</li>
            <li>Zero server payload storage for sensitive inputs including Wi-Fi WPA passwords, vCard 3.0 contacts, 2FA TOTP secrets, WireGuard configs, and SEPA EPC069-12 invoices.</li>
            <li>Print quality tooling enforcing 4:1+ WCAG contrast checks, Reed-Solomon Level H logo protection, and vector SVG fidelity.</li>
            <li>Direct editorial support via <a href="mailto:${escapeHtml(CONTACT_EMAIL)}">${escapeHtml(CONTACT_EMAIL)}</a>.</li>
          </ul>
        </section>
      </article>`,
      faqs: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Documentation &amp; Help Center</p>
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.faqs.h1)}</h1>
        <p class="text-sm text-stone-700 leading-relaxed">${escapeHtml(VIEW_SEO_META.faqs.description)}</p>
        <section class="space-y-4">
          <div><h2>Do static QR codes created on 2qrcode.com expire?</h2><p>No. Static QR payloads encode data directly into ISO/IEC 18004 geometric modules with zero intermediary redirect servers, so printed codes never expire.</p></div>
          <div><h2>Which QR code formats work completely offline?</h2><p>Wi-Fi (WIFI:T:WPA), vCard 3.0 contacts, Calendar iCal events (RFC 5545), MeCard, SEPA GiroCode, 2FA TOTP, WireGuard, and Plain Text decode directly on smartphone cameras with zero internet required.</p></div>
          <div><h2>What export format is recommended for printing?</h2><p>Use crisp vector SVG for commercial packaging, posters, and flyers, or 300 DPI PNG at a minimum 20 x 20 mm footprint with a 4-module blank Quiet Zone.</p></div>
          <div><h2>Can I scan and verify a QR code before printing?</h2><p>Yes. Open the <a href="/?view=scanner">Browser-Local QR Scanner &amp; Decoder</a> to inspect PNG, JPG, SVG, or camera QR payloads locally before going to press.</p></div>
        </section>
      </article>`,
      privacy: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.privacy.h1)}</h1>
        <p class="text-xs text-stone-600">Effective Date: ${escapeHtml(LAST_UPDATED_HUMAN)} &middot; Publisher: ${escapeHtml(FOUNDER_NAME)}</p>
        <p class="text-sm text-stone-700 leading-relaxed">All ${TOTAL_TOOLS_COUNT} QR generators, the Customizer Studio, the Batch CSV QR builder, and the Client-Side QR Scanner compile and decode matrices directly inside your browser using HTML5 Canvas and vector SVG. URLs, Wi-Fi passwords, vCards, 2FA secrets, WireGuard keys, and CSV spreadsheets are never uploaded to or stored on 2qrcode.com servers.</p>
        <section class="space-y-2">
          <h2>Key Privacy Safeguards</h2>
          <ul>
            <li>Zero account registration and zero user payload databases.</li>
            <li>Browser-local 2 MB SVG sanitization stripping scripts and inline event handlers from uploaded brand emblems.</li>
            <li>Privacy-minimal aggregate analytics with zero user payload strings logged or transmitted.</li>
            <li>Contact <a href="mailto:${escapeHtml(CONTACT_EMAIL)}">${escapeHtml(CONTACT_EMAIL)}</a> with any privacy inquiries.</li>
          </ul>
        </section>
      </article>`,
      cookies: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.cookies.h1)}</h1>
        <p class="text-xs text-stone-600">Effective Date: ${escapeHtml(LAST_UPDATED_HUMAN)} &middot; Publisher: ${escapeHtml(FOUNDER_NAME)}</p>
        <p class="text-sm text-stone-700 leading-relaxed">2qrcode.com uses browser local storage strictly for saving your interface language, theme tone, and optional personal tool notes, alongside Google AdSense (ca-pub-8358033803354457) with GDPR/EU consent controls so visitors can manage advertising and cookie preferences at any time.</p>
        <section class="space-y-2">
          <h2>How Storage &amp; Consent Controls Work</h2>
          <ul>
            <li>QR generation and scanning run 100% locally without tracking cookies.</li>
            <li>Language preferences and local bookmarks stay solely inside your device browser.</li>
            <li>Review our <a href="/?view=privacy">Privacy Policy</a> or <a href="/?view=contact">Contact Editorial Support</a> for details.</li>
          </ul>
        </section>
      </article>`,
      terms: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.terms.h1)}</h1>
        <p class="text-xs text-stone-600">Effective Date: ${escapeHtml(LAST_UPDATED_HUMAN)} &middot; Publisher: ${escapeHtml(FOUNDER_NAME)}</p>
        <p class="text-sm text-stone-700 leading-relaxed">All static PNG, JPG, and SVG QR codes exported from 2qrcode.com carry a perpetual, royalty-free commercial and personal usage license with zero scan limits and zero recurring subscriptions. Static codes encode your literal text or URL directly in the graphic, so test printed proofs before commercial runs.</p>
        <section class="space-y-2">
          <h2>Commercial &amp; Pre-Press Guidelines</h2>
          <ul>
            <li>Unlimited lifetime scans across packaging, flyers, signage, menus, and digital assets.</li>
            <li>Verify sizing and contrast via the <a href="/?view=converter">Metric Print Calculator</a> and <a href="/?view=scanner">QR Scanner</a> prior to mass printing.</li>
            <li>Static codes cannot be edited post-print unless pointing to a destination URL under your domain control.</li>
          </ul>
        </section>
      </article>`,
      contact: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Direct Editorial &amp; Engineering Support</p>
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.contact.h1)}</h1>
        <p class="text-sm text-stone-700 leading-relaxed">Reach founder <strong>${escapeHtml(FOUNDER_NAME)}</strong> and technical editorial support directly at <a href="mailto:${escapeHtml(CONTACT_EMAIL)}">${escapeHtml(CONTACT_EMAIL)}</a> for bug reports, ISO/IEC 18004 pre-press print engineering questions, GS1 Digital Link troubleshooting, accessibility feedback, or educational partnership inquiries.</p>
        <section class="space-y-2">
          <h2>What We Can Help You With</h2>
          <ul>
            <li><strong>Pre-Press &amp; Print Sizing Questions:</strong> Guidance on 203 DPI thermal labels, 300 DPI commercial flyers, quiet zone clearances, and center-logo Error Correction Level H recovery.</li>
            <li><strong>Bug Reports &amp; Protocol Support:</strong> Reporting edge-case scanning issues across iOS Camera, Android Google Lens, Wi-Fi WPA/SAE routers, vCard 3.0, iCalendar RFC 5545, or SEPA GiroCode banking apps.</li>
            <li><strong>Privacy &amp; Compliance Inquiries:</strong> Questions regarding client-side browser generation, GDPR/AdSense preferences, and commercial licensing rights.</li>
          </ul>
        </section>
        <section class="space-y-2">
          <h2>Helpful Self-Service Resources</h2>
          <ul>
            <li><a href="/">Browse all ${TOTAL_TOOLS_COUNT} Free Static QR Generators</a> (URL, Wi-Fi, vCard, Menu, PDF, SEPA, 2FA, Batch CSV).</li>
            <li><a href="/?view=scanner">Open Client-Side QR Scanner &amp; iCalendar Decoder</a> to inspect any printed or digital code locally in RAM.</li>
            <li><a href="/?view=blog">Read ${TOTAL_GUIDES_COUNT} Step-by-Step QR Engineering Guides</a> or visit <a href="/?view=faqs">General FAQs</a> and <a href="/?view=about">About ${escapeHtml(FOUNDER_NAME)}</a>.</li>
          </ul>
        </section>
      </article>`,
      video: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Short-Form Video &amp; Countertop Promotion Studio</p>
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.video.h1)}</h1>
        <p class="text-sm text-stone-700 leading-relaxed"><strong>Direct Answer:</strong> ${escapeHtml(VIEW_SEO_META.video.description)} Built for cafes, retail counters, product unboxings, YouTube Shorts, Reels, and TikTok creators pairing high-contrast scannable codes with clear visual CTAs.</p>
        <section class="space-y-2">
          <h2>Ready-to-Use Video QR Pairing Tools</h2>
          <ul>
            <li><a href="/?tool=youtube">YouTube Channel &amp; Video QR</a> and <a href="/?tool=video">Vimeo / Unboxing Video QR</a>.</li>
            <li><a href="/?tool=tiktok">TikTok Profile &amp; Challenge QR</a> and <a href="/?tool=instagram">Instagram Profile QR</a>.</li>
            <li><a href="/?view=customizer">Customize Frames &amp; Brand Logos in SVG/PNG</a> before embedding into video end-screens or retail displays.</li>
          </ul>
        </section>
      </article>`,
      agent: () => `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">Deterministic Keyword &amp; Workflow Matcher</p>
        <h1 class="text-3xl font-extrabold text-stone-900">${escapeHtml(VIEW_SEO_META.agent.h1)}</h1>
        <p class="text-sm text-stone-700 leading-relaxed"><strong>Direct Answer:</strong> ${escapeHtml(VIEW_SEO_META.agent.description)} Describe any real-world goal—such as restaurant table menus, guest Wi-Fi logins, warehouse SKU CSV batches, SEPA bank invoices, or offline iCalendar event invites—to jump straight to the matched generator and engineering guide.</p>
        <section class="space-y-2">
          <h2>Direct Links to Core Workspaces</h2>
          <ul>
            <li><a href="/">All ${TOTAL_TOOLS_COUNT} Static QR Code Generators</a></li>
            <li><a href="/?view=customizer">QR Customizer Studio (Logos, Gradients &amp; Vector SVG)</a></li>
            <li><a href="/?view=batch">Bulk CSV-to-ZIP QR Generator</a></li>
            <li><a href="/?view=scanner">Client-Side QR Scanner &amp; iCalendar Decoder</a></li>
            <li><a href="/?view=blog">All ${TOTAL_GUIDES_COUNT} Troubleshooting &amp; Print Guides</a></li>
          </ul>
        </section>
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
      });
      fs.writeFileSync(path.join(viewOutDir, `${viewKey}.html`), pageHtml, 'utf-8');
      viewCount += 1;
    }

    // 2. Prerender All 72 Individual Tool Pages
    const toolManifest = {};
    let toolCount = 0;
    for (const tool of QR_GENERATORS) {
      const profile = getToolTechnicalProfile(tool);
      const canonical = `${SITE_URL}/?tool=${tool.id}`;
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
        .map((r) => `<a href="/?tool=${escapeHtml(r.id)}">${escapeHtml(r.name)} QR</a>`)
        .join(' &middot; ');

      const toolArticleHtml = `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-stone-600"><a href="/">Home</a> &rsaquo; <a href="/">All ${TOTAL_TOOLS_COUNT} Tools</a> &rsaquo; <span>${escapeHtml(tool.name)}</span></nav>
        <p class="text-xs font-extrabold uppercase tracking-wider text-amber-900">ISO/IEC 18004 &middot; Static &middot; Browser-Local &middot; $0 Forever</p>
        <h1 class="text-3xl font-extrabold text-stone-900">Free Static ${escapeHtml(tool.name)} QR Code Generator</h1>
        <p class="text-sm text-stone-700 leading-relaxed"><strong>Direct Answer:</strong> ${escapeHtml(tool.detailedDescription)} ${escapeHtml(profile.technicalOverview)}</p>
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
            description,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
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
      });

      fs.writeFileSync(path.join(toolOutDir, `${tool.id}.html`), pageHtml, 'utf-8');
      toolManifest[tool.id] = {
        name: tool.name,
        title,
        description,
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
      const canonical = `${SITE_URL}/?view=blog&post=${slug}`;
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
            return `<a href="/?view=${escapeHtml(tid)}">${escapeHtml(labelMap[tid] || tid)}</a>`;
          }
          if (!validToolIdSet.has(tid)) return null;
          return `<a href="/?tool=${escapeHtml(tid)}">${escapeHtml(tid.toUpperCase())} QR Generator</a>`;
        })
        .filter(Boolean)
        .join(' &middot; ');

      const articleHtml = `<article class="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-stone-600"><a href="/">Home</a> &rsaquo; <a href="/?view=blog">Engineering Blog (${TOTAL_GUIDES_COUNT})</a> &rsaquo; <span>${escapeHtml(post.category)}</span></nav>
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
            { '@type': 'ListItem', position: 2, name: 'Editorial Blog', item: `${SITE_URL}/?view=blog` },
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
      });

      fs.writeFileSync(path.join(blogOutDir, `${slug}.html`), pageHtml, 'utf-8');
      postManifest[slug] = {
        id: post.id,
        title: post.title,
        seoTitle: title,
        description,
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

    console.log(
      `[prerender] Built ${viewCount} views + ${toolCount} tools + ${postCount} blog guides = ${viewCount + toolCount + postCount} static route HTML files.`
    );
  } finally {
    fs.rmSync(tmpBundlePath, { force: true });
  }
}

main().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
