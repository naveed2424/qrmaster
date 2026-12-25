import { useMemo, useState } from 'react';
import {
  MessageSquareText,
  Copy,
  Check,
  Download,
  QrCode,
  AlertTriangle,
  Wand2,
  Trash2,
  Info,
  ArrowRight,
} from 'lucide-react';
import { QRCustomization } from '../types/qr';
import { formatSms } from '../utils/qrPayload';
import { buildToolSharePermalink, copyPermalinkText } from '../utils/sharePermalink';

interface SmsTextGeneratorProps {
  customization: QRCustomization;
  onOpenSmsQr: (url: string) => void;
}

// Standard GSM 03.38 / 3GPP TS 23.038 basic character set (1 septet each)
const GSM7_BASIC = new Set<string>(
  Array.from(
    '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà'
  )
);

// GSM 03.38 extension table characters (2 septets each: ESC + code)
const GSM7_EXTENDED = new Set<string>(Array.from('^{}\\[~]|€\f'));

interface SegmentAnalysis {
  encoding: 'GSM-7' | 'UCS-2';
  units: number;
  singleLimit: number;
  multiLimit: number;
  segments: number;
  remainingInSegment: number;
  extendedChars: string[];
  nonGsmChars: string[];
  hasSmartPunctuation: boolean;
}

const SMART_PUNCTUATION_MAP: Record<string, string> = {
  '\u2018': "'",
  '\u2019': "'",
  '\u201A': ',',
  '\u201C': '"',
  '\u201D': '"',
  '\u2013': '-',
  '\u2014': '-',
  '\u2026': '...',
  '\u00A0': ' ',
  '\u2022': '-',
};

const SMS_TEMPLATES = [
  {
    id: 'appointment',
    label: 'Appointment Reminder',
    phone: '+18005550199',
    text: 'Reminder: Your appointment is scheduled for Tue at 10:30 AM. Reply YES to confirm or call us to reschedule. Reply STOP to opt out.',
  },
  {
    id: 'order-ready',
    label: 'Order Ready for Pickup',
    phone: '+18005550144',
    text: 'Your order #1042 is ready for pickup until 6 PM today. Bring your order number to the front desk. Questions? Reply here.',
  },
  {
    id: 'vip-optin',
    label: 'SMS Opt-In Pre-fill',
    phone: '+18005550199',
    text: 'JOIN VIP updates for seasonal offers. Msg & data rates may apply. Reply STOP anytime to unsubscribe.',
  },
  {
    id: 'support',
    label: 'Customer Support Reply',
    phone: '+18005550120',
    text: 'Thanks for contacting support. We received ticket #482 and expect to follow up within 1 business day. Reply HELP for options.',
  },
  {
    id: 'delivery',
    label: 'Delivery Window',
    phone: '+18005550177',
    text: 'Delivery update: Our driver plans to arrive between 2 PM and 4 PM today. Reply if access instructions changed.',
  },
  {
    id: 'feedback',
    label: 'Quick Feedback Ask',
    phone: '+18005550162',
    text: 'Thank you for visiting today. How did we do on a scale of 1 to 5? Reply with your score and a short note.',
  },
];

function analyzeSmsMessage(text: string): SegmentAnalysis {
  const chars = Array.from(text);
  const nonGsmSet = new Set<string>();
  const extendedSet = new Set<string>();
  let hasSmartPunctuation = false;

  for (const ch of chars) {
    if (ch in SMART_PUNCTUATION_MAP) hasSmartPunctuation = true;
    if (GSM7_BASIC.has(ch)) continue;
    if (GSM7_EXTENDED.has(ch)) {
      extendedSet.add(ch);
      continue;
    }
    nonGsmSet.add(ch);
  }

  const isUcs2 = nonGsmSet.size > 0;
  if (isUcs2) {
    // UCS-2 / UTF-16 code units (emojis outside BMP count as 2 UTF-16 code units)
    const units = text.length;
    const singleLimit = 70;
    const multiLimit = 67;
    if (units === 0) {
      return {
        encoding: 'GSM-7',
        units: 0,
        singleLimit: 160,
        multiLimit: 153,
        segments: 0,
        remainingInSegment: 160,
        extendedChars: [],
        nonGsmChars: [],
        hasSmartPunctuation: false,
      };
    }
    const segments = units <= singleLimit ? 1 : Math.ceil(units / multiLimit);
    const maxForSegments = segments === 1 ? singleLimit : segments * multiLimit;
    return {
      encoding: 'UCS-2',
      units,
      singleLimit,
      multiLimit,
      segments,
      remainingInSegment: maxForSegments - units,
      extendedChars: Array.from(extendedSet),
      nonGsmChars: Array.from(nonGsmSet),
      hasSmartPunctuation,
    };
  }

  // GSM-7 septet count
  let units = 0;
  for (const ch of chars) {
    units += GSM7_EXTENDED.has(ch) ? 2 : 1;
  }
  const singleLimit = 160;
  const multiLimit = 153;
  if (units === 0) {
    return {
      encoding: 'GSM-7',
      units: 0,
      singleLimit,
      multiLimit,
      segments: 0,
      remainingInSegment: singleLimit,
      extendedChars: [],
      nonGsmChars: [],
      hasSmartPunctuation: false,
    };
  }
  const segments = units <= singleLimit ? 1 : Math.ceil(units / multiLimit);
  const maxForSegments = segments === 1 ? singleLimit : segments * multiLimit;
  return {
    encoding: 'GSM-7',
    units,
    singleLimit,
    multiLimit,
    segments,
    remainingInSegment: maxForSegments - units,
    extendedChars: Array.from(extendedSet),
    nonGsmChars: [],
    hasSmartPunctuation,
  };
}

function replaceSmartPunctuation(text: string): string {
  return Array.from(text)
    .map((ch) => SMART_PUNCTUATION_MAP[ch] ?? ch)
    .join('');
}

export default function SmsTextGenerator({
  customization,
  onOpenSmsQr,
}: SmsTextGeneratorProps) {
  const [phone, setPhone] = useState<string>('+18005550199');
  const [message, setMessage] = useState<string>(
    'Reminder: Your appointment is scheduled for Tue at 10:30 AM. Reply YES to confirm or call us to reschedule. Reply STOP to opt out.'
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const analysis = useMemo(() => analyzeSmsMessage(message), [message]);
  const cleanPhone = useMemo(() => phone.replace(/\s+/g, '').trim(), [phone]);

  // RFC 5724 sms: URI (common modern web/mobile syntax)
  const smsUri = useMemo(() => {
    const encodedBody = encodeURIComponent(message);
    if (!cleanPhone && !message) return '';
    return message
      ? `sms:${cleanPhone}?body=${encodedBody}`
      : `sms:${cleanPhone}`;
  }, [cleanPhone, message]);

  // smsto: payload matching src/utils/qrPayload.ts formatSms()
  const qrPayload = useMemo(() => formatSms(phone, message), [phone, message]);

  const handleCopy = async (key: string, value: string) => {
    if (!value) return;
    const ok = await copyPermalinkText(value);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    }
  };

  const handleDownloadTxt = () => {
    const body = [
      `Recipient: ${cleanPhone || '(none set)'}`,
      `Encoding: ${analysis.encoding}`,
      `Length: ${analysis.units} ${analysis.encoding === 'GSM-7' ? 'GSM-7 septets' : 'UTF-16 code units'} (${analysis.segments} ${analysis.segments === 1 ? 'segment' : 'segments'})`,
      '',
      'Message:',
      message,
      '',
      `sms: URI: ${smsUri}`,
      `QR smsto: payload: ${qrPayload}`,
    ].join('\n');
    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sms-message-draft.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleSendToQr = () => {
    const permalink = buildToolSharePermalink(
      'sms',
      { phone: phone.trim(), message },
      customization
    );
    onOpenSmsQr(permalink);
  };

  const unitLabel =
    analysis.encoding === 'GSM-7' ? 'GSM-7 septets' : 'UTF-16 code units';

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 space-y-8">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
          <MessageSquareText className="w-4 h-4" aria-hidden="true" />
          <span>Browser-Local SMS Composer &amp; Segment Checker</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-900">
          SMS Text Message Generator
        </h1>
        <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
          Draft clear SMS messages, check GSM-7 versus Unicode (UCS-2) segment counts before you send, catch hidden smart-punctuation characters that shrink message limits, and export clean <code>sms:</code> links or pre-filled QR codes.
        </p>
      </div>

      {/* Main Composer Card */}
      <div className="bg-[#FFFDF9]/98 border border-[#DFC7A0] rounded-3xl p-5 sm:p-8 shadow-[0_12px_36px_-12px_rgba(120,82,25,0.14)] space-y-6">
        {/* Templates */}
        <div className="space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
            Starter Templates (Illustrative Examples)
          </div>
          <div className="flex flex-wrap gap-2">
            {SMS_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  setPhone(tpl.phone);
                  setMessage(tpl.text);
                }}
                className="px-3 py-1.5 rounded-xl bg-[#FBF2E3] hover:bg-amber-100 border border-[#DFC7A0] text-xs font-bold text-stone-800 cursor-pointer transition-colors"
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Inputs */}
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="sms-recipient-phone"
                className="block text-xs font-extrabold uppercase tracking-wider text-stone-800"
              >
                Recipient Phone Number (Optional, +Country Code)
              </label>
              <input
                id="sms-recipient-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+18005550199"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#CFA96D] text-stone-900 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label
                  htmlFor="sms-message-body"
                  className="text-xs font-extrabold uppercase tracking-wider text-stone-800"
                >
                  SMS Message Body
                </label>
                <div className="flex items-center gap-2">
                  {analysis.hasSmartPunctuation && (
                    <button
                      type="button"
                      onClick={() => setMessage((m) => replaceSmartPunctuation(m))}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 border border-amber-500/40 text-[11px] font-bold text-amber-950 cursor-pointer"
                    >
                      <Wand2 className="w-3 h-3" aria-hidden="true" />
                      Replace smart punctuation
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setMessage('')}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FBF2E3] hover:bg-rose-50 border border-[#DFC7A0] text-[11px] font-bold text-stone-700 cursor-pointer"
                    aria-label="Clear message"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                    Clear
                  </button>
                </div>
              </div>
              <textarea
                id="sms-message-body"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your SMS message here..."
                className="w-full px-3.5 py-3 rounded-xl bg-white border border-[#CFA96D] text-stone-900 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-500 resize-y"
              />
            </div>

            {/* Live Character / Segment Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="p-3 rounded-xl bg-[#FBF2E3] border border-[#E2CAA4]">
                <div className="text-[11px] font-bold uppercase text-stone-600">Encoding</div>
                <div
                  className={`text-sm font-extrabold font-mono mt-0.5 ${
                    analysis.encoding === 'UCS-2' ? 'text-amber-900' : 'text-emerald-900'
                  }`}
                >
                  {analysis.encoding}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#FBF2E3] border border-[#E2CAA4]">
                <div className="text-[11px] font-bold uppercase text-stone-600">Units Used</div>
                <div className="text-sm font-extrabold font-mono text-stone-900 mt-0.5">
                  {analysis.units}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#FBF2E3] border border-[#E2CAA4]">
                <div className="text-[11px] font-bold uppercase text-stone-600">Est. Segments</div>
                <div className="text-sm font-extrabold font-mono text-stone-900 mt-0.5">
                  {analysis.segments}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#FBF2E3] border border-[#E2CAA4]">
                <div className="text-[11px] font-bold uppercase text-stone-600">Left in Segment</div>
                <div className="text-sm font-extrabold font-mono text-stone-900 mt-0.5">
                  {analysis.remainingInSegment}
                </div>
              </div>
            </div>
            <p className="text-[11px] text-stone-600 leading-relaxed">
              Measured in <strong>{unitLabel}</strong>. Single-segment limit: <strong>{analysis.singleLimit}</strong> ({analysis.multiLimit} per segment when split across multiple parts).
            </p>

            {/* Non-GSM Warning */}
            {analysis.nonGsmChars.length > 0 && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-400/70 text-xs text-amber-950 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <div className="font-extrabold">
                    Switched to UCS-2 (Unicode) — single-segment limit drops from 160 to 70
                  </div>
                  <p className="leading-relaxed">
                    Detected character(s) outside GSM-7:{' '}
                    <span className="font-mono font-bold">
                      {analysis.nonGsmChars.slice(0, 12).join(' ')}
                    </span>
                    {analysis.nonGsmChars.length > 12 ? '…' : ''}. Replacing curly quotes, em dashes, or emojis with plain GSM-7 characters can reduce segment counts depending on your gateway.
                  </p>
                </div>
              </div>
            )}

            {analysis.nonGsmChars.length === 0 && analysis.extendedChars.length > 0 && (
              <div className="p-3 rounded-xl bg-[#FBF2E3] border border-[#DFC7A0] text-xs text-stone-800 flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Extended GSM-7 character(s) detected ({' '}
                  <span className="font-mono font-bold">{analysis.extendedChars.join(' ')}</span>{' '}
                  ). Each counts as 2 septets rather than 1.
                </span>
              </div>
            )}
          </div>

          {/* Right: Live Phone Preview & Outputs */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Simple Phone Bubble Preview */}
            <div className="rounded-2xl bg-[#291D0E] p-4 text-stone-100 space-y-3 border border-amber-900/50">
              <div className="flex items-center justify-between text-[11px] text-amber-200/90 border-b border-amber-200/15 pb-2">
                <span className="font-bold truncate">To: {cleanPhone || 'No recipient yet'}</span>
                <span className="font-mono">
                  {analysis.segments} {analysis.segments === 1 ? 'part' : 'parts'}
                </span>
              </div>
              <div className="bg-[#FBF2E3] text-stone-900 rounded-2xl rounded-tr-sm px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words min-h-[84px]">
                {message || <span className="text-stone-500 italic">Your message preview appears here…</span>}
              </div>
              <p className="text-[10px] text-amber-100/75 leading-snug">
                Visual preview only. Exact line wrapping, delivery speed, and multi-part reassembly depend on the sending gateway, carrier, and recipient handset.
              </p>
            </div>

            {/* Generated Outputs */}
            <div className="space-y-2.5">
              <div className="p-3 rounded-xl bg-[#FBF2E3] border border-[#E2CAA4] space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase text-stone-700">
                    <code>sms:</code> Link (RFC 5724 format)
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopy('uri', smsUri)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-amber-50 border border-[#CFA96D] text-[11px] font-bold text-stone-900 cursor-pointer"
                  >
                    {copiedKey === 'uri' ? <Check className="w-3 h-3 text-emerald-700" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'uri' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <code className="block text-[11px] font-mono text-stone-800 break-all max-h-16 overflow-y-auto">
                  {smsUri || '—'}
                </code>
              </div>

              <div className="p-3 rounded-xl bg-[#FBF2E3] border border-[#E2CAA4] space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase text-stone-700">
                    QR <code>smsto:</code> Payload
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopy('qr', qrPayload)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-amber-50 border border-[#CFA96D] text-[11px] font-bold text-stone-900 cursor-pointer"
                  >
                    {copiedKey === 'qr' ? <Check className="w-3 h-3 text-emerald-700" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'qr' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <code className="block text-[11px] font-mono text-stone-800 break-all max-h-16 overflow-y-auto">
                  {qrPayload || '—'}
                </code>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => void handleCopy('text', message)}
                disabled={!message}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#FAF0DE] disabled:opacity-50 border border-[#CFA96D] text-xs font-extrabold text-stone-900 cursor-pointer"
              >
                {copiedKey === 'text' ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                <span>{copiedKey === 'text' ? 'Message Copied' : 'Copy Text'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                disabled={!message && !cleanPhone}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#FAF0DE] disabled:opacity-50 border border-[#CFA96D] text-xs font-extrabold text-stone-900 cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download .TXT</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleSendToQr}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-stone-950 border border-amber-700/25 text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-sm"
            >
              <QrCode className="w-4 h-4" aria-hidden="true" />
              <span>Turn Into Scannable SMS QR Code</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Honest Scope & Limitations Box */}
      <div className="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-2xl p-6 space-y-2.5 text-xs sm:text-sm text-stone-700 leading-relaxed">
        <h2 className="text-base font-extrabold text-stone-900">
          What this SMS Text Message Generator does—and does not—do
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Browser-local composition:</strong> Text formatting, GSM-7/UCS-2 counting, and link generation run inside your browser without submitting your message draft to a 2qrcode.com message-sending server. Loading the surrounding site still triggers standard browser requests (hosting, fonts, advertising scripts, and basic site analytics).
          </li>
          <li>
            <strong>No SMS sending or delivery verification:</strong> This tool does not send text messages, validate whether a phone number is active or opted in, or handle carrier compliance (such as TCPA or GDPR consent rules).
          </li>
          <li>
            <strong>Segment counts are estimates:</strong> Counts follow standard GSM-7 (160/153 septets) and UCS-2 (70/67 UTF-16 code units) thresholds. Final billing and message splitting depend on your SMS provider and recipient carrier.
          </li>
          <li>
            <strong>Avoid sensitive secrets in SMS:</strong> Do not put passwords, payment details, or private IDs inside printed QR codes or plain SMS links.
          </li>
        </ul>
      </div>
    </div>
  );
}
