import { QRCustomization } from '../types/qr';

/**
 * Parses a #RGB or #RRGGBB hex string into [r, g, b] 0..255.
 */
function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = String(hex || '').trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (/^[0-9a-f]{6}$/i.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return null;
}

/**
 * Computes W3C WCAG 2.1 relative luminance for an sRGB color.
 */
export function getRelativeLuminance(hex: string): number {
  const rgb = parseHexRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Computes contrast ratio (1:1 to 21:1) between two hex colors.
 */
export function computeContrastRatio(hexA: string, hexB: string): number {
  const l1 = getRelativeLuminance(hexA);
  const l2 = getRelativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export interface ScannabilityHealthReport {
  minContrastRatio: number;
  isInverted: boolean;
  hasLogoEcRisk: boolean;
  warnings: string[];
  status: 'optimal' | 'caution' | 'risk';
}

/**
 * Evaluates foreground/background/gradient/eye contrast and logo error correction safety.
 */
export function evaluateQrScannability(customization: QRCustomization): ScannabilityHealthReport {
  const bg = customization.bgColor || '#ffffff';
  const fgColors = [customization.fgColor || '#0f172a'];
  if (customization.useGradient && customization.gradientColor2) {
    fgColors.push(customization.gradientColor2);
  }
  if (customization.eyeFrameColor) fgColors.push(customization.eyeFrameColor);
  if (customization.eyeBallColor) fgColors.push(customization.eyeBallColor);

  const ratios = fgColors.map((c) => computeContrastRatio(c, bg));
  const minContrastRatio = Math.min(...ratios);

  const bgLum = getRelativeLuminance(bg);
  const primaryLum = getRelativeLuminance(customization.fgColor || '#0f172a');
  const isInverted = primaryLum > bgLum + 0.1;

  const hasLogo = Boolean(customization.logoPreset || customization.customLogoUrl);
  const hasLogoEcRisk =
    hasLogo &&
    (customization.errorCorrection === 'L' || customization.errorCorrection === 'M') &&
    (customization.logoSizePercent || 22) >= 16;

  const warnings: string[] = [];

  if (minContrastRatio < 3.0) {
    warnings.push(
      `Low module contrast (${minContrastRatio}:1). Increase contrast above 4.0:1 so phone cameras can focus in dim lighting.`
    );
  } else if (minContrastRatio < 4.0) {
    warnings.push(
      `Moderate contrast (${minContrastRatio}:1). Aim for >= 4.0:1 for reliable commercial printing.`
    );
  }

  if (isInverted) {
    warnings.push(
      'Light modules on a dark background (inverted QR) can fail on older scanners; always test on iOS & Android before printing.'
    );
  }

  if (hasLogoEcRisk) {
    warnings.push(
      `A ${customization.logoSizePercent || 22}% center logo is active with Error Correction Level ${customization.errorCorrection}. Switch to Level H (30%) for safe decoding.`
    );
  }

  let status: 'optimal' | 'caution' | 'risk' = 'optimal';
  if (minContrastRatio < 3.0 || hasLogoEcRisk) {
    status = 'risk';
  } else if (warnings.length > 0) {
    status = 'caution';
  }

  return {
    minContrastRatio,
    isInverted,
    hasLogoEcRisk,
    warnings,
    status,
  };
}

const MAX_LOGO_FILE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_LOGO_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/svg+xml',
]);

/**
 * Strips scripts, inline event handlers, foreignObject, and dangerous URIs from uploaded SVGs.
 */
export function sanitizeSvgMarkup(rawSvg: string): string {
  if (!rawSvg) return '';
  let cleaned = rawSvg
    // Strip XML processing instructions / DOCTYPE entities
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    // Remove script, foreignObject, iframe, embed, object blocks
    .replace(/<(script|foreignObject|iframe|embed|object|audio|video)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|foreignObject|iframe|embed|object)\b[^>]*\/?>/gi, '')
    // Remove on* event attributes (onload, onclick, onerror, etc.)
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    // Neutralize javascript: or vbscript: in href/xlink:href/src attributes
    .replace(/(href|xlink:href|src)\s*=\s*(?:"\s*(?:javascript|vbscript|data:text\/html)[^"]*"|'\s*(?:javascript|vbscript|data:text\/html)[^']*')/gi, '$1=""');

  return cleaned.trim();
}

/**
 * Validates and converts an uploaded logo image/SVG file into a safe data URL.
 */
export function validateAndReadLogoFile(file: File): Promise<{ ok: true; dataUrl: string } | { ok: false; error: string }> {
  return new Promise((resolve) => {
    if (!file) {
      resolve({ ok: false, error: 'No file selected.' });
      return;
    }

    const lowerName = file.name.toLowerCase();
    const isSvg = file.type === 'image/svg+xml' || lowerName.endsWith('.svg');
    const mimeOk = ALLOWED_LOGO_TYPES.has(file.type) || isSvg || /\.(png|jpe?g|webp)$/i.test(lowerName);

    if (!mimeOk) {
      resolve({
        ok: false,
        error: 'Unsupported file type. Please upload a PNG, JPG, WebP, or SVG logo.',
      });
      return;
    }

    if (file.size > MAX_LOGO_FILE_BYTES) {
      resolve({
        ok: false,
        error: 'Logo file exceeds 2 MB limit. Resize or compress your logo before embedding.',
      });
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      resolve({ ok: false, error: 'Could not read logo file. Please try another file.' });
    };

    if (isSvg) {
      reader.onload = (ev) => {
        const rawText = String(ev.target?.result || '');
        const sanitized = sanitizeSvgMarkup(rawText);
        if (!/<svg\b/i.test(sanitized)) {
          resolve({ ok: false, error: 'Invalid SVG file: missing <svg> root element.' });
          return;
        }
        const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sanitized)}`;
        resolve({ ok: true, dataUrl: encoded });
      };
      reader.readAsText(file);
    } else {
      reader.onload = (ev) => {
        const result = String(ev.target?.result || '');
        if (!result.startsWith('data:image/')) {
          resolve({ ok: false, error: 'Invalid raster image payload.' });
          return;
        }
        resolve({ ok: true, dataUrl: result });
      };
      reader.readAsDataURL(file);
    }
  });
}
