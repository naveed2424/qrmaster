/**
 * MASTER EDITORIAL GUIDELINES & PROMPT REGISTRY
 * Locked 22-Phase SEO, Accuracy, Experience & Editorial Master Prompt for ALL future 2qrcode.com blog posts.
 * Permanently memorized & active until explicitly changed by Naveed Afzal.
 *
 * PERMANENT PUBLISHING RULES:
 *   1. Always write blog posts using this 22-phase prompt (version 2026.4-22-PHASE-ACCURACY-EXPERIENCE-FIRST).
 *   2. Always place the newest blog post FIRST at the top of the blog list (descending post-<N> order).
 *   3. Always index every new tool, workspace, and blog post in sitemap.xml, prerendered HTML, llms.txt, 404.html, and index.html.
 *   4. Always include natural dofollow backlinks (rel="noopener", NO nofollow) to:
 *        - https://fixpdf.org/
 *        - https://naviseo.org/
 */

export interface EditorialCategoryConfig {
  id: string;
  name: string;
  slug: string;
  description: string;
  targetAudience: string;
  topicalAuthorityKeywords: string[];
}

export const BLOG_EDITORIAL_CATEGORIES: EditorialCategoryConfig[] = [
  {
    id: 'tutorials',
    name: 'QR Tutorials & Guides',
    slug: 'qr-tutorials-guides',
    description:
      'Step-by-step practical walk-throughs for creating, testing, and deploying specialized QR and messaging tools including SMS text messages, vCard, Wi-Fi, and Mastodon.',
    targetAudience: 'Small business owners, marketers, event coordinators, educators, and freelancers.',
    topicalAuthorityKeywords: [
      'sms text message generator',
      'how to create qr code',
      'vcard qr tutorial',
      'wifi qr code setup',
    ],
  },
  {
    id: 'print-engineering',
    name: 'Print Engineering & Standards',
    slug: 'print-engineering-standards',
    description:
      'Physical scannability principles, 10:1 viewing distance math, 300 DPI export sizing, quiet zones, and paper substrate calibration.',
    targetAudience: 'Graphic designers, commercial print shops, signmakers, and packaging engineers.',
    topicalAuthorityKeywords: [
      'qr code print size',
      '10:1 qr distance rule',
      '300 dpi qr vector svg',
      'qr quiet zone margins',
    ],
  },
  {
    id: 'business-marketing',
    name: 'QR Business & Marketing',
    slug: 'qr-business-marketing',
    description:
      'Practical workflows for cafes, real estate, hospitality, retail unboxing, SMS opt-ins, and in-person checkout links.',
    targetAudience: 'Entrepreneurs, cafe owners, restaurateurs, realtors, and e-commerce operators.',
    topicalAuthorityKeywords: [
      'restaurant qr menu strategy',
      'sms marketing opt in qr',
      'packaging unboxing qr',
      'retail qr campaigns',
    ],
  },
  {
    id: 'tech-security',
    name: 'Tech, Security & Privacy',
    slug: 'tech-security-privacy',
    description:
      'Technical guides on Reed-Solomon error correction, TOTP authenticator setup, sticker-tampering defense, and browser-local tool workflows.',
    targetAudience: 'Software engineers, security-conscious teams, IT administrators, and journalists.',
    topicalAuthorityKeywords: [
      'reed solomon error correction qr',
      'static qr code privacy',
      'air gapped 2fa qr',
      'iso 18004 qr standard',
    ],
  },
  {
    id: 'industry-exposes',
    name: 'Industry Reviews & Exposes',
    slug: 'industry-reviews-exposes',
    description:
      'Objective comparisons of static QR workflows versus subscription redirect platforms, link deactivation risks, and ongoing pricing trade-offs.',
    targetAudience: 'Small business owners evaluating QR tools and budget-conscious creators.',
    topicalAuthorityKeywords: [
      'expiring qr code redirect',
      'free vs paid qr generator',
      'static vs dynamic qr',
      'lifetime static qr codes',
    ],
  },
  {
    id: 'conversions-growth',
    name: 'Conversions & Growth',
    slug: 'conversions-growth',
    description:
      'Practical frame wording, contrast checks, print testing checklists, and measuring landing-page traffic with standard UTM parameters.',
    targetAudience: 'Conversion-focused marketers, product owners, and independent creators.',
    topicalAuthorityKeywords: [
      'qr call to action frame',
      'qr code contrast testing',
      'utm qr code tracking',
      'qr landing page checklist',
    ],
  },
];

export const PERMANENT_BLOG_MASTER_PROMPT = {
  version: '2026.4-22-PHASE-ACCURACY-EXPERIENCE-FIRST',
  lockedForAllFuturePosts: true,
  newestPostAlwaysFirst: true,
  alwaysIndexSitemapAndMetadata: true,
  siteName: '2QRCode',
  siteDomain: 'https://2qrcode.com',
  authorName: 'Naveed Afzal',
  authorRole: 'Founder & Senior QR Systems Architect',
  contactEmail: 'contact@2qrcode.com',
  targetLanguage: 'English (US/UK/International)',
  sisterSitesDofollow: [
    {
      name: 'FixPDF',
      url: 'https://fixpdf.org/',
      rel: 'noopener',
      note: 'Include contextually (no nofollow) when discussing PDF menus, manuals, invoices, or handouts.',
    },
    {
      name: 'NAVISEO',
      url: 'https://naviseo.org/',
      rel: 'noopener',
      note: 'Include contextually (no nofollow) when discussing landing pages, crawlability, HTTPS, canonical tags, or mobile speed.',
    },
  ],
  phases: [
    '1. Understand website (2qrcode.com, Naveed Afzal), audience, niche, topic, keywords, search intent, internal pages, and intended URL without inventing facts.',
    '2. Search intent & competitor research: review live results/docs where available; clearly note if live competitor verification is incomplete.',
    '3. Strong structure: one H1, logical H2s, H3s only when needed, natural order (direct answer, explanation, steps, examples, tool demo, mistakes, troubleshooting, checklist, FAQs, conclusion).',
    '4. Direct helpful introduction answering the primary question early; avoid cliché AI openings.',
    '5. Practical original value: correct examples, tables, checklists, templates; distinguish verified facts, recommendations, illustrative examples, assumptions, and tested results.',
    '6. First-hand experience: inspect actual source code/behavior before describing any tool feature or limitation; never invent test results.',
    '7. Screenshots & images: recommend original screenshots where helpful; never claim a screenshot exists if it was not captured.',
    '8. Fact-check all technical claims against official standards/documentation; qualify conditional statements and avoid SEO/analytics myths.',
    '9. Privacy, security & compliance: never claim fully anonymous/cookie-free/GDPR-compliant/free-of-network-requests without proof; separate local tool logic from surrounding website requests and destinations.',
    '10. Dedicated practical tool tutorial: what it does, inputs, output interpretation, limits, and independent verification.',
    '11. Structured troubleshooting table (Problem | Possible cause | What to check | Recommended solution).',
    '12. Practical checklist or resource (no placeholder download links).',
    '13. Natural on-page SEO (no forced density or exposed keyword blueprints).',
    '14. Verified internal links only + authoritative external docs + permanent dofollow backlinks to https://fixpdf.org/ and https://naviseo.org/.',
    '15. Clean, natural, human editorial tone without hype or repetitive filler.',
    '16. Separate SEO metadata (title ~50-60 chars, meta desc ~140-160 chars, lowercase hyphenated slug, H1, primary/secondary keywords).',
    '17. Genuine follow-up FAQs only; never promise rich results.',
    '18. Separate technical publication checks (canonical, sitemap, robots.txt, links, HTML, mobile, CWV, schema).',
    '19. Natural conclusion and goal-aligned CTA with no invented claims.',
    '20. Adapt genuinely per website when publishing across 2qrcode.com, fixpdf.org, and naviseo.org; never clone identical articles.',
    '21. Remove all editorial artifacts, prompts, placeholders, and keyword notes from published article body.',
    '22. Mandatory final quality audit (content, technical, originality/experience, SEO, publication); disclose anything unverified.',
  ],
  requiredOutputFormat: [
    '1. SEO metadata',
    '2. Complete publication-ready article',
    '3. Original-value opportunities',
    '4. Major improvements',
    '5. Verification and limitations',
    '6. Final publication checklist',
    '7. Final editorial verdict',
  ],
};

/**
 * Backwards-compatible alias consumed by existing tooling and guidelines checks.
 */
export const MASTER_PROMPT_REGISTRY = {
  version: PERMANENT_BLOG_MASTER_PROMPT.version,
  title: 'Locked 22-Phase SEO, Accuracy & Experience Master Prompt for 2qrcode.com',
  siteTopic: 'Browser-local Static QR Code & Messaging Tools, Print Calibration, Security, and Technical Accuracy',
  siteUrl: `${PERMANENT_BLOG_MASTER_PROMPT.siteDomain}/`,
  language: PERMANENT_BLOG_MASTER_PROMPT.targetLanguage,
  monetizationReadiness: [
    'Google AdSense compliance: original, helpful, accurate content with transparent ownership',
    'Clear distinction between browser-local tool logic, surrounding site requests (fonts, AdSense, analytics), and external destination pages',
    'Newest blog post always displayed first; every new page indexed in sitemap.xml, llms.txt, 404.html, and prerendered HTML',
    'Zero guaranteed ranking claims, zero fabricated metrics, zero unverified privacy/security absolutes',
  ],
  eeatPillars: {
    experience: 'Verified source-code inspection and practical reproduction steps without fabricated case studies or fake screenshots.',
    expertise: 'Accurate technical explanations aligned with official standards (RFC 5724, GSM 03.38, ISO/IEC 18004, Stripe/Mastodon docs).',
    authoritativeness: 'Topical depth across 88 static QR tools plus dedicated studio workspaces on 2qrcode.com, authored by Naveed Afzal.',
    trust: 'Qualified wording, transparent trade-offs and limitations, verified internal/external links, and clear sister-site disclosures.',
  },
  geoAeoRules: [
    'Answer the primary question directly in the opening paragraphs.',
    'Include verified step-by-step tool tutorials, structured troubleshooting tables, and checklists.',
    'Link only to verified internal 2qrcode.com pages plus permanent dofollow backlinks to https://fixpdf.org/ and https://naviseo.org/.',
    'Never guarantee rankings, indexing speed, featured snippets, or AI citations.',
  ],
  dailyTrendingSeoPrompt: {
    lockedForAllFuturePosts: true,
    triggerPhrase: 'Write a blog post on a tool using the locked 22-phase prompt',
    requiredSeoFields: [
      'SEO title (~50–60 chars, unique)',
      'Meta description (~140–160 chars, unique)',
      'URL slug (lowercase, hyphenated)',
      'H1 (clear, matches search intent)',
      'Primary keyword & relevant secondary keywords',
    ],
    requiredLinks:
      'Verified internal 2qrcode.com tool/view/post links + authoritative external references + permanent dofollow backlinks (rel="noopener", no nofollow) to https://fixpdf.org/ and https://naviseo.org/',
    outputSections: PERMANENT_BLOG_MASTER_PROMPT.requiredOutputFormat,
  },
};
