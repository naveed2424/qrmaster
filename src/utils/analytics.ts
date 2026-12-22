/**
 * Privacy-safe analytics event dispatcher.
 * NEVER transmits user QR payloads, Wi-Fi passwords, vCard contacts,
 * 2FA secrets, IBANs, or uploaded CSV contents.
 * Only logs high-level tool/feature interaction events if gtag is active
 * and optionally emits a local DOM event for diagnostics.
 */

import { recordTrafficEvent } from '../lib/trafficTracker';

export type SafeAnalyticsEventName =
  | 'qr_tool_opened'
  | 'qr_downloaded'
  | 'qr_copied'
  | 'qr_printed'
  | 'batch_zip_exported'
  | 'qr_decoded'
  | 'permalink_shared'
  | 'scanner_opened';

export interface SafeAnalyticsParams {
  tool_id?: string;
  format?: 'png' | 'svg' | 'jpg';
  batch_count?: number;
  decoded_type?: string;
  source?: string;
}

export function trackQrEvent(
  eventName: SafeAnalyticsEventName,
  params: SafeAnalyticsParams = {}
): void {
  if (typeof window === 'undefined') return;

  try {
    const gtagFn = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
    if (typeof gtagFn === 'function') {
      gtagFn('event', eventName, params);
    }
  } catch {
    // Ignore third-party analytics errors
  }

  try {
    const mapped = eventName === 'qr_tool_opened' ? 'tool_open' : eventName;
    recordTrafficEvent(mapped, {
      toolId: params.tool_id,
      format: params.format,
    });
  } catch {
    // Non-blocking
  }

  try {
    window.dispatchEvent(
      new CustomEvent('2qrcode:analytics', {
        detail: { eventName, params, timestamp: Date.now() },
      })
    );
  } catch {
    // Ignore event dispatch restrictions
  }
}
