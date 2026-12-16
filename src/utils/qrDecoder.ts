import jsQR from 'jsqr';

export type DecodedPayloadType =
  | 'icalendar'
  | 'wifi'
  | 'vcard'
  | 'mecard'
  | 'url'
  | 'totp'
  | 'email'
  | 'phone'
  | 'sms'
  | 'geo'
  | 'payment'
  | 'text';

export interface UrlSecurityAssessment {
  isSafeToOpen: boolean;
  riskLevel: 'safe' | 'caution' | 'danger';
  hostname: string;
  flags: string[];
}

export interface DecodedIcalEvent {
  summary: string;
  dtstart: string;
  dtend: string;
  location: string;
  description: string;
  organizer: string;
  uid: string;
  rawIcs: string;
}

export interface DecodedFieldItem {
  label: string;
  value: string;
  sensitive?: boolean;
}

export interface DecodedQrResult {
  rawText: string;
  type: DecodedPayloadType;
  typeLabel: string;
  recommendedRecreateToolId: string;
  fields: DecodedFieldItem[];
  security?: UrlSecurityAssessment;
  icalEvent?: DecodedIcalEvent;
  rawVcard?: string;
}

const KNOWN_REDIRECT_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'ow.ly',
  'rb.gy',
  'is.gd',
  'cutt.ly',
  'shorturl.at',
  'rebrand.ly',
  'tiny.cc',
  'qr.ae',
  'qrco.de',
  'me-qr.com',
  'qrfy.com',
  'qr1.be',
  'l.ead.me',
]);

function unescapeIcalText(val: string): string {
  return String(val || '')
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
    .trim();
}

function unescapeWifiValue(val: string): string {
  return String(val || '')
    .replace(/\\([\\;,:""])/g, '$1')
    .trim();
}

function unescapeVCardText(val: string): string {
  return String(val || '')
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
    .trim();
}

function formatIcalTimestamp(raw: string): string {
  const clean = raw.trim();
  const match = clean.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/i);
  if (!match) return clean;
  const [, y, m, d, hh, mm, ss, z] = match;
  if (!hh) return `${y}-${m}-${d} (All-day)`;
  return `${y}-${m}-${d} ${hh}:${mm}${ss ? `:${ss}` : ''}${z ? ' UTC' : ''}`;
}

/**
 * Evaluates a decoded URL/URI for common quishing (QR phishing) indicators.
 */
export function assessUrlSecurity(rawUri: string): UrlSecurityAssessment {
  const trimmed = rawUri.trim();
  const lower = trimmed.toLowerCase();
  const flags: string[] = [];

  if (/^(javascript|data|vbscript|file):/i.test(lower)) {
    return {
      isSafeToOpen: false,
      riskLevel: 'danger',
      hostname: '(Blocked URI scheme)',
      flags: ['Dangerous executable or local URI scheme detected — external opening is blocked.'],
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      isSafeToOpen: false,
      riskLevel: 'caution',
      hostname: '',
      flags: ['Malformed URL syntax; verify before opening manually.'],
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      isSafeToOpen: false,
      riskLevel: 'caution',
      hostname: parsed.hostname || parsed.protocol,
      flags: [`Non-web protocol (${parsed.protocol}) requires explicit verification.`],
    };
  }

  const host = parsed.hostname.toLowerCase();
  let riskLevel: 'safe' | 'caution' | 'danger' = 'safe';

  if (parsed.username || parsed.password) {
    riskLevel = 'danger';
    flags.push('URL contains embedded @ credentials — a classic domain-spoofing phishing technique.');
  }

  if (parsed.protocol === 'http:') {
    if (riskLevel === 'safe') riskLevel = 'caution';
    flags.push('Unencrypted HTTP link (not HTTPS). Do not enter passwords or payment details.');
  }

  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.startsWith('[')) {
    if (riskLevel === 'safe') riskLevel = 'caution';
    flags.push('Destination uses a raw numeric IP address instead of a domain name.');
  }

  if (host.includes('xn--')) {
    riskLevel = 'danger';
    flags.push('Punycode (xn--) internationalized domain detected — inspect carefully for lookalike characters.');
  }

  const bareHost = host.replace(/^www\./, '');
  if (KNOWN_REDIRECT_SHORTENERS.has(bareHost)) {
    if (riskLevel === 'safe') riskLevel = 'caution';
    flags.push(`URL shortener or dynamic QR tracker (${bareHost}) obscures the true final destination.`);
  }

  if (flags.length === 0) {
    flags.push(`Standard HTTPS link to ${host}. Confirm the domain matches the printed sign before signing in.`);
  }

  return {
    isSafeToOpen: riskLevel !== 'danger' || (!/^(javascript|data|vbscript|file):/i.test(lower)),
    riskLevel,
    hostname: host,
    flags,
  };
}

function parseIcalendarPayload(rawText: string): DecodedQrResult {
  // Unfold RFC 5545 folded lines
  const unfolded = rawText.replace(/\r?\n[ \t]/g, '');
  const lines = unfolded.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const props: Record<string, string> = {};
  for (const line of lines) {
    const colonIdx = line.indexOf(':');
    if (colonIdx <= 0) continue;
    const rawKey = line.slice(0, colonIdx).toUpperCase();
    const baseKey = rawKey.split(';')[0];
    const value = line.slice(colonIdx + 1);
    if (!props[baseKey]) {
      props[baseKey] = value;
    }
  }

  const summary = unescapeIcalText(props.SUMMARY || 'Untitled Calendar Event');
  const dtstartRaw = props.DTSTART || '';
  const dtendRaw = props.DTEND || '';
  const dtstart = dtstartRaw ? formatIcalTimestamp(dtstartRaw) : 'Not specified';
  const dtend = dtendRaw ? formatIcalTimestamp(dtendRaw) : 'Not specified';
  const location = unescapeIcalText(props.LOCATION || '');
  const description = unescapeIcalText(props.DESCRIPTION || '');
  const organizer = unescapeIcalText(props.ORGANIZER || '').replace(/^mailto:/i, '');
  const uid = props.UID || '';

  const hasCalendarWrapper = /BEGIN:VCALENDAR/i.test(rawText);
  const normalizedIcs = hasCalendarWrapper
    ? rawText.trim()
    : [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//2qrcode.com//QR Decoder//EN',
        rawText.trim(),
        'END:VCALENDAR',
      ].join('\r\n');

  const fields: DecodedFieldItem[] = [
    { label: 'Event Title (SUMMARY)', value: summary },
    { label: 'Start Time (DTSTART)', value: dtstart },
    { label: 'End Time (DTEND)', value: dtend },
  ];
  if (location) fields.push({ label: 'Location', value: location });
  if (organizer) fields.push({ label: 'Organizer', value: organizer });
  if (description) fields.push({ label: 'Description', value: description });
  if (uid) fields.push({ label: 'Event UID', value: uid });

  return {
    rawText,
    type: 'icalendar',
    typeLabel: 'iCalendar Event (RFC 5545)',
    recommendedRecreateToolId: 'event',
    fields,
    icalEvent: {
      summary,
      dtstart,
      dtend,
      location,
      description,
      organizer,
      uid,
      rawIcs: normalizedIcs,
    },
  };
}

function parseWifiPayload(rawText: string): DecodedQrResult {
  const body = rawText.slice(5); // Strip WIFI:
  // Tokenize respecting backslash-escaped semicolons
  const tokens: string[] = [];
  let current = '';
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === '\\' && i + 1 < body.length) {
      current += ch + body[i + 1];
      i++;
    } else if (ch === ';') {
      if (current) tokens.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);

  const map: Record<string, string> = {};
  for (const tok of tokens) {
    const idx = tok.indexOf(':');
    if (idx > 0) {
      const k = tok.slice(0, idx).toUpperCase();
      const v = unescapeWifiValue(tok.slice(idx + 1));
      map[k] = v;
    }
  }

  const fields: DecodedFieldItem[] = [
    { label: 'Network Name (SSID)', value: map.S || '(Empty SSID)' },
    { label: 'Security Type', value: map.T || 'nopass (Open)' },
    { label: 'Password', value: map.P || '(No password)', sensitive: Boolean(map.P) },
    { label: 'Hidden Network', value: map.H?.toLowerCase() === 'true' ? 'Yes (H:true)' : 'No' },
  ];

  return {
    rawText,
    type: 'wifi',
    typeLabel: 'Wi-Fi Network Credentials',
    recommendedRecreateToolId: 'wifi',
    fields,
  };
}

function parseVcardPayload(rawText: string): DecodedQrResult {
  const unfolded = rawText.replace(/\r?\n[ \t]/g, '');
  const lines = unfolded.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const fields: DecodedFieldItem[] = [];

  for (const line of lines) {
    const colonIdx = line.indexOf(':');
    if (colonIdx <= 0) continue;
    const keyPart = line.slice(0, colonIdx).toUpperCase();
    const baseKey = keyPart.split(';')[0];
    const val = unescapeVCardText(line.slice(colonIdx + 1));
    if (!val || baseKey === 'BEGIN' || baseKey === 'END' || baseKey === 'VERSION') continue;

    switch (baseKey) {
      case 'FN':
        fields.push({ label: 'Full Name', value: val });
        break;
      case 'ORG':
        fields.push({ label: 'Organization', value: val });
        break;
      case 'TITLE':
        fields.push({ label: 'Job Title', value: val });
        break;
      case 'TEL':
        fields.push({ label: 'Phone', value: val });
        break;
      case 'EMAIL':
        fields.push({ label: 'Email', value: val });
        break;
      case 'URL':
        fields.push({ label: 'Website', value: val });
        break;
      case 'ADR':
        fields.push({ label: 'Address', value: val.replace(/;+/g, ', ').replace(/^,\s*|,\s*$/g, '') });
        break;
      case 'NOTE':
        fields.push({ label: 'Note', value: val });
        break;
      default:
        break;
    }
  }

  return {
    rawText,
    type: 'vcard',
    typeLabel: 'vCard Contact Card (RFC 6350)',
    recommendedRecreateToolId: 'vcard',
    fields: fields.length > 0 ? fields : [{ label: 'Contact Data', value: rawText }],
    rawVcard: rawText.trim(),
  };
}

function parseMecardPayload(rawText: string): DecodedQrResult {
  const body = rawText.slice(7);
  const parts = body.split(';').filter(Boolean);
  const labelMap: Record<string, string> = {
    N: 'Name',
    TEL: 'Phone',
    EMAIL: 'Email',
    URL: 'Website',
    ORG: 'Company',
    ADR: 'Address',
    NOTE: 'Note',
  };
  const fields: DecodedFieldItem[] = [];
  for (const p of parts) {
    const idx = p.indexOf(':');
    if (idx <= 0) continue;
    const k = p.slice(0, idx).toUpperCase();
    const v = unescapeWifiValue(p.slice(idx + 1));
    if (v) fields.push({ label: labelMap[k] || k, value: v });
  }
  return {
    rawText,
    type: 'mecard',
    typeLabel: 'MeCard Compact Contact',
    recommendedRecreateToolId: 'mecard',
    fields,
  };
}

/**
 * Classifies any raw QR payload string into structured human-readable fields and safety flags.
 */
export function parseDecodedPayload(rawText: string): DecodedQrResult {
  const text = String(rawText || '').trim();
  const upper = text.toUpperCase();

  if (upper.includes('BEGIN:VCALENDAR') || upper.includes('BEGIN:VEVENT')) {
    return parseIcalendarPayload(text);
  }

  if (upper.startsWith('WIFI:')) {
    return parseWifiPayload(text);
  }

  if (upper.includes('BEGIN:VCARD')) {
    return parseVcardPayload(text);
  }

  if (upper.startsWith('MECARD:')) {
    return parseMecardPayload(text);
  }

  if (/^otpauth:\/\//i.test(text)) {
    try {
      const parsed = new URL(text);
      const label = decodeURIComponent(parsed.pathname.replace(/^\/+/, ''));
      const issuer = parsed.searchParams.get('issuer') || 'Authenticator';
      const secret = parsed.searchParams.get('secret') || '';
      const algo = parsed.searchParams.get('algorithm') || 'SHA1';
      const digits = parsed.searchParams.get('digits') || '6';
      const period = parsed.searchParams.get('period') || '30';
      return {
        rawText: text,
        type: 'totp',
        typeLabel: '2FA Authenticator (TOTP)',
        recommendedRecreateToolId: '2fa',
        fields: [
          { label: 'Issuer', value: issuer },
          { label: 'Account Label', value: label },
          { label: 'Secret Key (Base32)', value: secret, sensitive: true },
          { label: 'Parameters', value: `${algo} · ${digits} digits · ${period}s` },
        ],
      };
    } catch {
      return {
        rawText: text,
        type: 'totp',
        typeLabel: '2FA Authenticator URI',
        recommendedRecreateToolId: '2fa',
        fields: [{ label: 'URI', value: text, sensitive: true }],
      };
    }
  }

  if (/^mailto:/i.test(text)) {
    const [addrPart, qs] = text.slice(7).split('?');
    const params = new URLSearchParams(qs || '');
    const fields: DecodedFieldItem[] = [{ label: 'Recipient', value: decodeURIComponent(addrPart || '') }];
    if (params.get('subject')) fields.push({ label: 'Subject', value: params.get('subject') || '' });
    if (params.get('body')) fields.push({ label: 'Body', value: params.get('body') || '' });
    return {
      rawText: text,
      type: 'email',
      typeLabel: 'Direct Email (mailto:)',
      recommendedRecreateToolId: 'email',
      fields,
    };
  }

  if (/^tel:/i.test(text)) {
    return {
      rawText: text,
      type: 'phone',
      typeLabel: 'Phone Number (tel:)',
      recommendedRecreateToolId: 'phone',
      fields: [{ label: 'Phone Number', value: text.slice(4) }],
    };
  }

  if (/^(smsto|sms):/i.test(text)) {
    const clean = text.replace(/^(smsto|sms):/i, '');
    const [phone, ...msgParts] = clean.split(':');
    const fields: DecodedFieldItem[] = [{ label: 'Recipient', value: phone }];
    if (msgParts.length > 0) fields.push({ label: 'Pre-filled Message', value: msgParts.join(':') });
    return {
      rawText: text,
      type: 'sms',
      typeLabel: 'SMS Message',
      recommendedRecreateToolId: 'sms',
      fields,
    };
  }

  if (/^geo:/i.test(text)) {
    const coords = text.slice(4).split('?')[0];
    const [lat, lng] = coords.split(',');
    return {
      rawText: text,
      type: 'geo',
      typeLabel: 'GPS Geo Coordinates',
      recommendedRecreateToolId: 'geo',
      fields: [
        { label: 'Latitude', value: lat || '' },
        { label: 'Longitude', value: lng || '' },
        { label: 'URI', value: text },
      ],
    };
  }

  if (text.startsWith('BCD\n') || text.startsWith('BCD\r\n')) {
    const lines = text.split(/\r?\n/);
    return {
      rawText: text,
      type: 'payment',
      typeLabel: 'SEPA EPC069-12 Bank Transfer (GiroCode)',
      recommendedRecreateToolId: 'sepa',
      fields: [
        { label: 'BIC', value: lines[4] || '' },
        { label: 'Beneficiary', value: lines[5] || '' },
        { label: 'IBAN', value: lines[6] || '' },
        { label: 'Amount', value: lines[7] || '' },
        { label: 'Reference', value: lines[9] || lines[10] || '' },
      ].filter((f) => f.value),
    };
  }

  if (/^(upi:\/\/|bitcoin:|ethereum:|solana:)/i.test(text) || /^000201/.test(text)) {
    const lower = text.toLowerCase();
    const toolId = lower.startsWith('upi://')
      ? 'upi'
      : lower.startsWith('bitcoin:')
      ? 'bitcoin'
      : lower.startsWith('ethereum:')
      ? 'ethereum'
      : lower.startsWith('solana:')
      ? 'solana'
      : 'pix';
    return {
      rawText: text,
      type: 'payment',
      typeLabel: 'Instant Payment / Crypto QR Payload',
      recommendedRecreateToolId: toolId,
      fields: [{ label: 'Payment Payload', value: text }],
    };
  }

  if (/^(https?|javascript|data|vbscript|file):/i.test(text)) {
    const security = assessUrlSecurity(text);
    return {
      rawText: text,
      type: 'url',
      typeLabel: security.riskLevel === 'danger' ? 'Flagged URI / Link' : 'Website URL (RFC 3986)',
      recommendedRecreateToolId: 'url',
      fields: [
        { label: 'Target URL', value: text },
        { label: 'Domain / Host', value: security.hostname || 'N/A' },
      ],
      security,
    };
  }

  return {
    rawText: text,
    type: 'text',
    typeLabel: 'Plain Text / Raw Data',
    recommendedRecreateToolId: 'plaintext',
    fields: [
      { label: 'Character Length', value: `${text.length} chars` },
      { label: 'Decoded String', value: text },
    ],
  };
}

/**
 * Decodes a QR code directly from an ImageData buffer using jsQR.
 */
export function decodeQrFromImageData(imageData: ImageData): string | null {
  const fn = ((jsQR as unknown as { default?: typeof jsQR }).default || jsQR) as typeof jsQR;
  const code = fn(imageData.data, imageData.width, imageData.height, {
    inversionAttempts: 'attemptBoth',
  });
  return code?.data || null;
}

/**
 * Decodes a QR code from an uploaded/dropped/pasted image File (PNG, JPG, WebP, SVG) locally in browser RAM.
 */
export async function decodeQrFromFile(file: File): Promise<string | null> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image failed to load.'));
      el.src = objectUrl;
    });

    const natW = img.naturalWidth || 1024;
    const natH = img.naturalHeight || 1024;
    const scales = [1, 0.5, 0.25];

    for (const scale of scales) {
      const targetW = Math.max(64, Math.min(1800, Math.round(natW * scale)));
      const targetH = Math.max(64, Math.min(1800, Math.round(natH * scale)));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) continue;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);

      const imageData = ctx.getImageData(0, 0, targetW, targetH);
      const decoded = decodeQrFromImageData(imageData);
      if (decoded) return decoded;
    }

    // Fallback to native BarcodeDetector when available on Chromium/Android
    const BarcodeDetectorApi = (window as unknown as {
      BarcodeDetector?: new (opts: { formats: string[] }) => {
        detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
      };
    }).BarcodeDetector;
    if (BarcodeDetectorApi) {
      try {
        const detector = new BarcodeDetectorApi({ formats: ['qr_code'] });
        const found = await detector.detect(img);
        if (found[0]?.rawValue) return found[0].rawValue;
      } catch {
        // Ignore browser detector incompatibility
      }
    }

    return null;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
