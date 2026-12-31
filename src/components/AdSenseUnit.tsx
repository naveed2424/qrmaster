import { useEffect, useRef, useState } from 'react';

interface AdSenseUnitProps {
  slot?: string;
  format?: 'auto' | 'fluid' | 'rectangle';
  className?: string;
}

export default function AdSenseUnit({
  slot = '8358033803',
  format = 'auto',
  className = '',
}: AdSenseUnitProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const adRef = useRef<HTMLModElement | null>(null);
  const [adStatus, setAdStatus] = useState<'loading' | 'filled' | 'unfilled'>('loading');

  useEffect(() => {
    const el = adRef.current;
    const container = containerRef.current;
    if (!el || typeof window === 'undefined') return;

    const syncStatus = () => {
      const status = el.getAttribute('data-ad-status');
      if (status === 'unfilled') {
        setAdStatus('unfilled');
      } else if (status === 'filled') {
        setAdStatus('filled');
      }
    };

    syncStatus();

    const statusObserver = new MutationObserver(syncStatus);
    statusObserver.observe(el, {
      attributes: true,
      attributeFilter: ['data-ad-status'],
    });

    let pushed = false;
    const initAd = () => {
      if (pushed) return;
      pushed = true;
      try {
        if (!el.dataset.adsbygoogleStatus && el.offsetWidth > 0) {
          const adsQueue = ((window as any).adsbygoogle = (window as any).adsbygoogle || []);
          adsQueue.push({});
        }
      } catch {
        setAdStatus('unfilled');
      }
    };

    let io: IntersectionObserver | null = null;
    let fallbackTimer: number | null = null;

    if ('IntersectionObserver' in window && container) {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io?.disconnect();
            initAd();
          }
        },
        { rootMargin: '250px' }
      );
      io.observe(container);
    } else {
      fallbackTimer = window.setTimeout(initAd, 1200);
    }

    return () => {
      statusObserver.disconnect();
      io?.disconnect();
      if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
    };
  }, []);

  if (adStatus === 'unfilled') {
    return null;
  }

  return (
    <aside
      ref={containerRef}
      className={`${adStatus === 'filled' ? 'my-8' : 'my-2'} text-center ${className}`}
      aria-label="Sponsored Advertisement"
    >
      {adStatus === 'filled' && (
        <div className="text-[10px] uppercase font-bold text-stone-700 tracking-wider mb-1.5">
          Advertisement
        </div>
      )}
      <div
        className={`w-full max-w-4xl mx-auto overflow-hidden flex items-center justify-center transition-all ${
          adStatus === 'filled'
            ? 'rounded-2xl bg-[#FFFDF9]/95 border border-[#DFC7A0] p-2 shadow-sm'
            : ''
        }`}
      >
        <ins
          ref={adRef}
          className="adsbygoogle"
          style={{ display: 'block', width: '100%' }}
          data-ad-client="ca-pub-8358033803354457"
          data-ad-slot={slot}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
