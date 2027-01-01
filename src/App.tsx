import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import GeneratorsDirectory from './components/GeneratorsDirectory';
import AnimatedQRBackground from './components/AnimatedQRBackground';
import CookieConsentBanner from './components/CookieConsentBanner';
import { QR_GENERATORS } from './data/generators';
import { resolveCanonicalPostSlug } from './data/postSlugMap';
import {
  VIEW_SEO_META,
  TOTAL_TOOLS_COUNT,
  TOTAL_GUIDES_COUNT,
} from './data/siteMetadata';
import { QRCustomization, SupportedLanguage, QRGeneratorTool } from './types/qr';
import { GlobalDomTranslator, translateDocumentMeta } from './utils/pageTranslator';
import { parseToolShareConfig } from './utils/sharePermalink';
import { recordTrafficEvent } from './lib/trafficTracker';
import { optimizeSeoTitle, optimizeMetaDescription } from './utils/seoMeta';
import {
  detectInitialLanguage,
  fetchServerGeoLanguage,
  hasManualLanguagePreference,
  isSearchBot,
  saveManualLanguagePreference,
} from './utils/languageDetection';

const VALID_VIEWS = new Set([
  'directory',
  'customizer',
  'batch',
  'converter',
  'scanner',
  'blog',
  'reviews',
  'about',
  'faqs',
  'privacy',
  'cookies',
  'terms',
  'contact',
  'video',
  'agent',
  'sms-generator',
  'gps-generator',
  'pricing',
  'growth',
]);

const GeneratorToolPage = lazy(() => import('./components/GeneratorToolPage'));
const QRStudio = lazy(() => import('./components/QRStudio'));
const MetricConverter = lazy(() => import('./components/MetricConverter'));
const BlogSection = lazy(() => import('./components/BlogSection'));
const ReviewsSection = lazy(() => import('./components/ReviewsSection'));
const AboutUs = lazy(() => import('./components/AboutUs'));
const FAQSection = lazy(() => import('./components/FAQSection'));
const UGCVideoView = lazy(() => import('./components/UGCVideoView'));
const BatchQRGenerator = lazy(() => import('./components/BatchQRGenerator'));
const QRScannerDecoder = lazy(() => import('./components/QRScannerDecoder'));
const LegalPages = lazy(() => import('./components/LegalPages'));
const SemanticKeywordAgent = lazy(() => import('./components/SemanticKeywordAgent'));
const SmsTextGenerator = lazy(() => import('./components/SmsTextGenerator'));
const GpsGenerator = lazy(() => import('./components/GpsGenerator'));
const WorkspaceToolDetails = lazy(() => import('./components/WorkspaceToolDetails'));
const PricingPage = lazy(() => import('./components/PricingPage'));
const GrowthCenter = lazy(() => import('./components/growth/GrowthCenter'));
const GlobalToolSearch = lazy(() => import('./components/GlobalToolSearch'));

function safeStorageGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage restrictions in private/headless contexts
  }
}

export default function App() {
  const [currentLang, setCurrentLang] = useState<SupportedLanguage>(() => {
    return detectInitialLanguage().lang;
  });
  const manualLangSelectedRef = useRef<boolean>(hasManualLanguagePreference());

  const [isDark, setIsDark] = useState<boolean>(() => {
    // Default to Silk Champagne mode; toggle switches softly between Silk Champagne and Pearl Champagne
    return safeStorageGet('qr_champagne_tone') === 'pearl';
  });

  const [activeView, setActiveView] = useState<string>('directory');
  const [selectedToolId, setSelectedToolId] = useState<string>('url');
  const [isNotFound, setIsNotFound] = useState<boolean>(false);

  // Customization studio state tailored to high-contrast Champagne & Burnished Gold
  const [customization, setCustomization] = useState<QRCustomization>({
    fgColor: '#291D0E',
    bgColor: '#FFFDF8',
    useGradient: true,
    gradientColor2: '#92400E',
    gradientAngle: 45,
    dotStyle: 'rounded',
    cornerStyle: 'rounded',
    eyeFrameColor: '#92400E',
    eyeBallColor: '#291D0E',
    errorCorrection: 'H',
    size: 1024,
    logoPreset: null,
    customLogoUrl: null,
    logoSizePercent: 22,
    frameType: 'bottom-bar',
    frameText: 'SCAN ME',
    frameColor: '#F59E0B',
    frameTextColor: '#1C1409',
  });

  // Sync subtle Champagne tone preference cleanly without black background
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    safeStorageSet('qr_champagne_tone', isDark ? 'pearl' : 'champagne');
  }, [isDark]);

  // Sync with browser URL / hash for direct shareable tool pages
  useEffect(() => {
    const syncFromUrl = () => {
      const pathname = window.location.pathname;
      const params = new URLSearchParams(window.location.search);
      const explicitToolParam = params.get('tool');
      const hashToolCandidate = window.location.hash.replace(/^#/, '');
      const viewParam = params.get('view');
      const queryParam = params.get('q');

      const toolAliasMap: Record<string, string> = {
        'google-review': 'reviews',
        calendar: 'event',
        barcode: 'sku',
        product: 'sku',
        location: 'geo',
      };

      // Clean /en/*, /es/*, /fr/* etc. prefix handling & vanity /blog/<slug> resolution
      const normalizedPath = pathname
        .replace(/^\/(?:en|es|fr|de|pt|it|ja|zh|hi|ru|ko|tr|id|nl|pl|ar)(\/|$)/i, '/')
        .replace(/\.html$/i, '') || '/';
      if (normalizedPath !== pathname) {
        const cleanRest = normalizedPath.replace(/^\/+|\/+$/g, '').toLowerCase();
        if (!cleanRest || cleanRest === 'index' || cleanRest === 'home') {
          setIsNotFound(false);
          setActiveView('directory');
          window.history.replaceState(null, '', `/${window.location.search}`);
          return;
        }
        if (cleanRest === 'decoder') {
          setIsNotFound(false);
          setActiveView('scanner');
          window.history.replaceState(null, '', '/scanner');
          return;
        }
        if (VALID_VIEWS.has(cleanRest) && cleanRest !== 'directory') {
          setIsNotFound(false);
          setActiveView(cleanRest);
          window.history.replaceState(null, '', `/${cleanRest}`);
          return;
        }
      }

      const blogPathMatch = normalizedPath.match(/^\/blog\/([a-z0-9-]+)\/?$/i);
      if (blogPathMatch) {
        const canonicalSlug = resolveCanonicalPostSlug(blogPathMatch[1]);
        setIsNotFound(false);
        setActiveView('blog');
        window.history.replaceState(null, '', `/blog/${canonicalSlug}`);
        return;
      }

      const toolPathMatch = normalizedPath.match(/^\/(?:tools?|qr|generator)\/([a-z0-9-]+)\/?$/i);
      if (toolPathMatch) {
        const rawCandidate = toolPathMatch[1].toLowerCase();
        const candidateId = toolAliasMap[rawCandidate] || rawCandidate;
        if (candidateId === 'decoder') {
          setIsNotFound(false);
          setActiveView('scanner');
          window.history.replaceState(null, '', '/scanner');
          return;
        }
        const toolMatch = QR_GENERATORS.find((g) => g.id.toLowerCase() === candidateId);
        if (toolMatch) {
          setIsNotFound(false);
          setSelectedToolId(toolMatch.id);
          setActiveView('tool');
          const cfgParam = params.get('cfg');
          window.history.replaceState(
            null,
            '',
            cfgParam ? `/tools/${toolMatch.id}?cfg=${encodeURIComponent(cfgParam)}` : `/tools/${toolMatch.id}`
          );
          return;
        }
        if (VALID_VIEWS.has(candidateId) && candidateId !== 'directory') {
          setIsNotFound(false);
          setActiveView(candidateId);
          window.history.replaceState(null, '', `/${candidateId}`);
          return;
        }
        setIsNotFound(true);
        return;
      }

      const viewPathMatch = normalizedPath.match(/^\/([a-z-]+)\/?$/i);
      if (viewPathMatch) {
        const rawView = viewPathMatch[1].toLowerCase();
        const cleanView = rawView === 'decoder' ? 'scanner' : rawView === 'faq' ? 'faqs' : rawView;
        if (cleanView === 'directory' || cleanView === 'home' || cleanView === 'index') {
          setIsNotFound(false);
          setActiveView('directory');
          window.history.replaceState(null, '', '/');
          return;
        }
        if (VALID_VIEWS.has(cleanView)) {
          setIsNotFound(false);
          setActiveView(cleanView);
          const qParam = params.get('q');
          const cleanUrl =
            cleanView === 'blog' && qParam ? `/blog?q=${encodeURIComponent(qParam)}` : `/${cleanView}`;
          if (pathname !== cleanUrl) window.history.replaceState(null, '', cleanUrl);
          return;
        }
        if (normalizedPath !== '/video.html') {
          setIsNotFound(true);
          return;
        }
      }

      if (normalizedPath !== '/' && normalizedPath !== '/index.html' && normalizedPath !== '/video.html') {
        setIsNotFound(true);
        return;
      }

      if (normalizedPath === '/video.html') {
        setIsNotFound(false);
        setActiveView('video');
        return;
      }

      if (viewParam) {
        const normalizedView = viewParam.toLowerCase();
        if (normalizedView === 'directory') {
          setIsNotFound(false);
          setActiveView('directory');
          window.history.replaceState(null, '', '/');
        } else if (normalizedView === 'decoder') {
          setIsNotFound(false);
          setActiveView('scanner');
          window.history.replaceState(null, '', '/scanner');
        } else if (VALID_VIEWS.has(normalizedView)) {
          setIsNotFound(false);
          setActiveView(normalizedView);
          const postParam = params.get('post');
          const qParam = params.get('q');
          const cleanUrl =
            normalizedView === 'blog' && postParam
              ? `/blog/${resolveCanonicalPostSlug(postParam)}`
              : normalizedView === 'blog' && qParam
                ? `/blog?q=${encodeURIComponent(qParam)}`
                : `/${normalizedView}`;
          window.history.replaceState(null, '', cleanUrl);
        } else {
          setIsNotFound(true);
        }
      } else if (explicitToolParam) {
        const rawToolLower = explicitToolParam.toLowerCase();
        const mappedToolLower = toolAliasMap[rawToolLower] || rawToolLower;
        if (mappedToolLower === 'decoder') {
          setIsNotFound(false);
          setActiveView('scanner');
          window.history.replaceState(null, '', '/scanner');
          return;
        }
        const match = QR_GENERATORS.find(
          (g) => g.id.toLowerCase() === mappedToolLower
        );
        if (match) {
          setIsNotFound(false);
          setSelectedToolId(match.id);
          setActiveView('tool');
          const cfgParam = params.get('cfg');
          if (cfgParam) {
            const parsedCfg = parseToolShareConfig(cfgParam);
            if (parsedCfg?.c && typeof parsedCfg.c === 'object') {
              setCustomization((prev) => ({
                ...prev,
                ...parsedCfg.c,
              }));
            }
          }
          window.history.replaceState(
            null,
            '',
            cfgParam ? `/tools/${match.id}?cfg=${encodeURIComponent(cfgParam)}` : `/tools/${match.id}`
          );
        } else if (VALID_VIEWS.has(mappedToolLower) && mappedToolLower !== 'directory') {
          setIsNotFound(false);
          setActiveView(mappedToolLower);
          window.history.replaceState(null, '', `/${mappedToolLower}`);
        } else {
          setIsNotFound(true);
        }
      } else if (hashToolCandidate) {
        const hashMatch = QR_GENERATORS.find(
          (g) => g.id.toLowerCase() === hashToolCandidate.toLowerCase()
        );
        if (hashMatch) {
          setIsNotFound(false);
          setSelectedToolId(hashMatch.id);
          setActiveView('tool');
        } else {
          setIsNotFound(false);
          setActiveView('directory');
        }
      } else if (queryParam) {
        setIsNotFound(false);
        setActiveView('blog');
      } else {
        setIsNotFound(false);
        setActiveView('directory');
      }
    };

    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  const handleLanguageChange = (lang: SupportedLanguage) => {
    manualLangSelectedRef.current = true;
    saveManualLanguagePreference(lang);
    setCurrentLang(lang);
  };

  useEffect(() => {
    if (manualLangSelectedRef.current || isSearchBot()) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      if (manualLangSelectedRef.current || controller.signal.aborted) return;
      void fetchServerGeoLanguage(controller.signal).then((detected) => {
        if (!detected || manualLangSelectedRef.current || controller.signal.aborted) return;
        setCurrentLang((prev) => (prev === detected ? prev : detected));
      });
    }, 1500);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(target?.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === '/' && !isTyping && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, []);

  const handleToggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  const handleSelectTool = (toolId: string, initialUrl?: string) => {
    setIsNotFound(false);
    if (toolId === 'overview') {
      setActiveView('directory');
      window.history.pushState(null, '', '/');
    } else if (toolId === 'batch' || toolId === 'customizer' || toolId === 'converter' || toolId === 'scanner' || toolId === 'agent' || toolId === 'video' || toolId === 'sms-generator' || toolId === 'gps-generator') {
      setActiveView(toolId);
      window.history.pushState(null, '', `/${toolId}`);
    } else {
      setSelectedToolId(toolId);
      setActiveView('tool');
      window.history.pushState(null, '', `/tools/${toolId}`);
      if (initialUrl && toolId === 'url') {
        const urlTool = QR_GENERATORS.find((g) => g.id === 'url');
        if (urlTool) {
          urlTool.defaultValues.url = initialUrl;
        }
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  const handleNavigate = (view: string, postId?: string) => {
    setIsNotFound(false);
    setActiveView(view);
    if (view === 'directory') {
      window.history.pushState(null, '', '/');
    } else if (postId) {
      window.history.pushState(null, '', `/blog/${resolveCanonicalPostSlug(postId)}`);
    } else {
      window.history.pushState(null, '', `/${view}`);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  const currentTool: QRGeneratorTool =
    QR_GENERATORS.find((g) => g.id === selectedToolId) || QR_GENERATORS[0];

  const relatedTools = QR_GENERATORS.filter(
    (g) => g.category === currentTool.category && g.id !== currentTool.id
  );

  const translatorRef = useRef<GlobalDomTranslator | null>(null);

  useEffect(() => {
    // Sync document language attribute and RTL direction for Arabic
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';

    if (currentLang === 'en') {
      translatorRef.current?.setLanguage('en');
      return;
    }

    if (!translatorRef.current) {
      const rootEl = document.getElementById('root') || document.body;
      const translator = new GlobalDomTranslator(rootEl);
      translatorRef.current = translator;
      translator.start(currentLang);
      return;
    }

    translatorRef.current.setLanguage(currentLang);
  }, [currentLang]);

  useEffect(() => {
    return () => {
      translatorRef.current?.destroy();
      translatorRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (currentLang === 'en') return;
    const timer = window.setTimeout(() => {
      translatorRef.current?.triggerResync();
    }, 90);
    return () => window.clearTimeout(timer);
  }, [activeView, selectedToolId, currentLang]);

  useEffect(() => {
    const robotsEl = document.querySelector('meta[name="robots"]');
    if (isNotFound) {
      const notFoundTitle = 'Page Not Found (404) | 2qrcode.com';
      const notFoundDesc = `The requested page could not be found. Browse ${TOTAL_TOOLS_COUNT} free QR code generators and ${TOTAL_GUIDES_COUNT} guides on 2qrcode.com.`;
      const selfUrl = `https://2qrcode.com${window.location.pathname}${window.location.search}`;
      document.title = notFoundTitle;
      if (robotsEl) robotsEl.setAttribute('content', 'noindex, follow');
      const descEl = document.querySelector('meta[name="description"]');
      if (descEl) descEl.setAttribute('content', notFoundDesc);
      const ogUrl = document.querySelector('meta[property="og:url"]');
      if (ogUrl) ogUrl.setAttribute('content', selfUrl);
      const canonicalEl = document.querySelector('link[rel="canonical"]');
      if (canonicalEl) canonicalEl.setAttribute('href', selfUrl);
      (['hreflang-en', 'hreflang-xdefault'] as const).forEach((id) => {
        const alt = document.getElementById(id);
        if (alt) alt.setAttribute('href', selfUrl);
      });
      return;
    }

    // BlogSection manages its own dynamic per-article SEO metadata when viewing a post
    const params = new URLSearchParams(window.location.search);
    if (activeView === 'blog' && /^\/blog\/[^/]+/.test(window.location.pathname)) {
      return;
    }

    if (robotsEl) {
      const isPrivateGrowth = activeView === 'growth';
      const isSearch = activeView === 'blog' && Boolean(params.get('q'));
      const hasSharedCfg = activeView === 'tool' && Boolean(params.get('cfg'));
      robotsEl.setAttribute(
        'content',
        isPrivateGrowth
          ? 'noindex, nofollow, noarchive'
          : isSearch || hasSharedCfg
          ? 'noindex, follow'
          : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
      );
    }

    if (activeView !== 'growth' && !isNotFound) {
      recordTrafficEvent('page_view', {
        toolId: activeView === 'tool' ? selectedToolId : undefined,
      });
    }

    let cancelled = false;

    const applyDocumentMeta = (title: string, description: string, canonical: string) => {
      const cleanTitle = optimizeSeoTitle(title, 60);
      const cleanDesc = optimizeMetaDescription(description);
      document.title = cleanTitle;

      const descEl = document.querySelector('meta[name="description"]');
      if (descEl) descEl.setAttribute('content', cleanDesc);

      void translateDocumentMeta(cleanTitle, cleanDesc, currentLang);

      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', cleanTitle);

      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', cleanDesc);

      const ogUrl = document.querySelector('meta[property="og:url"]');
      if (ogUrl) ogUrl.setAttribute('content', canonical);

      const canonicalEl = document.querySelector('link[rel="canonical"]');
      if (canonicalEl) canonicalEl.setAttribute('href', canonical);

      (['en', 'x-default'] as const).forEach((langCode) => {
        const id = langCode === 'en' ? 'hreflang-en' : 'hreflang-xdefault';
        let alt = document.getElementById(id) as HTMLLinkElement | null;
        if (!alt) {
          alt = document.createElement('link');
          alt.id = id;
          alt.setAttribute('rel', 'alternate');
          alt.setAttribute('hreflang', langCode);
          document.head.appendChild(alt);
        }
        alt.setAttribute('href', canonical);
      });
    };

    const toolMeta = {
      title: `Create Free ${currentTool.name} QR Code — No Signup, Never Expires | 2qrcode.com`,
      description: `${currentTool.detailedDescription} Runs locally in your browser with vector SVG/300 DPI PNG export and zero monthly fees.`,
      canonical: `https://2qrcode.com/tools/${currentTool.id}`,
    };

    const growthMeta = {
      title: 'Owner Sign-In | 2QRCode',
      description: 'Private owner-only workspace.',
      canonical: 'https://2qrcode.com/growth',
    };

    const meta =
      activeView === 'growth'
        ? growthMeta
        : activeView === 'tool'
        ? toolMeta
        : VIEW_SEO_META[activeView] || VIEW_SEO_META.directory;
    applyDocumentMeta(meta.title, meta.description, meta.canonical);

    if (activeView === 'tool') {
      import('./data/toolExtendedProfiles')
        .then(({ getToolTechnicalProfile }) => {
          if (cancelled) return;
          const profile = getToolTechnicalProfile(currentTool);
          applyDocumentMeta(
            profile.seoTitle || meta.title,
            profile.metaDescription || meta.description,
            meta.canonical
          );
        })
        .catch(() => {
          // Keep default tool metadata if offline/chunk unavailable
        });
    }

    return () => {
      cancelled = true;
    };
  }, [isNotFound, activeView, currentTool, currentLang]);

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-clip flex flex-col bg-[#F7E7CE] text-stone-900 relative selection:bg-amber-300/60 selection:text-stone-950">
      {/* Global Animated Champagne Background */}
      <AnimatedQRBackground tone={isDark ? 'pearl' : 'champagne'} />

      {/* 3-Zone Top Bar */}
      <Navbar
        currentLang={currentLang}
        onLanguageChange={handleLanguageChange}
        activeView={activeView}
        onNavigate={handleNavigate}
        onQuickCreate={() => handleSelectTool('url')}
        onOpenSearch={() => setSearchOpen(true)}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main View Router */}
      <main className="flex-1 w-full max-w-full overflow-x-clip relative z-10">
        {isNotFound ? (
          <div className="max-w-3xl mx-auto py-16 px-4">
            <div className="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-8 sm:p-12 text-center space-y-5 shadow-[0_14px_40px_-12px_rgba(120,82,25,0.16)]">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 text-rose-900 border border-rose-300 text-xs font-extrabold uppercase tracking-wider">
                <span>404 · Page Not Found</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
                This QR page does not exist
              </h1>
              <p className="text-sm text-stone-700 max-w-xl mx-auto leading-relaxed">
                The requested URL could not be found on 2qrcode.com. Explore our {TOTAL_TOOLS_COUNT} free static QR code generators, batch CSV studio, or {TOTAL_GUIDES_COUNT} technical guides below.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleNavigate('directory')}
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-stone-950 border border-amber-700/25 font-extrabold rounded-xl text-xs cursor-pointer shadow-sm"
                >
                  Explore {TOTAL_TOOLS_COUNT} Free QR Tools
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate('blog')}
                  className="px-5 py-2.5 bg-[#FBF2E3] hover:bg-[#F4E3C8] text-stone-900 border border-[#DFC7A0] font-bold rounded-xl text-xs cursor-pointer"
                >
                  Read All {TOTAL_GUIDES_COUNT} Guides
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {activeView === 'directory' && (
              <GeneratorsDirectory
                generators={QR_GENERATORS}
                currentLang={currentLang}
                onSelectTool={handleSelectTool}
                onNavigate={handleNavigate}
              />
            )}

            <Suspense
          fallback={
            <div className="max-w-4xl mx-auto py-24 px-4 text-center text-sm text-stone-700 font-medium">
              Loading tool workspace...
            </div>
          }
        >
          {activeView === 'tool' && (
            <GeneratorToolPage
              tool={currentTool}
              currentLang={currentLang}
              customization={customization}
              onCustomizationChange={setCustomization}
              onSelectTool={handleSelectTool}
              onNavigate={handleNavigate}
              relatedTools={relatedTools}
            />
          )}

          {activeView === 'customizer' && (
            <div className="max-w-6xl mx-auto py-10 px-4 space-y-10">
              <div className="space-y-2">
                <h1 className="text-3xl font-extrabold tracking-tight text-stone-900">
                  Full-Featured QR Customizer Studio
                </h1>
                <p className="text-sm text-stone-700">
                  Design custom patterns, linear gradients, add centered brand logos, and apply high-converting Call To Action frames.
                </p>
              </div>
              <QRStudio
                payload="https://2qrcode.com"
                toolName="Branded QR"
                currentLang={currentLang}
                customization={customization}
                onCustomizationChange={setCustomization}
              />
              <WorkspaceToolDetails
                workspaceId="customizer"
                toolName="Full-Featured QR Customizer Studio"
                baseRating={4.9}
                baseRatingCount={5140}
              />
            </div>
          )}

          {activeView === 'batch' && (
            <BatchQRGenerator
              currentLang={currentLang}
              customization={customization}
              onCustomizationChange={setCustomization}
            />
          )}

          {activeView === 'converter' && (
            <MetricConverter currentLang={currentLang} />
          )}

          {activeView === 'scanner' && (
            <QRScannerDecoder onSelectTool={handleSelectTool} />
          )}

          {activeView === 'sms-generator' && (
            <SmsTextGenerator
              customization={customization}
              onOpenSmsQr={(url) => {
                setIsNotFound(false);
                setSelectedToolId('sms');
                setActiveView('tool');
                const parsedUrl = new URL(url, window.location.origin);
                window.history.pushState(null, '', `${parsedUrl.pathname}${parsedUrl.search}`);
                window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
              }}
            />
          )}

          {activeView === 'gps-generator' && (
            <GpsGenerator
              customization={customization}
              onOpenGeoQr={(url) => {
                setIsNotFound(false);
                setSelectedToolId('geo');
                setActiveView('tool');
                const parsedUrl = new URL(url, window.location.origin);
                window.history.pushState(null, '', `${parsedUrl.pathname}${parsedUrl.search}`);
                window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
              }}
            />
          )}

          {activeView === 'blog' && (
            <BlogSection
              currentLang={currentLang}
              onSelectTool={handleSelectTool}
              onNavigate={handleNavigate}
            />
          )}

          {activeView === 'reviews' && (
            <ReviewsSection />
          )}

          {activeView === 'about' && (
            <AboutUs />
          )}

          {activeView === 'faqs' && (
            <FAQSection />
          )}

          {(activeView === 'privacy' || activeView === 'cookies' || activeView === 'terms' || activeView === 'contact') && (
            <LegalPages page={activeView} onNavigate={handleNavigate} />
          )}

              {activeView === 'video' && (
                <UGCVideoView />
              )}

              {activeView === 'agent' && (
                <SemanticKeywordAgent
                  onSelectTool={handleSelectTool}
                  onNavigate={handleNavigate}
                />
              )}

              {activeView === 'pricing' && (
                <PricingPage onNavigate={handleNavigate} />
              )}

              {activeView === 'growth' && <GrowthCenter />}
            </Suspense>
          </>
        )}
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} onSelectTool={handleSelectTool} />

      {/* GDPR / AdSense Cookie Consent Banner */}
      <CookieConsentBanner onNavigate={handleNavigate} />

      {/* Global Site-Wide Tool Search Palette (lazy-loaded on demand) */}
      {searchOpen && (
        <Suspense fallback={null}>
          <GlobalToolSearch
            isOpen={searchOpen}
            onClose={() => setSearchOpen(false)}
            onSelectTool={(toolId) => handleSelectTool(toolId)}
            onNavigate={(view) => handleNavigate(view)}
          />
        </Suspense>
      )}
    </div>
  );
}
