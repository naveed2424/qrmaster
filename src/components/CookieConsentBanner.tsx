import { useState, useEffect } from 'react';
import { ShieldCheck, Cookie } from 'lucide-react';

interface CookieConsentBannerProps {
  onNavigate: (view: string) => void;
}

const CONSENT_KEY = '2qrcode_cookie_consent';

function readConsentStorage(): string | null {
  try {
    return window.localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
}

function writeConsentStorage(value: string): void {
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // Ignore storage restrictions in private/embedded browsing
  }
}

function syncAdSensePersonalization(mode: 'all' | 'essential') {
  if (typeof window === 'undefined') return;
  const adsQueue = ((window as any).adsbygoogle = (window as any).adsbygoogle || []);
  adsQueue.requestNonPersonalizedAds = mode === 'essential' ? 1 : 0;
}

export default function CookieConsentBanner({ onNavigate }: CookieConsentBannerProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const saved = readConsentStorage();
    let showTimer: number | null = null;
    if (!saved) {
      syncAdSensePersonalization('essential');
      showTimer = window.setTimeout(() => setVisible(true), 1400);
    } else {
      try {
        const parsed = JSON.parse(saved) as { mode?: 'all' | 'essential' };
        if (parsed.mode === 'essential' || parsed.mode === 'all') {
          syncAdSensePersonalization(parsed.mode);
        }
      } catch {
        syncAdSensePersonalization('essential');
      }
    }

    const openHandler = () => setVisible(true);
    window.addEventListener('2qrcode-open-cookie-settings', openHandler);
    return () => {
      if (showTimer !== null) window.clearTimeout(showTimer);
      window.removeEventListener('2qrcode-open-cookie-settings', openHandler);
    };
  }, []);

  const handleSave = (mode: 'all' | 'essential') => {
    writeConsentStorage(
      JSON.stringify({ mode, updatedAt: new Date().toISOString() })
    );
    syncAdSensePersonalization(mode);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie and Advertising Preferences"
      className="fixed bottom-3 inset-x-3 sm:left-auto sm:right-5 sm:bottom-5 sm:max-w-md z-[80] bg-[#FFFDF9]/98 border-2 border-amber-700/45 rounded-2xl p-3.5 sm:p-5 shadow-[0_20px_50px_rgba(105,72,22,0.22)] space-y-2.5"
    >
      <div className="flex items-start gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-amber-100 border border-amber-700/25 text-amber-900 flex items-center justify-center shrink-0">
          <Cookie className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="space-y-0.5 text-xs">
          <div className="font-extrabold text-stone-900 flex items-center gap-1.5">
            <span>Privacy &amp; AdSense Cookies</span>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
          </div>
          <p className="text-stone-700 leading-snug">
            Your QR code inputs stay private inside your browser. Google AdSense uses cookies for ad delivery and measurement.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <button
          type="button"
          onClick={() => {
            onNavigate('cookies');
            setVisible(false);
          }}
          className="min-h-[36px] inline-flex items-center text-xs font-semibold text-amber-900 underline hover:text-amber-950 cursor-pointer"
        >
          Cookie Policy &amp; Opt-Out
        </button>

        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={() => handleSave('essential')}
            className="min-h-[40px] px-3.5 py-2 rounded-lg border border-[#D4B483] bg-[#FBF2E3] hover:bg-[#F4E3C8] text-stone-900 text-xs font-semibold cursor-pointer transition-colors"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => handleSave('all')}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-stone-950 border border-amber-700/25 text-xs font-extrabold cursor-pointer transition-colors shadow-sm"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
