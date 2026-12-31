export type TrafficEventType =
  | 'page_view'
  | 'tool_open'
  | 'qr_downloaded'
  | 'qr_copied'
  | 'qr_printed'
  | 'batch_zip_exported'
  | 'qr_decoded'
  | 'permalink_shared'
  | 'scanner_opened';

export type TrafficChannel =
  | 'organic'
  | 'ai_search'
  | 'social'
  | 'referral'
  | 'direct'
  | 'campaign';

const SESSION_KEY = '2qrcode_session_id';
const SEEN_KEY = '2qrcode_visitor_seen';

const BOT_PATTERN =
  /bot|crawler|spider|slurp|bingpreview|lighthouse|gtmetrix|pingdom|uptime|headlesschrome|puppeteer|playwright|curl|wget|python-requests/i;

const AI_HOSTS = [
  'chatgpt.com',
  'chat.openai.com',
  'perplexity.ai',
  'claude.ai',
  'gemini.google.com',
  'copilot.microsoft.com',
  'you.com',
  'phind.com',
  'deepseek.com',
  'grok.com',
];

const SEARCH_HOSTS = [
  'google.',
  'bing.com',
  'duckduckgo.com',
  'search.yahoo.',
  'yandex.',
  'ecosia.org',
  'search.brave.com',
  'qwant.com',
  'baidu.com',
];

const SOCIAL_HOSTS = [
  'facebook.com',
  'fb.com',
  'instagram.com',
  'linkedin.com',
  'lnkd.in',
  't.co',
  'x.com',
  'twitter.com',
  'tiktok.com',
  'pinterest.',
  'reddit.com',
  'youtube.com',
  'youtu.be',
  'threads.net',
  'whatsapp.com',
];

function cleanStr(val: string | null | undefined, maxLen: number): string {
  if (!val) return '';
  return String(val).replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, maxLen);
}

function getOrCreateSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) return existing;
    const next = `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_KEY, next);
    return next;
  } catch {
    return `s_${Date.now().toString(36)}_anon`;
  }
}

function checkIsNewVisitor(): boolean {
  try {
    const seen = window.localStorage.getItem(SEEN_KEY);
    if (seen === '1') return false;
    window.localStorage.setItem(SEEN_KEY, '1');
    return true;
  } catch {
    return true;
  }
}

function detectDevice(ua: string): 'mobile' | 'tablet' | 'desktop' {
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) return 'tablet';
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile|wpdesktop/i.test(ua)) return 'mobile';
  return 'desktop';
}

function detectBrowser(ua: string): string {
  if (/edg\//i.test(ua)) return 'Edge';
  if (/opr\/|opera/i.test(ua)) return 'Opera';
  if (/chrome|crios/i.test(ua)) return 'Chrome';
  if (/firefox|fxios/i.test(ua)) return 'Firefox';
  if (/safari/i.test(ua)) return 'Safari';
  return 'Other';
}

function detectOS(ua: string): string {
  if (/iphone|ipad|ipod/i.test(ua)) return 'iOS';
  if (/android/i.test(ua)) return 'Android';
  if (/windows/i.test(ua)) return 'Windows';
  if (/macintosh|mac os x/i.test(ua)) return 'macOS';
  if (/linux/i.test(ua)) return 'Linux';
  return 'Other';
}

function getTimezoneRegion(): { timezone: string; regionLabel: string } {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const parts = tz.split('/');
    const label =
      parts.length >= 2
        ? `${parts[0].replace(/_/g, ' ')} (${parts[parts.length - 1].replace(/_/g, ' ')})`
        : tz.replace(/_/g, ' ');
    return { timezone: cleanStr(tz, 64) || 'UTC', regionLabel: cleanStr(label, 64) || 'Unknown' };
  } catch {
    return { timezone: 'UTC', regionLabel: 'Unknown' };
  }
}

function getReferrerInfo(
  utmSource: string,
  utmMedium: string
): { referrerHost: string; channel: TrafficChannel } {
  if (utmSource || utmMedium) {
    return {
      referrerHost: cleanStr(utmSource || 'campaign', 120),
      channel: 'campaign',
    };
  }
  let rawRef = '';
  try {
    rawRef = document.referrer || '';
  } catch {
    rawRef = '';
  }
  if (!rawRef) {
    return { referrerHost: 'direct', channel: 'direct' };
  }
  try {
    const host = new URL(rawRef).hostname.toLowerCase().replace(/^www\./, '');
    if (!host || host === window.location.hostname.toLowerCase().replace(/^www\./, '')) {
      return { referrerHost: 'direct', channel: 'direct' };
    }
    if (AI_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) {
      return { referrerHost: cleanStr(host, 120), channel: 'ai_search' };
    }
    if (SEARCH_HOSTS.some((h) => host.includes(h))) {
      return { referrerHost: cleanStr(host, 120), channel: 'organic' };
    }
    if (SOCIAL_HOSTS.some((h) => host.includes(h))) {
      return { referrerHost: cleanStr(host, 120), channel: 'social' };
    }
    return { referrerHost: cleanStr(host, 120), channel: 'referral' };
  } catch {
    return { referrerHost: 'direct', channel: 'direct' };
  }
}

function getSanitizedPagePath(): string {
  const params = new URLSearchParams(window.location.search);
  const view = params.get('view');
  const tool = params.get('tool');
  const post = params.get('post');
  // Never store cfg/QR payloads or free-text search queries
  if (view === 'blog' && post) {
    return cleanStr(`/?view=blog&post=${post.replace(/[^a-zA-Z0-9_-]/g, '')}`, 180);
  }
  if (view) {
    return cleanStr(`/?view=${view.replace(/[^a-zA-Z0-9_-]/g, '')}`, 180);
  }
  if (tool) {
    return cleanStr(`/?tool=${tool.replace(/[^a-zA-Z0-9_-]/g, '')}`, 180);
  }
  const path = window.location.pathname || '/';
  return cleanStr(path, 180) || '/';
}

function getLocalDateParts(): { dateKey: string; hour: number; dayOfWeek: number } {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return {
    dateKey: `${y}-${m}-${d}`,
    hour: now.getUTCHours(),
    dayOfWeek: now.getUTCDay(),
  };
}

let lastPageKey = '';
let lastPageTime = 0;

function scheduleIdle(task: () => void): void {
  const w = window as unknown as {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof w.requestIdleCallback === 'function') {
    w.requestIdleCallback(task, { timeout: 4000 });
  } else {
    window.setTimeout(task, 1800);
  }
}

export function recordTrafficEvent(
  eventType: TrafficEventType,
  extra: { toolId?: string; format?: string } = {}
): void {
  if (typeof window === 'undefined') return;

  try {
    const params = new URLSearchParams(window.location.search);
    // Never track visits inside the private owner dashboard
    if (params.get('view')?.toLowerCase() === 'growth') return;

    const ua = navigator.userAgent || '';
    if (BOT_PATTERN.test(ua)) return;

    const pagePath = getSanitizedPagePath();
    const nowMs = Date.now();
    if (eventType === 'page_view') {
      if (lastPageKey === pagePath && nowMs - lastPageTime < 800) return;
      lastPageKey = pagePath;
      lastPageTime = nowMs;
    }

    const utmSource = cleanStr(params.get('utm_source'), 64);
    const utmMedium = cleanStr(params.get('utm_medium'), 64);
    const utmCampaign = cleanStr(params.get('utm_campaign'), 80);

    const { referrerHost, channel } = getReferrerInfo(utmSource, utmMedium);
    const { timezone, regionLabel } = getTimezoneRegion();
    const { dateKey, hour, dayOfWeek } = getLocalDateParts();

    const basePayload: Record<string, unknown> = {
      eventType,
      pagePath,
      referrerHost,
      channel,
      deviceType: detectDevice(ua),
      browser: cleanStr(detectBrowser(ua), 40),
      os: cleanStr(detectOS(ua), 40),
      language: cleanStr(navigator.language || 'en', 24),
      timezone,
      regionLabel,
      sessionId: getOrCreateSessionId(),
      isNewVisitor: eventType === 'page_view' ? checkIsNewVisitor() : false,
      dateKey,
      hour,
      dayOfWeek,
    };

    const toolId = cleanStr(extra.toolId || params.get('tool'), 64);
    if (toolId) basePayload.toolId = toolId;
    if (utmSource) basePayload.utmSource = utmSource;
    if (utmMedium) basePayload.utmMedium = utmMedium;
    if (utmCampaign) basePayload.utmCampaign = utmCampaign;
    if (extra.format) basePayload.format = cleanStr(extra.format, 16);

    scheduleIdle(() => {
      void Promise.all([
        import('firebase/firestore'),
        import('./firebase'),
      ])
        .then(([{ doc, serverTimestamp, setDoc }, { db, makeSafeDocId }]) => {
          const id = makeSafeDocId('ev');
          return setDoc(doc(db, 'traffic_events', id), {
            ...basePayload,
            createdAt: serverTimestamp(),
          });
        })
        .catch(() => {
          // Non-blocking: never interfere with QR generation when offline or blocked
        });
    });
  } catch {
    // Non-blocking telemetry
  }
}
