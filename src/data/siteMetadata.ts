import { POST_ID_TO_SLUG } from './postSlugMap';
import { QR_GENERATORS } from './generators';

export const SITE_URL = 'https://2qrcode.com';
export const BRAND_NAME = '2QRCode';
export const FOUNDER_NAME = 'Naveed Afzal';
export const FOUNDER_PORTRAIT = '/assets/aistudio/Portrait_professionnel_au_bureau_parisien_2e8850fa.png';
export const CONTACT_EMAIL = 'contact@2qrcode.com';
export const LAST_UPDATED_ISO = '2026-12-20';
export const LAST_UPDATED_HUMAN = 'December 20, 2026';

export const TOTAL_TOOLS_COUNT = QR_GENERATORS.length;
export const TOTAL_GUIDES_COUNT = Object.keys(POST_ID_TO_SLUG).length;

export interface RouteMetaEntry {
  title: string;
  description: string;
  canonical: string;
  h1: string;
}

export const VIEW_SEO_META: Record<string, RouteMetaEntry> = {
  directory: {
    title: 'Create Free Static QR Codes Online — Never Expires, No Signup | 2qrcode.com',
    description: `Create permanent static QR codes locally in your browser — 100% free, zero signup, never expires. Generate ${TOTAL_TOOLS_COUNT} tools (Wi-Fi, vCard, Menu, PDF, Batch CSV) with SVG/PNG export.`,
    canonical: `${SITE_URL}/`,
    h1: `${TOTAL_TOOLS_COUNT} Free Static QR Code Generators, Batch CSV & Customizer`,
  },
  customizer: {
    title: 'Design Custom QR Code With Logo & Frame — Free, Browser-Local | 2qrcode.com',
    description:
      'Customize QR dot patterns, corner eyes, centered logos, and high-converting CTA frames locally in your browser with live contrast checks and SVG export.',
    canonical: `${SITE_URL}/?view=customizer`,
    h1: 'Full-Featured QR Customizer Studio',
  },
  batch: {
    title: 'Bulk CSV to ZIP QR Code Generator — Free, No Row Limit | 2qrcode.com',
    description:
      'Upload any CSV spreadsheet and generate hundreds of branded static QR codes into one offline ZIP archive directly in browser memory—zero signup required.',
    canonical: `${SITE_URL}/?view=batch`,
    h1: 'Batch CSV to ZIP Static QR Code Generator',
  },
  converter: {
    title: 'Calculate Exact QR Code Print Size (10:1 Rule & 300 DPI) — Free | 2qrcode.com',
    description:
      'Convert scanning distance into exact QR width in millimeters, inches, and 300 DPI pixels using the ISO/IEC 18004 10:1 print ratio.',
    canonical: `${SITE_URL}/?view=converter`,
    h1: 'QR Print Metric Converter (10:1 Distance Rule & 300 DPI)',
  },
  scanner: {
    title: 'Free Online QR Code Scanner & iCalendar Decoder — Private, No Upload | 2qrcode.com',
    description:
      'Scan and decode any QR code from image upload, pasted screenshot, or webcam locally in browser memory. Parses iCalendar VEVENT (.ics), Wi-Fi, vCard, and checks phishing URLs.',
    canonical: `${SITE_URL}/?view=scanner`,
    h1: 'QR Code Scanner & Structured Payload Decoder',
  },
  blog: {
    title: `${TOTAL_GUIDES_COUNT} Free QR Troubleshooting, Print & Privacy Guides | 2qrcode.com`,
    description: `${TOTAL_GUIDES_COUNT} step-by-step guides on fixing broken QR scans, offline Wi-Fi/2FA/SEPA setups, PDF QR hosting without monthly fees, and 300 DPI print math.`,
    canonical: `${SITE_URL}/?view=blog`,
    h1: `${TOTAL_GUIDES_COUNT} Free QR Engineering, Print & Privacy Guides`,
  },
  reviews: {
    title: 'Small Business & Creator Workflow Feedback | 2qrcode.com',
    description:
      'Explore practical small-business workflow examples and browser-local feedback notes for 2qrcode.com static QR code tools.',
    canonical: `${SITE_URL}/?view=reviews`,
    h1: 'Small Business & Creator Workflow Feedback',
  },
  about: {
    title: 'About 2qrcode.com & Founder Naveed Afzal',
    description:
      'Meet Naveed Afzal, Founder & Senior QR Systems Architect of 2qrcode.com—learn our zero-tracking, never-expiring QR engineering standards.',
    canonical: `${SITE_URL}/?view=about`,
    h1: 'About 2qrcode.com & Founder Naveed Afzal',
  },
  faqs: {
    title: 'Frequently Asked Questions (FAQs) | 2qrcode.com',
    description:
      'Answers on static vs dynamic QR expiration, Reed-Solomon Error Correction, SVG vs PNG print export, and commercial usage rights.',
    canonical: `${SITE_URL}/?view=faqs`,
    h1: 'Frequently Asked Questions About Free Static QR Codes',
  },
  privacy: {
    title: 'Privacy Policy | 2qrcode.com',
    description: 'Read 2qrcode.com client-side privacy architecture and zero-storage QR code generation policy.',
    canonical: `${SITE_URL}/?view=privacy`,
    h1: 'Privacy Policy',
  },
  cookies: {
    title: 'Cookie & Advertising Policy | 2qrcode.com',
    description:
      'Review transparent cookie storage preferences, GDPR/EU consent controls, and Google AdSense disclosure for 2qrcode.com’s free client-side QR generator suite.',
    canonical: `${SITE_URL}/?view=cookies`,
    h1: 'Cookie & Advertising Policy',
  },
  terms: {
    title: 'Terms of Service & Disclaimer | 2qrcode.com',
    description:
      'Read our terms of service, perpetual royalty-free commercial license for exported SVG/PNG/JPG QR codes, and pre-press verification disclaimer.',
    canonical: `${SITE_URL}/?view=terms`,
    h1: 'Terms of Service & Disclaimer',
  },
  contact: {
    title: 'Contact Us | 2qrcode.com',
    description:
      'Contact founder Naveed Afzal and technical editorial support at 2qrcode.com for bug reports, print-sizing help, GS1 questions, or feedback.',
    canonical: `${SITE_URL}/?view=contact`,
    h1: 'Contact 2qrcode.com',
  },
  video: {
    title: 'Create Vertical QR Promo Videos for TikTok & Reels — Free | 2qrcode.com',
    description:
      'Build ready-to-share vertical QR promo videos directly in your browser for storefronts, TikTok, and Instagram Reels.',
    canonical: `${SITE_URL}/?view=video`,
    h1: 'Vertical QR Promo Video Studio',
  },
  agent: {
    title: 'Find the Right Free QR Tool for Any Problem — Semantic Finder | 2qrcode.com',
    description: `Match any business problem or long-tail query across ${TOTAL_TOOLS_COUNT} free browser-local QR generators, 4 studio workspaces, and ${TOTAL_GUIDES_COUNT} workflow guides.`,
    canonical: `${SITE_URL}/?view=agent`,
    h1: 'Semantic QR Tool & Long-Tail Keyword Finder',
  },
};
