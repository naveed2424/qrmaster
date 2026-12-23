import { QRGeneratorTool, QRToolFAQ } from '../types/qr';

export interface ToolTechnicalProfile {
  toolId: string;
  protocolStandard: string;
  encodingMode: string;
  recommendedEc: string;
  minPrintSize: string;
  offlineCapable: boolean;
  offlineNote: string;
  supportedApps: string;
  seoTitle: string;
  metaDescription: string;
  technicalOverview: string;
  extraFaqs: QRToolFAQ[];
}

const TOOL_SPECS_MAP: Record<string, Omit<ToolTechnicalProfile, 'toolId'>> = {
  url: {
    protocolStandard: 'IETF RFC 3986 HTTPS URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%) · Level H (30%) with Logo',
    minPrintSize: '20 × 20 mm (0.8 in) at 300 DPI',
    offlineCapable: false,
    offlineNote: 'Encodes destination offline; camera opens live HTTPS webpage online.',
    supportedApps: 'iOS Camera, Google Lens, Android Native Camera, All QR Scanners',
    seoTitle: 'Free Static Website URL QR Code Generator (No Expiration & SVG) | 2qrcode.com',
    metaDescription:
      'Create a permanent static Website URL QR code for free with optional UTM attribution, custom logo, CTA frame, and 300 DPI SVG/PNG export.',
    technicalOverview:
      'Writes your complete HTTPS web address straight into static QR modules without any middleman shortener redirect. Optional utm_source tags append cleanly for Google Analytics 4 print campaign tracking.',
    extraFaqs: [
      {
        question: 'Does adding a UTM campaign source hurt QR scan speed?',
        answer:
          'Keep UTM tags concise (for example, qr-flyer) so the total URL stays compact. Shorter strings maintain lower module density and scan faster in dim lighting.',
      },
      {
        question: 'Can I change the destination URL after printing a static URL QR code?',
        answer:
          'Static QR codes write the URL directly into the ink pattern so they never expire or depend on paid servers. To update targets later, link to a slug you control on your own domain.',
      },
      {
        question: 'Which export format is best for store signs vs websites?',
        answer:
          'Export vector SVG for commercial print signage, menus, and flyers so curves stay infinitely sharp at any size, or 1024px PNG for slide decks and email headers.',
      },
      {
        question: 'Why does my smartphone show my domain name before opening?',
        answer:
          'Because 2qrcode.com encodes your direct HTTPS address with zero third-party redirect wrappers, iOS and Android cameras display your real domain pill for higher trust.',
      },
    ],
  },
  multilink: {
    protocolStandard: 'HTTPS Bio Hub & Deep-Link URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%) · Level H (30%) with Center Logo',
    minPrintSize: '22 × 22 mm (0.9 in) at 300 DPI',
    offlineCapable: false,
    offlineNote: 'Requires mobile data or Wi-Fi to load your multi-link hub page.',
    supportedApps: 'iOS Camera, Google Lens, Linktree, Bio.link, Custom Landing Pages',
    seoTitle: 'Multi-Link Bio Tree QR Code Generator (Free & Static) | 2qrcode.com',
    metaDescription:
      'Create a custom branded Multi-Link Tree QR code for creator bios, business cards, and event lanyards with SVG/PNG export and zero expiry.',
    technicalOverview:
      'Connects one permanent printed QR square on physical merchandise or badges to your multi-link creator hub so you can rotate featured links online without ever reprinting.',
    extraFaqs: [
      {
        question: 'How do I update links after printing a Multi-Link QR on merch?',
        answer:
          'Point the QR code to your permanent bio URL; any buttons you add, reorder, or edit inside that hub update automatically for every future scan.',
      },
      {
        question: 'What CTA frame boosts scans on creator stickers?',
        answer:
          'Short action labels like "SCAN FOR LINKS" or "FOLLOW & SHOP" inside a high-contrast gold or dark bottom bar reliably outperform unframed codes.',
      },
      {
        question: 'Does custom gradient styling affect iPhone scan reliability?',
        answer:
          'No, provided both gradient stops stay significantly darker than the light background and you preserve a clean 4-module Quiet Zone border.',
      },
      {
        question: 'Can I embed my creator avatar or brand emblem in the center?',
        answer:
          'Yes—enable Level H (30%) error correction in QR Studio and upload a clean square PNG or SVG logo sized between 18% and 24%.',
      },
    ],
  },
  landing: {
    protocolStandard: 'Campaign-Tagged HTTPS URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '25 × 25 mm (1.0 in) on Mailers & Flyers',
    offlineCapable: false,
    offlineNote: 'Routes offline print traffic to your live promotional landing page.',
    supportedApps: 'iOS Safari, Android Chrome, Google Analytics, Meta & UTM Trackers',
    seoTitle: 'Promotional Landing Page QR Code Generator (Campaign Ref & SVG) | 2qrcode.com',
    metaDescription:
      'Generate custom promotional landing page QR codes with built-in ref campaign tags, branded CTA frames, and 300 DPI print exports.',
    technicalOverview:
      'Combines your promotional URL with an optional campaign ref identifier so print mailers, billboards, and retail displays measure ROI cleanly inside first-party analytics.',
    extraFaqs: [
      {
        question: 'How is the Campaign Identifier attached to my landing page URL?',
        answer:
          'Our encoder cleanly appends ?ref=campaign (or &ref=campaign if your URL already contains parameters) while validating standard URI syntax.',
      },
      {
        question: 'What size should a QR code be on an A5 postcard mailer?',
        answer:
          'Print at least 25 × 25 mm with a clear call-to-action frame such as "CLAIM OFFER" and verify readability across both iOS and Android prior to press.',
      },
      {
        question: 'Are scans metered or capped on high-volume direct mail runs?',
        answer:
          'Never. Static codes built on 2qrcode.com have zero scan caps, zero bandwidth throttling, and zero subscription renewals.',
      },
      {
        question: 'Should I use rounded dots or classic square modules for matte postcards?',
        answer:
          'Both scan instantaneously; classic squares tolerate heavy ink spread on uncoated matte paper slightly better when printed small.',
      },
    ],
  },
  appstore: {
    protocolStandard: 'iOS App Store / Google Play HTTPS Universal Link',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level H (30%) for App Icon Overlay',
    minPrintSize: '25 × 25 mm (1.0 in) on Packaging & Table Tents',
    offlineCapable: false,
    offlineNote: 'Launches App Store, Play Store, or universal smart app banner online.',
    supportedApps: 'Apple App Store, Google Play Store, OneLink, Branch, Firebase Dynamic Links Alternatives',
    seoTitle: 'App Store & Google Play QR Code Generator (Free Vector SVG) | 2qrcode.com',
    metaDescription:
      'Create a permanent App Store or Google Play download QR code with your app icon in the center and crisp 300 DPI SVG/PNG print files.',
    technicalOverview:
      'Encodes direct Apple App Store, Google Play, or smart cross-platform download links to eliminate friction between hardware unboxing, kiosks, and app installs.',
    extraFaqs: [
      {
        question: 'Can one QR code handle both iPhone and Android app downloads?',
        answer:
          'Yes—paste a universal smart-app landing link on your domain (or mobile redirect script) that detects iOS vs Android User-Agents automatically.',
      },
      {
        question: 'Can I place my app icon inside the center of the QR code?',
        answer:
          'Yes! Select Level H error correction in the customizer and upload your square app icon at 20% size for high-speed scanning.',
      },
      {
        question: 'Where do product teams see the highest app-install scan rates?',
        answer:
          'Inside hardware unboxing quick-start cards, retail checkout displays, warranty stickers, and kiosk welcome screens.',
      },
      {
        question: 'Will my store link break if my 2qrcode.com session ends?',
        answer:
          'No. Nothing is stored or proxied on our servers—the QR pattern points straight to your App Store or web download URL.',
      },
    ],
  },
  bookmark: {
    protocolStandard: 'HTTPS Resource URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%) or Level Q (25%)',
    minPrintSize: '20 × 20 mm (0.8 in) on Handouts & Syllabi',
    offlineCapable: false,
    offlineNote: 'Opens target documentation or reference portal in mobile browser.',
    supportedApps: 'Safari, Chrome, Edge, Firefox Mobile',
    seoTitle: 'Browser Bookmark & Quick Resource QR Code Generator | 2qrcode.com',
    metaDescription:
      'Generate static bookmark QR codes for documentation portals, lecture slides, employee handbooks, and quick-reference sheets.',
    technicalOverview:
      'Lets students, workshop attendees, and onboarding hires open and bookmark long reference documentation portals in one quick scan.',
    extraFaqs: [
      {
        question: 'How should educators label a resource bookmark QR on slides?',
        answer:
          'Use a descriptive top or bottom frame such as "SAVE GUIDE" alongside a short readable domain caption underneath.',
      },
      {
        question: 'Does the Resource Title field add bloat to the QR modules?',
        answer:
          'No—our payload generator keeps the encoded matrix clean by storing only the concise destination URI inside the scannable grid.',
      },
      {
        question: 'What print distance works for classroom projector slides?',
        answer:
          'Apply the 10:1 rule: for viewers seated 5 meters away, scale the projected QR code to roughly 50 cm wide.',
      },
      {
        question: 'Can I generate dozens of different class module links at once?',
        answer:
          'Yes—switch to our Batch CSV QR Generator to export an entire semester syllabus of labeled SVG/PNG codes in one ZIP.',
      },
    ],
  },
  shortlink: {
    protocolStandard: 'Compact HTTPS Short-Link URI',
    encodingMode: 'ISO/IEC 18004 Low-Density Byte Mode',
    recommendedEc: 'Level M (15%) for Minimal Micro-Tags',
    minPrintSize: '15 × 15 mm (0.6 in) on Clothing Hangtags & Labels',
    offlineCapable: false,
    offlineNote: 'Minimizes matrix density for miniature labels; opens URL online.',
    supportedApps: 'All iOS & Android Cameras, Dedicated Barcode Scanners',
    seoTitle: 'Compact Short-Link QR Code Generator (Low-Density Small Prints) | 2qrcode.com',
    metaDescription:
      'Create ultra-clean, low-density short-link QR codes optimized for clothing hangtags, jewelry labels, and tiny micro-stickers.',
    technicalOverview:
      'Pairs short URLs with clean Level M error correction to keep module counts minimal (21×21 or 25×25 grids) so tiny prints scan fast even on textured substrates.',
    extraFaqs: [
      {
        question: 'Why does a short link scan better at 15 mm than a long URL?',
        answer:
          'Fewer URL characters produce larger individual black-and-white squares inside the same physical width, giving smartphone autofocus much sharper edges.',
      },
      {
        question: 'Which error correction level is ideal for tiny hangtags?',
        answer:
          'When printing under 20 mm without a center logo, keep Error Correction at Level L or Level M so the squares remain as wide as possible.',
      },
      {
        question: 'Does 2qrcode.com insert its own shortener over my link?',
        answer:
          'Never—we encode the exact short link you provide (your branded go.domain.com, bit.ly, etc.) with zero extra redirect hops.',
      },
      {
        question: 'Should I export PNG or SVG for tiny woven or thermal tags?',
        answer:
          'Export vector SVG for apparel hangtags, and crisp high-contrast PNG scaled to integer pixel widths for 203 DPI thermal printers.',
      },
    ],
  },
  form: {
    protocolStandard: 'HTTPS Form / Survey Intent URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) · Level H (30%) with Brand Icon',
    minPrintSize: '30 × 30 mm (1.2 in) on Table Tents & Receipts',
    offlineCapable: false,
    offlineNote: 'Opens mobile-friendly feedback forms directly in browser online.',
    supportedApps: 'Google Forms, Typeform, Microsoft Forms, JotForm, Tally',
    seoTitle: 'Feedback & Survey Form QR Code Generator (Free SVG/PNG) | 2qrcode.com',
    metaDescription:
      'Turn any Google Form, Typeform, or customer survey into a branded tabletop QR code for hotels, cafes, clinics, and live events.',
    technicalOverview:
      'Connects physical touchpoints—such as dining tables, clinic waiting rooms, and checkout counters—straight to mobile-optimized survey and intake forms.',
    extraFaqs: [
      {
        question: 'Which survey platforms are compatible with this QR generator?',
        answer:
          'Any web form works seamlessly, including Google Forms, Typeform, Tally, JotForm, Microsoft Forms, and custom intake pages.',
      },
      {
        question: 'Can I track which dining table or branch submitted feedback?',
        answer:
          'Yes—paste your form URL pre-filled with a table or branch query parameter (or enter your Branch Reference), or bulk-generate per-table codes via Batch CSV.',
      },
      {
        question: 'What frame text increases survey completion rates?',
        answer:
          'Action-driven prompts like "SHARE FEEDBACK" or "2-MIN SURVEY" outperform generic "SCAN ME" captions at hospitality counters.',
      },
      {
        question: 'Should we laminate tabletop survey stands?',
        answer:
          'Use matte anti-glare lamination rather than glossy acrylic under overhead spotlights so smartphone cameras do not catch specular glare.',
      },
    ],
  },
  portfolio: {
    protocolStandard: 'HTTPS Personal Brand / Resume URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%) · High Contrast Print Ready',
    minPrintSize: '20 × 20 mm (0.8 in) on Resumes & Business Cards',
    offlineCapable: false,
    offlineNote: 'Opens live portfolio reels, GitHub projects, or interactive CVs.',
    supportedApps: 'iOS Camera, Google Lens, LinkedIn Mobile, All Browsers',
    seoTitle: 'Portfolio & Resume QR Code Generator (For CVs & Designers) | 2qrcode.com',
    metaDescription:
      'Add a compact, print-ready Portfolio & Resume QR code to your CV header, business card, or conference badge with crisp vector SVG export.',
    technicalOverview:
      'Allows hiring managers, gallery visitors, and studio clients to jump straight from a printed one-page CV into interactive case studies, reels, or live repositories.',
    extraFaqs: [
      {
        question: 'What is the ideal print size for a QR code on an A4/Letter resume?',
        answer:
          '22 × 22 mm to 25 × 25 mm fits neatly in the top contact header without cluttering typography and scans instantly at reading distance.',
      },
      {
        question: 'Should resume QR codes be printed in dark ink or brand colors?',
        answer:
          'Keep foreground dots dark (#1C1409 or #291D0E) against white paper so office laser printers and applicant-review cameras read cleanly.',
      },
      {
        question: 'Can recruiters scan an SVG QR code inside a PDF resume on screen?',
        answer:
          'Yes! Exporting SVG or high-DPI PNG guarantees crisp rendering inside InDesign, Figma, Canva, and Word PDF exports—and we always recommend linking text alongside the QR too.',
      },
      {
        question: 'Can I link my Behance, Dribbble, Notion, or personal domain?',
        answer:
          'Yes—any public HTTPS portfolio URL works permanently with zero expiration.',
      },
    ],
  },
  instagram: {
    protocolStandard: 'Instagram Profile HTTPS Universal App Link',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level H (30%) for Center Brand Logo',
    minPrintSize: '25 × 25 mm (1.0 in) on Packaging & Mirrors',
    offlineCapable: false,
    offlineNote: 'Triggers native Instagram app deep-link on mobile devices.',
    supportedApps: 'Instagram iOS & Android Native App, Mobile Browsers',
    seoTitle: 'Branded Instagram Profile QR Code Generator (Custom Colors & Logo) | 2qrcode.com',
    metaDescription:
      'Create a custom branded Instagram QR code with your own logo, high-contrast dots, CTA frame, and 300 DPI SVG/PNG download.',
    technicalOverview:
      'Converts your Instagram handle into a clean canonical https://instagram.com/handle link that triggers iOS Universal Links and Android App Links straight into the native Instagram app.',
    extraFaqs: [
      {
        question: 'Should I enter the @ symbol before my Instagram username?',
        answer:
          'No—enter only your username (for example, modern_bakery). If you type an @, our encoder strips it automatically to form a clean URL.',
      },
      {
        question: 'Why use 2qrcode.com instead of Instagram’s built-in nametag?',
        answer:
          '2qrcode.com gives you true vector SVG exports, custom brand color gradients, CTA frames like "FOLLOW US", and your own business logo inside the center.',
      },
      {
        question: 'Does scanning open the Instagram app or the mobile web browser?',
        answer:
          'On devices with Instagram installed, iOS Universal Links and Android App Links open the native profile screen directly so visitors can tap Follow in one gesture.',
      },
      {
        question: 'What is the best place to display an Instagram QR in brick-and-mortar retail?',
        answer:
          'Checkout counters, unboxing thank-you cards, fitting room mirrors, and coffee cup sleeves with a bold "@handle" CTA frame.',
      },
    ],
  },
  whatsapp: {
    protocolStandard: 'WhatsApp Official wa.me Click-to-Chat URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode (URL-Encoded Text)',
    recommendedEc: 'Level M (15%) or Level H (30%)',
    minPrintSize: '25 × 25 mm (1.0 in) on Storefronts & Flyers',
    offlineCapable: false,
    offlineNote: 'Launches WhatsApp chat window directly with pre-filled welcome note.',
    supportedApps: 'WhatsApp Messenger, WhatsApp Business (iOS, Android, Desktop)',
    seoTitle: 'WhatsApp Direct Chat QR Code Generator (Pre-Filled Message & SVG) | 2qrcode.com',
    metaDescription:
      'Generate a free WhatsApp Click-to-Chat QR code with international phone number and custom pre-filled welcome text—no contact saving required.',
    technicalOverview:
      'Constructs a compliant https://wa.me/<digits>?text=<encoded> link so buyers scan and immediately start a conversation in WhatsApp or WhatsApp Business without saving your phone number.',
    extraFaqs: [
      {
        question: 'Do customers have to save my phone number to contacts first?',
        answer:
          'No—scanning a wa.me QR code opens a direct chat thread with your business immediately in WhatsApp or WhatsApp Business.',
      },
      {
        question: 'How should I format international phone numbers for WhatsApp QR codes?',
        answer:
          'Include your full country code (for example +14155552671 or +447700900077). Our generator automatically strips spaces, dashes, and parentheses.',
      },
      {
        question: 'Can I pre-fill a greeting like "Hi, I want a quote"?',
        answer:
          'Yes! Any message you type into the Pre-filled Welcome Message field appears ready in the customer’s WhatsApp input box so they only tap Send.',
      },
      {
        question: 'Does it work with both personal WhatsApp and WhatsApp Business?',
        answer:
          'Yes, official wa.me links route seamlessly to whichever WhatsApp application your business number is registered on.',
      },
    ],
  },
  facebook: {
    protocolStandard: 'Facebook Page / Group HTTPS Universal Link',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%) · Level H (30%) with Logo',
    minPrintSize: '25 × 25 mm (1.0 in)',
    offlineCapable: false,
    offlineNote: 'Routes directly to Facebook Page, Event, or Group when online.',
    supportedApps: 'Facebook iOS/Android App, Mobile & Desktop Browsers',
    seoTitle: 'Facebook Page & Group QR Code Generator (Free SVG/PNG) | 2qrcode.com',
    metaDescription:
      'Generate a permanent Facebook Page or Community Group QR code for storefronts, event flyers, and community bulletin boards.',
    technicalOverview:
      'Turns any Facebook Page, public group, or private group invite URL into a clean high-contrast static QR code built for neighborhood shops, clubs, and live events.',
    extraFaqs: [
      {
        question: 'Can I link to a private Facebook Group invite URL?',
        answer:
          'Yes! Copy the direct group URL or invite link from Facebook and paste it here; scanners go straight to the Join Group prompt.',
      },
      {
        question: 'Does the Facebook QR open inside the native Facebook mobile app?',
        answer:
          'Yes—modern iOS and Android devices intercept facebook.com universal links and jump straight into the Facebook app.',
      },
      {
        question: 'Will this QR code ever expire or show ads before opening my Page?',
        answer:
          'Never. 2qrcode.com encodes your direct Facebook URL statically with zero interstitial redirects or expiration timers.',
      },
      {
        question: 'Can I customize the frame text to encourage Likes or Group Joins?',
        answer:
          'Yes—use the Frame editor to change the text to "JOIN OUR GROUP" or "FOLLOW ON FB" and download print-ready SVG.',
      },
    ],
  },
  youtube: {
    protocolStandard: 'YouTube Universal Video / Channel Subscription URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) · Level H (30%) with Channel Logo',
    minPrintSize: '25 × 25 mm (1.0 in) on Product Boxes & Manuals',
    offlineCapable: false,
    offlineNote: 'Launches native YouTube video playback or subscribe prompt online.',
    supportedApps: 'YouTube iOS & Android App, YouTube Smart TV, Mobile Browsers',
    seoTitle: 'YouTube Video & Channel Subscribe QR Code Generator | 2qrcode.com',
    metaDescription:
      'Create a YouTube QR code for assembly tutorials, product unboxing videos, museum exhibits, and one-tap channel subscriptions.',
    technicalOverview:
      'Encodes YouTube watch URLs, Shorts, playlists, or channel links with optional ?sub_confirmation=1 parameter so product manuals and packaging drive instant video walkthroughs.',
    extraFaqs: [
      {
        question: 'How does the Prompt Subscription toggle work?',
        answer:
          'When linking a YouTube channel URL, enabling Prompt Subscription appends ?sub_confirmation=1 so desktop and web visitors see an immediate Subscribe confirmation dialog.',
      },
      {
        question: 'Are YouTube Shorts and Playlist URLs supported?',
        answer:
          'Yes—any valid youtube.com/watch, youtu.be, /shorts/, or /playlist link encodes cleanly and opens directly in the YouTube app.',
      },
      {
        question: 'What is the best use case for YouTube QR codes on physical goods?',
        answer:
          'Assembly instructions, recipe demonstrations, equipment safety briefings, and warranty setup tutorials inside product boxes.',
      },
      {
        question: 'Can I pair a "WATCH DEMO" frame with a 300 DPI export?',
        answer:
          'Yes—choose Bottom Bar or Badge frame in the studio, set text to "WATCH VIDEO", and export vector SVG for manual printing.',
      },
    ],
  },
  tiktok: {
    protocolStandard: 'TikTok Profile & Video HTTPS Universal Link',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level H (30%) for Brand Logo',
    minPrintSize: '25 × 25 mm (1.0 in)',
    offlineCapable: false,
    offlineNote: 'Opens TikTok creator profile or challenge clip directly online.',
    supportedApps: 'TikTok iOS & Android App, Mobile Browsers',
    seoTitle: 'TikTok Profile & Video QR Code Generator (Custom Branded SVG) | 2qrcode.com',
    metaDescription:
      'Generate custom TikTok profile QR codes for retail displays, cafe sleeves, live events, and creator merch with zero expiration.',
    technicalOverview:
      'Formats your TikTok username into https://www.tiktok.com/@username (or encodes a full clip URL), bridging real-world foot traffic directly to your short-form video feed.',
    extraFaqs: [
      {
        question: 'Should I include the @ symbol in the TikTok Username box?',
        answer:
          'You can type either format—our encoder ensures a single clean @ appears in the final tiktok.com/@handle link.',
      },
      {
        question: 'Can I link to a specific TikTok hashtag challenge or video instead?',
        answer:
          'Yes—if you paste a full https://www.tiktok.com/... URL, the generator preserves that exact destination link.',
      },
      {
        question: 'How do retail stores turn receipts and mirrors into TikTok growth?',
        answer:
          'Print branded TikTok QR stickers near aesthetic storefront photo walls or unboxing inserts inviting shoppers to tag your account.',
      },
      {
        question: 'Do TikTok QR codes expire if I stop using a paid service?',
        answer:
          'Not on 2qrcode.com—all generated QR codes are static, free forever, and point straight to TikTok.',
      },
    ],
  },
  twitter: {
    protocolStandard: 'X / Twitter Profile & Web Intent Compose URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode (URL-Encoded Intent)',
    recommendedEc: 'Level M (15%) or Level Q (25%)',
    minPrintSize: '25 × 25 mm (1.0 in) on Conference Badges & Slides',
    offlineCapable: false,
    offlineNote: 'Opens X profile or pre-populated post composer online.',
    supportedApps: 'X (Twitter) iOS/Android App, Web Browsers',
    seoTitle: 'X (Twitter) Profile & Pre-Filled Post QR Code Generator | 2qrcode.com',
    metaDescription:
      'Create X / Twitter QR codes for conference speakers, event hashtags, or one-tap pre-filled tweets with crisp vector SVG downloads.',
    technicalOverview:
      'Generates either a direct https://x.com/handle profile QR or an official x.com/intent/tweet?text=... composer QR that lets conference attendees post event hashtags in seconds.',
    extraFaqs: [
      {
        question: 'What happens if I fill in the Optional Prefilled Tweet Text box?',
        answer:
          'Scanning launches X with the compose dialog pre-populated with your hashtags and mention, while letting the user edit before tapping Post.',
      },
      {
        question: 'If I leave Prefilled Tweet Text blank, where does it go?',
        answer:
          'It generates a direct profile link (https://x.com/yourhandle) so followers can view your bio and tap Follow immediately.',
      },
      {
        question: 'Do emojis and hashtags work inside pre-filled X posts?',
        answer:
          'Yes! Our encoder safely percent-encodes UTF-8 characters, emojis, and #hashtags so every character transfers intact.',
      },
      {
        question: 'How large should a keynote slide QR code be?',
        answer:
          'Make slide QR codes at least 15–20% of slide height with crisp dark-on-light contrast so back-row audience members can scan effortlessly.',
      },
    ],
  },
  linkedin: {
    protocolStandard: 'LinkedIn Public Profile / Company Universal Link',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level H (30%) for Headshot/Brand Logo',
    minPrintSize: '22 × 22 mm (0.9 in) on Business Cards & Booth Banners',
    offlineCapable: false,
    offlineNote: 'Launches LinkedIn mobile app directly to profile or company page.',
    supportedApps: 'LinkedIn iOS & Android Native App, Browsers',
    seoTitle: 'LinkedIn Profile & Company Page QR Code Generator | 2qrcode.com',
    metaDescription:
      'Create a professional LinkedIn QR code for resumes, conference lanyards, and B2B booth signage with zero tracking or expiry.',
    technicalOverview:
      'Encodes your canonical linkedin.com/in/... or linkedin.com/company/... URL so B2B prospects, recruiters, and meetup contacts connect instantly in one camera scan.',
    extraFaqs: [
      {
        question: 'Why use a custom 2qrcode.com LinkedIn QR instead of the LinkedIn app code?',
        answer:
          'The native LinkedIn app code cannot be exported as scalable vector SVG, lacks brand colors/CTA frames, and cannot embed your firm logo cleanly.',
      },
      {
        question: 'Can I link a LinkedIn Company Page instead of a personal profile?',
        answer:
          'Yes—paste any https://www.linkedin.com/company/your-firm URL to drive booth visitors straight to company updates and open roles.',
      },
      {
        question: 'Will iOS and Android open the LinkedIn app automatically?',
        answer:
          'Yes, mobile OS universal links detect linkedin.com and open your profile directly inside the signed-in LinkedIn mobile app.',
      },
      {
        question: 'What frame copy converts best at trade shows?',
        answer:
          'Short executive prompts such as "CONNECT ON LINKEDIN" work exceptionally well on conference name badges and speaker slides.',
      },
    ],
  },
  telegram: {
    protocolStandard: 'Telegram Official t.me Deep-Link URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%) · Level H (30%) with Channel Badge',
    minPrintSize: '25 × 25 mm (1.0 in)',
    offlineCapable: false,
    offlineNote: 'Launches Telegram chat, group, bot, or channel immediately online.',
    supportedApps: 'Telegram iOS, Android, macOS, Windows, Web',
    seoTitle: 'Telegram Channel, Bot & Direct Chat QR Code Generator | 2qrcode.com',
    metaDescription:
      'Generate custom Telegram QR codes for public channels, private group invite links, support bots, or direct chats with SVG export.',
    technicalOverview:
      'Formats usernames, private invite hashes (+joinlink), or pre-filled messages into official https://t.me/... deep links supported natively across all Telegram desktop and mobile apps.',
    extraFaqs: [
      {
        question: 'Does this support private Telegram group invite links?',
        answer:
          'Yes—paste your complete https://t.me/+... private invite URL or enter a public username handle cleanly.',
      },
      {
        question: 'Can I link a Telegram customer support bot with ?text= parameters?',
        answer:
          'Yes! Entering a Prefilled Message adds ?text=... so users can send an immediate greeting or onboarding command to your bot or handle.',
      },
      {
        question: 'Does scanning open Telegram without prompting through extra browser tabs?',
        answer:
          'On mobile devices with Telegram installed, t.me URLs jump straight into the Telegram client.',
      },
      {
        question: 'Are there limits on how many subscribers can scan my channel QR?',
        answer:
          'Zero limits—static t.me QR codes generated here last permanently for unlimited subscribers.',
      },
    ],
  },
  discord: {
    protocolStandard: 'Discord Official Invite HTTPS URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '25 × 25 mm (1.0 in) on Event Posters & Packaging',
    offlineCapable: false,
    offlineNote: 'Opens Discord server invite modal in native app or browser.',
    supportedApps: 'Discord iOS, Android, Desktop, Web',
    seoTitle: 'Discord Server Invite QR Code Generator (Custom Branded SVG) | 2qrcode.com',
    metaDescription:
      'Build branded Discord server invite QR codes for gaming expos, campus clubs, SaaS communities, and creator merch—permanent & free.',
    technicalOverview:
      'Encodes official discord.gg or discord.com/invite URLs directly so physical event attendees, hackathon participants, and unboxing buyers join your server in two taps.',
    extraFaqs: [
      {
        question: 'How do I make sure my Discord QR code never stops working?',
        answer:
          'When generating the invite link inside Discord, set "Expire After" to Never and "Max Number of Uses" to No limit before pasting it here.',
      },
      {
        question: 'Can I put my community server icon inside the QR center?',
        answer:
          'Yes—upload a square server badge inside QR Studio with Level H error correction enabled.',
      },
      {
        question: 'Where should campus clubs or gaming booths place Discord QRs?',
        answer:
          'Poster corners, tabletop flyers, lanyard cards, and merch stickers at convention booths.',
      },
      {
        question: 'Does 2qrcode.com track who joins my Discord?',
        answer:
          'No—encoding is 100% private and local in your browser with zero analytics interception.',
      },
    ],
  },
  spotify: {
    protocolStandard: 'Spotify Open HTTPS Universal Deep-Link',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level H (30%) for Album Art / Icon Overlay',
    minPrintSize: '25 × 25 mm (1.0 in) on Sleeves & Table Cards',
    offlineCapable: false,
    offlineNote: 'Opens tracks, albums, artists, or playlists straight in Spotify app.',
    supportedApps: 'Spotify iOS, Android, Desktop, Web Player',
    seoTitle: 'Spotify Song, Album & Playlist QR Code Generator | 2qrcode.com',
    metaDescription:
      'Generate custom Spotify track and playlist QR codes for cafe playlists, vinyl sleeves, greeting cards, and live DJ booths.',
    technicalOverview:
      'Uses universal open.spotify.com QR encoding instead of proprietary Spotify-only bar waveforms, meaning EVERY smartphone camera on Earth can scan and play your track immediately.',
    extraFaqs: [
      {
        question: 'Why is a standard QR code better than Spotify’s proprietary soundwave code?',
        answer:
          'Spotify soundwave codes only work inside the Spotify app’s internal camera, whereas an open.spotify.com QR scans natively from any default iPhone or Android camera.',
      },
      {
        question: 'Can I link playlists, albums, podcast episodes, and single tracks?',
        answer:
          'Yes—any open.spotify.com share URL works seamlessly across playlists, albums, artists, and individual songs.',
      },
      {
        question: 'What makes a Spotify playlist QR popular for coffee shops and gyms?',
        answer:
          'Guests can scan a tabletop card reading "LISTEN TO TODAY’S CAFE MIX" to follow your curated playlist at home.',
      },
      {
        question: 'Can I match the QR gradient to my album cover palette?',
        answer:
          'Yes—customize foreground gradients, rounded modules, and eye colors inside the studio while preserving high contrast.',
      },
    ],
  },
  threads: {
    protocolStandard: 'Threads by Instagram HTTPS Universal Link',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%) or Level H (30%)',
    minPrintSize: '25 × 25 mm (1.0 in)',
    offlineCapable: false,
    offlineNote: 'Launches Threads profile directly when online.',
    supportedApps: 'Threads iOS & Android App, Web Browsers',
    seoTitle: 'Threads Profile QR Code Generator (Free Custom SVG/PNG) | 2qrcode.com',
    metaDescription:
      'Create a branded Threads by Instagram profile QR code for conference badges, retail signage, and creator cards in seconds.',
    technicalOverview:
      'Builds clean https://www.threads.net/@handle deep links directly in your browser so audiences follow your Threads feed instantly without searching.',
    extraFaqs: [
      {
        question: 'Should I include @ when typing my Threads handle?',
        answer:
          'Either way works—our generator formats a single clean @handle URL onto threads.net automatically.',
      },
      {
        question: 'Can I link directly to an individual Threads post instead of my profile?',
        answer:
          'Yes—paste the full threads.net post URL and our encoder will preserve the exact thread link.',
      },
      {
        question: 'Does this open the Threads mobile app natively?',
        answer:
          'Yes, smartphones with Threads installed open the profile directly inside the native Threads app.',
      },
      {
        question: 'Are custom colors and center logos supported for Threads QR codes?',
        answer:
          'Yes—customize gradients, corner eyes, frames, and high-res SVG exports directly in QR Studio.',
      },
    ],
  },
  vcard: {
    protocolStandard: 'IETF RFC 6350 / vCard 3.0 Text Matrix',
    encodingMode: 'ISO/IEC 18004 Multiline Byte Mode',
    recommendedEc: 'Level M (15%) for Compact Cards · Level Q/H on 35mm+ Print',
    minPrintSize: '30 × 30 mm (1.2 in) minimum due to structured contact fields',
    offlineCapable: true,
    offlineNote: '100% offline—imports name, phones, email, company, and address without internet.',
    supportedApps: 'Apple iOS Contacts, Google Contacts, Samsung Contacts, Outlook',
    seoTitle: 'vCard 3.0 Digital Business Card QR Code Generator (100% Offline) | 2qrcode.com',
    metaDescription:
      'Create a permanent offline vCard 3.0 business card QR code encoding name, title, mobile, work phone, email, website, and office address.',
    technicalOverview:
      'Embeds standard BEGIN:VCARD ... VERSION:3.0 ... END:VCARD contact fields straight inside the QR matrix so smartphones save your entire contact profile into their address book even in airplane mode or underground expo halls.',
    extraFaqs: [
      {
        question: 'Why does a vCard QR code look denser than a website link QR code?',
        answer:
          'A vCard embeds your entire contact record—name, job title, company, phones, email, website, and street address—inside the matrix so it works 100% offline. Leave unused fields blank to keep the grid cleaner.',
      },
      {
        question: 'What is the minimum safe print size for a vCard QR on a paper business card?',
        answer:
          'Print at least 28 × 28 mm (1.1 in) using crisp vector SVG, high foreground contrast, and Level M error correction (or 32 mm+ if using a center logo with Level H).',
      },
      {
        question: 'Does it work on both iPhone and Android without an app?',
        answer:
          'Yes! Both iOS Camera and Android Google Lens natively parse vCard 3.0 and offer a one-tap "Add to Contacts" sheet.',
      },
      {
        question: 'Can I generate hundreds of vCard QR codes for an entire sales team?',
        answer:
          'Yes—our Batch CSV QR Generator includes a dedicated vCard column-mapping template for one-click bulk team exports.',
      },
    ],
  },
  menu: {
    protocolStandard: 'Table-Tagged HTTPS Digital Menu URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) · Level H (30%) for Restaurant Crest',
    minPrintSize: '35 × 35 mm (1.4 in) on Table Tents & Plaques',
    offlineCapable: false,
    offlineNote: 'Loads live seasonal menus, daily specials, and allergen filters online.',
    supportedApps: 'iOS Camera, Google Lens, All Mobile Browsers & PDF Viewers',
    seoTitle: 'Restaurant Digital Menu QR Code Generator (Per-Table SVG) | 2qrcode.com',
    metaDescription:
      'Build permanent, never-expiring restaurant menu QR codes with optional table number tagging, branded frames, and 300 DPI print SVG files.',
    technicalOverview:
      'Encodes your live menu URL or PDF link with optional ?table= query tagging so cafes, bars, and hotels eliminate paper reprinting costs and update prices instantly online.',
    extraFaqs: [
      {
        question: 'How does the optional Table Number parameter help restaurants?',
        answer:
          'Adding a table number appends ?table=5 to your ordering web page, helping mobile POS and kitchen order systems know exactly which booth scanned.',
      },
      {
        question: 'Will our laminated table QR codes ever get held hostage by a subscription?',
        answer:
          'Never—2qrcode.com generates 100% static menu QR codes pointing directly to your own menu page or PDF with zero SaaS middlemen.',
      },
      {
        question: 'What print material lasts longest on sticky bar or patio tables?',
        answer:
          'Export our 300 DPI SVG into UV-matte acrylic plaques, anodized metal blocks, or matte-laminated tent cards to prevent overhead light glare.',
      },
      {
        question: 'Can I generate 50 unique table QR codes at once (Table 1 to Table 50)?',
        answer:
          'Yes—use Batch CSV mode to produce numbered table QR graphics in a single ZIP download.',
      },
    ],
  },
  coupon: {
    protocolStandard: 'Promo-Tagged Storefront HTTPS URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '25 × 25 mm (1.0 in) on Receipts & Unboxing Inserts',
    offlineCapable: false,
    offlineNote: 'Opens checkout or storefront URL pre-tagged with promo code.',
    supportedApps: 'Shopify, WooCommerce, Square, Stripe Checkout, All Browsers',
    seoTitle: 'Discount Coupon & Promo Code QR Code Generator | 2qrcode.com',
    metaDescription:
      'Create high-converting discount coupon QR codes with embedded promo codes for receipts, unboxing mailers, and flyers.',
    technicalOverview:
      'Automatically attaches ?discount=CODE to your storefront or landing page URL so physical unboxing inserts and point-of-sale receipts convert repeat buyers in one scan.',
    extraFaqs: [
      {
        question: 'Does ?discount= work automatically with Shopify or WooCommerce?',
        answer:
          'Shopify natively supports ?discount=CODE query URLs and WooCommerce plugins can read it seamlessly to auto-apply discounts at checkout.',
      },
      {
        question: 'Should I put the discount percentage in the QR frame text?',
        answer:
          'Yes! Framing your QR code with "SCAN FOR 20% OFF" dramatically increases scan conversion on unboxing inserts and receipts.',
      },
      {
        question: 'What resolution should I export for thermal POS receipt printers?',
        answer:
          'Export sharp monochrome PNG with pure black (#000000) dots on white (#FFFFFF) and follow our 203 DPI thermal printing guide.',
      },
      {
        question: 'Can I turn off gradients for receipt or coupon stamp printing?',
        answer:
          'Yes—toggle Gradient Fill off in the Color panel so crisp solid black ink prints cleanly on grayscale printers.',
      },
    ],
  },
  business: {
    protocolStandard: 'Company Hub HTTPS URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level H (30%) for Storefront Logo',
    minPrintSize: '30 × 30 mm (1.2 in) on Doors, Windows & Vans',
    offlineCapable: false,
    offlineNote: 'Connects storefront traffic directly to hours, booking, and contact hub.',
    supportedApps: 'iOS Camera, Google Lens, All Mobile Browsers',
    seoTitle: 'Business Profile Hub QR Code Generator (Storefronts & Vans) | 2qrcode.com',
    metaDescription:
      'Create a permanent Business Profile QR code for glass storefront doors, service vans, reception desks, and welcome packets.',
    technicalOverview:
      'Directs after-hours pedestrians and local buyers straight from your glass door or vehicle decal to your official website, opening hours, and appointment links.',
    extraFaqs: [
      {
        question: 'How big should a QR code decal be on a service van or shop window?',
        answer:
          'Using the 10:1 ratio, passersby scanning from 2–3 meters away need a decal roughly 200–300 mm wide in crisp vector SVG.',
      },
      {
        question: 'Why put a white Quiet Zone behind a window decal QR?',
        answer:
          'Transparent decals placed on tinted or dark-interior shop glass lose contrast unless backed by a solid opaque white vinyl square.',
      },
      {
        question: 'What should the CTA frame say on a closed storefront door?',
        answer:
          'Use "HOURS & BOOKING 24/7" or "SCAN FOR INFO" so evening pedestrians still convert when the shop is closed.',
      },
      {
        question: 'Will my storefront decal keep working years from now?',
        answer:
          'Yes—static direct-domain encoding ensures your decal scans reliably for the entire life of the vinyl sign.',
      },
    ],
  },
  reviews: {
    protocolStandard: 'Google Business Profile Direct Review Write Intent URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level H (30%) for Reception Plaques & Cards',
    minPrintSize: '30 × 30 mm (1.2 in) at Checkout Counters',
    offlineCapable: false,
    offlineNote: 'Opens Google’s 5-star review popup immediately when online.',
    supportedApps: 'Google Maps App, iOS Safari, Android Chrome',
    seoTitle: 'Google Reviews Direct Link QR Code Generator (5-Star Counter Cards) | 2qrcode.com',
    metaDescription:
      'Turn your Google "Ask for Reviews" link into a branded counter QR plaque so happy customers leave 5-star Google reviews in 10 seconds.',
    technicalOverview:
      'Encodes your official g.page/r/.../review direct write-review link so satisfied diners, dental patients, and repair clients bypass manual search steps and land straight on the 5-star review composer.',
    extraFaqs: [
      {
        question: 'Where do I copy my official Google review link?',
        answer:
          'Search your business in Google Maps while signed into your Business Profile owner account, click "Ask for reviews", and copy the g.page/r/... link.',
      },
      {
        question: 'How many extra reviews do businesses typically earn with a counter QR?',
        answer:
          'Asking verbally while handing over a check or receipt paired with a "RATE US ON GOOGLE" stand often doubles or triples monthly review velocity.',
      },
      {
        question: 'Does this open inside the Google Maps app or mobile web?',
        answer:
          'Both work seamlessly; signed-in Android and iOS users land immediately on the star rating and comment modal.',
      },
      {
        question: 'Can I print this on technician leave-behind magnets or invoices?',
        answer:
          'Yes—export crisp SVG at 300 DPI equivalent so technicians and delivery drivers gather verified reviews right at completion.',
      },
    ],
  },
  sku: {
    protocolStandard: 'Warehouse Inventory SKU / GS1-Compatible Lookup URI or Tag',
    encodingMode: 'ISO/IEC 18004 Alphanumeric / Byte Mode',
    recommendedEc: 'Level Q (25%) for Warehouse Scuff Resilience',
    minPrintSize: '20 × 20 mm (0.8 in) on Bin Labels & Cartons',
    offlineCapable: true,
    offlineNote: 'Can encode pure SKU strings offline OR full ERP lookup URLs.',
    supportedApps: 'Honeywell/Zebra 2D Scanners, iOS/Android ERP Apps, GS1 Parsers',
    seoTitle: 'Product SKU & Warehouse Inventory QR Code Generator | 2qrcode.com',
    metaDescription:
      'Generate industrial-grade Product SKU and batch lot QR codes for warehouse shelves, equipment tags, and ERP asset tracking.',
    technicalOverview:
      'Encodes either an ERP web lookup URL (?sku=...) or an offline structured SKU:...|BATCH:... asset identifier with high error correction built to withstand warehouse dust and abrasion.',
    extraFaqs: [
      {
        question: 'Should I use a Lookup URL or raw offline SKU text?',
        answer:
          'Leave Lookup Base URL blank if handheld warehouse scanners expect raw SKU/batch text; enter your ERP web URL if staff scan with smartphones to open live stock cards.',
      },
      {
        question: 'Which Error Correction level survives cardboard scuffs best?',
        answer:
          'Set Error Correction to Level Q (25%) or Level H (30%) in the customizer so bins remain readable even with corner abrasions or tape seams.',
      },
      {
        question: 'Can I print thousands of sequential SKUs from a spreadsheet?',
        answer:
          'Yes—open our Batch CSV QR Generator, upload your SKU CSV column, and download labeled SVG/PNG files in one ZIP archive.',
      },
      {
        question: 'Are dot styles or classic square pixels better for 2D laser/optical warehouse scanners?',
        answer:
          'Use classic Square dots with pure black-on-white contrast for maximum speed across legacy industrial barcode imagers.',
      },
    ],
  },
  realestate: {
    protocolStandard: 'MLS Property Tour HTTPS URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level H (30%) for Outdoor Weather Resistance',
    minPrintSize: '120 × 120 mm (4.7 in) on Curbside Yard Signs',
    offlineCapable: false,
    offlineNote: 'Opens virtual Matterport tours, floor plans, and agent contact sheets online.',
    supportedApps: 'iOS Camera, Google Lens, Zillow/Realtor/IDX Portals',
    seoTitle: 'Real Estate Property Yard Sign QR Code Generator | 2qrcode.com',
    metaDescription:
      'Create high-contrast real estate yard sign and brochure QR codes linking straight to video walkthroughs, floor plans, and listing sheets.',
    technicalOverview:
      'Built for outdoor curb appeal: pairs listing tour URLs with high-contrast SVG vectors that scale flawlessly onto 24-inch corrugated yard riders and brochure boxes.',
    extraFaqs: [
      {
        question: 'How big should a QR code be on a roadside real estate sign?',
        answer:
          'For sidewalk scanning at 1.5–2 meters, print 150–200 mm (6–8 inches) wide. For car passengers scanning from the curb at 4 meters, scale to 350–400 mm in SVG.',
      },
      {
        question: 'Why export vector SVG for yard sign printers?',
        answer:
          'Sign shops scale SVG mathematically to any board dimension with razor-sharp edges and zero raster pixelation.',
      },
      {
        question: 'Should we use rounded fancy dots or square modules outdoors?',
        answer:
          'Classic bold dark square modules on an opaque white plaque offer the strongest glare rejection under bright afternoon sunlight.',
      },
      {
        question: 'Can I reuse my yard rider QR across future listings?',
        answer:
          'Yes—if you encode a permanent listing hub slug on your brokerage site (like /sign-4), you can redirect that slug to each new house without reprinting the metal sign.',
      },
    ],
  },
  booking: {
    protocolStandard: 'Online Scheduling & Booking HTTPS URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '25 × 25 mm (1.0 in) on Appointment Cards & Windows',
    offlineCapable: false,
    offlineNote: 'Opens live calendar slots on mobile browsers.',
    supportedApps: 'Calendly, Square Appointments, Fresha, Acuity, Booksy',
    seoTitle: 'Appointment Booking QR Code Generator (Salons, Clinics & Pros) | 2qrcode.com',
    metaDescription:
      'Generate custom appointment booking QR codes for hair salons, clinics, auto shops, and tutors so clients book their next visit in seconds.',
    technicalOverview:
      'Links appointment reminder cards, front-desk signage, and shop windows directly into your live booking software so clients lock in follow-ups without calling.',
    extraFaqs: [
      {
        question: 'Which booking platforms work with this QR code generator?',
        answer:
          'Every browser-based scheduler works seamlessly, including Fresha, Vagaro, Square, Booksy, Calendly, Acuity, and JaneApp.',
      },
      {
        question: 'Where should salons and clinics place booking QR codes?',
        answer:
          'At styling stations, checkout mirrors, window hours decals, and take-home appointment reminder cards.',
      },
      {
        question: 'What CTA frame wording drives rebookings best?',
        answer:
          'Clear action phrases such as "BOOK NEXT VISIT" or "SCHEDULE NOW" outperform generic labels.',
      },
      {
        question: 'Is there any monthly booking fee or scan charge?',
        answer:
          'None—2qrcode.com provides static SVG and PNG booking codes completely free forever.',
      },
    ],
  },
  job: {
    protocolStandard: 'Careers & Application Portal HTTPS URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '45 × 45 mm (1.8 in) on Storefront "Now Hiring" Posters',
    offlineCapable: false,
    offlineNote: 'Takes passersby straight to your mobile job application form.',
    supportedApps: 'Indeed, Greenhouse, Lever, Workday, Custom Careers Pages',
    seoTitle: 'Job Posting & "Now Hiring" Window Poster QR Code Generator | 2qrcode.com',
    metaDescription:
      'Turn storefronts, career fair banners, and fleet trucks into 24/7 recruiting stations with free custom Job Posting QR codes.',
    technicalOverview:
      'Eliminates paper applications by linking storefront window signs and career booth banners straight to your online mobile job listing.',
    extraFaqs: [
      {
        question: 'What size should a "We Are Hiring" storefront window QR be?',
        answer:
          'For pedestrians standing 1–1.5 meters from your glass window, print at least 100–150 mm wide with a white opaque background and "SCAN TO APPLY" frame.',
      },
      {
        question: 'Can one QR link to all open roles at a single branch?',
        answer:
          'Yes—paste your filtered branch careers URL so applicants see every active opening at that location.',
      },
      {
        question: 'Can HR teams print custom company colors and logos on booth banners?',
        answer:
          'Yes! Customize foreground ink, add your company logo at Level H, and export vector SVG for large-format pull-up banners.',
      },
      {
        question: 'Do job QR codes expire after a 30-day hiring sprint?',
        answer:
          'No—static QR codes never expire, so reusable "Now Hiring" acrylic signs can stay in storage between hiring seasons.',
      },
    ],
  },
  email: {
    protocolStandard: 'IETF RFC 6068 mailto: URI Scheme',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode (URL-Encoded Subject/Body)',
    recommendedEc: 'Level M (15%) or Level Q (25%)',
    minPrintSize: '25 × 25 mm (1.0 in)',
    offlineCapable: true,
    offlineNote: '100% offline draft trigger—pre-fills recipient, subject, and body inside Mail apps.',
    supportedApps: 'Apple Mail, Gmail, Microsoft Outlook, Proton Mail, Thunderbird',
    seoTitle: 'Direct Email (mailto:) Pre-Filled QR Code Generator | 2qrcode.com',
    metaDescription:
      'Generate a static mailto QR code that opens a pre-addressed email draft with custom subject line and message template on scan.',
    technicalOverview:
      'Encodes RFC 6068 mailto:address?subject=...&body=... syntax so customers requesting warranty support, quotes, or RSVPs never misspell your email address.',
    extraFaqs: [
      {
        question: 'Does scanning send the email automatically without confirmation?',
        answer:
          'No—it opens the user’s native email app (Apple Mail, Gmail, or Outlook) with To, Subject, and Body pre-filled so they can add details and tap Send.',
      },
      {
        question: 'Why pre-fill the Subject line for customer support QR codes?',
        answer:
          'Pre-filling structured subjects like "[Warranty Claim]" lets your support inbox automatically route and tag incoming emails.',
      },
      {
        question: 'Are spaces and special characters safely handled?',
        answer:
          'Yes—our encoder uses standard RFC 6068 percent encoding (encodeURIComponent) so spaces, punctuation, and line breaks format cleanly.',
      },
      {
        question: 'Does a mailto QR work without any website or hosting?',
        answer:
          'Yes! It requires zero web server and works purely via the device’s installed email application.',
      },
    ],
  },
  sms: {
    protocolStandard: 'IETF RFC 5724 / Universal SMSTO: URI',
    encodingMode: 'ISO/IEC 18004 Alphanumeric / Byte Mode',
    recommendedEc: 'Level M (15%) or Level Q (25%)',
    minPrintSize: '25 × 25 mm (1.0 in)',
    offlineCapable: true,
    offlineNote: 'Triggers native SMS Messages composer without cellular data or Wi-Fi.',
    supportedApps: 'Apple Messages (iOS), Google Messages (Android), Samsung Messages',
    seoTitle: 'SMS Text Message Pre-Filled QR Code Generator | 2qrcode.com',
    metaDescription:
      'Create a static SMS QR code that pre-fills your business phone number and keyword message in iPhone Messages and Android SMS.',
    technicalOverview:
      'Generates standard smsto:<phone>:<message> intents supported across both iOS and Android SMS apps—ideal for VIP text opt-ins, curb pickup notifications, and contests.',
    extraFaqs: [
      {
        question: 'Does scanning immediately send the text message silently?',
        answer:
          'No—for security, iOS and Android open the native Messages screen with your phone number and message ready so the user taps Send.',
      },
      {
        question: 'Does SMS QR require internet data inside concrete basements or stadiums?',
        answer:
          'No mobile data or Wi-Fi is needed—the camera reads the SMS URI locally and works over standard cellular SMS signal.',
      },
      {
        question: 'Should I include the country code in the phone number?',
        answer:
          'Yes, especially for international visitors (for example +15550192834).',
      },
      {
        question: 'What industries benefit most from pre-filled SMS QR codes?',
        answer:
          'Curbside pickup spots ("I am in Bay 3"), SMS VIP coupon clubs, and radio/event giveaways.',
      },
    ],
  },
  phone: {
    protocolStandard: 'IETF RFC 3966 tel: URI Scheme',
    encodingMode: 'ISO/IEC 18004 Compact Byte Mode',
    recommendedEc: 'Level M (15%) · High Contrast Print',
    minPrintSize: '20 × 20 mm (0.8 in)',
    offlineCapable: true,
    offlineNote: '100% offline phone dial trigger—works with zero mobile internet.',
    supportedApps: 'iOS Phone Dialer, Android Phone App, VoIP Handlers',
    seoTitle: 'One-Tap Phone Call (tel:) QR Code Generator | 2qrcode.com',
    metaDescription:
      'Generate a permanent tel: QR code for service vans, emergency stickers, clinic doors, and business cards with instant call prompting.',
    technicalOverview:
      'Encodes compact RFC 3966 tel:+number syntax into ultra-clean, low-density QR squares that scan reliably from across yards on fleet trucks, elevator panels, and medical alerts.',
    extraFaqs: [
      {
        question: 'Does scanning place the phone call automatically without asking?',
        answer:
          'Modern iOS and Android devices pop up a clean confirmation button ("Call +1...") to protect users from accidental dialing.',
      },
      {
        question: 'Why are tel: QR codes so compact and easy to scan from far away?',
        answer:
          'A short tel:+15550192834 string fits in a small 21×21 module QR grid, yielding big crisp squares ideal for vehicle decals and roadside plaques.',
      },
      {
        question: 'Can customers call even if they have zero cellular data plan?',
        answer:
          'Yes! Decoding tel: requires zero internet access and initiates a standard voice call.',
      },
      {
        question: 'Should I include spaces or brackets inside the phone field?',
        answer:
          'You can type them naturally—our encoder automatically cleans punctuation into strict +digits tel: format.',
      },
    ],
  },
  facetime: {
    protocolStandard: 'Apple FaceTime facetime: / facetime-audio: URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%) or Level Q (25%)',
    minPrintSize: '25 × 25 mm (1.0 in)',
    offlineCapable: false,
    offlineNote: 'Initiates Apple FaceTime Video or Audio call across iPhone, iPad, and Mac.',
    supportedApps: 'Apple FaceTime (iOS, iPadOS, macOS)',
    seoTitle: 'FaceTime Video & Audio Call QR Generator | 2qrcode.com',
    metaDescription:
      'Create free Apple FaceTime video or audio call QR codes from an Apple ID email or phone number with instant SVG export and zero signup.',
    technicalOverview:
      'Outputs native facetime: or facetime-audio: scheme links designed for concierge iPad kiosks, senior accessibility cards, and Apple ecosystem support desks.',
    extraFaqs: [
      {
        question: 'Can I choose between Video and FaceTime Audio-only calls?',
        answer:
          'Yes—use the Call Format dropdown to output either facetime: (video) or facetime-audio: (voice).',
      },
      {
        question: 'Does FaceTime QR work with both phone numbers and Apple ID emails?',
        answer:
          'Yes—enter either your registered Apple ID email address or mobile number cleanly.',
      },
      {
        question: 'Will Android users be able to initiate a call from this QR?',
        answer:
          'Native facetime: URIs require an Apple device (iPhone, iPad, Mac); for cross-platform video support, pair with Zoom, Meet, or FaceTime web join links.',
      },
      {
        question: 'Is this great for senior accessibility stickers next to a home phone or iPad?',
        answer:
          'Yes—printing large photo cards with a "CALL FAMILY" FaceTime QR lets loved ones connect in a single camera tap.',
      },
    ],
  },
  skype: {
    protocolStandard: 'Skype Official URI Scheme (skype:handle?call|chat)',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%)',
    minPrintSize: '25 × 25 mm (1.0 in)',
    offlineCapable: false,
    offlineNote: 'Launches Skype chat or voice/video call intent online.',
    supportedApps: 'Skype Mobile & Desktop Clients',
    seoTitle: 'Skype Call & Direct Chat QR Code Generator | 2qrcode.com',
    metaDescription:
      'Generate a direct skype: URI QR code for international support lines, tutoring cards, and B2B consulting desks.',
    technicalOverview:
      'Formats Skype usernames into standardized skype:username?call or skype:username?chat commands for rapid cross-border communication.',
    extraFaqs: [
      {
        question: 'Can I choose whether scanning opens Skype Chat or immediately starts a Call?',
        answer:
          'Yes—select either "Open Chat Window" or "Initiate Direct Call" from the Action selector.',
      },
      {
        question: 'Are Skype QR codes free to print on international brochures?',
        answer:
          'Yes, 100% free with vector SVG export and zero scan limits.',
      },
      {
        question: 'Does the scanner need the Skype app installed?',
        answer:
          'Yes, skype: protocol links invoke the installed Skype desktop or mobile client directly.',
      },
      {
        question: 'Where do businesses still rely heavily on Skype QR links?',
        answer:
          'International trade directories, remote tutoring cards, and maritime or global consulting desks.',
      },
    ],
  },
  viber: {
    protocolStandard: 'Viber Chat / Call Deep-Link URI (viber://chat)',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%) or Level Q (25%)',
    minPrintSize: '25 × 25 mm (1.0 in)',
    offlineCapable: false,
    offlineNote: 'Opens direct Viber chat thread online.',
    supportedApps: 'Rakuten Viber iOS, Android & Desktop',
    seoTitle: 'Viber Direct Chat QR Code Generator (Free Custom SVG) | 2qrcode.com',
    metaDescription:
      'Create a custom Viber direct chat QR code using your international phone number for regional retail, courier, and hospitality support.',
    technicalOverview:
      'Constructs clean viber://chat?number=%2B... URIs tailored for Eastern European, Balkan, and Southeast Asian commerce where Viber leads customer messaging.',
    extraFaqs: [
      {
        question: 'How do I format the Viber phone number correctly?',
        answer:
          'Include your full country code (e.g., +380501234567). Our generator safely URL-encodes the plus sign as %2B per Viber URI specs.',
      },
      {
        question: 'Does the customer need my Viber number saved in their phonebook?',
        answer:
          'No—the deep link opens a direct chat thread inside Rakuten Viber immediately.',
      },
      {
        question: 'Can I print a custom Viber purple or gold frame around the QR?',
        answer:
          'Yes—customize foreground color, frame color, and "MESSAGE ON VIBER" callout inside QR Studio.',
      },
      {
        question: 'Are generated Viber QR codes permanent?',
        answer:
          'Yes, static encoding means the code stays active forever without subscription fees.',
      },
    ],
  },
  mecard: {
    protocolStandard: 'NTT DoCoMo MECARD Compact Contact Standard',
    encodingMode: 'ISO/IEC 18004 Compact Delimited Byte Mode',
    recommendedEc: 'Level M (15%)',
    minPrintSize: '20 × 20 mm (0.8 in) on Tiny Stamps & Badges',
    offlineCapable: true,
    offlineNote: '100% offline contact import—uses up to 40% fewer modules than vCard 3.0.',
    supportedApps: 'iOS Camera, Android Camera, Google Contacts, Apple Contacts',
    seoTitle: 'MeCard Compact Contact QR Code Generator (Ultra-Dense Mini Print) | 2qrcode.com',
    metaDescription:
      'Generate ultra-compact MECARD contact QR codes that fit comfortably on narrow badges, rubber stamps, and miniature cards—100% offline.',
    technicalOverview:
      'Uses the ultra-lean MECARD:N:...;TEL:...;EMAIL:...;; syntax instead of verbose vCard headers, shrinking QR square density by up to 40% for crisp printing under 22 mm.',
    extraFaqs: [
      {
        question: 'When should I choose MeCard instead of vCard 3.0?',
        answer:
          'Choose MeCard whenever printing space is very tight (under 25 mm, rubber stamps, or laser-engraved metal cards) where a full vCard looks overly crowded.',
      },
      {
        question: 'Does MeCard work offline on both iPhone and Android?',
        answer:
          'Yes! Both iOS and Android natively decode MECARD strings offline and open the Add Contact prompt.',
      },
      {
        question: 'What fields does MeCard support compared to vCard?',
        answer:
          'MeCard cleanly handles Full Name, Phone, Email, Website URL, and a short Memo/Title note with minimal overhead.',
      },
      {
        question: 'Why does leaving Memo empty make the code even easier to scan?',
        answer:
          'Fewer total characters keep the QR version smaller so each black dot prints larger and sharper on matte card stock.',
      },
    ],
  },
  pdf: {
    protocolStandard: 'Direct PDF HTTPS Resource URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '25 × 25 mm (1.0 in) on Manuals & Packaging',
    offlineCapable: false,
    offlineNote: 'Streams or downloads PDF whitepapers, safety sheets, and menus online.',
    supportedApps: 'iOS Safari PDF Viewer, Android Chrome/Drive PDF, Adobe Acrobat',
    seoTitle: 'PDF Document to QR Code Generator (Manuals, Menus & SDS) | 2qrcode.com',
    metaDescription:
      'Convert any hosted PDF URL (Google Drive, S3, website manual, safety datasheet) into a branded, permanent QR code with SVG/PNG export.',
    technicalOverview:
      'Points packaging, equipment labels, and trade brochures straight to mobile-readable PDF datasheets, user manuals, allergen charts, and whitepapers with zero page-view fees.',
    extraFaqs: [
      {
        question: 'Does a PDF QR code work with Google Drive or Dropbox PDF links?',
        answer:
          'Yes—make sure sharing permissions on Google Drive or Dropbox are set to "Anyone with the link can view" before copying the URL.',
      },
      {
        question: 'Can I replace the PDF file later without reprinting boxes?',
        answer:
          'Yes—if you host the PDF at a static filename on your own website (like /manual-v1.pdf) and overwrite that file in-place, every printed box opens the updated PDF.',
      },
      {
        question: 'Why export vector SVG when placing a PDF QR on product packaging?',
        answer:
          'Packaging designers drop SVG cleanly into Illustrator or InDesign at exact die-line dimensions with zero compression blur.',
      },
      {
        question: 'What CTA text works well on appliance or tool safety labels?',
        answer:
          'Short authoritative labels like "USER MANUAL PDF" or "SAFETY SHEET" guide technicians straight to compliance docs.',
      },
    ],
  },
  mp3: {
    protocolStandard: 'HTTPS Audio / MP3 Stream URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '25 × 25 mm (1.0 in) on Plaques & Trail Signs',
    offlineCapable: false,
    offlineNote: 'Streams audio tours, tracks, and voice notes directly in browser.',
    supportedApps: 'iOS Safari Audio Player, Android Chrome Media Player, SoundCloud',
    seoTitle: 'Audio & MP3 Guide QR Code Generator (Museums, Books & Art) | 2qrcode.com',
    metaDescription:
      'Build custom MP3 audio stream QR codes for museum exhibits, botanical trails, greeting cards, and interactive children’s books.',
    technicalOverview:
      'Connects physical plaques, book pages, and art installations straight to hosted MP3 recordings or streaming audio players for instant narrated storytelling.',
    extraFaqs: [
      {
        question: 'Do visitors need to install a museum app to hear the MP3 track?',
        answer:
          'No—linking directly to an HTTPS .mp3 URL or clean HTML audio page plays straight inside iOS Safari or Android Chrome.',
      },
      {
        question: 'Can we use this on outdoor botanical garden or hiking trail markers?',
        answer:
          'Yes—export SVG, print onto UV-resistant aluminum plaques at 40 × 40 mm+, and set Level H error correction to tolerate outdoor weathering.',
      },
      {
        question: 'Are SoundCloud or Dropbox audio links supported?',
        answer:
          'Yes—any public HTTPS audio URL works reliably.',
      },
      {
        question: 'Can I batch-generate 30 museum exhibit audio codes from a CSV?',
        answer:
          'Yes—switch to our Batch CSV workspace to generate labeled plaques for an entire gallery exhibition in seconds.',
      },
    ],
  },
  video: {
    protocolStandard: 'HTTPS Video Stream URI (Vimeo / Drive / Cloud MP4)',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) · Level H (30%) with Play Icon',
    minPrintSize: '25 × 25 mm (1.0 in)',
    offlineCapable: false,
    offlineNote: 'Launches video playback directly on mobile smartphones.',
    supportedApps: 'Vimeo, Wistia, Google Drive Video, Safari/Chrome HTML5 Player',
    seoTitle: 'Video Stream QR Code Generator (Vimeo, Drive & Unboxing) | 2qrcode.com',
    metaDescription:
      'Create branded video QR codes for Vimeo showcases, product unboxing clips, wedding messages, and real estate walkthroughs.',
    technicalOverview:
      'Routes physical gift inserts, showroom placards, and industrial parts tags directly to ad-free hosted video tutorials on Vimeo, Wistia, cloud MP4, or Google Drive.',
    extraFaqs: [
      {
        question: 'When should I use Vimeo/Wistia instead of YouTube for product QR videos?',
        answer:
          'Luxury brands and B2B manufacturers prefer Vimeo or direct MP4 players so competitors’ recommended videos never appear after playback ends.',
      },
      {
        question: 'What frame text invites customers to scan a video card?',
        answer:
          'Short prompts like "WATCH STORY" or "HOW IT WORKS" clearly signal video playback before scanning.',
      },
      {
        question: 'Does 2qrcode.com host or compress my video?',
        answer:
          'No—we encode your own private or public video link statically with zero bandwidth caps or watermarks.',
      },
      {
        question: 'Will portrait 9:16 Reels or landscape 16:9 videos both play cleanly?',
        answer:
          'Yes—mobile players adapt automatically to your hosted video’s native aspect ratio.',
      },
    ],
  },
  images: {
    protocolStandard: 'HTTPS Cloud Photo Album URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '25 × 25 mm (1.0 in) on Event Table Cards',
    offlineCapable: false,
    offlineNote: 'Opens shared photo galleries or upload drops online.',
    supportedApps: 'Google Photos, iCloud Shared Albums, Pixieset, SmugMug, Dropbox',
    seoTitle: 'Photo Gallery & Shared Wedding Album QR Code Generator | 2qrcode.com',
    metaDescription:
      'Create elegant photo album QR codes for weddings, real estate lookbooks, and portfolio shows using Google Photos, iCloud, or Pixieset.',
    technicalOverview:
      'Gives wedding guests, event attendees, and product buyers instant one-scan access to shared high-resolution photo albums and collaborative camera-roll upload folders.',
    extraFaqs: [
      {
        question: 'Does this work with shared Google Photos or iCloud Albums for wedding guests?',
        answer:
          'Yes! Set your Google Photos or iCloud Shared Album to allow link access (and optional photo uploads) before pasting the share link.',
      },
      {
        question: 'Can we match the QR colors to wedding stationery or gold foil themes?',
        answer:
          'Yes—our Champagne & Burnished Gold studio palette lets you tune warm espresso/bronze modules and clean off-white backgrounds that print beautifully on ivory stock.',
      },
      {
        question: 'What is the ideal size on reception dinner place cards?',
        answer:
          '25 × 25 mm to 35 × 35 mm scans effortlessly under warm ambient candlelight when foreground-to-paper contrast stays strong.',
      },
      {
        question: 'Are guest upload scans ever capped?',
        answer:
          'Never—static codes allow unlimited scans from every guest at your event.',
      },
    ],
  },
  presentation: {
    protocolStandard: 'HTTPS Slide / Pitch Deck URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%) · High Contrast Projector Ready',
    minPrintSize: '150+ mm projected / 25 mm on handouts',
    offlineCapable: false,
    offlineNote: 'Opens live investor decks or conference slides on audience devices.',
    supportedApps: 'Google Slides, Canva, Pitch, Figma, DocSend, Keynote Web',
    seoTitle: 'Slide & Pitch Deck QR Code Generator (Keynotes & Conferences) | 2qrcode.com',
    metaDescription:
      'Generate crisp slide deck QR codes for the final slide of conferences, investor pitches, and university lectures with SVG download.',
    technicalOverview:
      'Lets keynote speakers and founders place a high-contrast download QR right on their closing Q&A slide so the entire room captures the deck in seconds.',
    extraFaqs: [
      {
        question: 'How large should a QR code be on a conference projector slide?',
        answer:
          'Follow the 10:1 distance rule: if the back row is 12 meters away, keep the projected QR square at least 1.2 meters tall on the screen (roughly 25–30% of slide height).',
      },
      {
        question: 'Which slide platforms work seamlessly on mobile browsers?',
        answer:
          'Google Slides, Pitch, Canva, DocSend, and PDF downloads hosted on your own website all open rapidly on iOS and Android.',
      },
      {
        question: 'Should I use inverted dark-mode slides with a QR code?',
        answer:
          'If your slide deck has a dark background, ALWAYS keep a crisp white Quiet Zone border around a dark-dot QR code—never invert white dots on dark black without testing legacy Android cameras.',
      },
      {
        question: 'Can I paste the exported SVG straight into Keynote, PowerPoint, or Figma?',
        answer:
          'Yes—SVG imports cleanly into Figma, Illustrator, Canva, and modern PowerPoint/Keynote at infinite sharpness.',
      },
    ],
  },
  ebook: {
    protocolStandard: 'HTTPS eBook / EPUB / Kindle Sample URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '22 × 22 mm (0.9 in) on Bookmarks & Back Covers',
    offlineCapable: false,
    offlineNote: 'Opens EPUB downloads, Amazon Kindle previews, or audiobook bonuses online.',
    supportedApps: 'Apple Books, Kindle Store, Gumroad, Payhip, Web EPUB Viewers',
    seoTitle: 'eBook & Digital Reader QR Code Generator (Authors & Bookstores) | 2qrcode.com',
    metaDescription:
      'Create custom eBook QR codes for book jacket flaps, bookstore bookmarks, author signing tables, and bonus chapter downloads.',
    technicalOverview:
      'Links print books, library shelf talkers, and bookmarks straight to Kindle samples, Gumroad digital editions, or EPUB bonus chapters.',
    extraFaqs: [
      {
        question: 'Where do authors typically print eBook QR codes?',
        answer:
          'Inside the final page ("Scan for bonus epilogue"), on die-cut bookstore bookmarks, and on convention signing banners.',
      },
      {
        question: 'Does this support Amazon Kindle, Apple Books, and Gumroad links?',
        answer:
          'Yes—any public HTTPS store or direct EPUB download link encodes cleanly.',
      },
      {
        question: 'How small can I print a QR code on a narrow bookmark?',
        answer:
          '22 × 22 mm with 4 mm of blank margin on all sides fits standard 50 mm wide bookmarks easily.',
      },
      {
        question: 'Should authors use matte or glossy cardstock for QR bookmarks?',
        answer:
          'Matte or satin finish scans faster under bookstore overhead LEDs than high-gloss UV coatings.',
      },
    ],
  },
  event: {
    protocolStandard: 'IETF RFC 5545 iCalendar (BEGIN:VEVENT) Offline Matrix',
    encodingMode: 'ISO/IEC 18004 Multiline Structured Byte Mode',
    recommendedEc: 'Level M (15%) for Clean Poster & Badge Scanning',
    minPrintSize: '30 × 30 mm (1.2 in) on Invitations & Posters',
    offlineCapable: true,
    offlineNote: '100% offline calendar import—saves event date, time, venue, and notes with zero internet.',
    supportedApps: 'Apple Calendar, Google Calendar, Microsoft Outlook, Samsung Calendar',
    seoTitle: 'Calendar Event (iCal VEVENT) QR Code Generator (100% Offline) | 2qrcode.com',
    metaDescription:
      'Generate an offline iCalendar (VEVENT) QR code so guests add weddings, webinars, or conference sessions straight to Apple and Google Calendar.',
    technicalOverview:
      'Writes standard RFC 5545 BEGIN:VEVENT...DTSTART...SUMMARY...LOCATION...END:VEVENT blocks directly into the QR code so attendees save dates to their calendars in one tap even offline.',
    extraFaqs: [
      {
        question: 'How does the date format work across Google Calendar and Apple iPhone?',
        answer:
          'Our encoder converts your selected date/time picker values straight into strict RFC 5545 YYYYMMDDTHHMMSS timestamps accepted universally by iOS and Android calendars.',
      },
      {
        question: 'Does a Calendar Event QR code need an internet connection to save?',
        answer:
          'No! Because the event title, start/end timestamps, location, and description live inside the QR pattern itself, saving to Calendar works 100% offline.',
      },
      {
        question: 'Should I keep the description concise on small invitations?',
        answer:
          'Yes—under 100 characters keeps the QR square density crisp so physical invitations under 30 mm focus rapidly.',
      },
      {
        question: 'Can we use this for multi-session summit badges or wedding Save-the-Dates?',
        answer:
          'Yes—it is one of the highest-utility offline QR formats for Save-the-Date cards, workshops, and keynote flyers.',
      },
    ],
  },
  zoom: {
    protocolStandard: 'Zoom Universal Meeting Join URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%) or Level Q (25%)',
    minPrintSize: '25 × 25 mm (1.0 in) on Conference Room Placards',
    offlineCapable: false,
    offlineNote: 'Launches Zoom mobile or desktop meeting room directly online.',
    supportedApps: 'Zoom Workplace iOS, Android, macOS, Windows',
    seoTitle: 'Zoom Meeting One-Scan Join QR Code Generator | 2qrcode.com',
    metaDescription:
      'Create a Zoom meeting quick-join QR code for hybrid classrooms, boardroom wall plaques, and printed webinar handouts.',
    technicalOverview:
      'Encodes Personal Meeting Room or scheduled zoom.us/j/... invite URLs so hybrid participants join from their phones without typing 11-digit meeting IDs.',
    extraFaqs: [
      {
        question: 'Can I paste a Zoom invite link that already includes the encrypted ?pwd= token?',
        answer:
          'Yes! Paste your complete "Copy Invite Link" string from Zoom and both the Meeting ID and encoded passcode are preserved intact.',
      },
      {
        question: 'What happens if I only enter the numeric Meeting ID?',
        answer:
          'Our generator automatically constructs a valid https://zoom.us/j/<meetingId> join link cleanly.',
      },
      {
        question: 'Why put a Zoom QR on office huddle room doors?',
        answer:
          'Walk-in teammates scan the room’s fixed personal meeting link to join video audio instantly from their mobile headsets.',
      },
      {
        question: 'Does scanning launch the Zoom app directly on mobile?',
        answer:
          'Yes, iOS and Android recognize zoom.us universal links and jump straight into the Zoom meeting lobby.',
      },
    ],
  },
  meet: {
    protocolStandard: 'Google Meet HTTPS Join URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%) or Level Q (25%)',
    minPrintSize: '25 × 25 mm (1.0 in)',
    offlineCapable: false,
    offlineNote: 'Launches Google Meet session in native Meet app or browser.',
    supportedApps: 'Google Meet App (iOS/Android), Google Chrome, Safari',
    seoTitle: 'Google Meet Direct Join QR Code Generator | 2qrcode.com',
    metaDescription:
      'Create instant Google Meet QR codes for conference rooms, hybrid lectures, and parent-teacher scheduling sheets.',
    technicalOverview:
      'Converts short meet.google.com/xxx-yyyy-zzz links into crisp low-density QR codes for effortless room joining.',
    extraFaqs: [
      {
        question: 'Why do Google Meet QR codes scan unusually fast?',
        answer:
          'Meet links (e.g., https://meet.google.com/abc-defg-hij) are very short, resulting in low-density QR matrices with large readable dots.',
      },
      {
        question: 'Does it work inside Google Workspace enterprise accounts?',
        answer:
          'Yes—scanning launches the signed-in Google Meet app or Chrome session on the attendee’s phone.',
      },
      {
        question: 'Can teachers put Google Meet QRs on printed parent-night handouts?',
        answer:
          'Yes, making it effortless for parents to join virtual office hours without typing 10-letter codes.',
      },
      {
        question: 'Are Google Meet QR codes free and permanent here?',
        answer:
          'Yes—zero accounts, zero watermarks, and unlimited lifetime scans.',
      },
    ],
  },
  geo: {
    protocolStandard: 'RFC 5870 geo: URI / Google Maps Universal Coordinates URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) · Level H (30%) for Outdoor Signs',
    minPrintSize: '25 × 25 mm (1.0 in)',
    offlineCapable: false,
    offlineNote: 'Opens turn-by-turn pin coordinates in Google Maps, Apple Maps, or Waze.',
    supportedApps: 'Google Maps, Apple Maps, Waze, Offline Map Apps',
    seoTitle: 'Google Maps & GPS Location QR Code Generator | 2qrcode.com',
    metaDescription:
      'Create a turn-by-turn GPS & Google Maps location QR code for wedding venues, warehouses, trailheads, and storefront flyers.',
    technicalOverview:
      'Encodes either exact latitude/longitude GPS coordinates or a place-search query into a universal Google Maps navigation link accurate to the meter.',
    extraFaqs: [
      {
        question: 'When should I use exact Latitude & Longitude instead of a street address?',
        answer:
          'Use exact GPS coordinates for rural wedding barns, warehouse loading docks, hiking trailheads, or beach entrances where street addresses drop the pin in the wrong place.',
      },
      {
        question: 'How do I find exact GPS coordinates in Google Maps?',
        answer:
          'Right-click (or long-press on mobile) the exact entrance on Google Maps to copy the decimal coordinates like 40.7128, -74.0060.',
      },
      {
        question: 'What happens if I only enter a business name or street query?',
        answer:
          'Our encoder builds a clean Google Maps search URI that opens your exact storefront listing and Reviews card.',
      },
      {
        question: 'Can wedding invitations pair a GPS QR code with a Calendar iCal QR code?',
        answer:
          'Yes—placing a "GET DIRECTIONS" map QR beside an offline "ADD DATE" iCal QR makes physical wedding suites genuinely interactive.',
      },
    ],
  },
  boardingpass: {
    protocolStandard: 'Structured Travel Itinerary & Gate Lookup String',
    encodingMode: 'ISO/IEC 18004 Alphanumeric / Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '25 × 25 mm (1.0 in) on Badges & Shuttle Slips',
    offlineCapable: true,
    offlineNote: '100% offline readable summary string for tour guides & charter coordinators.',
    supportedApps: 'All Smartphone QR Readers, Charter Check-In Scanners',
    seoTitle: 'Flight & Charter Boarding Itinerary QR Code Generator | 2qrcode.com',
    metaDescription:
      'Generate structured offline flight, ferry, and charter tour boarding pass summary QR codes for group travel rosters and event shuttles.',
    technicalOverview:
      'Encodes passenger, carrier/flight code, origin-destination route, and seat assignment into a clean offline-readable check-in reference tag for tour leaders and private charters.',
    extraFaqs: [
      {
        question: 'Does this replace an airline’s official TSA IATA BCBP barcode?',
        answer:
          'No—airline security checkpoints require airline-issued cryptographically signed BCBP tickets. This tool builds clean structured itinerary badges for private tours, charter coaches, and group shuttles.',
      },
      {
        question: 'Can tour staff scan these badges offline at remote piers or trailheads?',
        answer:
          'Yes—because the passenger, route, and seat details are stored directly in the QR text, guides read everything in airplane mode.',
      },
      {
        question: 'Can I bulk-create 200 conference shuttle badges at once?',
        answer:
          'Yes! Load your passenger roster CSV into our Batch CSV QR Generator to output named badge cards in one ZIP.',
      },
      {
        question: 'Which dot style works best for laminated tour lanyards?',
        answer:
          'Square or rounded dots at 28 mm+ width with Level Q error correction scan quickly even inside clear plastic badge sleeves.',
      },
    ],
  },
  hotel: {
    protocolStandard: 'Hospitality Concierge HTTPS Portal URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level H (30%) for Custom Hotel Crest Logo',
    minPrintSize: '30 × 30 mm (1.2 in) on Keycard Sleeves & Nightstands',
    offlineCapable: false,
    offlineNote: 'Links room nightstands straight to room service, spa booking, and check-out.',
    supportedApps: 'iOS Camera, Google Lens, PMS Web Portals',
    seoTitle: 'Hotel Check-In & Digital Concierge QR Code Generator | 2qrcode.com',
    metaDescription:
      'Create custom hotel welcome, room service, and digital concierge QR codes for bedside placards, keycard holders, and elevator lobbies.',
    technicalOverview:
      'Connects physical guestroom touchpoints—without cluttered plastic binders—to check-in portals, spa bookings, local dining guides, and housekeeping requests.',
    extraFaqs: [
      {
        question: 'Where do boutique hotels get the highest guest scan engagement?',
        answer:
          'Inside cardboard keycard sleeves, on bedside charging docks, and inside elevator directories.',
      },
      {
        question: 'Should we separate Guest Wi-Fi from the Digital Concierge QR code?',
        answer:
          'Yes! Place an offline Wi-Fi Login QR right next to your Digital Concierge QR so guests connect instantly first, then browse your portal seamlessly.',
      },
      {
        question: 'Can I customize the QR palette to match brass or luxury lobby signage?',
        answer:
          'Yes—our Champagne Gold and dark espresso tones integrate naturally with luxury hospitality stationery.',
      },
      {
        question: 'Do we pay per room or per scan?',
        answer:
          'Zero fees—print one universal concierge QR across 500 rooms for $0 forever.',
      },
    ],
  },
  wedding: {
    protocolStandard: 'Wedding RSVP & Registry HTTPS URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '25 × 25 mm (1.0 in) on RSVP Enclosure Cards',
    offlineCapable: false,
    offlineNote: 'Routes invitation guests straight to meal selection and registry.',
    supportedApps: 'The Knot, Zola, Joy, Minted, Google Forms, Custom Wedding Sites',
    seoTitle: 'Wedding RSVP & Gift Registry QR Code Generator | 2qrcode.com',
    metaDescription:
      'Design romantic gold or custom-colored Wedding RSVP & Registry QR codes for paper invitations with print-ready SVG vector downloads.',
    technicalOverview:
      'Eliminates costly stamped RSVP return envelopes by letting wedding guests scan an elegant enclosure card to confirm attendance, meal preferences, and travel hotels in seconds.',
    extraFaqs: [
      {
        question: 'Will a gold or bronze QR code scan cleanly on ivory cotton cardstock?',
        answer:
          'Yes, as long as the ink tone stays deep (like dark bronze #451A03 or espresso #291D0E) so contrast against cream paper stays above 4.5:1.',
      },
      {
        question: 'Does it work with Zola, The Knot, WithJoy, and Minted wedding sites?',
        answer:
          'Yes—paste your exact RSVP page URL from any wedding builder.',
      },
      {
        question: 'What size looks tasteful on a 5×7 wedding details card?',
        answer:
          'A 22 × 22 mm or 25 × 25 mm square tucked neatly into the bottom corner keeps your calligraphy typography front and center.',
      },
      {
        question: 'Why choose vector SVG over screenshot PNG for fine stationery printers?',
        answer:
          'Letterpress, foil-stamp, and offset stationery print houses require crisp vector SVG edges so modules never look fuzzy.',
      },
    ],
  },
  wifi: {
    protocolStandard: 'ZXing / Apple / Android Official WIFI:T:<enc>;S:<ssid>;P:<pass>;; URI',
    encodingMode: 'ISO/IEC 18004 Structured Byte Mode',
    recommendedEc: 'Level Q (25%) · Level H (30%) with Cafe Logo',
    minPrintSize: '35 × 35 mm (1.4 in) on Wooden Blocks & Signs',
    offlineCapable: true,
    offlineNote: '100% offline auto-join—connects phones to local Wi-Fi without needing prior data.',
    supportedApps: 'Apple iOS 11+ Native Camera, Android 10+ Native Camera & Wi-Fi Scanner',
    seoTitle: 'Free Wi-Fi QR Code Generator (No Expiry, iPhone & Android Auto-Join) | 2qrcode.com',
    metaDescription:
      'Generate a private, offline Wi-Fi Login QR code locally in your browser—never sends your router password to any server.',
    technicalOverview:
      'Encodes your SSID, WPA/WPA2/WPA3 encryption mode, and router password locally inside your browser using the native WIFI: protocol—zero password exposure to external servers.',
    extraFaqs: [
      {
        question: 'Is my Wi-Fi password sent to 2qrcode.com servers when I generate this QR?',
        answer:
          'No! All QR matrix math runs 100% inside your own browser RAM via JavaScript/Canvas. Your Wi-Fi password never touches the internet.',
      },
      {
        question: 'Does this support WPA3 and hidden Wi-Fi networks?',
        answer:
          'Yes—modern iOS and Android devices handle WPA/WPA2/WPA3 smoothly under the WPA parameter, and our encoder supports Hidden SSID flags too.',
      },
      {
        question: 'What happens if my password has semicolons, colons, or backslashes?',
        answer:
          'Our encoder automatically backslash-escapes special characters (\\;, \\:, \\\\) per ZXing/Android Wi-Fi QR syntax so authentication succeeds cleanly.',
      },
      {
        question: 'Do guests need to install an app to join my cafe or Airbnb Wi-Fi?',
        answer:
          'Zero apps needed—pointing the standard iPhone or Android Camera immediately shows a "Join Wi-Fi Network" banner.',
      },
    ],
  },
  '2fa': {
    protocolStandard: 'Google Authenticator Key URI Format (otpauth://totp/)',
    encodingMode: 'ISO/IEC 18004 Structured Byte Mode',
    recommendedEc: 'Level M (15%) · Monochrome High Contrast',
    minPrintSize: '30 × 30 mm (1.2 in) on Air-Gapped Paper Backups',
    offlineCapable: true,
    offlineNote: '100% client-side offline key provisioning—secret stays strictly on your screen.',
    supportedApps: 'Google Authenticator, 1Password, Bitwarden, Authy, Apple Passwords, Proton Pass',
    seoTitle: '2FA Authenticator (TOTP) QR Code Generator (100% Client-Side Privacy) | 2qrcode.com',
    metaDescription:
      'Convert Base32 TOTP 2FA secrets into scannable otpauth:// QR codes locally in browser RAM—ideal for air-gapped backups and DevOps teams.',
    technicalOverview:
      'Formats Base32 secrets, service issuer labels, and account names into RFC-compliant otpauth://totp/... URIs completely offline inside browser memory so 2FA seeds never leak over the network.',
    extraFaqs: [
      {
        question: 'Is it safe to paste my Base32 TOTP secret key here?',
        answer:
          'Yes—2qrcode.com performs all QR generation strictly locally in your browser with zero server API calls, storage, or telemetry logging.',
      },
      {
        question: 'Which authenticator apps recognize otpauth://totp/ QR codes?',
        answer:
          'Every major manager works: Apple Passwords, Google Authenticator, 1Password, Bitwarden, Authy, KeePassXC, and Yubico Authenticator.',
      },
      {
        question: 'Should I keep Error Correction high or logos off on 2FA backup sheets?',
        answer:
          'Keep logos disabled and use clean black-on-white square dots so emergency vault recovery prints stay unambiguous and ultra-reliable.',
      },
      {
        question: 'Does it automatically uppercase and strip spaces from Base32 secrets?',
        answer:
          'Yes! Pasting grouped secrets like JBSW Y3DP EHPK 3PXP formats cleanly into valid continuous uppercase Base32.',
      },
    ],
  },
  plaintext: {
    protocolStandard: 'Raw UTF-8 Plain Text ISO/IEC 18004 Matrix',
    encodingMode: 'ISO/IEC 18004 8-Bit UTF-8 Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%) for Industrial Tags',
    minPrintSize: '30 × 30 mm (1.2 in) depending on character length',
    offlineCapable: true,
    offlineNote: '100% offline—displays exact stored instructions, serials, or poetry with zero internet.',
    supportedApps: 'All Smartphone Cameras & Barcode Readers',
    seoTitle: 'Plain Text & Offline Note QR Code Generator | 2qrcode.com',
    metaDescription:
      'Encode raw offline notes, machinery maintenance logs, locker combinations, or classroom clues into permanent, internet-free QR codes.',
    technicalOverview:
      'Writes pure UTF-8 text straight into the QR matrix without adding URL schemes, making it permanently readable in air-gapped server rooms, mines, factories, and classrooms.',
    extraFaqs: [
      {
        question: 'How many characters can comfortably fit inside a scannable Plain Text QR code?',
        answer:
          'Although Version 40 theoretically holds ~2,953 bytes, practical smartphone scanning works best under 300 characters so individual modules stay crisp.',
      },
      {
        question: 'Does scanning a Plain Text QR work in an underground vault with zero signal?',
        answer:
          'Yes! All text is contained directly inside the image matrix, requiring zero Wi-Fi or cellular connectivity.',
      },
      {
        question: 'Why use Plain Text QR codes on industrial equipment or electrical panels?',
        answer:
          'Technicians can read wiring specs, torque tolerances, or lockout checklists right at the machine without relying on external web servers staying online 20 years later.',
      },
      {
        question: 'Are line breaks and international UTF-8 accents preserved?',
        answer:
          'Yes—UTF-8 encoding preserves line breaks, symbols, and international characters faithfully.',
      },
    ],
  },
  clipboard: {
    protocolStandard: 'Instant-Copy Structured String Matrix',
    encodingMode: 'ISO/IEC 18004 UTF-8 Byte Mode',
    recommendedEc: 'Level M (15%) or Level Q (25%)',
    minPrintSize: '25 × 25 mm (1.0 in)',
    offlineCapable: true,
    offlineNote: '100% offline—lets users highlight and copy promo codes, wallet strings, or license keys.',
    supportedApps: 'iOS Camera Text Copy, Google Lens Copy, All QR Readers',
    seoTitle: 'Clipboard Copy Action QR Code Generator (Promo & License Keys) | 2qrcode.com',
    metaDescription:
      'Generate quick-copy QR codes for software license keys, serial numbers, coupon codes, and coupon strings with zero internet needed.',
    technicalOverview:
      'Stores clean copy-ready strings inside a scannable QR code so smartphone cameras immediately surface a one-tap "Copy Text" chip on screen.',
    extraFaqs: [
      {
        question: 'How do iPhone and Android handle raw clipboard QR strings?',
        answer:
          'Scanning raw non-URL text causes Google Lens and iOS Camera to highlight the exact text with an immediate "Copy" button.',
      },
      {
        question: 'What are the most popular uses for quick-copy QR codes?',
        answer:
          'Software activation keys, promo coupon codes inside packaging, guest parking gate pins, and hardware MAC addresses.',
      },
      {
        question: 'Can I bulk-export hundreds of unique serial/license keys?',
        answer:
          'Yes—use Batch CSV mode to convert a column of unique serial keys into separate labeled QR graphics automatically.',
      },
      {
        question: 'Does formatting stay intact without adding extra spaces?',
        answer:
          'Yes, leading and trailing whitespace are trimmed cleanly while preserving exact key casing and dashes.',
      },
    ],
  },
  github: {
    protocolStandard: 'GitHub Repository / Release HTTPS URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level H (30%) for Project Mascot / Octocat Icon',
    minPrintSize: '25 × 25 mm (1.0 in) on Conference Slides & Swag',
    offlineCapable: false,
    offlineNote: 'Opens GitHub repo, README, issues, or release downloads directly.',
    supportedApps: 'GitHub Mobile App, All Desktop & Mobile Browsers',
    seoTitle: 'GitHub Repository & Open-Source Release QR Code Generator | 2qrcode.com',
    metaDescription:
      'Build branded GitHub repo and release QR codes for tech conference slides, hackathon posters, and laptop stickers with crisp SVG export.',
    technicalOverview:
      'Turns github.com/org/repo links into sharp technical QR badges ready for developer conference closing slides, hardware dev kits, and open-source swag.',
    extraFaqs: [
      {
        question: 'Can I link straight to /releases/latest instead of the main repository?',
        answer:
          'Yes—paste any deep GitHub URL (releases, docs folder, issues template, or sponsor page) and it encodes cleanly.',
      },
      {
        question: 'Can we embed our open-source project mascot in the QR center?',
        answer:
          'Yes—enable Level H (30%) error correction and upload your project logo SVG/PNG inside QR Studio.',
      },
      {
        question: 'Where do developer advocates put GitHub QR codes?',
        answer:
          'On the final slide of meetup talks ("Star the Repo"), on PCB silkscreens, and on sticker handouts.',
      },
      {
        question: 'Are GitHub SVG QR codes crisp enough to embed right on a circuit board silkscreen?',
        answer:
          'Yes—export clean monochrome vector SVG with Square dots for PCB silkscreen or laser-etched aluminum enclosures.',
      },
    ],
  },
  ssh: {
    protocolStandard: 'IETF ssh:// Server Connection URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) for Server Rack Labels',
    minPrintSize: '25 × 25 mm (1.0 in) on Rack Unit Bezels',
    offlineCapable: true,
    offlineNote: '100% offline—stores exact ssh://user@host:port string directly on chassis.',
    supportedApps: 'Termius, Blink Shell, iSH, JuiceSSH, ConnectBot, macOS Terminal',
    seoTitle: 'SSH Server Connection (ssh://) QR Code Generator | 2qrcode.com',
    metaDescription:
      'Create compact ssh://user@host:port QR codes for homelab server racks, Raspberry Pi clusters, and data center chassis stickers.',
    technicalOverview:
      'Outputs standard RFC-compatible ssh://username@host:port URIs so mobile SSH clients (Termius, JuiceSSH) and rack technicians identify and open terminals without typos.',
    extraFaqs: [
      {
        question: 'Which mobile terminal apps recognize ssh:// QR URIs directly?',
        answer:
          'Termius, Blink Shell (iOS), JuiceSSH (Android), and most terminal handler apps parse ssh://user@host:port cleanly.',
      },
      {
        question: 'Does an SSH QR code store my private key or password?',
        answer:
          'No! It safely stores only the public username, hostname/IP, and port number so rack stickers never expose secret credentials.',
      },
      {
        question: 'Should I omit :22 or specify custom SSH ports explicitly?',
        answer:
          'Both work—specifying :22 explicitly or custom ports like :2222 makes rack documentation crystal clear for on-call engineers.',
      },
      {
        question: 'What print material resists hot data center exhaust airflow?',
        answer:
          'Export monochrome SVG and print onto matte polyester or thermal-transfer industrial rack labels.',
      },
    ],
  },
  wireguard: {
    protocolStandard: 'WireGuard INI Tunnel Configuration Block',
    encodingMode: 'ISO/IEC 18004 Multiline UTF-8 Byte Mode',
    recommendedEc: 'Level L (7%) or Level M (15%) for Dense Config Scannability',
    minPrintSize: '45 × 45 mm (1.8 in) minimum due to multi-line cryptographic keys',
    offlineCapable: true,
    offlineNote: '100% zero-knowledge local browser encoding—keys NEVER leave your computer.',
    supportedApps: 'Official WireGuard App (iOS, Android, macOS, Windows)',
    seoTitle: 'Zero-Knowledge WireGuard VPN Config QR Code Generator | 2qrcode.com',
    metaDescription:
      'Convert WireGuard client .conf blocks into scannable mobile import QR codes 100% locally in your browser with zero server transmission.',
    technicalOverview:
      'Renders full [Interface] and [Peer] INI configuration files strictly inside client-side browser memory so private VPN keys can be scanned into iOS/Android WireGuard apps without emailing sensitive files.',
    extraFaqs: [
      {
        question: 'Do my WireGuard PrivateKey or PresharedKey ever touch a remote server?',
        answer:
          'Never! Every bit of QR matrix encoding executes purely inside local browser JavaScript with zero network uploads or logs.',
      },
      {
        question: 'Why should WireGuard QR codes avoid center logos and fancy dots?',
        answer:
          'Because a full WireGuard .conf includes long base64 keys (~300+ chars), keeping Square monochrome dots and Level L/M error correction keeps every square crisp for instant phone camera recognition.',
      },
      {
        question: 'How large should I keep the on-screen preview or printed card?',
        answer:
          'If printing or displaying on paper, print at least 45 × 45 mm; when scanning right off your desktop monitor with your phone, zoom comfortably to 10–15 cm.',
      },
      {
        question: 'Does the official WireGuard mobile app require a specific format?',
        answer:
          'No special wrapper is needed—the WireGuard app’s "Create from QR code" button parses standard multiline [Interface] / [Peer] text blocks natively.',
      },
    ],
  },
  bitcoin: {
    protocolStandard: 'BIP21 Bitcoin Payment URI (bitcoin:<address>?amount=...)',
    encodingMode: 'ISO/IEC 18004 Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%) with Clear Address Caption',
    minPrintSize: '30 × 30 mm (1.2 in) on Invoices & Tips Stands',
    offlineCapable: true,
    offlineNote: 'Generates valid BIP21 URI locally in browser; wallets verify before broadcast.',
    supportedApps: 'BlueWallet, Sparrow, Phoenix, Muun, Ledger Live, Coinbase Wallet, Trust Wallet',
    seoTitle: 'Bitcoin Wallet (BIP21) Payment QR Code Generator | 2qrcode.com',
    metaDescription:
      'Generate clean BIP21 Bitcoin payment QR codes with optional BTC amount, recipient label, and memo—100% client-side with SVG export.',
    technicalOverview:
      'Constructs strict BIP21 bitcoin:<address>?amount=...&label=...&message=... payment URIs in your browser so mobile crypto wallets pre-fill exact satoshi amounts cleanly.',
    extraFaqs: [
      {
        question: 'Are SegWit (bc1q...) and Taproot (bc1p...) addresses supported?',
        answer:
          'Yes! Legacy (1...), P2SH (3...), Native SegWit (bc1q...), and Taproot (bc1p...) addresses all encode natively inside BIP21.',
      },
      {
        question: 'If I leave Amount blank, can the sender type any BTC amount?',
        answer:
          'Yes—leaving Amount blank creates an open wallet payment/donation QR where the sender chooses how much BTC to send.',
      },
      {
        question: 'Should I always verify the first and last 6 characters in the Raw Payload box?',
        answer:
          'Yes! Always double-check your address in our Raw Payload preview before printing plaques or sending invoices.',
      },
      {
        question: 'Can I customize frames like "PAY WITH BITCOIN" on a retail register sign?',
        answer:
          'Yes—add a gold or black bottom bar frame and export print-ready vector SVG.',
      },
    ],
  },
  ethereum: {
    protocolStandard: 'EIP-681 Ethereum & EVM Payment URI (ethereum:0x...)',
    encodingMode: 'ISO/IEC 18004 Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '30 × 30 mm (1.2 in)',
    offlineCapable: true,
    offlineNote: 'Encodes strict EIP-681 0x wallet string completely locally.',
    supportedApps: 'MetaMask Mobile, Rainbow, Coinbase Wallet, Trust Wallet, Rabby, Safe',
    seoTitle: 'Ethereum (EIP-681) Wallet Payment QR Code Generator | 2qrcode.com',
    metaDescription:
      'Create EIP-681 Ethereum & EVM (ETH, USDC, Base, Arbitrum, Polygon) wallet QR codes with optional ETH value locally in your browser.',
    technicalOverview:
      'Encodes Ethereum and EVM 0x addresses cleanly using EIP-681 (including automatic ETH-to-Wei exponential formatting when specifying a fixed amount) right inside your browser.',
    extraFaqs: [
      {
        question: 'How does EIP-681 handle the ETH payment amount field?',
        answer:
          'When you enter an ETH amount like 0.05, our encoder converts it cleanly to Wei scientific format (?value=5e16) per the EIP-681 specification so mobile wallets pre-fill 0.05 ETH accurately.',
      },
      {
        question: 'Does this 0x address QR work on Layer-2s like Base, Polygon, and Arbitrum?',
        answer:
          'Yes—because EVM networks share the same 0x address structure, wallets recognize the EIP-681 URI cleanly across Ethereum and L2s.',
      },
      {
        question: 'Can galleries or freelancers leave the ETH amount empty for open tips?',
        answer:
          'Yes—clearing the ETH Value field outputs clean ethereum:0x... for flexible payments or tips.',
      },
      {
        question: 'Is my address stored anywhere on 2qrcode.com?',
        answer:
          'Never—everything executes strictly client-side in your browser.',
      },
    ],
  },
  solana: {
    protocolStandard: 'Solana Pay URI Specification (solana:<pubkey>?amount=...)',
    encodingMode: 'ISO/IEC 18004 Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '30 × 30 mm (1.2 in)',
    offlineCapable: true,
    offlineNote: 'Generates Solana Pay Base58 wallet URI locally with zero servers.',
    supportedApps: 'Phantom, Solflare, Backpack, Coinbase Wallet, Glow',
    seoTitle: 'Solana Pay (SOL & USDC) Wallet QR Code Generator | 2qrcode.com',
    metaDescription:
      'Build Solana Pay QR codes for Phantom and Solflare wallets with optional fixed SOL amount—zero fees, 100% client-side SVG/PNG export.',
    technicalOverview:
      'Formats Solana Base58 public keys into compliant solana:<address>?amount=... URIs used across pop-up retail checkouts, NFT booths, and digital tip jars.',
    extraFaqs: [
      {
        question: 'Which Solana wallets scan solana: URI QR codes natively?',
        answer:
          'Phantom, Solflare, Backpack, and Coinbase Wallet natively decode Solana Pay URIs from mobile cameras or their in-app scanner.',
      },
      {
        question: 'Can I leave the SOL amount empty so buyers enter their own tip?',
        answer:
          'Yes—blanking the amount creates a reusable open-amount SOL/USDC receive QR.',
      },
      {
        question: 'Why double-check Base58 address casing?',
        answer:
          'Solana public keys are case-sensitive Base58 strings; always paste directly from Phantom/Solflare and verify against our Raw Payload preview.',
      },
      {
        question: 'Does 2qrcode.com charge any transaction commission?',
        answer:
          'Zero! Payments settle peer-to-peer on Solana directly to your wallet.',
      },
    ],
  },
  paypal: {
    protocolStandard: 'PayPal.Me Official Instant Checkout HTTPS URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '25 × 25 mm (1.0 in) on Booths & Invoices',
    offlineCapable: false,
    offlineNote: 'Launches PayPal mobile app or mobile checkout in seconds online.',
    supportedApps: 'PayPal iOS & Android App, Mobile Browsers',
    seoTitle: 'PayPal.Me Instant Pay QR Code Generator (Zero Extra Fees) | 2qrcode.com',
    metaDescription:
      'Create a custom PayPal.Me checkout QR code with optional preset dollar amount and branded CTA frame for markets, freelancers, and salons.',
    technicalOverview:
      'Encodes https://paypal.me/handle[/amount] cleanly so buyers at farmers markets, trade stalls, and freelance invoices pay with card or PayPal balance in two taps.',
    extraFaqs: [
      {
        question: 'Can I print a fixed-price PayPal QR (like $25) for a specific product or ticket?',
        answer:
          'Yes! Entering 25 inside the Preset Amount field builds paypal.me/handle/25 so buyers do not have to type the price manually.',
      },
      {
        question: 'How do I create an open-amount PayPal tip or invoice QR?',
        answer:
          'Simply leave Preset Amount blank so customers enter whatever amount is on their bill.',
      },
      {
        question: 'Does 2qrcode.com add any surcharge or middleman redirect?',
        answer:
          'Zero—buyers go directly to official paypal.me under your handle.',
      },
      {
        question: 'Can I display "PAY WITH PAYPAL" on the bottom bar frame?',
        answer:
          'Yes—customize the CTA bar text, colors, and print at 300 DPI for durable counter signs.',
      },
    ],
  },
  upi: {
    protocolStandard: 'NPCI Official UPI Payment URI (upi://pay?pa=...)',
    encodingMode: 'ISO/IEC 18004 Byte Mode',
    recommendedEc: 'Level Q (25%) · Level H (30%) with Shop Logo',
    minPrintSize: '35 × 35 mm (1.4 in) at Retail Counters',
    offlineCapable: true,
    offlineNote: 'Universal UPI URI decoded natively by every Indian payment app.',
    supportedApps: 'Google Pay (GPay), PhonePe, Paytm, BHIM, CRED, Amazon Pay India',
    seoTitle: 'India UPI Payment QR Code Generator (GPay, PhonePe & Paytm) | 2qrcode.com',
    metaDescription:
      'Generate custom branded UPI payment QR codes (upi://pay) compatible with GPay, PhonePe, Paytm, and BHIM with optional fixed INR amount.',
    technicalOverview:
      'Encodes NPCI-compliant upi://pay?pa=<VPA>&pn=<Name>&cu=INR&am=...&tn=... strings that work universally across every UPI app in India without provider lock-in.',
    extraFaqs: [
      {
        question: 'Does one UPI QR code work with GPay, PhonePe, Paytm, and BHIM together?',
        answer:
          'Yes! Because all Indian UPI apps share the NPCI upi://pay standard, any customer’s preferred app scans the exact same QR code.',
      },
      {
        question: 'Can I print a fixed INR amount for flat-rate parking, tickets, or items?',
        answer:
          'Yes—entering an Amount in INR locks am= inside the URI, or leave it blank for dynamic retail checkout bills.',
      },
      {
        question: 'Is my UPI ID (VPA) private during generation?',
        answer:
          'Yes, generation is 100% browser-local with zero storage or intermediary routing.',
      },
      {
        question: 'What size should kirana stores and cafes print counter UPI plaques?',
        answer:
          'Print at least 40 × 40 mm in crisp vector SVG with high foreground contrast for quick scanning under counter lighting.',
      },
    ],
  },
  venmo: {
    protocolStandard: 'Venmo Profile & Pay HTTPS Universal Link',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '30 × 30 mm (1.2 in)',
    offlineCapable: false,
    offlineNote: 'Launches Venmo app straight to your payment handle online.',
    supportedApps: 'Venmo iOS & Android App',
    seoTitle: 'Venmo Payment & Tip Jar QR Code Generator (Custom Branded) | 2qrcode.com',
    metaDescription:
      'Create custom branded Venmo tip jar and booth payment QR codes with optional note and preset dollar amount—free SVG & PNG.',
    technicalOverview:
      'Constructs clean venmo.com/u/handle?txn=pay&amount=...&note=... links so baristas, hairstylists, musicians, and market vendors collect tips cleanly without Venmo’s plain screenshot card.',
    extraFaqs: [
      {
        question: 'Can I pre-fill a payment note like "Haircut Tip" or "Booth #4"?',
        answer:
          'Yes—typing a note into Payment Note pre-fills the memo inside Venmo so you track cashless sales cleanly.',
      },
      {
        question: 'Should I leave Amount blank for a bar or salon tip jar?',
        answer:
          'Yes—leaving Amount blank lets generous customers pick $5, $10, or custom tip amounts freely.',
      },
      {
        question: 'Why export from 2qrcode.com instead of screenshotting the Venmo app?',
        answer:
          'You get vector SVG printing clarity, custom salon/brand colors, and custom CTA frames like "TIP ON VENMO".',
      },
      {
        question: 'Do Venmo payments generated here incur any extra fee from 2qrcode.com?',
        answer:
          'Zero—we take 0% commission and never touch your payment flow.',
      },
    ],
  },
  cashapp: {
    protocolStandard: 'Cash App Official https://cash.app/$cashtag URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '30 × 30 mm (1.2 in)',
    offlineCapable: false,
    offlineNote: 'Opens Cash App directly to your $Cashtag profile or preset amount.',
    supportedApps: 'Cash App iOS & Android',
    seoTitle: 'Cash App ($Cashtag) Payment QR Code Generator | 2qrcode.com',
    metaDescription:
      'Generate custom branded Cash App $Cashtag payment & tip QR codes with optional preset dollar amount and crisp vector SVG export.',
    technicalOverview:
      'Converts your $Cashtag into a direct https://cash.app/$cashtag[/amount] link tailored for barbershops, merch tables, food trucks, and creator tip cards.',
    extraFaqs: [
      {
        question: 'Do I type the dollar sign ($) in the Cashtag input?',
        answer:
          'Either works—our encoder cleanly normalizes your Cashtag into https://cash.app/$yourtag.',
      },
      {
        question: 'Can I set a fixed dollar price like $15 on a merch sign?',
        answer:
          'Yes—enter 15 in Preset Amount to pre-fill cash.app/$yourtag/15, or leave blank for custom amounts.',
      },
      {
        question: 'Will iPhones and Android phones open Cash App automatically?',
        answer:
          'Yes—when Cash App is installed, mobile universal links open straight to your $Cashtag payment card.',
      },
      {
        question: 'Can I print a waterproof sticker for a food truck window?',
        answer:
          'Export our 300 DPI SVG or 1024px PNG to vinyl sticker printers with a bright "SCAN FOR CASH APP" bottom bar.',
      },
    ],
  },
  sepa: {
    protocolStandard: 'European Payments Council EPC069-12 (BCD 002) GiroCode',
    encodingMode: 'ISO/IEC 18004 Multiline ASCII Payload',
    recommendedEc: 'Level M (15%) · High Contrast on Invoices',
    minPrintSize: '35 × 35 mm (1.4 in) in Bottom Corner of Invoices',
    offlineCapable: true,
    offlineNote: '100% offline banking payload—banking apps decode IBAN, BIC, EUR & reference locally.',
    supportedApps: 'Sparkasse, ING, Deutsche Bank, N26, Revolut, KBC, Rabobank, Erste, Bunq',
    seoTitle: 'SEPA EPC069-12 (GiroCode) Bank Transfer QR Generator | 2qrcode.com',
    metaDescription:
      'Generate official European EPC069-12 SEPA GiroCode bank transfer QR codes in Euros with IBAN, BIC, amount, and invoice reference.',
    technicalOverview:
      'Outputs strict 12-line EPC069-12 BCD/002/1/SCT payloads accepted natively inside European mobile banking apps to eliminate manual 22-character IBAN typing errors.',
    extraFaqs: [
      {
        question: 'Does EPC069-12 SEPA QR work without a BIC on domestic Euro transfers?',
        answer:
          'Within single-country EEA transfers, Version 002 allows omitting BIC; however, keeping your 8- or 11-character BIC filled ensures maximum cross-border bank compatibility.',
      },
      {
        question: 'Can I leave the EUR Amount blank for charitable donation postcards?',
        answer:
          'Yes! Clearing the Amount box omits the EUR line so donors enter their chosen contribution inside their banking app.',
      },
      {
        question: 'What is the maximum character length for Beneficiary Name and Invoice Reference?',
        answer:
          'Per EPC069-12 specifications, our encoder caps Beneficiary Name at 70 characters and Remittance Purpose at 140 characters automatically.',
      },
      {
        question: 'Are European banking QR codes kept private?',
        answer:
          'Yes—every IBAN and invoice payload is encoded strictly offline in your browser with zero server transmission.',
      },
    ],
  },
  pix: {
    protocolStandard: 'Banco Central do Brasil EMVCo PIX BR Code (Copia e Cola)',
    encodingMode: 'ISO/IEC 18004 ASCII Payload',
    recommendedEc: 'Level M (15%) or Level H (30%) on 40mm+ Counter Plaques',
    minPrintSize: '40 × 40 mm (1.6 in) due to EMVCo tag length',
    offlineCapable: true,
    offlineNote: 'Encodes official bank-signed PIX BR Code string natively.',
    supportedApps: 'Nubank, Itaú, Bradesco, Banco do Brasil, Santander BR, Inter, PicPay',
    seoTitle: 'Brazil PIX EMVCo BR Code QR Generator (Copia e Cola) | 2qrcode.com',
    metaDescription:
      'Convert any bank-generated PIX Copia e Cola EMVCo payload into a sharp, branded counter plaque with 300 DPI SVG/PNG print export.',
    technicalOverview:
      'Turns raw bank-issued PIX EMV strings—including embedded CRC16 checksums—into high-contrast storefront plaques and delivery bag stickers without altering checksum bytes.',
    extraFaqs: [
      {
        question: 'Does this modify my PIX Copia e Cola checksum?',
        answer:
          'No—our generator preserves your bank-issued EMVCo string character-for-character (including the trailing 4-hex CRC16 checksum) after whitespace trimming.',
      },
      {
        question: 'What physical print size guarantees fast PIX counter scans?',
        answer:
          'Because EMVCo strings run 110–180 characters, print counter signs at 40 × 40 mm or larger for sub-second recognition in dim restaurants.',
      },
      {
        question: 'Can I brand my PIX counter card with our cafe logo?',
        answer:
          'Yes—set Error Correction to Level H (30%) in QR Studio and keep your logo under 20% center width.',
      },
      {
        question: 'Works with Nubank, Itaú, Inter, and Caixa?',
        answer:
          'Yes—every Brazilian bank app participating in BACEN PIX scans standard EMVCo BR Codes natively.',
      },
    ],
  },
  podcast: {
    protocolStandard: 'Podcast Universal Show / Episode HTTPS URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level H (30%) for Show Cover Badge',
    minPrintSize: '25 × 25 mm (1.0 in)',
    offlineCapable: false,
    offlineNote: 'Launches Apple Podcasts, Spotify, or web player links online.',
    supportedApps: 'Apple Podcasts, Spotify, Pocket Casts, Overcast, Web Players',
    seoTitle: 'Podcast Show & Episode QR Code Generator | 2qrcode.com',
    metaDescription:
      'Create custom Podcast QR codes for book flaps, speaker badges, and magazine ads driving listeners straight to Apple Podcasts or Spotify.',
    technicalOverview:
      'Connects print interviews, conference speaker intros, and book jackets directly to podcast subscriptions or bonus audio episodes.',
    extraFaqs: [
      {
        question: 'Can one Podcast QR serve both iPhone and Android listeners?',
        answer:
          'Yes—link a smart podcast hub page (like Podlink, Linktree, or your own website player) so visitors tap their favorite app.',
      },
      {
        question: 'Does linking straight to Apple Podcasts or Spotify episodes also work?',
        answer:
          'Yes—any direct episode or show URL encodes cleanly.',
      },
      {
        question: 'What CTA frame invites print readers to tune in?',
        answer:
          'Use "LISTEN TO EPISODE" or "SUBSCRIBE NOW" in a crisp dark or gold frame.',
      },
      {
        question: 'Can authors place different episode QRs beside individual book chapters?',
        answer:
          'Yes! Batch CSV mode can turn 20 chapter podcast links into 20 separate labeled SVG files in one click.',
      },
    ],
  },
  twitch: {
    protocolStandard: 'Twitch Live Channel HTTPS Deep-Link',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level H (30%) for Streamer Avatar',
    minPrintSize: '25 × 25 mm (1.0 in)',
    offlineCapable: false,
    offlineNote: 'Opens live stream or channel offline VODs in Twitch app.',
    supportedApps: 'Twitch iOS, Android, Desktop & Smart TV',
    seoTitle: 'Twitch Live Stream & Channel QR Code Generator | 2qrcode.com',
    metaDescription:
      'Generate custom Twitch channel QR codes for gaming expo booths, PC case decals, event banners, and creator merch cards.',
    technicalOverview:
      'Transforms your Twitch handle into https://twitch.tv/<channel> with custom gradients and avatar overlays tailored for conventions and IRL stream overlays.',
    extraFaqs: [
      {
        question: 'Should I type the full URL or just my Twitch channel handle?',
        answer:
          'Simply type your Twitch channel username; our encoder builds https://twitch.tv/yourchannel cleanly (or preserves a full URL if pasted).',
      },
      {
        question: 'Does scanning open the Twitch app on smartphones?',
        answer:
          'Yes—iOS and Android universal links route twitch.tv directly into the native Twitch app.',
      },
      {
        question: 'Can I brand the QR in custom purple or gold tones?',
        answer:
          'Yes—customize dark purple foreground gradients and frames inside the studio.',
      },
      {
        question: 'Is this suitable for IRL stream overlays or expo badges?',
        answer:
          'Yes—export crisp transparent-feel or white-framed PNGs for OBS overlays and convention flyers.',
      },
    ],
  },
  pinterest: {
    protocolStandard: 'Pinterest Board & Idea Pin HTTPS URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '25 × 25 mm (1.0 in)',
    offlineCapable: false,
    offlineNote: 'Opens curated inspiration boards straight in Pinterest app.',
    supportedApps: 'Pinterest iOS & Android App, Web Browsers',
    seoTitle: 'Pinterest Board & Idea Pin QR Code Generator | 2qrcode.com',
    metaDescription:
      'Create custom Pinterest board QR codes for furniture showrooms, bridal boutiques, and home DIY packaging inserts.',
    technicalOverview:
      'Turns curated Pinterest inspiration boards and product lookbooks into scannable showroom placards so shoppers save project ideas straight to their boards.',
    extraFaqs: [
      {
        question: 'Why do interior design showrooms and bridal shops use Pinterest QR codes?',
        answer:
          'Shoppers love scanning fabric swatches or floral arrangements to save an entire styled inspiration board in one tap.',
      },
      {
        question: 'Does scanning launch the native Pinterest app?',
        answer:
          'Yes—Pinterest universal links automatically jump into the signed-in Pinterest mobile app.',
      },
      {
        question: 'Can I link to a specific Pin rather than a full Board?',
        answer:
          'Yes—paste either a board link or an individual Idea Pin URL.',
      },
      {
        question: 'Do Pinterest QR codes created here expire?',
        answer:
          'Never—static direct encoding keeps showroom tags working indefinitely.',
      },
    ],
  },
  calendly: {
    protocolStandard: 'Calendly Event Type Scheduling HTTPS URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '22 × 22 mm (0.9 in) on Executive Cards',
    offlineCapable: false,
    offlineNote: 'Opens live 1-on-1 calendar availability in browser.',
    supportedApps: 'Calendly Mobile Web, Google Calendar, Outlook, iCloud Calendar',
    seoTitle: 'Calendly 1-on-1 Scheduling QR Code Generator | 2qrcode.com',
    metaDescription:
      'Generate custom Calendly booking link QR codes for executive business cards, consulting flyers, and trade show badges.',
    technicalOverview:
      'Short-circuits back-and-forth scheduling emails by encoding your direct calendly.com/name/meeting URL onto printed cards and webinar Q&A slides.',
    extraFaqs: [
      {
        question: 'Can I link to a specific 15-minute discovery call instead of my main Calendly page?',
        answer:
          'Yes—copy the exact event-type link (such as calendly.com/alex/15min) so prospects land directly on available time slots.',
      },
      {
        question: 'What print size fits cleanly on the back of a standard 3.5 × 2 inch business card?',
        answer:
          'Print 24 × 24 mm paired with a crisp CTA frame reading "BOOK 15-MIN CALL" for effortless executive networking.',
      },
      {
        question: 'Can I customize the Calendly QR with my firm’s brand colors and logo?',
        answer:
          'Yes—use QR Studio to upload your logo at Level H and match your card’s typography palette.',
      },
      {
        question: 'Are Calendly QR codes permanent if I never change my username?',
        answer:
          'Yes! Static URL encoding means zero expiration and unlimited scans forever.',
      },
    ],
  },
  airbnb: {
    protocolStandard: 'Vacation Rental Welcome & House Manual HTTPS URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level H (30%) for Framed Wall Plaques',
    minPrintSize: '30 × 30 mm (1.2 in) on Fridge Magnets & Entry Signs',
    offlineCapable: false,
    offlineNote: 'Opens live check-out rules, appliance guides, and local recommendations.',
    supportedApps: 'Touch Stay, Hostfully, Notion, Google Docs, Airbnb Guidebooks',
    seoTitle: 'Airbnb & VRBO Guest Welcome Guide QR Code Generator | 2qrcode.com',
    metaDescription:
      'Create custom Airbnb & VRBO welcome book QR codes for fridge magnets, coffee bars, and framed check-out guides with SVG download.',
    technicalOverview:
      'Replaces bulky paper guest binders with sleek framed QR plaques linking to Touch Stay, Notion, or Google Doc guides covering thermostat settings, parking rules, and check-out steps.',
    extraFaqs: [
      {
        question: 'Should Superhosts place a separate Wi-Fi QR beside the Airbnb House Guide QR?',
        answer:
          'Yes! Place an offline Wi-Fi Auto-Join QR first so international travelers with no roaming data get online instantly before scanning your House Manual.',
      },
      {
        question: 'Can I edit thermostat or trash-day instructions later without reprinting?',
        answer:
          'Yes—any updates made inside your Notion, Touch Stay, or Google Doc guidebook go live instantly for every scan.',
      },
      {
        question: 'What CTA frame text looks best on rental fridge magnets?',
        answer:
          'Use welcoming prompts such as "WELCOME GUIDE" or "HOUSE MANUAL".',
      },
      {
        question: 'Are multiple-unit hosts able to generate all suite guides in one batch?',
        answer:
          'Yes—use Batch CSV mode to export separate labeled QR codes for Unit A, Unit B, and each property.',
      },
    ],
  },
  matter: {
    protocolStandard: 'CSA Matter Manual Pairing Payload / Setup URI',
    encodingMode: 'ISO/IEC 18004 Compact Numeric/Byte Payload',
    recommendedEc: 'Level M (15%) or Level Q (25%)',
    minPrintSize: '18 × 18 mm (0.7 in) on Smart Switch & Hub Labels',
    offlineCapable: true,
    offlineNote: '100% offline—stores official Matter setup string safely for binder archiving.',
    supportedApps: 'Apple Home, Google Home, Amazon Alexa, Samsung SmartThings, Home Assistant',
    seoTitle: 'Matter Smart Home Setup Code QR Backup Generator | 2qrcode.com',
    metaDescription:
      'Back up faded or wall-buried Matter smart home pairing codes (MT:...) into crisp printable binder stickers—100% offline in browser.',
    technicalOverview:
      'Preserves official MT:... Matter commissioning strings locally inside your browser so homeowners and integrators can reprint lost smart-switch labels cleanly into home binders.',
    extraFaqs: [
      {
        question: 'Why do smart-home installers reprint Matter QR codes before wiring switches?',
        answer:
          'Because original tiny stickers on smart relays and recessed dimmer switches get buried behind drywall; keeping a printed binder sheet saves hours during re-pairing.',
      },
      {
        question: 'Is my Matter commissioning code uploaded anywhere?',
        answer:
          'No—generation is 100% browser-local with zero server logs or cloud persistence.',
      },
      {
        question: 'What format should my Matter setup string start with?',
        answer:
          'Standard Matter QR setup payloads begin with MT: (for example MT:Y.K9042C00KA0648G00) or an 11/21-digit setup string.',
      },
      {
        question: 'Which dot style scans fastest inside Apple Home & Google Home?',
        answer:
          'Classic pure black Square dots on white background with generous Quiet Zone margin offer instant pairing.',
      },
    ],
  },
  docker: {
    protocolStandard: 'Docker Container Registry Reference / Pull URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) for Workshop Badges & Stickers',
    minPrintSize: '25 × 25 mm (1.0 in)',
    offlineCapable: false,
    offlineNote: 'Encodes Docker Hub / GHCR registry URL or exact pull reference.',
    supportedApps: 'Docker Hub, GitHub Container Registry, Mobile Browsers, Dev Terminals',
    seoTitle: 'Docker & Container Image Registry QR Code Generator | 2qrcode.com',
    metaDescription:
      'Generate custom Docker Hub & GHCR container image QR codes for DevOps workshops, hackathon handouts, and server hardware cards.',
    technicalOverview:
      'Encodes Docker Hub or ghcr.io image paths as clickable https://hub.docker.com/... links or exact registry pull tags for conference live-demos and workshop handouts.',
    extraFaqs: [
      {
        question: 'Does typing namespace/image automatically format a clickable Docker Hub link?',
        answer:
          'Yes—entering nginx or myorg/app creates https://hub.docker.com/r/... cleanly, while full ghcr.io/ or https:// URLs are preserved verbatim.',
      },
      {
        question: 'Can I link straight to a GitHub Packages (ghcr.io) image?',
        answer:
          'Yes—paste the full https://ghcr.io/... or repository package URL directly.',
      },
      {
        question: 'Where do DevOps instructors place container QR codes?',
        answer:
          'On workshop intro slides, lab handouts, and Raspberry Pi Kubernetes rack nodes.',
      },
      {
        question: 'Are developer SVG exports free for open-source projects?',
        answer:
          'Yes—100% free with zero attribution required.',
      },
    ],
  },
  rss: {
    protocolStandard: 'RSS 2.0 / Atom XML Feed HTTPS URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%) or Level Q (25%)',
    minPrintSize: '22 × 22 mm (0.9 in) on Print Zines & Flyers',
    offlineCapable: false,
    offlineNote: 'Copies or opens syndication feed URL for RSS readers.',
    supportedApps: 'Feedly, Inoreader, NetNewsWire, Reeder, NewsBlur',
    seoTitle: 'RSS & Atom News Feed QR Code Generator | 2qrcode.com',
    metaDescription:
      'Create custom RSS & Atom syndication QR codes for independent print zines, changelogs, university newspapers, and podcasts.',
    technicalOverview:
      'Lets independent publishers, academic journals, and technical blogs print compact QR codes pointing readers directly to clean XML RSS/Atom feeds with zero social-algorithm middlemen.',
    extraFaqs: [
      {
        question: 'Who uses RSS QR codes today?',
        answer:
          'Indie print zines, newsletter authors, release changelog docs, campus papers, and privacy-focused podcasters.',
      },
      {
        question: 'Does this support Atom feeds and JSON Feed URLs as well as RSS 2.0?',
        answer:
          'Yes—any valid https://.../feed.xml, /atom.xml, or /feed.json URL encodes natively.',
      },
      {
        question: 'What CTA caption works best on print publication colophons?',
        answer:
          'Use "SUBSCRIBE VIA RSS" inside a compact classic frame on your masthead page.',
      },
      {
        question: 'Are generated RSS QR codes permanently active?',
        answer:
          'Yes—static URL encoding guarantees permanent lifetime access.',
      },
    ],
  },
  gs1: {
    protocolStandard: 'GS1 Digital Link v1.2 URI Syntax (Sunrise 2027 2D Ready)',
    encodingMode: 'Alphanumeric / Byte HTTPS Path (/01/GTIN/10/Batch/21/Serial)',
    recommendedEc: 'Level M (15%) or Q (25%) for Retail Packaging Contrast',
    minPrintSize: '18 mm – 28 mm (GS1 minimum X-dimension ≥ 0.40 mm for POS imagers)',
    offlineCapable: false,
    offlineNote: 'Synthesized 100% locally in browser; POS scanners read GTIN locally while shoppers load resolver web pages.',
    supportedApps: 'Retail 2D POS Scanners, iOS Camera, Android Camera, GS1 Resolver Apps',
    seoTitle: 'Free GS1 Digital Link QR Code Generator (Sunrise 2027 GTIN-14) | 2qrcode.com',
    metaDescription:
      'Generate Sunrise 2027-ready GS1 Digital Link QR codes encoding GTIN-14, EAN-13, batch lot (AI 10), expiry (AI 17), and serial numbers (AI 21) in vector SVG.',
    technicalOverview:
      'Constructs compliant GS1 Digital Link URI paths for consumer packaged goods, enabling one 2D matrix on retail packaging to replace legacy linear barcodes while routing shoppers to nutrition, warranty, and recycling pages.',
    extraFaqs: [
      {
        question: 'Will UPC-A and EAN-13 codes work automatically?',
        answer:
          'Yes—inputs under 14 digits are automatically zero-padded to GTIN-14 format inside the /01/ URI segment.',
      },
      {
        question: 'Does this generator support batch lot (AI 10) and expiry date (AI 17)?',
        answer:
          'Yes—optional batch, serial (AI 21), and YYMMDD expiry query parameters append automatically.',
      },
      {
        question: 'Can I point to my own brand resolver domain?',
        answer:
          'Yes—replace id.gs1.org with any HTTPS resolver domain under your brand control.',
      },
      {
        question: 'Why export GS1 codes as vector SVG instead of compressed JPG?',
        answer:
          'Linear and 2D retail printers require razor-sharp module edges so POS laser/imaging scanners decode in under 100 ms.',
      },
    ],
  },
  emergency: {
    protocolStandard: 'ISO/IEC 18004 Offline Plain-Text ICE Medical Alert Block',
    encodingMode: 'UTF-8 Byte Mode (Zero Internet Dependency)',
    recommendedEc: 'Level H (30%) for Helmet, Wallet & Outdoor Durability',
    minPrintSize: '20 mm – 32 mm on Matte Scuff-Resistant Vinyl or Aluminum',
    offlineCapable: true,
    offlineNote: 'Decodes 100% offline inside any camera app—no cellular signal, account, or registry server required.',
    supportedApps: 'iOS Camera, Google Lens, Android Camera, EMT Scanners',
    seoTitle: 'Free Medical Alert & ICE Emergency QR Code Generator (Offline) | 2qrcode.com',
    metaDescription:
      'Create free offline medical alert ICE QR codes with blood type, allergies, medications, and emergency contact phones for helmets, wallets, and hiking tags.',
    technicalOverview:
      'Compiles structured In Case of Emergency notes directly into raw offline QR text modules inside browser memory—zero medical data ever leaves your device.',
    extraFaqs: [
      {
        question: 'Do EMTs need a special app or internet connection to read an ICE QR?',
        answer:
          'No—standard phone cameras reveal the full plain-text medical alert immediately without network access.',
      },
      {
        question: 'Does 2qrcode.com store my health or allergy details?',
        answer:
          'Never. Every byte is compiled strictly inside your local browser RAM and cleared when you close the tab.',
      },
      {
        question: 'What Error Correction level should I choose for sports helmets?',
        answer:
          'Always use Level H (30%) so rain droplets, grit, or light scratches do not prevent scanning.',
      },
      {
        question: 'What details should stay off an external emergency sticker?',
        answer:
          'Avoid printing home street addresses or government ID numbers; stick to allergies, medications, blood type, and an emergency phone.',
      },
    ],
  },
  pettag: {
    protocolStandard: 'ISO/IEC 18004 Offline Plain-Text Pet Identification Payload',
    encodingMode: 'UTF-8 Byte Mode (Zero Subscription / Zero Server)',
    recommendedEc: 'Level H (30%) for Collar Scratch Resistance',
    minPrintSize: '18 mm – 26 mm Engraved Anodized Tag or Laminated Patch',
    offlineCapable: true,
    offlineNote: 'No pet registry subscription—finders read phone numbers and notes straight from the tag offline.',
    supportedApps: 'All iPhone & Android Native Camera Apps',
    seoTitle: 'Free Lost Pet ID Collar Tag QR Code Generator (No Subscription) | 2qrcode.com',
    metaDescription:
      'Build permanent waterproof lost-pet collar QR tags encoding pet name, owner phones, vet info, and reward notes offline—zero apps or monthly fees.',
    technicalOverview:
      'Encodes direct pet reunification details as permanent static text instead of fragile third-party redirect links, ensuring collar tags remain readable for your pet’s entire life.',
    extraFaqs: [
      {
        question: 'Why prefer offline text over a pet-tracker subscription link?',
        answer:
          'Subscription tags stop working if a startup folds or a card expires; static text QR codes never expire.',
      },
      {
        question: 'Can laser engravers import the SVG download directly?',
        answer:
          'Yes—vector SVG output imports cleanly into LightBurn, EZCad, Illustrator, and metal tag engraving workflows.',
      },
      {
        question: 'What surface contrast scans fastest on dog tags?',
        answer:
          'Matte black anodized metal with crisp silver/white etching or white waterproof vinyl with jet black ink.',
      },
      {
        question: 'Should I include two phone numbers?',
        answer:
          'Yes—adding a backup number (spouse, neighbor, or vet) ensures fast contact if your primary phone is silent.',
      },
    ],
  },
  teams: {
    protocolStandard: 'HTTPS Universal App Link (teams.microsoft.com)',
    encodingMode: 'UTF-8 Byte Mode (URL)',
    recommendedEc: 'Level M (15%) to Keep Long Invite Tokens Spacious',
    minPrintSize: '30 mm – 45 mm for Conference Table Tents & Room Doors',
    offlineCapable: false,
    offlineNote: 'QR image compiles locally; opening the call requires internet access.',
    supportedApps: 'Microsoft Teams iOS/Android, Edge, Chrome, Safari',
    seoTitle: 'Free Microsoft Teams Meeting Room QR Code Generator | 2qrcode.com',
    metaDescription:
      'Turn Microsoft Teams meeting invite URLs into clean scannable QR codes for conference room signs, hybrid training handouts, and webinar decks.',
    technicalOverview:
      'Encodes official Microsoft Teams meetup-join URLs with balanced Error Correction so long enterprise tenant tokens stay crisp and rapidly scannable in dim boardrooms.',
    extraFaqs: [
      {
        question: 'Why print long Teams links at 30 mm or larger?',
        answer:
          'Enterprise meeting tokens create denser QR matrices, so larger print widths help phone cameras focus rapidly.',
      },
      {
        question: 'Does scanning open the Microsoft Teams mobile app directly?',
        answer:
          'Yes—iOS and Android devices with Teams installed route straight into the meeting lobby.',
      },
      {
        question: 'Can I reuse one room QR across multiple recurring meetings?',
        answer:
          'Yes—recurring Microsoft Teams channel or meeting links keep the same join URL indefinitely.',
      },
      {
        question: 'Are generated Teams QR codes private?',
        answer:
          'Yes—URLs stay inside your browser memory and are never logged on external servers.',
      },
    ],
  },
  trustpilot: {
    protocolStandard: 'Trustpilot Direct Evaluation URI (https://www.trustpilot.com/evaluate/{domain})',
    encodingMode: 'Alphanumeric / Byte Mode (Compact Short URL)',
    recommendedEc: 'Level H (30%) — Ideal for Adding Center Brand Logo',
    minPrintSize: '20 mm – 28 mm on Unboxing Cards, Receipts & Invoices',
    offlineCapable: false,
    offlineNote: 'Generates locally; shoppers need mobile data to submit their review.',
    supportedApps: 'iOS Camera, Android Camera, All Mobile Browsers',
    seoTitle: 'Free Trustpilot Review QR Code Generator for Receipts & Packaging | 2qrcode.com',
    metaDescription:
      'Create free custom Trustpilot review QR codes linking straight to your evaluate page for receipts, shipping inserts, invoices, and store counters.',
    technicalOverview:
      'Builds compact, low-density Trustpilot evaluation links that keep QR module counts low and highly tolerant of logos, kraft packaging ink, and small receipt footers.',
    extraFaqs: [
      {
        question: 'Do I enter my full URL or just my business domain?',
        answer:
          'Enter just your domain (e.g., example.com)—the generator strips https:// and www. automatically.',
      },
      {
        question: 'Can I print a Trustpilot QR code on thermal POS receipts?',
        answer:
          'Yes—use pure black-on-white at 24 mm or wider with Level M or Q error correction for sharp thermal dots.',
      },
      {
        question: 'Does this link expire or limit review scans?',
        answer:
          'Never—direct static URLs stay permanently active with unlimited scans.',
      },
      {
        question: 'What CTA caption lifts scan rate on unboxing cards?',
        answer:
          'Short outcome copy like "RATE YOUR ORDER" or "LEAVE A REVIEW" outperforms unlabeled squares.',
      },
    ],
  },
  applemaps: {
    protocolStandard: 'Apple Maps Web & Universal Link (https://maps.apple.com/)',
    encodingMode: 'UTF-8 Byte Mode (Address or GPS daddr Query)',
    recommendedEc: 'Level Q (25%) for Flyers, Invites & Outdoor Signs',
    minPrintSize: '22 mm – 32 mm on Event Invites & Valet Tags',
    offlineCapable: false,
    offlineNote: 'Compiled locally; route calculation loads live maps over mobile data.',
    supportedApps: 'Apple Maps (iOS/macOS) & Modern Mobile Browsers',
    seoTitle: 'Free Apple Maps Directions & Pin QR Code Generator | 2qrcode.com',
    metaDescription:
      'Generate free Apple Maps turn-by-turn direction QR codes using exact street addresses or GPS coordinates for wedding invites, clinics, and storefronts.',
    technicalOverview:
      'Produces clean maps.apple.com universal links supporting named labels alongside exact street addresses or decimal latitude/longitude pairs for precision drop-off routing.',
    extraFaqs: [
      {
        question: 'Should I use GPS coordinates or a street address?',
        answer:
          'Use coordinates for large parks, campuses, farm venues, or rear entrances; street addresses work best for downtown storefronts.',
      },
      {
        question: 'Does scanning launch Apple Maps immediately on iPhones?',
        answer:
          'Yes—iOS recognizes maps.apple.com links natively and opens turn-by-turn route preview in one tap.',
      },
      {
        question: 'What about Android guests scanning the same invitation?',
        answer:
          'Add a companion Google Maps or universal geo: QR code on cross-platform event flyers if needed.',
      },
      {
        question: 'Are generated Apple Maps QR codes free for commercial signage?',
        answer:
          'Yes—100% free with royalty-free commercial print rights and SVG vector export.',
      },
    ],
  },
  waze: {
    protocolStandard: 'Waze Universal Deep Link (https://waze.com/ul?ll=lat,lng&navigate=yes)',
    encodingMode: 'UTF-8 Byte Mode (Compact Coordinate Deep Link)',
    recommendedEc: 'Level Q (25%) for Dashboard Passes & Parking Permits',
    minPrintSize: '22 mm – 32 mm on Permits, Flyers & Gate Signs',
    offlineCapable: false,
    offlineNote: 'Generated locally; Waze uses live data for traffic routing.',
    supportedApps: 'Waze Mobile App (iOS & Android) + Mobile Web Fallback',
    seoTitle: 'Free Waze Navigation QR Code Generator for Event Parking & Docks | 2qrcode.com',
    metaDescription:
      'Create free Waze turn-by-turn navigation QR codes from exact GPS coordinates for festival parking gates, delivery docks, and rural venue invitations.',
    technicalOverview:
      'Formats official Waze deep links with navigate=yes and optional zoom parameters so incoming drivers bypass slow street-address searches and route directly to the exact drivable gate.',
    extraFaqs: [
      {
        question: 'Where do I find decimal latitude and longitude for my parking gate?',
        answer:
          'Right-click or long-press the exact entrance pin on Google Maps or Apple Maps and copy the two decimal numbers.',
      },
      {
        question: 'Does Waze work on both iPhone and Android?',
        answer:
          'Yes—the waze.com/ul universal link launches Waze on both platforms when installed.',
      },
      {
        question: 'Is this code low-density enough for tiny delivery stickers?',
        answer:
          'Yes—coordinate Waze links are short (~50 chars), producing spacious, easy-to-scan squares even at 20 mm.',
      },
      {
        question: 'Do Waze QR codes ever expire?',
        answer:
          'Never—static deep links remain permanently valid as long as your entrance coordinates stay unchanged.',
      },
    ],
  },
  stripe: {
    protocolStandard: 'HTTPS Hosted Checkout Link (https://buy.stripe.com/...)',
    encodingMode: 'UTF-8 Byte Mode (Direct Merchant Checkout URI)',
    recommendedEc: 'Level H (30%) for Counter Plaques & Branded Logos',
    minPrintSize: '26 mm – 38 mm Behind Acrylic Counter Stands',
    offlineCapable: false,
    offlineNote: 'Compiled 100% locally with zero transaction proxy; checkout runs directly on Stripe.',
    supportedApps: 'Apple Pay, Google Pay, Safari, Chrome, All Mobile Cameras',
    seoTitle: 'Free Stripe Payment Link QR Code Generator for Invoices & Counters | 2qrcode.com',
    metaDescription:
      'Turn any Stripe Payment Link (buy.stripe.com) into a permanent custom QR code for PDF invoices, market booths, and donations with zero extra fees.',
    technicalOverview:
      'Encodes official hosted Stripe Payment Links directly into crisp print-ready SVG/PNG squares so small merchants accept Apple Pay and card payments without extra hardware.',
    extraFaqs: [
      {
        question: 'Does 2qrcode.com charge any fee or intercept Stripe payments?',
        answer:
          'No—the QR points straight to your own buy.stripe.com URL with zero middleware or commission.',
      },
      {
        question: 'Should I mount a counter Stripe QR code behind acrylic?',
        answer:
          'Yes—placing your plaque inside sealed matte acrylic alongside your business name deters sticker swapping.',
      },
      {
        question: 'Can clients pay using Apple Pay or Google Pay after scanning?',
        answer:
          'Yes—Stripe hosted Payment Links automatically surface mobile wallets supported by the buyer’s device.',
      },
      {
        question: 'Is a Payment Link reusable across multiple invoices?',
        answer:
          'Yes—unless you restrict quantities inside Stripe, one static link handles unlimited checkouts.',
      },
    ],
  },
  snapchat: {
    protocolStandard: 'Snapchat Universal Add-Friend Link (https://www.snapchat.com/add/{user})',
    encodingMode: 'Alphanumeric / Byte Mode (Short Direct URI)',
    recommendedEc: 'Level H (30%) — Great for Brand Logos & Mirrors',
    minPrintSize: '20 mm – 30 mm on Hangtags, Packaging & Posters',
    offlineCapable: false,
    offlineNote: 'Generated locally; profile lookup uses mobile internet.',
    supportedApps: 'Native iOS/Android Camera & Snapchat App',
    seoTitle: 'Free Snapchat Add Friend Profile QR Code Generator (Vector SVG) | 2qrcode.com',
    metaDescription:
      'Create sharp vector SVG Snapchat add-friend QR codes that scan in any native phone camera for hangtags, campus booths, mirrors, and merch boxes.',
    technicalOverview:
      'Replaces blurry raster Snapcode screenshots with infinitely scalable ISO/IEC 18004 vector squares that open cleanly from default iPhone and Android cameras.',
    extraFaqs: [
      {
        question: 'Can I paste my handle with or without the @ symbol?',
        answer:
          'Either works—the generator automatically removes any leading @ symbol.',
      },
      {
        question: 'Does scanning work from the regular phone camera?',
        answer:
          'Yes—standard HTTPS add-friend URLs work everywhere, unlike proprietary Snapcodes that need the Snapchat camera.',
      },
      {
        question: 'What color palette scans cleanly while matching Snapchat?',
        answer:
          'Use jet black dots (#111111) on light yellow (#FFF4B8) or crisp white (#FFFFFF) backgrounds.',
      },
      {
        question: 'Do Snapchat profile QR codes expire?',
        answer:
          'Never—as long as your username stays unchanged, the printed code stays active permanently.',
      },
    ],
  },
  bluesky: {
    protocolStandard: 'AT Protocol / Bluesky Web Link (https://bsky.app/profile/{handle})',
    encodingMode: 'UTF-8 Byte Mode (Handle or Starter Pack URL)',
    recommendedEc: 'Level Q (25%) or H (30%) for Conference Slides & Badges',
    minPrintSize: '20 mm – 30 mm on Badges, Book Jackets & Print Zines',
    offlineCapable: false,
    offlineNote: 'Generated locally; Bluesky profile loading requires network access.',
    supportedApps: 'Bluesky Mobile App, iOS Camera, Android Camera, All Browsers',
    seoTitle: 'Free Bluesky Profile & Starter Pack QR Code Generator | 2qrcode.com',
    metaDescription:
      'Generate custom Bluesky profile and Starter Pack QR codes for .bsky.social or custom-domain handles on conference slides, books, and posters.',
    technicalOverview:
      'Accepts both standard AT Protocol handles, verified domain handles, and complete Starter Pack links to generate crisp vector squares for journalists, researchers, and creators.',
    extraFaqs: [
      {
        question: 'Are custom-domain Bluesky handles supported?',
        answer:
          'Yes—enter your verified domain (e.g., yourname.org) without @ to produce a clean bsky.app profile URL.',
      },
      {
        question: 'Can I generate a QR code for a Bluesky Starter Pack instead?',
        answer:
          'Yes—paste the full https://bsky.app/starter-pack/... link directly into the handle field.',
      },
      {
        question: 'What frame text works best on presentation Q&A slides?',
        answer:
          'Short calls to action like "FOLLOW ON BLUESKY" drive quick mid-talk scans from back-row attendees.',
      },
      {
        question: 'Is SVG download free for conference posters?',
        answer:
          'Yes—vector SVG downloads stay razor-sharp at billboard or backdrop scale with zero login required.',
      },
    ],
  },
  reddit: {
    protocolStandard: 'HTTPS Reddit Subreddit / User / Post URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%) · Level H (30%) with Logo',
    minPrintSize: '20 × 20 mm (0.8 in) at 300 DPI',
    offlineCapable: false,
    offlineNote: 'Generates locally offline; camera opens Reddit app or browser online.',
    supportedApps: 'Reddit iOS & Android Apps, Mobile Safari, Chrome, All QR Scanners',
    seoTitle: 'Free Reddit Subreddit & AMA QR Generator | 2qrcode.com',
    metaDescription:
      'Create permanent static Reddit QR codes for subreddits (r/), profiles (u/), and AMA threads free with vector SVG export and no signup.',
    technicalOverview:
      'Encodes direct Reddit HTTPS destinations without any paid redirect wrapper so offline product manuals, slides, and stickers open straight inside the Reddit app.',
    extraFaqs: [
      {
        question: 'Can I link directly to a Reddit AMA post or comment thread?',
        answer: 'Yes—paste the full reddit.com/r/.../comments/... URL and the QR encodes it verbatim.',
      },
      {
        question: 'Does this Reddit QR code ever expire?',
        answer: 'Never. Static ISO/IEC 18004 codes have zero redirect server dependencies and work forever at $0/year.',
      },
      {
        question: 'Can I add our community emblem in the center?',
        answer: 'Yes—switch Error Correction to Level H (30%) inside QR Customizer Studio and upload a clean square icon.',
      },
      {
        question: 'What print size is recommended on meetup flyers?',
        answer: 'Print at least 25 × 25 mm for handheld flyers and follow the 10:1 distance rule for stage slides and banners.',
      },
    ],
  },
  mastodon: {
    protocolStandard: 'Fediverse / ActivityPub HTTPS Profile URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%) · Level H (30%) with Logo',
    minPrintSize: '22 × 22 mm (0.9 in) at 300 DPI',
    offlineCapable: false,
    offlineNote: 'Compiles in browser RAM; opens your federated Mastodon server online.',
    supportedApps: 'Mastodon, Ivory, Tusky, Ice Cubes, All Mobile Browsers',
    seoTitle: 'Free Mastodon Fediverse QR Generator | 2qrcode.com',
    metaDescription:
      'Build permanent Mastodon profile QR codes for any server (@user@instance) free in your browser with vector SVG/PNG export and no signup.',
    technicalOverview:
      'Formats @username@instance.tld handles or custom university/self-hosted URLs into permanent static QR squares with zero tracking hops.',
    extraFaqs: [
      {
        question: 'Does it work with custom self-hosted Mastodon servers?',
        answer: 'Yes—enter @you@yourdomain.org or paste the full profile URL and it routes directly to your exact server.',
      },
      {
        question: 'Are Mastodon QR codes safe for conference slides?',
        answer: 'Yes—use vector SVG so edges stay sharp on large projection screens and keep a 4-module white Quiet Zone.',
      },
      {
        question: 'Does 2qrcode.com track scans on my Mastodon QR?',
        answer: 'No. Zero redirects, zero accounts, and zero analytics trackers are wrapped around your profile link.',
      },
      {
        question: 'What error correction level should I use with a logo?',
        answer: 'Always select Level H (30%) before placing an icon over the center of your QR code.',
      },
    ],
  },
  medium: {
    protocolStandard: 'HTTPS Medium Handle / Custom Domain URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%) · Level H (30%) with Logo',
    minPrintSize: '20 × 20 mm (0.8 in) at 300 DPI',
    offlineCapable: false,
    offlineNote: 'Generates locally offline; opens your Medium story or profile online.',
    supportedApps: 'Medium App (iOS & Android), Mobile Safari, Chrome, All Scanners',
    seoTitle: 'Free Medium Article & Profile QR Maker | 2qrcode.com',
    metaDescription:
      'Turn Medium @handles, publications, and flagship essays into permanent free QR codes with vector SVG/PNG downloads and zero signup.',
    technicalOverview:
      'Writes direct Medium profile or custom-domain publication links into clean ISO/IEC 18004 modules ideal for book sleeves, decks, and workshop handouts.',
    extraFaqs: [
      {
        question: 'Can I encode a single Medium story link instead of my profile?',
        answer: 'Yes—paste the complete https://medium.com/... article URL directly into the input box.',
      },
      {
        question: 'Are custom-domain Medium publications supported?',
        answer: 'Yes—paste your custom https://blog.yourdomain.com URL and it encodes untouched.',
      },
      {
        question: 'Why export SVG instead of low-res PNG for books?',
        answer: 'Vector SVG scales cleanly for offset printing with zero fuzzy edges around small QR dots.',
      },
      {
        question: 'Is there a scan limit or subscription fee?',
        answer: 'Never. Static codes stay scannable permanently with unlimited scans at $0/year.',
      },
    ],
  },
  substack: {
    protocolStandard: 'HTTPS Substack Publication /subscribe URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level M (15%) · Level H (30%) with Logo',
    minPrintSize: '22 × 22 mm (0.9 in) at 300 DPI',
    offlineCapable: false,
    offlineNote: 'Compiles offline; sends mobile readers straight to your subscribe page.',
    supportedApps: 'Substack App, iOS Safari, Android Chrome, All Standard QR Scanners',
    seoTitle: 'Free Substack Newsletter QR Generator | 2qrcode.com',
    metaDescription:
      'Create permanent Substack QR codes linking straight to /subscribe for books, talks, and flyers—free forever with SVG and PNG downloads.',
    technicalOverview:
      'Supports both name.substack.com subdomains and custom newsletter domains, with a one-click toggle to open /subscribe directly to lift email conversion.',
    extraFaqs: [
      {
        question: 'Should I turn on the direct /subscribe toggle?',
        answer: 'Yes for live talks and bookmarks—it removes homepage scrolling so visitors enter their email immediately.',
      },
      {
        question: 'Does it work with custom Substack domains?',
        answer: 'Yes—paste your full https://news.yourdomain.com URL and it preserves your domain cleanly.',
      },
      {
        question: 'What size works on a keynote closing slide?',
        answer: 'Display the QR at roughly 30% of slide height inside a solid white padded box for back-row scanning.',
      },
      {
        question: 'Do printed Substack QR codes expire?',
        answer: 'No. Static QR matrices work forever with zero monthly fees or redirect outages.',
      },
    ],
  },
  line: {
    protocolStandard: 'LINE Official Account (line.me / lin.ee) URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) or Level H (30%)',
    minPrintSize: '25 × 25 mm (1.0 in) on Counter Plaques',
    offlineCapable: false,
    offlineNote: 'Compiles locally offline; opens LINE add-friend prompt online.',
    supportedApps: 'LINE App (iOS & Android), Native Phone Cameras across APAC',
    seoTitle: 'Free LINE Official Account QR Generator | 2qrcode.com',
    metaDescription:
      'Build crisp vector LINE add-friend and Official Account QR codes (@id or lin.ee) for counters, receipts, and packaging with free SVG export.',
    technicalOverview:
      'Converts LINE Official Account handles or lin.ee invite URLs into razor-sharp ISO/IEC 18004 vectors with guaranteed luminance contrast for retail plaques.',
    extraFaqs: [
      {
        question: 'Can I paste a short lin.ee link instead of an @ID?',
        answer: 'Yes—paste any official https://lin.ee/... or https://line.me/... link directly into the field.',
      },
      {
        question: 'What green color scans reliably on indoor counters?',
        answer: 'Use deep green (#007834) or charcoal (#111111) over pure white (#FFFFFF) for strong 4:1+ contrast.',
      },
      {
        question: 'Can I print multiple branch LINE QRs at once?',
        answer: 'Yes—upload a CSV of branch invite links inside our Batch CSV-to-ZIP studio to export all files offline.',
      },
      {
        question: 'Why use vector SVG instead of LINE app screenshots?',
        answer: 'Vector SVG stays razor-sharp on glossy acrylic stands and large window decals with zero pixel blur.',
      },
    ],
  },
  signal: {
    protocolStandard: 'Signal Direct (signal.me) & Group Invite URI',
    encodingMode: 'ISO/IEC 18004 8-Bit Byte Mode',
    recommendedEc: 'Level Q (25%) · Level H (30%) with Logo',
    minPrintSize: '22 × 22 mm (0.9 in) at 300 DPI',
    offlineCapable: true,
    offlineNote: '100% browser-local compilation in RAM—works with Wi-Fi disconnected.',
    supportedApps: 'Signal App (iOS, Android, Desktop), Native Camera Scanners',
    seoTitle: 'Free Signal Chat & Group QR Generator | 2qrcode.com',
    metaDescription:
      'Create private Signal chat (signal.me) and group invite QR codes locally in your browser with zero uploads, zero logs, and free SVG export.',
    technicalOverview:
      'Compiles sensitive Signal phone numbers or group links purely inside client-side memory so journalists, teams, and privacy-first groups never leak invites to cloud servers.',
    extraFaqs: [
      {
        question: 'Can I use this Signal QR tool with internet turned off?',
        answer: 'Yes—once loaded, turn on airplane mode and generate/download your SVG or PNG completely offline.',
      },
      {
        question: 'Are Signal group invite URLs supported?',
        answer: 'Yes—paste the complete https://signal.group/... URL directly into the input field.',
      },
      {
        question: 'Are my phone number or invite links ever logged?',
        answer: 'No. Static QR generation runs entirely inside your browser with zero server uploads or tracking.',
      },
      {
        question: 'Why avoid dynamic QR shorteners for Signal?',
        answer: 'Dynamic shorteners log IP addresses, timestamps, and user agents—and break if the vendor shuts down.',
      },
    ],
  },
};

export const WORKSPACE_PROFILES: Record<string, ToolTechnicalProfile> = {
  customizer: {
    toolId: 'customizer',
    protocolStandard: 'ISO/IEC 18004 Vector & HTML5 Canvas Renderer',
    encodingMode: 'Reed-Solomon Error Correction Levels L / M / Q / H',
    recommendedEc: 'Level H (30%) Automatically Recommended for Brand Logos',
    minPrintSize: 'Variable · 20 mm to 2000 mm+ via True Vector SVG',
    offlineCapable: true,
    offlineNote: '100% client-side canvas & XML SVG synthesis—zero design upload.',
    supportedApps: 'Adobe Illustrator, Figma, Canva, InDesign, Commercial Print Presses',
    seoTitle: 'Full-Featured Branded QR Customizer Studio | 2qrcode.com',
    metaDescription:
      'Design high-contrast custom QR codes with rounded/classy dots, corner eyes, linear gradients, center brand logos, CTA frames, and 300 DPI SVG/PNG export.',
    technicalOverview:
      'Combines live contrast-safety guardrails with customizable dot geometry, independent corner eye styling, linear color gradients, centered vector/PNG logos, and conversion-tested CTA frames.',
    extraFaqs: [
      {
        question: 'How large can I scale a logo in the center without breaking camera scans?',
        answer:
          'Keep logos between 18% and 24% of code width and pair with Level H (30%) error correction so redundant data modules remain fully intact around the center.',
      },
      {
        question: 'Does adding a gradient reduce QR scannability?',
        answer:
          'Never—as long as both gradient colors remain visibly dark against a bright background (at least a 4:1 luminance contrast ratio) and you avoid light pastel dots.',
      },
      {
        question: 'Why does the Customizer export vector SVG in addition to 1024px PNG?',
        answer:
          'Print designers need resolution-independent SVG curves for billboards, packaging sleeves, and menus without pixel stair-stepping.',
      },
      {
        question: 'Are uploaded brand logos sent to 2qrcode.com servers?',
        answer:
          'Never—your uploaded logo stays purely in browser memory and composites locally onto your Canvas/SVG download.',
      },
      {
        question: 'What CTA frame converts best across print flyers and counters?',
        answer:
          'Bottom Bar frames with crisp 2–3 word verbs ("SCAN TO PAY", "JOIN WI-FI", "LEAVE A REVIEW") consistently boost scan curiosity.',
      },
    ],
  },
  batch: {
    toolId: 'batch',
    protocolStandard: 'Client-Side RFC 4180 CSV + JSZip Batch Archive Engine',
    encodingMode: 'Bulk Static URL, vCard 3.0, Wi-Fi, SKU & Plaintext Encoder',
    recommendedEc: 'Level M (15%) or Level Q (25%) for Multi-Item Runs',
    minPrintSize: 'Configurable 512px to 2048px PNG + Scalable Vector SVG',
    offlineCapable: true,
    offlineNote: 'Processes 100% of spreadsheets locally in browser memory—zero CSV upload.',
    supportedApps: 'Excel, Google Sheets, Airtable, Notion CSV Exports, ERP Systems',
    seoTitle: 'Batch CSV QR Code Generator (Bulk ZIP & Print Sheet Export) | 2qrcode.com',
    metaDescription:
      'Generate dozens or hundreds of branded static QR codes from any CSV or Excel export in seconds—download one clean ZIP of SVG/PNG files or print sheets.',
    technicalOverview:
      'Parses comma, semicolon, or tab-delimited spreadsheets directly in your browser, maps columns into URL, vCard, Wi-Fi, or SKU payloads, applies unified branding/frames, and bundles clean named files into one instant ZIP archive.',
    extraFaqs: [
      {
        question: 'Is there a hard limit or paywall on how many CSV rows I can convert?',
        answer:
          'No paywall—small and medium batches of hundreds of labeled QR codes process smoothly in seconds directly inside browser memory.',
      },
      {
        question: 'Is my confidential employee vCard or inventory spreadsheet uploaded anywhere?',
        answer:
          'Never! Zero CSV rows leave your computer—parsing, QR matrix generation, and ZIP packaging execute 100% locally in JavaScript.',
      },
      {
        question: 'Can I automatically name each exported SVG/PNG using a Name or SKU column?',
        answer:
          'Yes—map any column as the Filename Label and every exported asset inside the ZIP receives its sanitized row label automatically.',
      },
      {
        question: 'Can I generate a ready-to-print multi-column QR sheet straight from my batch?',
        answer:
          'Yes! Use the built-in Print Sheet output mode for sticker sheets, asset labels, or conference desk cards.',
      },
      {
        question: 'Does Batch mode support European semicolon (;) CSVs exported from Excel?',
        answer:
          'Yes—our CSV parser automatically detects comma, semicolon, and tab delimiters.',
      },
    ],
  },
  converter: {
    toolId: 'converter',
    protocolStandard: 'ISO/IEC 18004 10:1 Scan Distance & 300 DPI Print Math',
    encodingMode: 'Metric (mm/cm) ↔ Imperial (in) ↔ Raster Pixel Resolution',
    recommendedEc: 'Applies across Levels L, M, Q & H',
    minPrintSize: '20 mm (0.8 in) absolute commercial floor',
    offlineCapable: true,
    offlineNote: 'Instant real-time browser math—usable at print presses without login.',
    supportedApps: 'Prepress Operators, Graphic Designers, Billboard & Packaging Teams',
    seoTitle: 'QR Print Metric Converter (10:1 Rule & 300 DPI Pixel Math) | 2qrcode.com',
    metaDescription:
      'Calculate exact QR code print dimensions in millimeters, centimeters, inches, and 300 DPI pixels from any scanning distance using the 10:1 ratio.',
    technicalOverview:
      'Translates real-world viewing distances (meters or feet) into minimum safe module sizes using the industry-standard 10:1 ratio, plus 300 DPI, 150 DPI, and 72 DPI pixel targets.',
    extraFaqs: [
      {
        question: 'What is the 10:1 QR code scanning distance rule?',
        answer:
          'For reliable smartphone autofocus across camera sensors, the QR code width should be at least 1/10th of the expected scanning distance (e.g., 200 mm wide at 2 meters).',
      },
      {
        question: 'Why does 300 DPI matter when exporting PNG instead of SVG?',
        answer:
          'Commercial offset printers require 300 pixels per inch; a 50 mm (2 in) PNG printed at 300 DPI must be at least 591 × 591 px so dot edges never look jagged.',
      },
      {
        question: 'Does the 10:1 rule change for dense QR codes like vCards or PIX?',
        answer:
          'Yes! Denser QR codes (Version 5+) contain smaller dots inside the same overall width—our Optimal Print Size adds a 25% safety buffer to keep scanning effortless.',
      },
      {
        question: 'Why do thermal shipping label printers need integer pixel scaling at 203 DPI?',
        answer:
          '203 DPI thermal printheads lack anti-aliasing, so matching crisp pixel multiples prevents fuzzy module dithering.',
      },
      {
        question: 'Can I print a reference table straight for my design studio wall?',
        answer:
          'Yes—click the built-in Print Guide button to print the preset physical distance reference chart cleanly.',
      },
    ],
  },
  scanner: {
    toolId: 'scanner',
    protocolStandard: 'ISO/IEC 18004 + RFC 5545 iCalendar + RFC 6350 vCard + Anti-Quishing Audit',
    encodingMode: 'Client-Side Image / Camera Decoding (PNG, JPG, WebP, SVG, Live Video)',
    recommendedEc: 'Inspects All QR Error Correction Levels (L, M, Q, H)',
    minPrintSize: 'Validates uploaded screenshots, print proofs & webcam frames locally',
    offlineCapable: true,
    offlineNote: '100% browser-local image/camera pixel decoding—zero server uploads.',
    supportedApps: 'iCalendar (.ics), Apple/Google Calendar, Contacts (.vcf), Wi-Fi, TOTP, SEPA, UPI',
    seoTitle: 'Free Online QR Code Scanner & iCalendar Decoder — Private, No Upload | 2qrcode.com',
    metaDescription:
      'Scan and decode any QR code from an image upload, pasted screenshot, or webcam locally in your browser. Extracts VCALENDAR/VEVENT (.ics), Wi-Fi, vCard, and flags phishing URLs.',
    technicalOverview:
      'Decodes QR matrices directly inside browser memory via HTML5 Canvas & jsQR without uploading sensitive screenshots, extracts structured RFC 5545 iCalendar events into downloadable .ics files, formats Wi-Fi and vCard records, and runs anti-quishing safety inspections before opening links.',
    extraFaqs: [
      {
        question: 'Does uploading a QR code screenshot or using the webcam send images to a server?',
        answer:
          'Never. Pixel sampling and QR matrix decoding execute strictly in browser memory via Canvas 2D and JavaScript—zero image frames or decoded passwords leave your device.',
      },
      {
        question: 'Can this decoder parse iCalendar BEGIN:VCALENDAR and BEGIN:VEVENT QR codes into .ics files?',
        answer:
          'Yes. When an iCalendar QR code is decoded, the tool parses SUMMARY, DTSTART, DTEND, LOCATION, DESCRIPTION, and ORGANIZER fields and offers a one-click Download .ics file button.',
      },
      {
        question: 'How does the Anti-Quishing security check protect me before clicking a scanned URL?',
        answer:
          'Every decoded URL stays un-clicked until you review it. Dangerous schemes (javascript:, data:, vbscript:) are blocked, and unencrypted HTTP links, raw IP hosts, punycode (xn--), @ credentials, and opaque URL shorteners trigger clear warnings.',
      },
      {
        question: 'Can I test-scan my exported QR code before printing 1,000 copies?',
        answer:
          'Yes—upload or paste your exported PNG, JPG, or SVG directly into the scanner to verify the exact decoded payload and field formatting prior to commercial print production.',
      },
    ],
  },
};

export function getToolTechnicalProfile(tool: QRGeneratorTool): ToolTechnicalProfile {
  const custom = TOOL_SPECS_MAP[tool.id];
  if (custom) {
    return { toolId: tool.id, ...custom };
  }

  return {
    toolId: tool.id,
    protocolStandard: `${tool.name} Static Payload Standard`,
    encodingMode: 'ISO/IEC 18004 8-Bit Byte / Structured URI Mode',
    recommendedEc: 'Level Q (25%) · Level H (30%) when using Center Logos',
    minPrintSize: '25 × 25 mm (1.0 in) minimum at 300 DPI',
    offlineCapable: false,
    offlineNote: 'Encodes locally in your browser with permanent static matrix reliability.',
    supportedApps: 'iOS Camera, Android Google Lens, All Standard 2D Scanners',
    seoTitle: `${tool.name} – Free Static QR Code Generator (SVG & PNG) | 2qrcode.com`,
    metaDescription: `${tool.shortDescription} Create a permanent, never-expiring ${tool.name} QR code for free with custom branding and 300 DPI SVG/PNG download.`,
    technicalOverview: tool.detailedDescription,
    extraFaqs: [
      {
        question: `Does this ${tool.name} QR code ever expire or require a monthly subscription?`,
        answer:
          'Never. Every QR code created on 2qrcode.com writes your data statically into the matrix with zero server dependency, unlimited scans, and $0 ongoing fees.',
      },
      {
        question: `Can I add my business logo and custom brand colors to this ${tool.name} QR?`,
        answer:
          'Yes—use the right-hand QR Customizer Studio to upload your logo, select Level H (30%) error correction, customize dot styles, and add a call-to-action frame.',
      },
      {
        question: `What export file should I download for print vs digital use?`,
        answer:
          'Choose vector SVG for flyers, cards, signs, and commercial printing at any scale, or 1024px PNG for websites, emails, and slide decks.',
      },
      {
        question: `Is my ${tool.name} input stored or tracked by 2qrcode.com?`,
        answer:
          'No—encoding happens 100% client-side inside your browser with zero account sign-up and zero analytics hijacking.',
      },
    ],
  };
}

export function getWorkspaceProfile(
  workspaceId: 'customizer' | 'batch' | 'converter' | 'scanner'
): ToolTechnicalProfile {
  return WORKSPACE_PROFILES[workspaceId];
}
