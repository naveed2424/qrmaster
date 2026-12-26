/**
 * Formats structured input values into standardized RFC-compliant QR payloads.
 */

function escapeIcalText(value = ''): string {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function escapeVCardText(value = ''): string {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function ethToWeiString(valueEth: string): string | null {
  const clean = String(valueEth || '').trim();
  if (!/^\d+(?:\.\d+)?$/.test(clean)) return null;
  const [wholePart, fracPart = ''] = clean.split('.');
  const paddedFrac = (fracPart + '0'.repeat(18)).slice(0, 18);
  const weiBigInt = BigInt(wholePart) * 1000000000000000000n + BigInt(paddedFrac);
  return weiBigInt.toString();
}

export function formatWifi(ssid = '', encryption = 'WPA', password = '', hidden = false): string {
  const enc = encryption === 'none' ? 'nopass' : encryption;
  const h = hidden ? 'true' : 'false';
  // Escape special chars according to ZXing standard: \ ; , : "
  const cleanSsid = ssid.replace(/([\\;,":])/g, '\\$1');
  const cleanPass = password.replace(/([\\;,":])/g, '\\$1');
  return `WIFI:S:${cleanSsid};T:${enc};P:${cleanPass};H:${h};;`;
}

export function formatVCard(data: {
  firstName?: string;
  lastName?: string;
  organization?: string;
  jobTitle?: string;
  phoneWork?: string;
  phoneMobile?: string;
  email?: string;
  website?: string;
  address?: string;
  note?: string;
}): string {
  const firstName = escapeVCardText((data.firstName || '').trim());
  const lastName = escapeVCardText((data.lastName || '').trim());
  const fullName = escapeVCardText(`${data.firstName || ''} ${data.lastName || ''}`.trim());

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${lastName};${firstName};;;`,
    `FN:${fullName}`,
  ];

  if (data.organization) lines.push(`ORG:${escapeVCardText(data.organization)}`);
  if (data.jobTitle) lines.push(`TITLE:${escapeVCardText(data.jobTitle)}`);
  if (data.phoneMobile) lines.push(`TEL;TYPE=CELL:${data.phoneMobile.trim()}`);
  if (data.phoneWork) lines.push(`TEL;TYPE=WORK,VOICE:${data.phoneWork.trim()}`);
  if (data.email) lines.push(`EMAIL;TYPE=PREF,INTERNET:${data.email.trim()}`);
  if (data.website) {
    const w = data.website.trim();
    lines.push(`URL:${/^https?:\/\//i.test(w) ? w : 'https://' + w}`);
  }
  if (data.address) lines.push(`ADR;TYPE=WORK:;;${escapeVCardText(data.address)};;;;`);
  if (data.note) lines.push(`NOTE:${escapeVCardText(data.note)}`);

  lines.push('END:VCARD');
  return lines.join('\n');
}

export function formatMeCard(data: {
  name?: string;
  tel?: string;
  email?: string;
  url?: string;
  memo?: string;
}): string {
  const esc = (v = '') => String(v).replace(/([\\;:,])/g, '\\$1');
  return `MECARD:N:${esc(data.name)};TEL:${esc(data.tel)};EMAIL:${esc(data.email)};URL:${esc(data.url)};NOTE:${esc(data.memo)};;`;
}

export function formatEmail(to = '', subject = '', body = ''): string {
  const params: string[] = [];
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (body) {
    // RFC 6068 Section 2: encode spaces as %20 (not +) and line breaks as CRLF (%0D%0A)
    const normalizedBody = body.replace(/\r?\n/g, '\r\n');
    params.push(`body=${encodeURIComponent(normalizedBody)}`);
  }
  return `mailto:${to.trim()}${params.length > 0 ? '?' + params.join('&') : ''}`;
}

export function formatSms(phone = '', message = ''): string {
  return `smsto:${phone.trim()}:${message}`;
}

export function formatTel(phone = ''): string {
  return `tel:${phone.replace(/\s+/g, '')}`;
}

export function formatEvent(data: {
  title?: string;
  startDate?: string;
  endDate?: string;
  location?: string;
  description?: string;
}): string {
  const formatDate = (iso: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    return isNaN(d.getTime()) ? '' : d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  const start = formatDate(data.startDate || '');
  const end = formatDate(data.endDate || '');
  const stamp = start || '20261215T000000Z';
  const uidBase = `${(data.title || 'event').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}-${stamp}`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//2qrcode.com//Static QR Event Generator//EN',
    'BEGIN:VEVENT',
    `UID:${uidBase}@2qrcode.com`,
    `DTSTAMP:${stamp}`,
    `SUMMARY:${escapeIcalText(data.title || 'New Event')}`,
  ];

  if (start) lines.push(`DTSTART:${start}`);
  if (end) lines.push(`DTEND:${end}`);
  if (data.location) lines.push(`LOCATION:${escapeIcalText(data.location)}`);
  if (data.description) lines.push(`DESCRIPTION:${escapeIcalText(data.description)}`);

  lines.push('END:VEVENT', 'END:VCALENDAR');
  return lines.join('\n');
}

export function formatGeo(latitude: string | number = '', longitude: string | number = '', query = ''): string {
  if (query && (!latitude || !longitude)) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }
  return `geo:${latitude},${longitude}`;
}

export function formatWhatsApp(phone = '', message = ''): string {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const text = encodeURIComponent(message || '');
  return `https://wa.me/${cleanPhone}${text ? '?text=' + text : ''}`;
}

export function formatTelegram(username = '', text = ''): string {
  const cleanUser = username.replace(/^@/, '').trim();
  return text ? `https://t.me/${cleanUser}?text=${encodeURIComponent(text)}` : `https://t.me/${cleanUser}`;
}

export function formatBitcoin(address = '', amount = '', label = '', message = ''): string {
  const params: string[] = [];
  if (amount) params.push(`amount=${amount}`);
  if (label) params.push(`label=${encodeURIComponent(label)}`);
  if (message) params.push(`message=${encodeURIComponent(message)}`);
  return `bitcoin:${address.trim()}${params.length > 0 ? '?' + params.join('&') : ''}`;
}

export function formatEthereum(address = '', valueEth = ''): string {
  const cleanAddr = address.trim();
  if (valueEth) {
    const wei = ethToWeiString(valueEth);
    if (wei) {
      return `ethereum:${cleanAddr}?value=${wei}`;
    }
  }
  return `ethereum:${cleanAddr}`;
}

export function formatSolana(address = '', amount = ''): string {
  const cleanAddr = address.trim();
  return amount ? `solana:${cleanAddr}?amount=${amount}` : `solana:${cleanAddr}`;
}

export function formatUpi(vpa = '', name = '', amount = '', note = ''): string {
  const params = new URLSearchParams();
  params.append('pa', vpa.trim());
  if (name) params.append('pn', name);
  if (amount) params.append('am', amount);
  if (note) params.append('tn', note);
  params.append('cu', 'INR');
  return `upi://pay?${params.toString()}`;
}

export function formatPayPal(handle = '', amount = ''): string {
  const clean = handle.replace(/^https?:\/\/paypal\.me\//, '').replace(/^@/, '').trim();
  return amount ? `https://paypal.me/${clean}/${amount}` : `https://paypal.me/${clean}`;
}

export function formatTotp(secret = '', issuer = '', account = ''): string {
  const cleanSecret = secret.replace(/\s+/g, '').toUpperCase();
  const acc = encodeURIComponent(account || 'User');
  const iss = encodeURIComponent(issuer || 'App');
  return `otpauth://totp/${iss}:${acc}?secret=${cleanSecret}&issuer=${iss}&algorithm=SHA1&digits=6&period=30`;
}
