const BRAND_SUFFIX = ' | 2qrcode.com';

function stripMarkdownAndSpaces(str: string): string {
  return String(str ?? '')
    .replace(/[`*_]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanTrailingPunctuation(str: string): string {
  return str.replace(/[\s\-–—:,;(&/|+]+$/g, '').trim();
}

/**
 * Ensures every HTML <title> stays crisp and untruncated on Google SERPs (<= 60 chars).
 * Keeps the branded " | 2qrcode.com" suffix when present and trims cleanly at word boundaries.
 */
export function optimizeSeoTitle(rawTitle: string, maxLen = 60): string {
  const cleaned = stripMarkdownAndSpaces(rawTitle);
  if (!cleaned) return `Free Static QR Code Generator${BRAND_SUFFIX}`;
  if (cleaned.length <= maxLen) return cleaned;

  const hasBrand = cleaned.toLowerCase().endsWith(BRAND_SUFFIX.toLowerCase());
  const core = hasBrand
    ? cleaned.slice(0, cleaned.length - BRAND_SUFFIX.length).trim()
    : cleaned;
  const suffix = hasBrand ? BRAND_SUFFIX : '';
  const budget = maxLen - suffix.length;

  // Step 1: Drop trailing parenthetical details like "(No Signup & Free SVG)" if core is too long
  let candidate = core.replace(/\s*\([^)]*\)\s*$/g, '').trim();
  if (candidate.length >= 18 && candidate.length <= budget) {
    return `${cleanTrailingPunctuation(candidate)}${suffix}`;
  }

  // Step 2: Try cutting at an internal separator (:, —, –, -) if result stays meaningful
  if (candidate.length > budget) {
    const segs = candidate.split(/\s+(?:—|–|-|:)\s+/);
    if (segs.length > 1 && segs[0].length >= 18 && segs[0].length <= budget) {
      return `${cleanTrailingPunctuation(segs[0])}${suffix}`;
    }
  } else if (core.length > budget) {
    candidate = core;
  }

  // Step 3: Word-boundary trim strictly within budget
  const base = candidate.length > budget ? candidate : core;
  const slice = base.slice(0, budget);
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = lastSpace >= 16 ? slice.slice(0, lastSpace) : slice;
  return `${cleanTrailingPunctuation(trimmed)}${suffix}`;
}

/**
 * Ensures every meta description sits cleanly in the 120-160 character SERP sweet spot.
 */
export function optimizeMetaDescription(
  rawDesc: string,
  fallbackTail = ' Free forever, no signup, instant browser SVG & 300 DPI PNG export.',
  minLen = 120,
  maxLen = 160
): string {
  let desc = stripMarkdownAndSpaces(rawDesc);
  if (!desc) {
    desc =
      'Create permanent static QR codes free with no signup. Compiles locally in your browser with vector SVG and 300 DPI PNG export.';
  }

  if (desc.length < minLen) {
    const joined = `${desc.replace(/\.+$/, '')}.${fallbackTail}`;
    desc = stripMarkdownAndSpaces(joined);
  }

  if (desc.length <= maxLen) return desc;

  // Prefer cutting at a sentence boundary within [minLen, maxLen]
  const windowStr = desc.slice(0, maxLen);
  const lastPeriod = Math.max(windowStr.lastIndexOf('. '), windowStr.lastIndexOf('! '), windowStr.lastIndexOf('? '));
  if (lastPeriod >= minLen - 1) {
    return windowStr.slice(0, lastPeriod + 1).trim();
  }

  // Otherwise cut cleanly at last word boundary and end with a period
  const cutBudget = maxLen - 1;
  const slice = desc.slice(0, cutBudget);
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = cleanTrailingPunctuation(lastSpace >= 80 ? slice.slice(0, lastSpace) : slice);
  return `${trimmed}.`;
}
