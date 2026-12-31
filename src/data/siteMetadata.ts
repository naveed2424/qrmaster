import { POST_ID_TO_SLUG } from './postSlugMap';
import { QR_GENERATORS } from './generators';

export const SITE_URL = 'https://2qrcode.com';
export const BRAND_NAME = '2QRCode';
export const FOUNDER_NAME = 'Naveed Afzal';
export const FOUNDER_PORTRAIT = '/assets/aistudio/Portrait_professionnel_au_bureau_parisien_2e8850fa.png';
export const CONTACT_EMAIL = 'contact@2qrcode.com';
export const LAST_UPDATED_ISO = '2026-12-31';
export const LAST_UPDATED_HUMAN = 'December 31, 2026';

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
    title: 'Free QR Code Generator — Never Expires, No Signup | 2qrcode.com',
    description: `Create free QR codes that never expire. No signup, no hidden fees. Generate, customize, and download PNG, SVG, or JPG right in your browser across ${TOTAL_TOOLS_COUNT} tools.`,
    canonical: `${SITE_URL}/`,
    h1: 'Create free QR codes that never expire.',
  },
  customizer: {
    title: 'Custom QR Code Maker With Logo & Frame | 2qrcode.com',
    description:
      'Design custom QR codes with dot patterns, corner eyes, logos, and CTA frames locally in your browser with live contrast checks and SVG export.',
    canonical: `${SITE_URL}/?view=customizer`,
    h1: 'Full-Featured QR Customizer Studio',
  },
  batch: {
    title: 'Bulk CSV to ZIP QR Code Generator - Free | 2qrcode.com',
    description:
      'Upload any CSV spreadsheet and generate hundreds of custom static QR codes into one offline ZIP archive in browser memory with no signup.',
    canonical: `${SITE_URL}/?view=batch`,
    h1: 'Batch CSV to ZIP Static QR Code Generator',
  },
  converter: {
    title: 'QR Code Print Size Calculator (300 DPI) | 2qrcode.com',
    description:
      'Convert scanning distance into exact QR print width in millimeters, inches, and 300 DPI pixels using the ISO/IEC 18004 10:1 print ratio.',
    canonical: `${SITE_URL}/?view=converter`,
    h1: 'QR Print Metric Converter (10:1 Distance Rule & 300 DPI)',
  },
  scanner: {
    title: 'Free QR Code Scanner & iCal Decoder | 2qrcode.com',
    description:
      'Scan and decode QR codes from image uploads, screenshots, or webcam privately in your browser. Parses iCalendar, Wi-Fi, vCard, and phishing URLs.',
    canonical: `${SITE_URL}/?view=scanner`,
    h1: 'QR Code Scanner & Structured Payload Decoder',
  },
  blog: {
    title: `${TOTAL_GUIDES_COUNT} Free QR Code Guides & Print Tutorials | 2qrcode.com`,
    description: `${TOTAL_GUIDES_COUNT} step-by-step guides on fixing broken QR scans, offline Wi-Fi, 2FA, SEPA and GS1 setups, permanent PDF QR codes, and 300 DPI print sizing.`,
    canonical: `${SITE_URL}/?view=blog`,
    h1: `${TOTAL_GUIDES_COUNT} Free QR Engineering, Print & Privacy Guides`,
  },
  reviews: {
    title: 'Small Business QR Workflow Feedback | 2qrcode.com',
    description:
      'Explore practical small-business workflow examples and browser-local feedback notes for 2qrcode.com permanent static QR code generator tools.',
    canonical: `${SITE_URL}/?view=reviews`,
    h1: 'Small Business & Creator Workflow Feedback',
  },
  about: {
    title: 'About 2qrcode.com & Founder Naveed Afzal',
    description:
      'Meet Naveed Afzal, founder of 2qrcode.com — 15 years of hands-on computer ability, web languages, and free client-side static QR tools.',
    canonical: `${SITE_URL}/?view=about`,
    h1: 'About 2qrcode.com & Founder Naveed Afzal',
  },
  faqs: {
    title: 'QR Code Generator FAQs | 2qrcode.com',
    description:
      'Clear answers on static vs dynamic QR expiration, Reed-Solomon Error Correction, SVG vs PNG print export, privacy, and commercial usage rights.',
    canonical: `${SITE_URL}/?view=faqs`,
    h1: 'Frequently Asked Questions About Free Static QR Codes',
  },
  privacy: {
    title: 'Privacy Policy | 2qrcode.com',
    description: `Read the 2qrcode.com client-side privacy policy detailing how all ${TOTAL_TOOLS_COUNT} QR generators compile codes locally in browser memory with zero storage.`,
    canonical: `${SITE_URL}/?view=privacy`,
    h1: 'Privacy Policy',
  },
  cookies: {
    title: 'Cookie & Advertising Policy | 2qrcode.com',
    description:
      'Review transparent cookie storage preferences, GDPR/EU consent controls, and Google AdSense disclosure for 2qrcode.com free static QR tools.',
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
    title: 'Contact 2qrcode.com | Naveed Afzal',
    description:
      'Contact founder Naveed Afzal and editorial support at 2qrcode.com for bug reports, print-sizing help, GS1 questions, or feature suggestions.',
    canonical: `${SITE_URL}/?view=contact`,
    h1: 'Contact 2qrcode.com',
  },
  video: {
    title: 'Vertical QR Promo Video Studio - Free | 2qrcode.com',
    description:
      'Create ready-to-share vertical QR promo videos directly in your browser for storefront displays, TikTok, Instagram Reels, and YouTube Shorts.',
    canonical: `${SITE_URL}/?view=video`,
    h1: 'Vertical QR Promo Video Studio',
  },
  agent: {
    title: 'Semantic QR Tool & Keyword Finder | 2qrcode.com',
    description: `Match any business problem or search query across ${TOTAL_TOOLS_COUNT} free browser-local QR generators, 6 studio workspaces, and ${TOTAL_GUIDES_COUNT} practical workflow guides.`,
    canonical: `${SITE_URL}/?view=agent`,
    h1: 'Semantic QR Tool & Long-Tail Keyword Finder',
  },
  'sms-generator': {
    title: 'SMS Text Message Generator & Segment Counter | 2qrcode.com',
    description:
      'Draft SMS text messages, check GSM-7 vs Unicode segment counts, replace smart punctuation, copy RFC 5724 sms: links, and launch pre-filled SMS QR codes.',
    canonical: `${SITE_URL}/?view=sms-generator`,
    h1: 'SMS Text Message Generator',
  },
  'gps-generator': {
    title: 'GPS Generator: Coordinates, DMS & Geo URI | 2qrcode.com',
    description:
      'Generate and convert GPS coordinates between DD, DMS, DDM, RFC 5870 geo: URIs, GeoJSON, GPX waypoints, map links, and pre-filled QR codes in browser.',
    canonical: `${SITE_URL}/?view=gps-generator`,
    h1: 'GPS Generator & Coordinate Converter',
  },
  pricing: {
    title: 'Pricing Plans — Static QR Free Forever | 2qrcode.com',
    description:
      'All 88 static QR code generators stay 100% free forever with no signup or expiry. Upgrade only for dynamic QR analytics, bulk PDF label sheets, custom domains, and team workflows.',
    canonical: `${SITE_URL}/?view=pricing`,
    h1: 'Static QR Codes Stay Free Forever. Pay Only for Team & Dynamic Tools.',
  },
};
