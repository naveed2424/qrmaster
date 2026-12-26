import { SupportedLanguage } from '../types/qr';

const STORAGE_LANG_KEY = 'qr_language';
const STORAGE_MANUAL_KEY = 'qr_language_manual';

export const SUPPORTED_LANGUAGE_SET = new Set<SupportedLanguage>([
  'en',
  'es',
  'fr',
  'de',
  'pt',
  'it',
  'ja',
  'ar',
  'zh',
  'hi',
  'ru',
  'ko',
  'tr',
  'id',
  'nl',
  'pl',
]);

const BOT_UA_PATTERN =
  /bot|crawler|spider|slurp|googlebot|bingbot|duckduckbot|baiduspider|yandex|facebot|ia_archiver|lighthouse|gtmetrix|headlesschrome|puppeteer|playwright/i;

/**
 * ISO 3166-1 alpha-2 country code -> default supported site language.
 * Multilingual countries (CH, BE, CA, LU) check browser language preferences first.
 */
const COUNTRY_TO_LANG: Record<string, SupportedLanguage> = {
  // German
  DE: 'de',
  AT: 'de',
  LI: 'de',
  CH: 'de',
  // French
  FR: 'fr',
  MC: 'fr',
  LU: 'fr',
  GP: 'fr',
  MQ: 'fr',
  GF: 'fr',
  RE: 'fr',
  YT: 'fr',
  SN: 'fr',
  CI: 'fr',
  CM: 'fr',
  // Spanish
  ES: 'es',
  MX: 'es',
  AR: 'es',
  CO: 'es',
  CL: 'es',
  PE: 'es',
  VE: 'es',
  EC: 'es',
  BO: 'es',
  PY: 'es',
  UY: 'es',
  CR: 'es',
  PA: 'es',
  GT: 'es',
  HN: 'es',
  SV: 'es',
  NI: 'es',
  DO: 'es',
  CU: 'es',
  PR: 'es',
  // Portuguese
  PT: 'pt',
  BR: 'pt',
  AO: 'pt',
  MZ: 'pt',
  CV: 'pt',
  // Italian
  IT: 'it',
  SM: 'it',
  VA: 'it',
  // Dutch
  NL: 'nl',
  BE: 'nl',
  SR: 'nl',
  // Polish
  PL: 'pl',
  // Japanese
  JP: 'ja',
  // Korean
  KR: 'ko',
  // Chinese
  CN: 'zh',
  TW: 'zh',
  HK: 'zh',
  MO: 'zh',
  // Hindi
  IN: 'hi',
  // Russian
  RU: 'ru',
  BY: 'ru',
  KZ: 'ru',
  KG: 'ru',
  // Turkish
  TR: 'tr',
  CY: 'tr',
  // Indonesian
  ID: 'id',
  // Arabic
  SA: 'ar',
  AE: 'ar',
  EG: 'ar',
  MA: 'ar',
  DZ: 'ar',
  TN: 'ar',
  LY: 'ar',
  IQ: 'ar',
  JO: 'ar',
  KW: 'ar',
  QA: 'ar',
  BH: 'ar',
  OM: 'ar',
  YE: 'ar',
  LB: 'ar',
  SY: 'ar',
  PS: 'ar',
  SD: 'ar',
  // English
  US: 'en',
  GB: 'en',
  CA: 'en',
  AU: 'en',
  NZ: 'en',
  IE: 'en',
  ZA: 'en',
  SG: 'en',
  PH: 'en',
  NG: 'en',
  KE: 'en',
  GH: 'en',
  PK: 'en',
};

const MULTILINGUAL_COUNTRIES: Record<string, SupportedLanguage[]> = {
  CH: ['de', 'fr', 'it'],
  BE: ['nl', 'fr', 'de'],
  CA: ['en', 'fr'],
  LU: ['fr', 'de'],
};

const TIMEZONE_EXACT_TO_COUNTRY: Record<string, string> = {
  // Germany, Austria, Switzerland, Liechtenstein
  'Europe/Berlin': 'DE',
  'Europe/Busingen': 'DE',
  'Europe/Vienna': 'AT',
  'Europe/Zurich': 'CH',
  'Europe/Vaduz': 'LI',
  // France & territories
  'Europe/Paris': 'FR',
  'Europe/Monaco': 'MC',
  'Europe/Luxembourg': 'LU',
  'America/Guadeloupe': 'GP',
  'America/Martinique': 'MQ',
  'America/Cayenne': 'GF',
  'Indian/Reunion': 'RE',
  'Indian/Mayotte': 'YT',
  'Africa/Dakar': 'SN',
  'Africa/Abidjan': 'CI',
  // Netherlands, Belgium, Poland, Italy, Portugal, Spain
  'Europe/Amsterdam': 'NL',
  'Europe/Brussels': 'BE',
  'Europe/Warsaw': 'PL',
  'Europe/Rome': 'IT',
  'Europe/Vatican': 'VA',
  'Europe/San_Marino': 'SM',
  'Europe/Lisbon': 'PT',
  'Atlantic/Madeira': 'PT',
  'Atlantic/Azores': 'PT',
  'Europe/Madrid': 'ES',
  'Atlantic/Canary': 'ES',
  'Africa/Ceuta': 'ES',
  // Latin America (Spanish & Portuguese)
  'America/Mexico_City': 'MX',
  'America/Monterrey': 'MX',
  'America/Tijuana': 'MX',
  'America/Cancun': 'MX',
  'America/Merida': 'MX',
  'America/Bogota': 'CO',
  'America/Lima': 'PE',
  'America/Santiago': 'CL',
  'America/Caracas': 'VE',
  'America/Guayaquil': 'EC',
  'America/La_Paz': 'BO',
  'America/Asuncion': 'PY',
  'America/Montevideo': 'UY',
  'America/Costa_Rica': 'CR',
  'America/Panama': 'PA',
  'America/Guatemala': 'GT',
  'America/Tegucigalpa': 'HN',
  'America/El_Salvador': 'SV',
  'America/Managua': 'NI',
  'America/Santo_Domingo': 'DO',
  'America/Havana': 'CU',
  'America/Puerto_Rico': 'PR',
  'America/Sao_Paulo': 'BR',
  'America/Rio_Branco': 'BR',
  'America/Manaus': 'BR',
  'America/Fortaleza': 'BR',
  'America/Recife': 'BR',
  'America/Bahia': 'BR',
  'America/Belem': 'BR',
  'America/Cuiaba': 'BR',
  'America/Campo_Grande': 'BR',
  'America/Porto_Velho': 'BR',
  'America/Maceio': 'BR',
  'America/Araguaina': 'BR',
  // Asia & Middle East
  'Asia/Tokyo': 'JP',
  'Asia/Seoul': 'KR',
  'Asia/Shanghai': 'CN',
  'Asia/Chongqing': 'CN',
  'Asia/Harbin': 'CN',
  'Asia/Urumqi': 'CN',
  'Asia/Taipei': 'TW',
  'Asia/Hong_Kong': 'HK',
  'Asia/Macau': 'MO',
  'Asia/Kolkata': 'IN',
  'Asia/Calcutta': 'IN',
  'Asia/Jakarta': 'ID',
  'Asia/Makassar': 'ID',
  'Asia/Jayapura': 'ID',
  'Asia/Pontianak': 'ID',
  'Europe/Istanbul': 'TR',
  'Asia/Istanbul': 'TR',
  // Russia & CIS
  'Europe/Moscow': 'RU',
  'Europe/Samara': 'RU',
  'Europe/Kaliningrad': 'RU',
  'Europe/Volgograd': 'RU',
  'Europe/Saratov': 'RU',
  'Asia/Yekaterinburg': 'RU',
  'Asia/Omsk': 'RU',
  'Asia/Novosibirsk': 'RU',
  'Asia/Barnaul': 'RU',
  'Asia/Tomsk': 'RU',
  'Asia/Novokuznetsk': 'RU',
  'Asia/Krasnoyarsk': 'RU',
  'Asia/Irkutsk': 'RU',
  'Asia/Chita': 'RU',
  'Asia/Yakutsk': 'RU',
  'Asia/Vladivostok': 'RU',
  'Asia/Magadan': 'RU',
  'Asia/Sakhalin': 'RU',
  'Asia/Kamchatka': 'RU',
  'Europe/Minsk': 'BY',
  'Asia/Almaty': 'KZ',
  'Asia/Qyzylorda': 'KZ',
  'Asia/Bishkek': 'KG',
  // Arabic-speaking regions
  'Asia/Riyadh': 'SA',
  'Asia/Dubai': 'AE',
  'Africa/Cairo': 'EG',
  'Africa/Casablanca': 'MA',
  'Africa/Algiers': 'DZ',
  'Africa/Tunis': 'TN',
  'Africa/Tripoli': 'LY',
  'Asia/Baghdad': 'IQ',
  'Asia/Amman': 'JO',
  'Asia/Kuwait': 'KW',
  'Asia/Qatar': 'QA',
  'Asia/Bahrain': 'BH',
  'Asia/Muscat': 'OM',
  'Asia/Aden': 'YE',
  'Asia/Beirut': 'LB',
  'Asia/Damascus': 'SY',
  'Asia/Gaza': 'PS',
  'Asia/Hebron': 'PS',
  'Africa/Khartoum': 'SD',
  // English-speaking regions
  'Europe/London': 'GB',
  'Europe/Dublin': 'IE',
  'Pacific/Auckland': 'NZ',
  'Africa/Johannesburg': 'ZA',
  'Asia/Singapore': 'SG',
  'Asia/Manila': 'PH',
  'Asia/Karachi': 'PK',
  'Africa/Lagos': 'NG',
  'Africa/Nairobi': 'KE',
  'America/New_York': 'US',
  'America/Detroit': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Phoenix': 'US',
  'America/Los_Angeles': 'US',
  'America/Anchorage': 'US',
  'Pacific/Honolulu': 'US',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Montreal': 'CA',
  'America/Edmonton': 'CA',
  'America/Winnipeg': 'CA',
  'America/Halifax': 'CA',
};

function safeStorageGet(key: string): string | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeStorageSet(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage errors in private/restricted browsers
  }
}

export function isSupportedLanguage(val: unknown): val is SupportedLanguage {
  return typeof val === 'string' && SUPPORTED_LANGUAGE_SET.has(val as SupportedLanguage);
}

export function isSearchBot(userAgent?: string): boolean {
  try {
    const ua = userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
    return Boolean(ua && BOT_UA_PATTERN.test(ua));
  } catch {
    return false;
  }
}

export function getSavedManualLanguage(): SupportedLanguage | null {
  const stored = safeStorageGet(STORAGE_LANG_KEY);
  if (isSupportedLanguage(stored)) {
    return stored;
  }
  return null;
}

export function hasManualLanguagePreference(): boolean {
  if (safeStorageGet(STORAGE_MANUAL_KEY) === '1' && getSavedManualLanguage() !== null) {
    return true;
  }
  // Backward compatibility: older app versions only wrote qr_language on manual clicks
  return getSavedManualLanguage() !== null;
}

export function saveManualLanguagePreference(lang: SupportedLanguage): void {
  safeStorageSet(STORAGE_LANG_KEY, lang);
  safeStorageSet(STORAGE_MANUAL_KEY, '1');
}

function normalizeBaseLanguage(tag: string | undefined | null): SupportedLanguage | null {
  if (!tag) return null;
  const base = tag.toLowerCase().trim().split(/[-_]/)[0];
  if (base === 'in') return 'id'; // Legacy ISO code for Indonesian
  if (base === 'iw') return 'ar';
  return isSupportedLanguage(base) ? base : null;
}

function getBrowserLanguages(): string[] {
  if (typeof navigator === 'undefined') return [];
  const list: string[] = [];
  if (Array.isArray(navigator.languages)) {
    for (const entry of navigator.languages) {
      if (typeof entry === 'string' && entry.trim()) list.push(entry);
    }
  }
  if (typeof navigator.language === 'string' && navigator.language.trim()) {
    list.push(navigator.language);
  }
  return list;
}

export function mapCountryToLanguage(
  countryCode: string | null | undefined,
  preferredBrowserLanguages: string[] = getBrowserLanguages()
): SupportedLanguage | null {
  if (!countryCode) return null;
  const upper = countryCode.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper) || upper === 'XX' || upper === 'ZZ' || upper === 'T1') {
    return null;
  }

  const allowedMulti = MULTILINGUAL_COUNTRIES[upper];
  if (allowedMulti) {
    for (const tag of preferredBrowserLanguages) {
      const normalized = normalizeBaseLanguage(tag);
      if (normalized && allowedMulti.includes(normalized)) {
        return normalized;
      }
    }
  }

  return COUNTRY_TO_LANG[upper] || null;
}

export function detectLanguageFromTimezone(timeZone?: string): SupportedLanguage | null {
  try {
    const tz =
      timeZone ??
      (typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : '');
    if (!tz) return null;

    const exactCountry = TIMEZONE_EXACT_TO_COUNTRY[tz];
    if (exactCountry) {
      return mapCountryToLanguage(exactCountry);
    }
    if (tz.startsWith('America/Argentina/')) return 'es';
    if (tz.startsWith('Australia/')) return 'en';
    if (tz.startsWith('America/Indiana/') || tz.startsWith('America/Kentucky/') || tz.startsWith('America/North_Dakota/')) {
      return 'en';
    }
    return null;
  } catch {
    return null;
  }
}

export function detectLanguageFromNavigator(): SupportedLanguage | null {
  const tags = getBrowserLanguages();
  for (const tag of tags) {
    const base = normalizeBaseLanguage(tag);
    if (base) return base;
    const region = tag.split(/[-_]/)[1];
    if (region) {
      const mapped = mapCountryToLanguage(region, tags);
      if (mapped) return mapped;
    }
  }
  return null;
}

/**
 * Resolves the initial language synchronously on first render:
 * 1. Explicit manual choice saved in localStorage ALWAYS wins.
 * 2. Search/AI crawlers always receive canonical English.
 * 3. Visitor country inferred from browser timezone (e.g. Europe/Berlin -> de, Europe/Paris -> fr).
 * 4. Browser preferred languages (navigator.languages / navigator.language).
 * 5. Default fallback: 'en'.
 *
 * Note: auto-detected values are NEVER saved to localStorage so the site adapts
 * when a visitor travels or connects from a different country until they choose manually.
 */
export function detectInitialLanguage(): { lang: SupportedLanguage; isManual: boolean } {
  const saved = getSavedManualLanguage();
  if (saved) {
    return { lang: saved, isManual: true };
  }
  if (isSearchBot()) {
    return { lang: 'en', isManual: false };
  }
  const fromTz = detectLanguageFromTimezone();
  if (fromTz) {
    return { lang: fromTz, isManual: false };
  }
  const fromNav = detectLanguageFromNavigator();
  if (fromNav) {
    return { lang: fromNav, isManual: false };
  }
  return { lang: 'en', isManual: false };
}

/**
 * Queries the same-origin /api/geo-language endpoint (when served via server.mjs behind a proxy)
 * to refine country detection from standard proxy country headers without any third-party lookup.
 * Silently returns null on static hosts or timeouts.
 */
export async function fetchServerGeoLanguage(signal?: AbortSignal): Promise<SupportedLanguage | null> {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return null;
  try {
    const controller = new AbortController();
    const onAbort = () => controller.abort();
    if (signal) {
      if (signal.aborted) return null;
      signal.addEventListener('abort', onAbort, { once: true });
    }
    const timer = window.setTimeout(() => controller.abort(), 2500);
    try {
      const res = await fetch('/api/geo-language', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!res.ok) return null;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) return null;
      const data = (await res.json()) as { countryCode?: string | null; language?: string | null; source?: string };
      if (data.source !== 'geo-header') return null;
      if (data.countryCode) {
        const mapped = mapCountryToLanguage(data.countryCode);
        if (mapped) return mapped;
      }
      if (isSupportedLanguage(data.language)) return data.language;
      return null;
    } finally {
      window.clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', onAbort);
    }
  } catch {
    return null;
  }
}
