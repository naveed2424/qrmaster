import { QRCustomization } from '../types/qr';

export interface QRStylePreset {
  id: string;
  label: string;
  swatch: string;
  description: string;
  patch: Partial<QRCustomization>;
}

/**
 * Six beginner-friendly one-click style presets with strong foreground/background contrast.
 */
export const QR_STYLE_PRESETS: QRStylePreset[] = [
  {
    id: 'classic',
    label: 'Classic',
    swatch: '#111827',
    description: 'Sharp black on white',
    patch: {
      fgColor: '#111827',
      bgColor: '#FFFFFF',
      useGradient: false,
      gradientColor2: '#111827',
      dotStyle: 'square',
      cornerStyle: 'square',
      eyeFrameColor: '#111827',
      eyeBallColor: '#111827',
      frameType: 'none',
    },
  },
  {
    id: 'modern',
    label: 'Modern',
    swatch: '#291D0E',
    description: 'Warm espresso & amber',
    patch: {
      fgColor: '#291D0E',
      bgColor: '#FFFDF8',
      useGradient: true,
      gradientColor2: '#92400E',
      gradientAngle: 45,
      dotStyle: 'rounded',
      cornerStyle: 'rounded',
      eyeFrameColor: '#92400E',
      eyeBallColor: '#291D0E',
      frameType: 'bottom-bar',
      frameColor: '#F59E0B',
      frameTextColor: '#1C1409',
    },
  },
  {
    id: 'colorful',
    label: 'Colorful',
    swatch: '#0F766E',
    description: 'Deep teal & ocean blue',
    patch: {
      fgColor: '#0F766E',
      bgColor: '#FFFFFF',
      useGradient: true,
      gradientColor2: '#1D4ED8',
      gradientAngle: 135,
      dotStyle: 'dots',
      cornerStyle: 'extra-rounded',
      eyeFrameColor: '#1D4ED8',
      eyeBallColor: '#0F766E',
      frameType: 'bottom-bar',
      frameColor: '#0F766E',
      frameTextColor: '#FFFFFF',
    },
  },
  {
    id: 'elegant',
    label: 'Elegant',
    swatch: '#78350F',
    description: 'Burnished bronze diamond',
    patch: {
      fgColor: '#451A03',
      bgColor: '#FFFDF9',
      useGradient: true,
      gradientColor2: '#92400E',
      gradientAngle: 45,
      dotStyle: 'classy',
      cornerStyle: 'extra-rounded',
      eyeFrameColor: '#78350F',
      eyeBallColor: '#451A03',
      frameType: 'minimal-tag',
      frameColor: '#B45309',
      frameTextColor: '#451A03',
    },
  },
  {
    id: 'business',
    label: 'Business',
    swatch: '#1E3A8A',
    description: 'Clean navy card frame',
    patch: {
      fgColor: '#1E3A8A',
      bgColor: '#FFFFFF',
      useGradient: false,
      gradientColor2: '#1E3A8A',
      dotStyle: 'rounded',
      cornerStyle: 'square',
      eyeFrameColor: '#1E3A8A',
      eyeBallColor: '#0F172A',
      frameType: 'polaroid',
      frameColor: '#1E3A8A',
      frameTextColor: '#FFFFFF',
    },
  },
  {
    id: 'minimal',
    label: 'Minimal',
    swatch: '#1C1917',
    description: 'Soft dots, no frame',
    patch: {
      fgColor: '#1C1917',
      bgColor: '#FFFFFF',
      useGradient: false,
      gradientColor2: '#1C1917',
      dotStyle: 'dots',
      cornerStyle: 'circle',
      eyeFrameColor: '#1C1917',
      eyeBallColor: '#1C1917',
      frameType: 'none',
    },
  },
];

export const DEFAULT_SIMPLE_QR_SETTINGS: QRCustomization = {
  fgColor: '#111827',
  bgColor: '#FFFFFF',
  useGradient: false,
  gradientColor2: '#111827',
  gradientAngle: 45,
  dotStyle: 'square',
  cornerStyle: 'square',
  eyeFrameColor: '#111827',
  eyeBallColor: '#111827',
  errorCorrection: 'M',
  size: 1024,
  logoPreset: null,
  customLogoUrl: null,
  logoSizePercent: 22,
  frameType: 'none',
  frameText: 'SCAN ME',
  frameColor: '#F59E0B',
  frameTextColor: '#1C1409',
  quietZone: 24,
};

/**
 * Normalizes a user-typed website link or reports a friendly validation message.
 */
export function validateWebsiteLink(raw: string): {
  valid: boolean;
  normalized: string;
  message: string | null;
} {
  const trimmed = String(raw || '').trim();
  if (!trimmed) {
    return {
      valid: false,
      normalized: '',
      message: 'Please enter a website link to create your QR code.',
    };
  }

  // Allow non-http schemes like mailto:, tel: cleanly if entered intentionally
  if (/^(mailto:|tel:)/i.test(trimmed)) {
    return { valid: true, normalized: trimmed, message: null };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return {
        valid: false,
        normalized: '',
        message: 'That does not look like a complete website link yet. Try something like example.com',
      };
    }
    return { valid: true, normalized: parsed.toString(), message: null };
  } catch {
    return {
      valid: false,
      normalized: '',
      message: 'Please check the website link for typos or extra spaces.',
    };
  }
}

/**
 * Returns plain-English scanability guidance derived from contrast and logo/error-correction rules.
 * Never claims the code was physically camera-tested.
 */
export function getPlainScannabilitySummary(report: {
  status: 'optimal' | 'caution' | 'risk';
  isInverted: boolean;
  hasLogoEcRisk: boolean;
  minContrastRatio: number;
}): { headline: string; detail: string } {
  if (report.status === 'optimal') {
    return {
      headline: 'Looks good',
      detail: 'Strong color contrast. Always scan a test print before large runs.',
    };
  }
  if (report.hasLogoEcRisk) {
    return {
      headline: 'May be difficult to scan',
      detail: 'With a logo in the center, choose "High" scan reliability so phones can still read the code.',
    };
  }
  if (report.minContrastRatio < 3.0) {
    return {
      headline: 'Increase contrast',
      detail: 'The QR code color and background are too similar. Pick a darker code color or a lighter background.',
    };
  }
  if (report.isInverted) {
    return {
      headline: 'May be difficult to scan',
      detail: 'Light codes on dark backgrounds can fail on some older phones. Dark on light works most reliably.',
    };
  }
  return {
    headline: 'May be difficult to scan',
    detail: 'Try a slightly darker QR code color for easier scanning in dim lighting.',
  };
}
