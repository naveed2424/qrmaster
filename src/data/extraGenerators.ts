import { QRGeneratorTool } from '../types/qr';

export const EXTRA_QR_GENERATORS: QRGeneratorTool[] = [
  {
    id: 'sepa',
    name: 'SEPA EPC Bank Transfer (EUR)',
    category: 'finance',
    iconName: 'Banknote',
    badge: 'EPC QR',
    shortDescription: 'Generate official European Payments Council (GiroCode) bank transfer QR codes in Euros.',
    detailedDescription:
      'Follows the EPC069-12 standard used by banking apps across Germany, Austria, Belgium, Finland, and the Netherlands to pre-fill IBAN, BIC, recipient, amount, and invoice reference.',
    rating: 4.9,
    ratingCount: 3180,
    fields: [
      { id: 'name', label: 'Beneficiary Name', type: 'text', defaultValue: 'Nordic Print GmbH', required: true },
      { id: 'iban', label: 'IBAN Account Number', type: 'text', defaultValue: 'DE89370400440532013000', required: true },
      { id: 'bic', label: 'BIC / SWIFT (Optional)', type: 'text', defaultValue: 'COBADEFFXXX' },
      { id: 'amount', label: 'Amount in EUR (Optional)', type: 'text', placeholder: '149.50', defaultValue: '149.50' },
      { id: 'reference', label: 'Invoice / Remittance Purpose', type: 'text', defaultValue: 'INV-2026-8841' },
    ],
    defaultValues: {
      name: 'Nordic Print GmbH',
      iban: 'DE89370400440532013000',
      bic: 'COBADEFFXXX',
      amount: '149.50',
      reference: 'INV-2026-8841',
    },
    defaultPayloadGenerator: (v) => {
      const stripLineBreaks = (raw: unknown) =>
        String(raw ?? '')
          .replace(/[\r\n\t\u0000-\u001f\u007f]+/g, ' ')
          .replace(/\s{2,}/g, ' ')
          .trim();

      const cleanIban = stripLineBreaks(v.iban)
        .replace(/[^a-zA-Z0-9]/g, '')
        .toUpperCase()
        .slice(0, 34);
      const cleanBic = stripLineBreaks(v.bic)
        .replace(/[^a-zA-Z0-9]/g, '')
        .toUpperCase()
        .slice(0, 11);
      const cleanName = stripLineBreaks(v.name).slice(0, 70);

      const rawAmount = stripLineBreaks(v.amount)
        .replace(/eur|€/gi, '')
        .replace(/[\s\u00a0\u202f']/g, '');

      let normalizedAmount = '';
      if (rawAmount) {
        const lastComma = rawAmount.lastIndexOf(',');
        const lastDot = rawAmount.lastIndexOf('.');
        let decimalReady = rawAmount;
        if (lastComma !== -1 && lastDot !== -1) {
          decimalReady =
            lastComma > lastDot
              ? rawAmount.replace(/\./g, '').replace(',', '.')
              : rawAmount.replace(/,/g, '');
        } else if (lastComma !== -1) {
          const afterComma = rawAmount.slice(lastComma + 1);
          decimalReady = afterComma.length <= 2 ? rawAmount.replace(',', '.') : rawAmount.replace(/,/g, '');
        }
        const amtNum = Number(decimalReady);
        if (Number.isFinite(amtNum) && amtNum >= 0.01 && amtNum <= 999999999.99) {
          normalizedAmount = `EUR${amtNum.toFixed(2)}`;
        }
      }

      const purpose = stripLineBreaks(v.reference).slice(0, 140);
      return [
        'BCD',
        '002',
        '1',
        'SCT',
        cleanBic,
        cleanName,
        cleanIban,
        normalizedAmount,
        '',
        '',
        purpose,
        '',
      ].join('\n');
    },
    guide: {
      wayToUse: 'Print on European PDF invoices, charity flyers, and membership renewal letters so payers scan straight inside their mobile banking app with zero IBAN typing errors.',
      whereToUse: ['Printed B2B & freelancer invoices', 'Non-profit donation postcards', 'Club dues & utility bills'],
      howToUse: ['Enter exact payee name and IBAN', 'Optionally specify EUR amount and invoice reference', 'Place clean black-on-white vector SVG in bottom invoice corner'],
      whoCanProfit: [{ role: 'European Freelancers & Agencies', benefit: 'Dramatically reduces overdue invoices caused by typos when customers manually copy 22-character IBANs.' }],
      faqs: [
        { question: 'Which banks support EPC SEPA QR codes?', answer: 'Nearly all major mobile banking apps in Germany, Austria, Belgium, Finland, Slovakia, and the Netherlands natively decode EPC069-12 QR codes.' },
        { question: 'Are there processing fees on SEPA QR payments?', answer: 'Zero gateway markups—transfers settle over standard Euro SEPA credit transfer rails directly into your IBAN.' },
      ],
    },
  },
  {
    id: 'pix',
    name: 'PIX Instant Payment Link / Key',
    category: 'finance',
    iconName: 'Zap',
    badge: 'Instant',
    shortDescription: 'Share Brazilian PIX Copia e Cola payloads or merchant checkout links seamlessly.',
    detailedDescription:
      'Encode your PIX EMVCo BR Code string directly as a crisp high-contrast vector square for retail counters, delivery bags, and digital receipts.',
    rating: 4.9,
    ratingCount: 2740,
    fields: [
      { id: 'payload', label: 'PIX Payload String or Checkout URL', type: 'textarea', defaultValue: '00020126360014br.gov.bcb.pix0114+55119999988885204000053039865802BR5913Cafe Paulista6009Sao Paulo62070503***63041D3D', required: true, helperText: 'Paste your official PIX BR Code or Copia e Cola string' },
    ],
    defaultValues: {
      payload: '00020126360014br.gov.bcb.pix0114+55119999988885204000053039865802BR5913Cafe Paulista6009Sao Paulo62070503***63041D3D',
    },
    defaultPayloadGenerator: (v) => String(v.payload || '').trim(),
    guide: {
      wayToUse: 'Turn any bank-issued PIX Copia e Cola string into a sharp branded counter plaque with a custom CTA frame.',
      whereToUse: ['Cafe register displays', 'Delivery parcel stickers', 'Market vendor lanyards'],
      howToUse: ['Copy your official PIX EMV string from your bank app', 'Customize frame copy cleanly', 'Print at 35mm+ size for rapid low-light checkout scanning'],
      whoCanProfit: [{ role: 'Brazilian Merchants & Service Pros', benefit: 'Print durable counter placards matching your brand colors without faded thermal receipt slips.' }],
      faqs: [{ question: 'Should I set Error Correction to High when adding a logo over PIX QR?', answer: 'Yes—always use Level H when embedding a store icon so scanners read all EMV payment tags in under a second.' }],
    },
  },
  {
    id: 'podcast',
    name: 'Podcast Show & Episode Link',
    category: 'media',
    iconName: 'Music2',
    badge: 'Audio',
    shortDescription: 'Drive conference listeners and print readers straight to your podcast show or episode.',
    detailedDescription:
      'Connects print magazine interviews, book jackets, and live event slides directly to Spotify, Apple Podcasts, or your web player.',
    rating: 4.8,
    ratingCount: 1690,
    fields: [
      { id: 'url', label: 'Podcast Show or Episode URL', type: 'url', defaultValue: 'https://podcasts.apple.com/us/podcast/id123456789', required: true },
    ],
    defaultValues: { url: 'https://podcasts.apple.com/us/podcast/id123456789' },
    defaultPayloadGenerator: (v) => {
      const u = String(v.url || '').trim();
      return u.startsWith('http') ? u : `https://${u}`;
    },
    guide: {
      wayToUse: 'Place beside printed speaker bios, newsletter handouts, and coffee-shop community boards so commuters subscribe mid-walk.',
      whereToUse: ['Book back covers', 'Conference speaker name badges', 'Merchandise T-shirt hangtags'],
      howToUse: ['Paste your smart podcast show link', 'Add "Listen Now" bottom frame', 'Export high-res SVG for print'],
      whoCanProfit: [{ role: 'Independent Creators & Authors', benefit: 'Converts offline readers and live audience attendees directly into repeat podcast subscribers.' }],
      faqs: [{ question: 'Can I link one universal podcast page for iOS and Android listeners?', answer: 'Yes—linking your web player or multi-platform show page lets every listener open their preferred player.' }],
    },
  },
  {
    id: 'twitch',
    name: 'Twitch Live Channel',
    category: 'social',
    iconName: 'Tv',
    badge: 'Live',
    shortDescription: 'Bring gaming convention visitors and VOD viewers straight to your Twitch stream.',
    detailedDescription:
      'Clean direct link generator for live creators sharing channel handles on cosplay cards, booth banners, and PC hardware showcases.',
    rating: 4.8,
    ratingCount: 1840,
    fields: [
      { id: 'channel', label: 'Twitch Channel Handle', type: 'text', defaultValue: 'esports_arena_live', required: true, helperText: 'Enter channel name without full URL' },
    ],
    defaultValues: { channel: 'esports_arena_live' },
    defaultPayloadGenerator: (v) => `https://www.twitch.tv/${String(v.channel || '').trim().replace(/^@/, '')}`,
    guide: {
      wayToUse: 'Print on gaming booth banners, monitor frame stickers, and LAN party merch drops.',
      whereToUse: ['Gaming expo booths', 'Stream overlay corner badges', 'Custom keyboard deskmats'],
      howToUse: ['Enter Twitch handle', 'Choose high-contrast violet/amber styling', 'Keep quiet zone clear on curved hardware surfaces'],
      whoCanProfit: [{ role: 'Streamers & Esports Teams', benefit: 'Turns live arena spectators into instant Twitch followers before leaving your booth.' }],
      faqs: [{ question: 'Does scanning launch the Twitch mobile app automatically?', answer: 'On phones with Twitch installed, universal HTTPS channel URLs trigger direct in-app routing.' }],
    },
  },
  {
    id: 'pinterest',
    name: 'Pinterest Board & Idea Pin',
    category: 'social',
    iconName: 'Bookmark',
    shortDescription: 'Connect physical showroom displays and wedding expos to visual Pinterest inspiration boards.',
    detailedDescription:
      'Ideal for interior designers, florists, tile showrooms, and DIY craft brands pairing tactile samples with digital lookbooks.',
    rating: 4.7,
    ratingCount: 1320,
    fields: [
      { id: 'boardUrl', label: 'Pinterest Profile or Board URL', type: 'url', defaultValue: 'https://www.pinterest.com/studio_minimal/2026-interiors/', required: true },
    ],
    defaultValues: { boardUrl: 'https://www.pinterest.com/studio_minimal/2026-interiors/' },
    defaultPayloadGenerator: (v) => {
      const u = String(v.boardUrl || '').trim();
      return u.startsWith('http') ? u : `https://${u}`;
    },
    guide: {
      wayToUse: 'Attach small studio labels onto ceramic swatches, fabric sample books, and bridal expo booths so visitors save complete room boards.',
      whereToUse: ['Interior material sample boards', 'Bridal & floral expos', 'Hardware store paint displays'],
      howToUse: ['Copy your public Pinterest board URL', 'Style in warm brand palette', 'Print crisp 25mm swatch tags'],
      whoCanProfit: [{ role: 'Interior Designers & Craft Studios', benefit: 'Lets showroom visitors save whole curated mood boards in one camera glance.' }],
      faqs: [{ question: 'Do visitors need a Pinterest account to view a public board?', answer: 'Anyone can preview public Pinterest pins cleanly in their mobile browser.' }],
    },
  },
  {
    id: 'calendly',
    name: '1-on-1 Scheduling & Booking Link',
    category: 'communication',
    iconName: 'CalendarCheck',
    badge: 'Booking',
    shortDescription: 'Let prospects scan and reserve 15-minute discovery calls or clinic consultations instantly.',
    detailedDescription:
      'Supports Calendly, Cal.com, Google Appointment Schedules, or TidyCal links on business cards, storefront doors, and webinar closing slides.',
    rating: 4.9,
    ratingCount: 2890,
    fields: [
      { id: 'bookingUrl', label: 'Scheduling Page URL', type: 'url', defaultValue: 'https://cal.com/naveed-afzal/30min', required: true },
    ],
    defaultValues: { bookingUrl: 'https://cal.com/naveed-afzal/30min' },
    defaultPayloadGenerator: (v) => {
      const u = String(v.bookingUrl || '').trim();
      return u.startsWith('http') ? u : `https://${u}`;
    },
    guide: {
      wayToUse: 'Eliminate back-and-forth "what time works for you?" emails by printing a direct booking link on booth signage and closing deck slides.',
      whereToUse: ['Executive business cards', 'Trade show booth backdrops', 'Closed-office front doors after hours'],
      howToUse: ['Paste your Cal.com or Calendly link', 'Pair with "Book 15m Demo" CTA frame', 'Download high-contrast vector SVG'],
      whoCanProfit: [{ role: 'B2B Consultants & Realtors', benefit: 'Captures hot inbound leads immediately while talking at networking events.' }],
      faqs: [{ question: 'Which booking platforms work with this QR code?', answer: 'Cal.com, Calendly, Google Calendar appointment links, HubSpot Meetings, and Acuity all work out of the box.' }],
    },
  },
  {
    id: 'airbnb',
    name: 'Vacation Rental Welcome & Rules',
    category: 'business',
    iconName: 'Key',
    badge: 'Hosting',
    shortDescription: 'Share digital check-in instructions, appliance guides, and neighborhood picks with rental guests.',
    detailedDescription:
      'Replaces worn three-ring binders on kitchen islands with one scannable framed placard linking directly to your live guest handbook.',
    rating: 4.9,
    ratingCount: 2510,
    fields: [
      { id: 'guideUrl', label: 'Digital House Manual or Listing URL', type: 'url', defaultValue: 'https://guide.example-stays.com/loft-402', required: true },
    ],
    defaultValues: { guideUrl: 'https://guide.example-stays.com/loft-402' },
    defaultPayloadGenerator: (v) => {
      const u = String(v.guideUrl || '').trim();
      return u.startsWith('http') ? u : `https://${u}`;
    },
    guide: {
      wayToUse: 'Frame inside an acrylic block beside front entry keys and pair with a separate Wi-Fi QR card for instant zero-call guest arrivals.',
      whereToUse: ['Airbnb & VRBO entry tables', 'Boutique guesthouse nightstands', 'Co-living kitchen counters'],
      howToUse: ['Paste your live guest guide link', 'Label cleanly "House Guide & Check-Out"', 'Place on welcome counter'],
      whoCanProfit: [{ role: 'Short-Term Rental Hosts', benefit: 'Cuts late-night guest questions about thermostat controls, trash days, and parking permits.' }],
      faqs: [{ question: 'Can I update house rules later without reprinting the plaque?', answer: 'Yes—as long as your guide web page URL stays the same, updating rules online updates what every future guest sees.' }],
    },
  },
  {
    id: 'matter',
    name: 'Matter / IoT Smart Home Setup Code',
    category: 'tech',
    iconName: 'Home',
    badge: 'IoT',
    shortDescription: 'Recreate fading smart-home Matter (MT:) setup stickers for bulbs, locks, and thermostats.',
    detailedDescription:
      'Preserves official Matter commissioning payloads safely inside laminated binder backups so you never lose device pairing when tiny underside stickers peel off.',
    rating: 4.8,
    ratingCount: 1190,
    fields: [
      { id: 'payload', label: 'Matter Commissioning Code (MT:...)', type: 'text', defaultValue: 'MT:Y.K9042C00KA0648G00', required: true, helperText: 'Standard Matter onboarding payload beginning with MT:' },
    ],
    defaultValues: { payload: 'MT:Y.K9042C00KA0648G00' },
    defaultPayloadGenerator: (v) => String(v.payload || '').trim(),
    guide: {
      wayToUse: 'Back up tiny peeling Matter QR codes located behind recessed smart switches or attic hubs into a clean breaker-panel reference sheet.',
      whereToUse: ['Smart home breaker cabinet index', 'Electrician handover binders', 'Property hardware archives'],
      howToUse: ['Copy the exact MT: commissioning string from device box before mounting', 'Print compact label with high contrast', 'Test scan cleanly with Apple Home or Google Home'],
      whoCanProfit: [{ role: 'Smart Home Installers & Electricians', benefit: 'Hands property owners a durable pairing directory even when hardware devices sit inside ceiling fixtures.' }],
      faqs: [{ question: 'Does this modify or store my home pairing code?', answer: 'Never—all generation executes 100% locally in your browser memory without transmitting MT payloads anywhere.' }],
    },
  },
  {
    id: 'docker',
    name: 'Docker & Container Image Registry',
    category: 'tech',
    iconName: 'Layers',
    badge: 'DevOps',
    shortDescription: 'Link slide decks, workstation stickers, and docs straight to Docker Hub or GHCR packages.',
    detailedDescription:
      'Enables engineering teams and developer advocates to share reproducible container releases at technical meetups without manual URL spelling.',
    rating: 4.8,
    ratingCount: 1410,
    fields: [
      { id: 'imagePath', label: 'Docker Hub or Registry URL', type: 'url', defaultValue: 'https://hub.docker.com/r/library/nginx', required: true },
    ],
    defaultValues: { imagePath: 'https://hub.docker.com/r/library/nginx' },
    defaultPayloadGenerator: (v) => {
      const u = String(v.imagePath || '').trim();
      return u.startsWith('http') ? u : `https://${u}`;
    },
    guide: {
      wayToUse: 'Place on workshop handouts, hackathon table cards, and lab server racks for immediate documentation lookup.',
      whereToUse: ['DevOps conference slides', 'Homelab chassis labels', 'Onboarding engineering handbooks'],
      howToUse: ['Paste public Docker Hub, Quay, or GHCR image page', 'Keep foreground dots high-contrast black/slate', 'Export vector SVG into slides'],
      whoCanProfit: [{ role: 'Developer Advocates & SRE Teams', benefit: 'Eliminates audience typos when attendees try pulling live workshop container stacks.' }],
      faqs: [{ question: 'Can I point directly to GitHub Container Registry packages?', answer: 'Yes—any full `https://` registry URL (Docker Hub, ghcr.io, Quay) scans cleanly.' }],
    },
  },
  {
    id: 'rss',
    name: 'RSS / Atom News & Blog Feed',
    category: 'web',
    iconName: 'Link',
    badge: 'Publishing',
    shortDescription: 'Promote independent journalism, changelogs, and open RSS feeds outside closed social algorithms.',
    detailedDescription:
      'Directs readers straight to XML/Atom syndication feeds or feed landing pages from printed zines, conference flyers, and indie magazines.',
    rating: 4.7,
    ratingCount: 1120,
    fields: [
      { id: 'feedUrl', label: 'RSS / Atom Feed URL', type: 'url', defaultValue: 'https://2qrcode.com/sitemap.xml', required: true },
    ],
    defaultValues: { feedUrl: 'https://2qrcode.com/sitemap.xml' },
    defaultPayloadGenerator: (v) => {
      const u = String(v.feedUrl || '').trim();
      return u.startsWith('http') ? u : `https://${u}`;
    },
    guide: {
      wayToUse: 'Print inside independent newsletters, library bulletin boards, and developer changelogs to connect offline readers straight into RSS feed readers.',
      whereToUse: ['Independent print zines', 'University lab posters', 'Release notes cards'],
      howToUse: ['Paste your site RSS or Atom feed URL', 'Add a clean "Follow RSS Feed" tag frame', 'Print with a minimum 4-module white margin'],
      whoCanProfit: [{ role: 'Independent Journalists & Bloggers', benefit: 'Captures loyal direct subscribers who follow via Feedly, NetNewsWire, or Inoreader.' }],
      faqs: [{ question: 'Should I use high or medium contrast for small zine corners?', answer: 'Use crisp dark-on-light foreground/background contrast (>= 4:1) and at least 22mm print width for fast focus lock.' }],
    },
  },
  {
    id: 'gs1',
    name: 'GS1 Digital Link (Retail GTIN-14)',
    category: 'business',
    iconName: 'Barcode',
    badge: 'Sunrise 2027',
    shortDescription: 'Generate Sunrise 2027-ready GS1 Digital Link QR codes encoding GTIN, batch lot, expiry, and serial numbers.',
    detailedDescription:
      'Formats official GS1 Digital Link URI syntax (`https://id.gs1.org/01/{GTIN}/...`) so retail packaging labels serve both point-of-sale barcode scanners and consumer product pages from one scannable 2D square.',
    rating: 4.9,
    ratingCount: 1960,
    fields: [
      { id: 'resolverDomain', label: 'GS1 Resolver Domain', type: 'text', defaultValue: 'https://id.gs1.org', required: true, helperText: 'Use https://id.gs1.org or your own verified brand domain' },
      { id: 'gtin', label: 'GTIN-14 / EAN-13 (Digits Only)', type: 'text', defaultValue: '09506000134352', required: true, helperText: '12, 13, or 14 numeric digits (auto zero-padded to GTIN-14)' },
      { id: 'batch', label: 'Batch / Lot Number (AI 10, Optional)', type: 'text', defaultValue: 'LOT2027A' },
      { id: 'expiry', label: 'Expiry Date YYMMDD (AI 17, Optional)', type: 'text', defaultValue: '271231', helperText: 'Format: YYMMDD (e.g. 271231)' },
      { id: 'serial', label: 'Serial Number (AI 21, Optional)', type: 'text', defaultValue: 'SN40981' },
    ],
    defaultValues: {
      resolverDomain: 'https://id.gs1.org',
      gtin: '09506000134352',
      batch: 'LOT2027A',
      expiry: '271231',
      serial: 'SN40981',
    },
    defaultPayloadGenerator: (v) => {
      const base = String(v.resolverDomain || 'https://id.gs1.org').trim().replace(/\/+$/, '');
      const rawBase = base.startsWith('http') ? base : `https://${base}`;
      const digits = String(v.gtin || '').replace(/\D/g, '').padStart(14, '0').slice(-14);
      const batch = String(v.batch || '').trim();
      const serial = String(v.serial || '').trim();
      const expiry = String(v.expiry || '').replace(/\D/g, '').slice(0, 6);
      let path = `${rawBase}/01/${digits}`;
      if (batch) path += `/10/${encodeURIComponent(batch)}`;
      if (serial) path += `/21/${encodeURIComponent(serial)}`;
      if (expiry.length === 6) path += `?17=${expiry}`;
      return path;
    },
    guide: {
      wayToUse: 'Replace cluttered dual EAN-13 + URL stickers on retail boxes with a single Sunrise 2027 GS1 Digital Link QR code that both shoppers and checkout imagers read cleanly.',
      whereToUse: ['Retail CPG & beverage packaging', 'Cosmetic cartons & refill pouches', 'Food traceability & recall labels'],
      howToUse: ['Enter your brand resolver domain and 12–14 digit GTIN', 'Optionally attach batch lot (AI 10), serial (AI 21), or expiry (AI 17)', 'Export crisp vector SVG at 100% scale with Error Correction M or Q'],
      whoCanProfit: [{ role: 'CPG Brands & Packaging Engineers', benefit: 'Prepares packaging artwork for Sunrise 2027 retail readiness while linking shoppers straight to ingredients, manuals, and recycling rules.' }],
      faqs: [
        { question: 'Does a 12-digit UPC or 13-digit EAN work in the GTIN field?', answer: 'Yes—the generator automatically left-pads UPC-A and EAN-13 numbers with leading zeros to meet GS1 GTIN-14 URI path rules.' },
        { question: 'Can I use my own company domain instead of id.gs1.org?', answer: 'Yes—replace the resolver domain with your own HTTPS domain (e.g., https://go.yourbrand.com) configured to route /01/ paths.' },
      ],
    },
  },
  {
    id: 'emergency',
    name: 'Medical Alert & Emergency ICE Contact',
    category: 'communication',
    iconName: 'Heart',
    badge: 'Offline ICE',
    shortDescription: 'Create offline-readable In Case of Emergency (ICE) medical alert QR codes with allergies, blood type, and emergency contacts.',
    detailedDescription:
      'Encodes critical emergency info as pure offline plain text directly inside the QR matrix so first responders, EMTs, and good Samaritans can read life-saving notes even without cellular signal.',
    rating: 4.9,
    ratingCount: 2140,
    fields: [
      { id: 'fullName', label: 'Full Name', type: 'text', defaultValue: 'Jordan Rivera', required: true },
      { id: 'bloodType', label: 'Blood Type (Optional)', type: 'text', defaultValue: 'O+' },
      { id: 'allergies', label: 'Allergies / Critical Conditions', type: 'textarea', defaultValue: 'Penicillin allergy; carries EpiPen', required: true },
      { id: 'medications', label: 'Current Medications (Optional)', type: 'text', defaultValue: 'None listed' },
      { id: 'iceName', label: 'Emergency Contact Name', type: 'text', defaultValue: 'Alex Rivera (Spouse)', required: true },
      { id: 'icePhone', label: 'Emergency Contact Phone', type: 'tel', defaultValue: '+1-555-019-2834', required: true },
    ],
    defaultValues: {
      fullName: 'Jordan Rivera',
      bloodType: 'O+',
      allergies: 'Penicillin allergy; carries EpiPen',
      medications: 'None listed',
      iceName: 'Alex Rivera (Spouse)',
      icePhone: '+1-555-019-2834',
    },
    defaultPayloadGenerator: (v) => {
      const lines = [
        'ICE — EMERGENCY MEDICAL ALERT',
        `Name: ${String(v.fullName || '').trim()}`,
      ];
      if (String(v.bloodType || '').trim()) lines.push(`Blood Type: ${String(v.bloodType).trim()}`);
      if (String(v.allergies || '').trim()) lines.push(`Allergies/Conditions: ${String(v.allergies).trim()}`);
      if (String(v.medications || '').trim()) lines.push(`Medications: ${String(v.medications).trim()}`);
      if (String(v.iceName || '').trim() || String(v.icePhone || '').trim()) {
        lines.push(`ICE Contact: ${String(v.iceName || '').trim()} ${String(v.icePhone || '').trim()}`.trim());
      }
      return lines.join('\n');
    },
    guide: {
      wayToUse: 'Print small waterproof medical alert stickers for bike helmets, hiking backpacks, wallet cards, marathon bibs, or children’s camp lanyards so help arrives informed immediately.',
      whereToUse: ['Cycling helmets & running shoe tags', 'Wallet ICE cards & travel luggage', 'Senior care lanyards & diabetic kits'],
      howToUse: ['Fill only essential emergency details you want visible to first responders', 'Use Level H Error Correction so tags stay readable after scuffs', 'Export high-contrast black-on-white SVG for thermal or laser engraving'],
      whoCanProfit: [{ role: 'Cyclists, Hikers & Caregivers', benefit: 'Communicates allergies and emergency phone numbers offline in seconds with zero app installs or monthly tag subscriptions.' }],
      faqs: [
        { question: 'Is my medical information uploaded to a server?', answer: 'Never—all text is encoded strictly inside your local browser RAM directly into the QR image squares.' },
        { question: 'Should I put my full home address on a helmet ICE sticker?', answer: 'No—share only name, critical allergies/conditions, blood type, and an emergency contact phone number.' },
      ],
    },
  },
  {
    id: 'pettag',
    name: 'Lost Pet ID Collar Tag',
    category: 'communication',
    iconName: 'ShieldCheck',
    badge: 'Offline Tag',
    shortDescription: 'Generate free waterproof lost-pet collar QR tags containing pet name, owner phone, vet info, and reward note with no app or subscription.',
    detailedDescription:
      'Encodes pet reunification details directly as readable offline plain text so anyone who finds your dog or cat can immediately read your phone number without scanning a broken third-party pet registry URL.',
    rating: 4.9,
    ratingCount: 1875,
    fields: [
      { id: 'petName', label: 'Pet Name & Species/Breed', type: 'text', defaultValue: 'Milo (Golden Retriever)', required: true },
      { id: 'ownerName', label: 'Owner Name', type: 'text', defaultValue: 'Samira Patel', required: true },
      { id: 'phone', label: 'Primary Phone', type: 'tel', defaultValue: '+1-555-014-7721', required: true },
      { id: 'altPhone', label: 'Backup Phone / Neighbor (Optional)', type: 'tel', defaultValue: '+1-555-018-9940' },
      { id: 'notes', label: 'Medical / Temperament / Vet Note', type: 'textarea', defaultValue: 'Friendly, microchipped. Please call or text—reward offered.' },
    ],
    defaultValues: {
      petName: 'Milo (Golden Retriever)',
      ownerName: 'Samira Patel',
      phone: '+1-555-014-7721',
      altPhone: '+1-555-018-9940',
      notes: 'Friendly, microchipped. Please call or text—reward offered.',
    },
    defaultPayloadGenerator: (v) => {
      const lines = [
        'LOST PET — PLEASE CALL OWNER',
        `Pet: ${String(v.petName || '').trim()}`,
        `Owner: ${String(v.ownerName || '').trim()}`,
        `Call/Text: ${String(v.phone || '').trim()}`,
      ];
      if (String(v.altPhone || '').trim()) lines.push(`Backup: ${String(v.altPhone).trim()}`);
      if (String(v.notes || '').trim()) lines.push(`Notes: ${String(v.notes).trim()}`);
      return lines.join('\n');
    },
    guide: {
      wayToUse: 'Laser-engrave onto anodized aluminum collar tags or laminate waterproof pouch labels for dogs, outdoor cats, and travel carriers.',
      whereToUse: ['Dog & cat collar metal tags', 'Pet airline travel crates', 'Harness patches & hiking packs'],
      howToUse: ['Enter pet name, primary & backup phone numbers, and care notes', 'Select Error Correction Level H (30%) to survive scratches and fur', 'Print or engrave at least 20 mm × 20 mm with a clean outer border'],
      whoCanProfit: [{ role: 'Pet Owners, Shelters & Breeders', benefit: 'Eliminates $5–$10/month smart-collar subscriptions and stays readable permanently even in parks with zero cell service.' }],
      faqs: [
        { question: 'Why is an offline plain-text pet QR safer than a paid pet tracker URL?', answer: 'If a paid startup shuts down or you miss a renewal, URL collar tags go dead. Offline text QR tags work forever with zero servers.' },
        { question: 'What metal color scans best for laser-engraved dog tags?', answer: 'High-contrast matte black anodized aluminum with bright white/silver laser etching or white acrylic with crisp black ink.' },
      ],
    },
  },
  {
    id: 'teams',
    name: 'Microsoft Teams Meeting Link',
    category: 'events',
    iconName: 'Video',
    badge: 'Workplace',
    shortDescription: 'Create instant-join Microsoft Teams meeting room QR codes for boardrooms, hybrid lectures, and office lobby signs.',
    detailedDescription:
      'Turns lengthy Microsoft Teams invite links into crisp scannable squares for conference table tents, training manuals, and webinar slides so attendees join directly from mobile without typing meeting IDs.',
    rating: 4.8,
    ratingCount: 1620,
    fields: [
      { id: 'meetingUrl', label: 'Microsoft Teams Join URL', type: 'url', defaultValue: 'https://teams.microsoft.com/l/meetup-join/19%3ameeting_example', required: true, helperText: 'Paste the full join link from your Teams or Outlook calendar invite' },
      { id: 'roomLabel', label: 'Optional Room / Session Reference', type: 'text', defaultValue: 'Boardroom B — Weekly Sync' },
    ],
    defaultValues: {
      meetingUrl: 'https://teams.microsoft.com/l/meetup-join/19%3ameeting_example',
      roomLabel: 'Boardroom B — Weekly Sync',
    },
    defaultPayloadGenerator: (v) => {
      const u = String(v.meetingUrl || '').trim();
      return u.startsWith('http') ? u : `https://${u}`;
    },
    guide: {
      wayToUse: 'Mount beside conference room monitors, hybrid training packets, and reception displays so visitors join the live Teams bridge in one glance.',
      whereToUse: ['Corporate conference room doors', 'University hybrid lecture slides', 'IT helpdesk desk cards'],
      howToUse: ['Copy the full Join link from Outlook or Microsoft Teams', 'Add a concise CTA frame such as "JOIN TEAMS CALL"', 'Export vector SVG for sharp printing on table tents or PDF slides'],
      whoCanProfit: [{ role: 'Enterprise IT & Hybrid Event Teams', benefit: 'Cuts meeting start delays caused by guests fumbling with 12-digit Teams passcodes on laptops and phones.' }],
      faqs: [
        { question: 'Does scanning launch the Microsoft Teams mobile app automatically?', answer: 'Yes—on iOS and Android devices with Teams installed, official teams.microsoft.com HTTPS links prompt direct in-app join.' },
        { question: 'Why is the QR matrix dense when I paste a long Teams URL?', answer: 'Teams invite URLs often include encoded tenant tokens. Print at 35 mm+ width or export SVG and use Error Correction M for cleaner modules.' },
      ],
    },
  },
  {
    id: 'trustpilot',
    name: 'Trustpilot Review Collector',
    category: 'business',
    iconName: 'Star',
    badge: 'Reviews',
    shortDescription: 'Link receipts, unboxing inserts, and service invoices directly to your Trustpilot evaluation page to gather verified customer reviews.',
    detailedDescription:
      'Formats the clean `https://www.trustpilot.com/evaluate/{domain}` deep link so satisfied customers leave a review in seconds without searching for your store name.',
    rating: 4.9,
    ratingCount: 2290,
    fields: [
      { id: 'domain', label: 'Your Business Domain (e.g., example.com)', type: 'text', defaultValue: '2qrcode.com', required: true, helperText: 'Enter domain only without https:// or www.' },
    ],
    defaultValues: { domain: '2qrcode.com' },
    defaultPayloadGenerator: (v) => {
      const clean = String(v.domain || '')
        .trim()
        .replace(/^https?:\/\//i, '')
        .replace(/^www\./i, '')
        .split(/[/?#]/)[0]
        .replace(/:\d+$/, '')
        .toLowerCase();
      return `https://www.trustpilot.com/evaluate/${clean}`;
    },
    guide: {
      wayToUse: 'Place inside e-commerce parcel thank-you cards, warranty slips, and service completion receipts to steadily grow public Trustpilot rating volume.',
      whereToUse: ['E-commerce shipping inserts', 'Counter checkout acrylic stands', 'Digital & PDF invoice footers'],
      howToUse: ['Enter your registered business domain name', 'Customize with a calm high-contrast palette and "REVIEW US" frame', 'Print at least 24 mm wide with a 4-module white Quiet Zone'],
      whoCanProfit: [{ role: 'Online Stores & SaaS Teams', benefit: 'Captures genuine organic reviews from delighted buyers immediately after unboxing while sentiment is highest.' }],
      faqs: [
        { question: 'Is it allowed to link directly to Trustpilot evaluate pages from packaging?', answer: 'Yes—invite all customers fairly without incentivizing or filtering reviews to comply with Trustpilot guidelines.' },
        { question: 'Can I pair Trustpilot QR codes with Google Reviews on one card?', answer: 'Yes—use our Multi-Link Bio QR tool if you want buyers to pick between Trustpilot and Google Reviews from one scan.' },
      ],
    },
  },
  {
    id: 'applemaps',
    name: 'Apple Maps Directions & Pin',
    category: 'events',
    iconName: 'MapPin',
    badge: 'iOS Maps',
    shortDescription: 'Create direct Apple Maps turn-by-turn direction QR codes for iPhone users visiting venues, pop-ups, clinics, or trailheads.',
    detailedDescription:
      'Builds official `https://maps.apple.com/` links supporting exact street addresses or GPS latitude/longitude coordinates for instant native iOS navigation.',
    rating: 4.8,
    ratingCount: 1490,
    fields: [
      { id: 'label', label: 'Location Name / Label', type: 'text', defaultValue: 'Central Design Pavilion', required: true },
      { id: 'address', label: 'Street Address (Optional if using GPS)', type: 'text', defaultValue: '1600 Amphitheatre Pkwy, Mountain View, CA' },
      { id: 'lat', label: 'Latitude (Optional, -90 to 90)', type: 'text', defaultValue: '' },
      { id: 'lng', label: 'Longitude (Optional, -180 to 180)', type: 'text', defaultValue: '' },
      {
        id: 'dirflg',
        label: 'Travel Mode (Optional)',
        type: 'select',
        defaultValue: '',
        options: [
          { value: '', label: 'App Default' },
          { value: 'd', label: 'Driving (dirflg=d)' },
          { value: 'w', label: 'Walking (dirflg=w)' },
          { value: 'r', label: 'Public Transit (dirflg=r)' },
          { value: 'c', label: 'Cycling (dirflg=c)' },
        ],
      },
    ],
    defaultValues: {
      label: 'Central Design Pavilion',
      address: '1600 Amphitheatre Pkwy, Mountain View, CA',
      lat: '',
      lng: '',
      dirflg: '',
    },
    defaultPayloadGenerator: (v) => {
      const parseCoord = (raw: unknown) => {
        const cleaned = String(raw || '').trim().replace(/[°,\s]+$/g, '').replace(/[^\d.+-]/g, '');
        if (!cleaned) return null;
        const num = Number.parseFloat(cleaned);
        return Number.isFinite(num) ? num : null;
      };
      const label = String(v.label || '').trim();
      const address = String(v.address || '').trim();
      const latNum = parseCoord(v.lat);
      const lngNum = parseCoord(v.lng);
      const validLatLng =
        latNum !== null && lngNum !== null && latNum >= -90 && latNum <= 90 && lngNum >= -180 && lngNum <= 180;
      const modeRaw = String(v.dirflg || '').trim().toLowerCase();
      const dirflg = ['d', 'w', 'r', 'c'].includes(modeRaw) ? modeRaw : '';

      const params: string[] = [];
      if (validLatLng) {
        params.push(`daddr=${latNum},${lngNum}`);
      } else if (address) {
        params.push(`daddr=${encodeURIComponent(address)}`);
      }

      if (params.length > 0) {
        if (label) params.push(`q=${encodeURIComponent(label)}`);
        if (dirflg) params.push(`dirflg=${dirflg}`);
        return `https://maps.apple.com/?${params.join('&')}`;
      }

      if (label) {
        return `https://maps.apple.com/?q=${encodeURIComponent(label)}`;
      }
      return '';
    },
    guide: {
      wayToUse: 'Print on wedding invitations, open-house flyers, clinic appointment cards, and valet tickets so iPhone guests launch Apple Maps routes with one tap.',
      whereToUse: ['Printed event invitations & parking passes', 'Real estate sign riders', 'Boutique storefront & delivery dock signage'],
      howToUse: ['Enter venue label plus street address OR exact latitude/longitude', 'Test scan on an iPhone camera to verify pin drop accuracy', 'Download vector SVG for clean flyer layouts'],
      whoCanProfit: [{ role: 'Venues, Hosts & Local Retailers', benefit: 'Prevents guests from landing at the wrong rear entrance by deep-linking directly to the exact parking pin.' }],
      faqs: [
        { question: 'What happens when an Android user scans an Apple Maps QR code?', answer: 'Android browsers open Apple Maps on the web safely, or you can print a companion Google Maps / geo: code for cross-platform flyers.' },
        { question: 'Are GPS coordinates better than street addresses for rural parks?', answer: 'Yes—enter exact decimal latitude and longitude for outdoor parks, beaches, and trailheads where street numbers do not exist.' },
      ],
    },
  },
  {
    id: 'waze',
    name: 'Waze Navigation Route Pin',
    category: 'events',
    iconName: 'Zap',
    badge: 'Live Traffic',
    shortDescription: 'Generate instant Waze turn-by-turn navigation QR codes using exact GPS coordinates for event parking lots, warehouses, and delivery docks.',
    detailedDescription:
      'Creates official Waze universal links (`https://waze.com/ul?ll={lat},{lng}&navigate=yes`) so drivers start traffic-aware routing immediately inside the Waze app.',
    rating: 4.8,
    ratingCount: 1540,
    fields: [
      { id: 'lat', label: 'Latitude (Decimal)', type: 'text', defaultValue: '40.7580', required: true },
      { id: 'lng', label: 'Longitude (Decimal)', type: 'text', defaultValue: '-73.9855', required: true },
      { id: 'zoom', label: 'Map Zoom (1–20, Optional)', type: 'text', defaultValue: '17' },
    ],
    defaultValues: {
      lat: '40.7580',
      lng: '-73.9855',
      zoom: '17',
    },
    defaultPayloadGenerator: (v) => {
      const parseCoord = (raw: unknown) => {
        const cleaned = String(raw || '').trim().replace(/,+$/, '').replace(/[^\d.+-]/g, '');
        const num = Number.parseFloat(cleaned);
        return Number.isFinite(num) ? num : null;
      };
      const latNum = parseCoord(v.lat);
      const lngNum = parseCoord(v.lng);
      const validLat = latNum !== null && latNum >= -90 && latNum <= 90 ? String(latNum) : encodeURIComponent(String(v.lat || '').trim());
      const validLng = lngNum !== null && lngNum >= -180 && lngNum <= 180 ? String(lngNum) : encodeURIComponent(String(v.lng || '').trim());
      const zoomRaw = Number.parseInt(String(v.zoom || '').replace(/\D/g, ''), 10);
      const clampedZoom = Number.isFinite(zoomRaw) && zoomRaw > 0 ? Math.min(20, Math.max(1, zoomRaw)) : null;
      return `https://waze.com/ul?ll=${validLat},${validLng}&navigate=yes${clampedZoom ? `&z=${clampedZoom}` : ''}`;
    },
    guide: {
      wayToUse: 'Place on festival parking permits, contractor dispatch sheets, and commercial loading-dock directions so drivers route around congestion straight to Gate B.',
      whereToUse: ['Stadium & festival parking passes', 'Courier & truck loading dock guides', 'Airbnb & rural wedding directions cards'],
      howToUse: ['Copy exact decimal latitude/longitude of your gate or driveway entrance', 'Generate clean low-density QR with a "NAVIGATE IN WAZE" frame', 'Verify pin lands on the drivable entrance before printing flyers'],
      whoCanProfit: [{ role: 'Event Organizers & Fleet Dispatchers', benefit: 'Routes hundreds of incoming vehicles directly to overflow parking gates without street-address mix-ups.' }],
      faqs: [
        { question: 'Does navigate=yes start routing right away?', answer: 'Yes—when Waze is installed, scanning launches Waze directly with the destination queued for live traffic guidance.' },
        { question: 'Why use latitude/longitude instead of a business name search?', answer: 'Coordinates guarantee every driver arrives at the exact loading dock, farm gate, or rear lot rather than a main mailing address.' },
      ],
    },
  },
  {
    id: 'stripe',
    name: 'Stripe Payment Link Checkout',
    category: 'finance',
    iconName: 'CreditCard',
    badge: 'Checkout',
    shortDescription: 'Turn any Stripe Payment Link (`buy.stripe.com`) into a branded counter plaque, invoice footer, or donation QR code with zero extra platform fees.',
    detailedDescription:
      'Encodes official hosted Stripe Payment Links directly into crisp static vector QR codes supporting Apple Pay, Google Pay, cards, and regional checkout methods.',
    rating: 4.9,
    ratingCount: 2430,
    fields: [
      { id: 'paymentUrl', label: 'Stripe Payment Link URL', type: 'url', defaultValue: 'https://buy.stripe.com/test_exampleCheckoutLink', required: true, helperText: 'Copy your hosted link starting with https://buy.stripe.com/' },
    ],
    defaultValues: { paymentUrl: 'https://buy.stripe.com/test_exampleCheckoutLink' },
    defaultPayloadGenerator: (v) => {
      const u = String(v.paymentUrl || '').trim();
      return u.startsWith('http') ? u : `https://${u}`;
    },
    guide: {
      wayToUse: 'Print onto freelancer PDF invoices, pop-up market signs, and nonprofit pledge cards so clients pay via Apple Pay or card in under 15 seconds.',
      whereToUse: ['Freelancer & agency PDF invoices', 'Pop-up booths & workshop registration desks', 'Charity donation table displays'],
      howToUse: ['Create a Payment Link in your official Stripe Dashboard', 'Paste the https://buy.stripe.com/... URL into this generator', 'Place behind clear acrylic with your business name printed underneath'],
      whoCanProfit: [{ role: 'Freelancers, Coaches & Small Retailers', benefit: 'Accept card and mobile-wallet payments in person without purchasing extra POS card-reader hardware.' }],
      faqs: [
        { question: 'Does 2QRCode take a commission or touch my Stripe payments?', answer: 'Zero—2QRCode generates a static direct link to your own Stripe checkout URL in your browser and never sees transactions.' },
        { question: 'How do I prevent sticker tampering on counter payment plaques?', answer: 'Print your business name and domain directly beneath the code, mount inside sealed acrylic behind the counter, and inspect daily.' },
      ],
    },
  },
  {
    id: 'snapchat',
    name: 'Snapchat Profile & Add Friend',
    category: 'social',
    iconName: 'MessageCircle',
    badge: 'Social',
    shortDescription: 'Generate crisp universal Snapchat add-friend QR codes that work on packaging, campus flyers, and retail mirrors without blurry Snapcode screenshots.',
    detailedDescription:
      'Encodes `https://www.snapchat.com/add/{username}` as a scalable ISO/IEC 18004 vector QR code so both native phone cameras and Snapchat scanners open your profile cleanly.',
    rating: 4.8,
    ratingCount: 1580,
    fields: [
      { id: 'username', label: 'Snapchat Username', type: 'text', defaultValue: 'studio_2qrcode', required: true, helperText: 'Enter username without @' },
    ],
    defaultValues: { username: 'studio_2qrcode' },
    defaultPayloadGenerator: (v) => `https://www.snapchat.com/add/${String(v.username || '').trim().replace(/^@/, '')}`,
    guide: {
      wayToUse: 'Print onto streetwear hangtags, salon mirrors, campus club tables, and concert merch booths so fans add you in one native camera scan.',
      whereToUse: ['Apparel hangtags & sneaker boxes', 'College club recruitment booths', 'Pop-up cafe mirrors & wristbands'],
      howToUse: ['Type your public Snapchat username (without @)', 'Customize with bright high-contrast dark-on-yellow or classic black-on-white', 'Export vector SVG for razor-sharp large poster printing'],
      whoCanProfit: [{ role: 'Gen Z Brands, Creators & Campus Groups', benefit: 'Eliminates fuzzy low-res Snapcode screenshots while scanning directly from the default iOS or Android camera.' }],
      faqs: [
        { question: 'Is a standard QR better than a PNG Snapcode screenshot on print?', answer: 'Yes—vector SVG QR codes scale infinitely for banners and work with default phone cameras even if visitors have not opened Snapchat first.' },
        { question: 'What contrast works best for yellow Snapchat branding?', answer: 'Use jet black foreground modules (#111111) over pale yellow (#FFF4B8) or crisp white (#FFFFFF) for effortless focus lock.' },
      ],
    },
  },
  {
    id: 'bluesky',
    name: 'Bluesky Profile & Starter Pack',
    category: 'social',
    iconName: 'AtSign',
    badge: 'AT Protocol',
    shortDescription: 'Create clean Bluesky profile and Starter Pack QR codes (`bsky.app/profile/...`) for conference slides, print bios, and indie zines.',
    detailedDescription:
      'Turns Bluesky handles (including custom domain handles like `@name.com`) or full Starter Pack links into permanent scannable squares for speakers, journalists, and open-web communities.',
    rating: 4.8,
    ratingCount: 1360,
    fields: [
      { id: 'handle', label: 'Bluesky Handle or Full Profile URL', type: 'text', defaultValue: '2qrcode.com', required: true, helperText: 'e.g., alice.bsky.social, yourdomain.com, or full bsky.app URL' },
    ],
    defaultValues: { handle: '2qrcode.com' },
    defaultPayloadGenerator: (v) => {
      const raw = String(v.handle || '').trim();
      if (/^https?:\/\//i.test(raw)) return raw;
      return `https://bsky.app/profile/${raw.replace(/^@/, '')}`;
    },
    guide: {
      wayToUse: 'Place on conference Q&A closing slides, podcast show cards, academic posters, and indie book jackets to grow direct AT Protocol followers.',
      whereToUse: ['Tech & journalism conference slides', 'Podcast booth banners & merch', 'Author book jackets & research posters'],
      howToUse: ['Enter your Bluesky handle (e.g., handle.bsky.social) or custom domain handle', 'Add a concise CTA frame such as "FOLLOW ON BLUESKY"', 'Download crisp vector SVG for decks and print badges'],
      whoCanProfit: [{ role: 'Writers, Researchers & Open-Web Builders', benefit: 'Connects live conference rooms straight to your verified custom-domain Bluesky feed without manual spelling.' }],
      faqs: [
        { question: 'Does it support custom-domain Bluesky handles?', answer: 'Yes—enter your domain without @ (for example, yourname.org) and the link formats as https://bsky.app/profile/yourname.org.' },
        { question: 'Can I encode a Bluesky Starter Pack URL instead of a profile?', answer: 'Yes—paste the complete https://bsky.app/starter-pack/... link directly into the field and it encodes untouched.' },
      ],
    },
  },
  {
    id: 'reddit',
    name: 'Reddit Subreddit & Profile',
    category: 'social',
    iconName: 'MessageSquare',
    badge: 'Community',
    shortDescription: 'Generate permanent static QR codes linking straight to any Reddit community (`r/`), user profile (`u/`), or AMA thread.',
    detailedDescription:
      'Formats Reddit subreddit handles (`r/community`), user handles (`u/name`), or full post/AMA URLs into crisp ISO/IEC 18004 vector QR codes with zero expiry or third-party redirects.',
    rating: 4.8,
    ratingCount: 1420,
    fields: [
      { id: 'target', label: 'Subreddit, Username, or Full Reddit URL', type: 'text', defaultValue: 'r/qrcode', required: true, helperText: 'e.g., r/yourcommunity, u/yourname, or full https://www.reddit.com/... link' },
    ],
    defaultValues: { target: 'r/qrcode' },
    defaultPayloadGenerator: (v) => {
      const raw = String(v.target || '').trim();
      if (/^https?:\/\//i.test(raw)) return raw;
      if (/^u\//i.test(raw)) return `https://www.reddit.com/user/${raw.slice(2)}`;
      if (/^r\//i.test(raw)) return `https://www.reddit.com/r/${raw.slice(2)}`;
      return `https://www.reddit.com/r/${raw.replace(/^\/+/, '')}`;
    },
    guide: {
      wayToUse: 'Place on product manuals, indie game box inserts, meetup table tents, and conference slides so customers jump straight into your active Reddit community or AMA discussion.',
      whereToUse: ['Hardware & hobby product manuals', 'Live AMA stage slides & meetup signage', 'Podcast episode cards & merch inserts'],
      howToUse: ['Enter r/yoursubreddit, u/yourprofile, or a full Reddit post URL', 'Keep Error Correction Level M or Level H when adding your community emblem', 'Download vector SVG for crisp print signage or 300 DPI PNG for slide decks'],
      whoCanProfit: [{ role: 'Indie Developers, Product Brands & Forum Moderators', benefit: 'Turns offline buyers and event attendees into active subreddit contributors with zero recurring link fees.' }],
      faqs: [
        { question: 'Can I link directly to a specific Reddit post or AMA thread?', answer: 'Yes—paste the complete https://www.reddit.com/r/.../comments/... link and the generator encodes it directly without shortening.' },
        { question: 'Does a Reddit QR code work on both iOS and Android Reddit apps?', answer: 'Yes—standard HTTPS Reddit URLs open natively in the Reddit mobile app when installed, or cleanly in any mobile browser.' },
      ],
    },
  },
  {
    id: 'mastodon',
    name: 'Mastodon Fediverse Profile',
    category: 'social',
    iconName: 'AtSign',
    badge: 'Fediverse',
    shortDescription: 'Create open-web Mastodon profile QR codes for any instance (`mastodon.social`, custom university, or self-hosted servers).',
    detailedDescription:
      'Converts federated Mastodon handles (`@user@instance.tld`) or full profile URLs into permanent static QR squares for speaker decks, academic posters, and open-source merch.',
    rating: 4.8,
    ratingCount: 980,
    fields: [
      { id: 'handle', label: 'Mastodon Handle or Full Profile URL', type: 'text', defaultValue: '@2qrcode@mastodon.social', required: true, helperText: 'Format: @user@server.tld or full https://server.tld/@user URL' },
    ],
    defaultValues: { handle: '@2qrcode@mastodon.social' },
    defaultPayloadGenerator: (v) => {
      const raw = String(v.handle || '').trim();
      if (/^https?:\/\//i.test(raw)) return raw;
      const cleaned = raw.replace(/^@/, '');
      const parts = cleaned.split('@');
      if (parts.length === 2 && parts[0] && parts[1]) {
        return `https://${parts[1]}/@${parts[0]}`;
      }
      return `https://mastodon.social/@${cleaned}`;
    },
    guide: {
      wayToUse: 'Print on conference speaker closing slides, university research posters, zine back covers, and laptop stickers so attendees reach your exact federated server without typing domains.',
      whereToUse: ['Open-source conference badges & decks', 'Academic posters & journal bios', 'Independent creator zines & stickers'],
      howToUse: ['Type your full @user@instance handle or paste your profile URL', 'Add a concise call-to-action frame like "FOLLOW ON MASTODON"', 'Export vector SVG for sharp printing at 20 mm or larger'],
      whoCanProfit: [{ role: 'Open-Source Maintainers, Journalists & Academics', benefit: 'Eliminates mistyped server domains and sends visitors directly to your self-hosted or community Mastodon instance.' }],
      faqs: [
        { question: 'Does it support self-hosted or university Mastodon servers?', answer: 'Yes—enter @username@yourdomain.edu or paste the full HTTPS URL and the QR encodes your exact federated server directly.' },
        { question: 'Should I test the printed QR on both mobile browsers and Mastodon apps?', answer: 'Yes—test once with our private QR Scanner before printing to confirm the HTTPS URL points cleanly to your live profile.' },
      ],
    },
  },
  {
    id: 'medium',
    name: 'Medium Publication & Article',
    category: 'social',
    iconName: 'BookOpen',
    badge: 'Writing',
    shortDescription: 'Generate crisp static QR codes for Medium profiles, publications, or long-form essays with zero signup or expiry.',
    detailedDescription:
      'Turns Medium `@handle` profiles, publication slugs, or individual article links into permanent scannable squares for book sleeves, slide decks, and workshop handouts.',
    rating: 4.8,
    ratingCount: 1120,
    fields: [
      { id: 'target', label: 'Medium Handle or Full Article URL', type: 'text', defaultValue: '@2qrcode', required: true, helperText: 'e.g., @yourname or full https://medium.com/... article link' },
    ],
    defaultValues: { target: '@2qrcode' },
    defaultPayloadGenerator: (v) => {
      const raw = String(v.target || '').trim();
      if (/^https?:\/\//i.test(raw)) return raw;
      const clean = raw.startsWith('@') ? raw : `@${raw}`;
      return `https://medium.com/${clean}`;
    },
    guide: {
      wayToUse: 'Place at the end of print magazine columns, workshop slide decks, book back covers, and business cards to move offline readers straight into your latest essays.',
      whereToUse: ['Printed articles & whitepaper PDFs', 'Workshop handout footers', 'Author business cards & event bios'],
      howToUse: ['Paste your Medium @handle or full article link', 'Verify dark-on-light contrast of at least 4:1', 'Export SVG for print layouts or high-res PNG for slide decks'],
      whoCanProfit: [{ role: 'Writers, Founders & Technical Educators', benefit: 'Converts offline readers and talk attendees into returning Medium followers with permanent print-ready codes.' }],
      faqs: [
        { question: 'Can I link to a custom-domain Medium publication?', answer: 'Yes—paste the full https://blog.yourdomain.com/... URL and the generator preserves it verbatim.' },
        { question: 'Why keep article URLs short without tracking bloat?', answer: 'Shorter URLs keep the QR matrix less dense so smartphone cameras focus faster at smaller business-card print sizes.' },
      ],
    },
  },
  {
    id: 'substack',
    name: 'Substack Newsletter & Subscribe',
    category: 'social',
    iconName: 'Mail',
    badge: 'Newsletter',
    shortDescription: 'Turn your Substack publication or direct `/subscribe` page into a permanent QR code for books, talks, and print flyers.',
    detailedDescription:
      'Formats Substack subdomains (`name.substack.com`) or custom newsletter domains into clean static QR codes that open straight on your subscribe prompt.',
    rating: 4.9,
    ratingCount: 1340,
    fields: [
      { id: 'publication', label: 'Substack Subdomain or Full URL', type: 'text', defaultValue: '2qrcode', required: true, helperText: 'e.g., yourname (builds yourname.substack.com) or paste a custom domain URL' },
      { id: 'directSubscribe', label: 'Open Direct Subscribe Page (/subscribe)', type: 'checkbox', defaultValue: true },
    ],
    defaultValues: { publication: '2qrcode', directSubscribe: true },
    defaultPayloadGenerator: (v) => {
      const raw = String(v.publication || '').trim();
      const useSub = Boolean(v.directSubscribe);
      let base = /^https?:\/\//i.test(raw)
        ? raw.replace(/\/+$/, '')
        : `https://${raw.replace(/\.substack\.com$/i, '').replace(/^@/, '')}.substack.com`;
      if (useSub && !/\/subscribe$/i.test(base) && !/\/p\//i.test(base)) {
        base = `${base}/subscribe`;
      }
      return base;
    },
    guide: {
      wayToUse: 'Print on book jackets, podcast table cards, coffee-shop bulletin flyers, and keynote closing slides to convert offline audiences straight into email subscribers.',
      whereToUse: ['Book launch bookmarks & back covers', 'Conference keynote Q&A slides', 'Cafe counters & coworking boards'],
      howToUse: ['Enter your Substack subdomain or custom domain URL', 'Toggle direct /subscribe landing to shorten the signup funnel', 'Export SVG or 300 DPI PNG with a clear "SUBSCRIBE FREE" frame'],
      whoCanProfit: [{ role: 'Newsletter Authors & Independent Journalists', benefit: 'Eliminates manual email collection sheets at live events while driving mobile readers directly to your opt-in screen.' }],
      faqs: [
        { question: 'Does linking to /subscribe convert better than the homepage?', answer: 'Yes—sending live event attendees straight to /subscribe removes extra scrolling so visitors enter their email immediately.' },
        { question: 'Can I use a custom newsletter domain instead of substack.com?', answer: 'Yes—paste your full https://news.yourdomain.com URL and the tool encodes your custom domain directly.' },
      ],
    },
  },
  {
    id: 'line',
    name: 'LINE Official Account & Friend Add',
    category: 'social',
    iconName: 'MessageCircle',
    badge: 'Messaging',
    shortDescription: 'Generate crisp universal LINE add-friend and Official Account QR codes (`line.me/R/ti/p/...`) for retail counters and packaging.',
    detailedDescription:
      'Formats LINE Official Account IDs (`@accountid`), personal user links, or `lin.ee` invitations into clean ISO/IEC 18004 vector QR codes widely used across Japan, Taiwan, and Thailand.',
    rating: 4.9,
    ratingCount: 1510,
    fields: [
      { id: 'accountId', label: 'LINE Official Account ID or Full Invite URL', type: 'text', defaultValue: '@2qrcode', required: true, helperText: 'e.g., @yourshop or paste full https://line.me/... or https://lin.ee/... link' },
    ],
    defaultValues: { accountId: '@2qrcode' },
    defaultPayloadGenerator: (v) => {
      const raw = String(v.accountId || '').trim();
      if (/^https?:\/\//i.test(raw)) return raw;
      const clean = raw.startsWith('@') ? raw : `@${raw}`;
      return `https://line.me/R/ti/p/${clean}`;
    },
    guide: {
      wayToUse: 'Place at cafe registers, salon mirrors, clinic reception desks, and e-commerce parcel inserts so shoppers add your LINE Official Account for coupons and order updates.',
      whereToUse: ['Restaurant tabletop tents & receipts', 'Retail checkout loyalty plaques', 'Parcel unboxing thank-you cards'],
      howToUse: ['Enter your @OfficialAccount ID or paste your full line.me / lin.ee invite URL', 'Keep a crisp white 4-module Quiet Zone border around dark green or black modules', 'Export vector SVG for durable acrylic counter stands'],
      whoCanProfit: [{ role: 'Retailers, Cafes & Hospitality Teams in APAC', benefit: 'Prints razor-sharp scannable LINE loyalty plaques without pixelated screenshot exports.' }],
      faqs: [
        { question: 'Does it work with short lin.ee links as well as @account IDs?', answer: 'Yes—paste any official https://lin.ee/... invite URL and the tool encodes it verbatim with zero redirects.' },
        { question: 'What foreground color scans best with LINE branding?', answer: 'Dark charcoal (#111111) or deep LINE green (#007834) over pure white (#FFFFFF) preserves strong 4:1+ luminance contrast.' },
      ],
    },
  },
  {
    id: 'signal',
    name: 'Signal Private Chat & Group Link',
    category: 'social',
    iconName: 'ShieldCheck',
    badge: 'Encrypted',
    shortDescription: 'Create privacy-first Signal direct-contact (`signal.me`) or group invite QR codes locally in browser RAM with zero server logging.',
    detailedDescription:
      'Compiles Signal profile/phone links (`https://signal.me/#p/...`) or Signal group invitation URLs into permanent offline-generated QR matrices without uploading your phone number or invite link.',
    rating: 4.9,
    ratingCount: 1290,
    fields: [
      { id: 'link', label: 'Signal Link or International Phone Number', type: 'text', defaultValue: 'https://signal.me/#p/+15550199999', required: true, helperText: 'Paste full https://signal.me/... or signal.group/... URL, or enter +E.164 phone number' },
    ],
    defaultValues: { link: 'https://signal.me/#p/+15550199999' },
    defaultPayloadGenerator: (v) => {
      const raw = String(v.link || '').trim();
      if (!raw) return '';
      if (/^https?:\/\//i.test(raw)) {
        return raw.replace(/^http:\/\//i, 'https://');
      }
      if (/^(?:www\.)?(signal\.me|signal\.group)\//i.test(raw)) {
        return `https://${raw.replace(/^www\./i, '')}`;
      }
      const digits = raw.replace(/[^\d+]/g, '');
      if (!digits) return '';
      const normalized = digits.startsWith('+') ? digits : `+${digits}`;
      return `https://signal.me/#p/${normalized}`;
    },
    guide: {
      wayToUse: 'Use for secure press-contact business cards, incident-response binders, community mutual-aid handouts, and private workshop group invites without leaking links to cloud QR vendors.',
      whereToUse: ['Journalist & security researcher cards', 'Disaster-prep & team responder binders', 'Private community meetup signage'],
      howToUse: ['Paste your official Signal.me or Signal.group invite URL (or +country phone number)', 'Disconnect Wi-Fi if encoding sensitive numbers—generation stays 100% browser-local', 'Print high-contrast black-on-white SVG for instant low-light scanning'],
      whoCanProfit: [{ role: 'Journalists, Security Teams & Privacy-Conscious Groups', benefit: 'Zero cloud storage, zero tracking redirects, and zero third-party logs of sensitive contact or group invite links.' }],
      faqs: [
        { question: 'Is my Signal phone number or group invite link ever uploaded?', answer: 'No. 2qrcode.com compiles the ISO/IEC 18004 QR matrix strictly inside browser RAM so nothing touches a remote server.' },
        { question: 'Can I encode a Signal group invite URL instead of a phone number?', answer: 'Yes—paste the complete https://signal.group/... invite URL directly into the field to share encrypted group access.' },
      ],
    },
  },
];


