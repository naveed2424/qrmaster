/**
 * MASTER EDITORIAL GUIDELINES & PROMPT REGISTRY
 * Locked 17-Phase SEO, Accuracy & E-E-A-T Master Prompt for ALL future 2qrcode.com blog posts.
 * Permanently active until explicitly changed by Naveed Afzal.
 * Always includes natural dofollow backlinks (rel="noopener", no nofollow) to:
 *   - https://fixpdf.org/
 *   - https://naviseo.org/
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
      'Step-by-step practical walk-throughs for creating, testing, and deploying specialized QR formats including vCard, Wi-Fi, Mastodon, and payment links.',
    targetAudience: 'Small business owners, marketers, event coordinators, educators, and freelancers.',
    topicalAuthorityKeywords: [
      'how to create qr code',
      'vcard qr tutorial',
      'wifi qr code setup',
      'stripe payment link qr code',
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
      'Practical workflows for cafes, real estate, hospitality, retail unboxing, and in-person checkout links.',
    targetAudience: 'Entrepreneurs, cafe owners, restaurateurs, realtors, and e-commerce operators.',
    topicalAuthorityKeywords: [
      'restaurant qr menu strategy',
      'realtor qr code marketing',
      'packaging unboxing qr',
      'retail qr campaigns',
    ],
  },
  {
    id: 'tech-security',
    name: 'Tech, Security & Privacy',
    slug: 'tech-security-privacy',
    description:
      'Technical guides on Reed-Solomon error correction, TOTP authenticator setup, sticker-tampering defense, and browser-local QR compilation.',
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
  version: '2026.3-17-PHASE-ACCURACY-FIRST',
  lockedForAllFuturePosts: true,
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
      note: 'Include contextually (no nofollow) when discussing PDF menus, manuals, invoices, or handouts paired with QR codes.',
    },
    {
      name: 'NAVISEO',
      url: 'https://naviseo.org/',
      rel: 'noopener',
      note: 'Include contextually (no nofollow) when discussing landing pages, crawlability, HTTPS, canonical tags, or mobile speed.',
    },
  ],
  phases: [
    '1. Understand site context (2qrcode.com, Naveed Afzal, 88 static QR tools), audience, topic, keywords, and intent without inventing data.',
    '2. Satisfy primary search intent early; avoid generic filler, duplicate headings, or unverified competitor claims.',
    '3. Logical structure: one H1, descriptive H2s, H3s only when genuinely helpful; no keyword stuffing or clickbait.',
    '4. Strong direct opening stating topic, relevance, and reader outcome; avoid cliché AI openers ("In today\'s digital world...", etc.).',
    '5. Practical value: accurate steps, examples, tables, checklists, and clear separation of verified facts, recommendations, assumptions, and tests.',
    '6. Technical accuracy & fact-checking: prefer official documentation/standards; avoid absolutes ("always", "never", "guaranteed", "100%", "zero risk", "completely safe", "automatically").',
    '7. Privacy, security & compliance care: distinguish local QR matrix compilation from surrounding website requests (Google Fonts, AdSense, hosting/analytics) and destination sites.',
    '8. Verify website-specific claims against actual source code (inputs, payload format, PNG/SVG/JPG export, Error Correction levels) before publishing.',
    '9. Natural on-page SEO (SEO title ~50-60 chars, meta description ~140-160 chars, lowercase hyphenated slug); keep keyword blueprints out of article body.',
    '10. Verified internal links only + authoritative external references + natural dofollow backlinks to https://fixpdf.org/ and https://naviseo.org/.',
    '11. Editorial quality: concise, clear, human tone with short paragraphs and no hype or excessive bolding.',
    '12. Separate metadata block (SEO title, meta description, URL slug, H1, primary keyword, secondary keywords); do not alter original publish dates arbitrarily.',
    '13. FAQs only when they answer genuine follow-up questions without promising rich results.',
    '14. Useful conclusion and goal-aligned CTA referencing verified 2qrcode.com tools without aggressive sales copy.',
    '15. Multi-website originality: differentiate content genuinely for 2qrcode.com vs fixpdf.org vs naviseo.org; never clone near-identical posts.',
    '16. Strip all editorial artifacts, prompts, placeholders, and keyword notes from published article body.',
    '17. Mandatory final quality audit covering content, technical accuracy, SEO quality, publication readiness, and honest disclosure of any unverified items.',
  ],
  requiredOutputFormat: [
    '1. SEO metadata',
    '2. Complete publication-ready article',
    '3. Major improvements',
    '4. Verification and limitations',
    '5. Final editorial verdict',
  ],
};

/**
 * Backwards-compatible alias consumed by existing tooling and guidelines checks.
 */
export const MASTER_PROMPT_REGISTRY = {
  version: PERMANENT_BLOG_MASTER_PROMPT.version,
  title: 'Locked 17-Phase SEO, Accuracy & E-E-A-T Master Prompt for 2qrcode.com',
  siteTopic: 'Browser-local Static QR Code Engineering, Print Calibration, Payment & Link Workflows, and Technical Accuracy',
  siteUrl: `${PERMANENT_BLOG_MASTER_PROMPT.siteDomain}/`,
  language: PERMANENT_BLOG_MASTER_PROMPT.targetLanguage,
  monetizationReadiness: [
    'Google AdSense compliance: original, helpful, accurate content with transparent ownership',
    'Clear distinction between tool logic, surrounding site assets (fonts, AdSense, analytics), and external destination pages',
    'Zero guaranteed ranking claims, zero fabricated metrics, zero absolute privacy/security claims unless independently verified',
  ],
  eeatPillars: {
    experience: 'Verified source-code inspection and practical print/deployment steps without fabricated case studies.',
    expertise: 'Accurate technical explanations aligned with official vendor docs and recognized standards (ISO/IEC 18004, RFCs, Stripe docs, Mastodon docs).',
    authoritativeness: 'Topical depth across 88 browser-local static QR tools on 2qrcode.com, authored by Naveed Afzal.',
    trust: 'Qualified wording, transparent trade-offs and limitations, verified internal/external links, and clear sister-site disclosures.',
  },
  geoAeoRules: [
    'Answer the primary reader question directly in the opening paragraphs.',
    'Use scannable comparison tables, checklists, and clear technical trade-offs.',
    'Link only to verified internal 2qrcode.com tools/guides plus contextual dofollow links to https://fixpdf.org/ and https://naviseo.org/.',
    'Include FAQs only for genuine follow-up questions; do not promise rich results or AI citations.',
  ],
  dailyTrendingSeoPrompt: {
    lockedForAllFuturePosts: true,
    triggerPhrase: 'Write a blog post on a tool using the locked 17-phase prompt',
    requiredSeoFields: [
      'SEO title (~50–60 chars, unique)',
      'Meta description (~140–160 chars, unique)',
      'URL slug (lowercase, hyphenated)',
      'H1 (clear, matches search intent)',
      'Primary keyword & relevant secondary keywords',
    ],
    requiredLinks:
      'Verified internal 2qrcode.com tool/view/post links + authoritative external references + natural dofollow backlinks (rel="noopener", no nofollow) to https://fixpdf.org/ and https://naviseo.org/',
    outputSections: PERMANENT_BLOG_MASTER_PROMPT.requiredOutputFormat,
  },
};
