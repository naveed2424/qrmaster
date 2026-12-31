import { useState } from 'react';
import { Globe, Menu, X, Sparkles, Sun, ChevronDown, Check, Search, BookOpen, Plus } from 'lucide-react';
import { SupportedLanguage } from '../types/qr';
import { TRANSLATIONS } from '../data/translations';
import BrandLogo from './BrandLogo';
import CountryFlag, { LANGUAGE_META } from './CountryFlag';

interface NavbarProps {
  currentLang: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  activeView: string;
  onNavigate: (view: string) => void;
  onQuickCreate: () => void;
  onOpenSearch: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const LANGUAGE_CODES: SupportedLanguage[] = [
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
];

const NAV_LINK_LABELS: Record<
  SupportedLanguage,
  { directory: string; batch: string; customizer: string; converter: string; scanner: string; blog: string; pricing: string; about: string; faqs: string }
> = {
  en: { directory: 'All Tools', batch: 'Bulk Generator', customizer: 'Customize', converter: 'Print Size', scanner: 'Scanner', blog: 'Guides', pricing: 'Pricing', about: 'About', faqs: 'FAQs' },
  es: { directory: 'Generadores', batch: 'CSV Lote', customizer: 'Estudio', converter: 'Métricas', scanner: 'Escáner', blog: 'Blog', pricing: 'Precios', about: 'Acerca de', faqs: 'FAQ' },
  fr: { directory: 'Générateurs', batch: 'CSV Lot', customizer: 'Studio', converter: 'Calculateur', scanner: 'Scanner', blog: 'Blog', pricing: 'Tarifs', about: 'À Propos', faqs: 'FAQ' },
  de: { directory: 'Generatoren', batch: 'CSV Stapel', customizer: 'Studio', converter: 'Druckmaß', scanner: 'Scanner', blog: 'Blog', pricing: 'Preise', about: 'Über uns', faqs: 'FAQ' },
  pt: { directory: 'Geradores', batch: 'CSV Lote', customizer: 'Estúdio', converter: 'Métricas', scanner: 'Leitor', blog: 'Blog', pricing: 'Preços', about: 'Sobre', faqs: 'FAQ' },
  it: { directory: 'Generatori', batch: 'CSV Multiplo', customizer: 'Studio', converter: 'Calcolatore', scanner: 'Scanner', blog: 'Blog', pricing: 'Prezzi', about: 'Chi siamo', faqs: 'FAQ' },
  ja: { directory: '生成ツール', batch: 'CSV一括', customizer: 'スタジオ', converter: '印刷計算', scanner: 'スキャン', blog: 'ブログ', pricing: '料金', about: '運営者', faqs: 'FAQ' },
  ar: { directory: 'المولدات', batch: 'CSV دفعة', customizer: 'الاستوديو', converter: 'حاسبة الطباعة', scanner: 'الماسح', blog: 'المدونة', pricing: 'الأسعار', about: 'من نحن', faqs: 'الأسئلة' },
  zh: { directory: '生成器', batch: '批量CSV', customizer: '工作室', converter: '印刷尺寸', scanner: '扫码解码', blog: '博客', pricing: '定价', about: '关于', faqs: '常见问题' },
  hi: { directory: 'जनरेटर', batch: 'बैच CSV', customizer: 'स्टूडियो', converter: 'प्रिंट माप', scanner: 'स्कैनर', blog: 'ब्लॉग', pricing: 'प्लान', about: 'परिचय', faqs: 'सवाल-जवाब' },
  ru: { directory: 'Генераторы', batch: 'Пакет CSV', customizer: 'Студия', converter: 'Печать', scanner: 'Сканер', blog: 'Блог', pricing: 'Тарифы', about: 'О нас', faqs: 'FAQ' },
  ko: { directory: '생성기', batch: '일괄 CSV', customizer: '스튜디오', converter: '인쇄 계산', scanner: '스캐너', blog: '블로그', pricing: '요금', about: '소개', faqs: 'FAQ' },
  tr: { directory: 'Oluşturucular', batch: 'Toplu CSV', customizer: 'Stüdyo', converter: 'Baskı Hesap', scanner: 'Tarayıcı', blog: 'Blog', pricing: 'Fiyatlar', about: 'Hakkında', faqs: 'SSS' },
  id: { directory: 'Generator', batch: 'CSV Massal', customizer: 'Studio', converter: 'Ukur Cetak', scanner: 'Pemindai', blog: 'Blog', pricing: 'Harga', about: 'Tentang', faqs: 'FAQ' },
  nl: { directory: 'Generatoren', batch: 'Batch CSV', customizer: 'Studio', converter: 'Printmaat', scanner: 'Scanner', blog: 'Blog', pricing: 'Prijzen', about: 'Over ons', faqs: 'FAQ' },
  pl: { directory: 'Generatory', batch: 'CSV Masowo', customizer: 'Studio', converter: 'Wydruk', scanner: 'Skaner', blog: 'Blog', pricing: 'Cennik', about: 'O nas', faqs: 'FAQ' },
};

export default function Navbar({
  currentLang,
  onLanguageChange,
  activeView,
  onNavigate,
  onQuickCreate,
  onOpenSearch,
  isDark,
  onToggleTheme,
}: NavbarProps) {
  const t = TRANSLATIONS[currentLang];
  const nl = NAV_LINK_LABELS[currentLang] || NAV_LINK_LABELS.en;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  const navLinks = [
    { id: 'directory', label: nl.directory },
    { id: 'batch', label: nl.batch },
    { id: 'customizer', label: nl.customizer },
    { id: 'converter', label: nl.converter },
    { id: 'scanner', label: nl.scanner },
    { id: 'blog', label: nl.blog },
    { id: 'pricing', label: nl.pricing },
    { id: 'about', label: nl.about },
    { id: 'faqs', label: nl.faqs },
  ];

  // Clean 5-link desktop header
  const desktopNavLinks = [
    { id: 'directory', label: nl.directory, isAction: false as const },
    { id: 'batch', label: nl.batch, isAction: false as const },
    { id: 'customizer', label: nl.customizer, isAction: false as const },
    { id: 'blog', label: nl.blog, isAction: false as const },
    { id: 'pricing', label: nl.pricing, isAction: false as const },
  ];

  const mobileQuickLinks = [
    { id: 'directory', label: nl.directory },
    { id: 'pricing', label: nl.pricing },
    { id: 'blog', label: nl.blog },
    { id: 'customizer', label: nl.customizer },
    { id: 'batch', label: nl.batch },
    { id: 'scanner', label: nl.scanner },
    { id: 'converter', label: nl.converter },
    { id: 'about', label: nl.about },
    { id: 'faqs', label: nl.faqs },
  ];

  return (
    <header className="sticky top-0 z-50 w-full max-w-full bg-[#FBF4E7]/98 md:bg-[#FBF4E7]/95 md:backdrop-blur-md border-b border-[#DFC69C] transition-all shadow-[0_6px_28px_rgba(120,82,25,0.10)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6 h-14 sm:h-20">
        {/* Zone 1: Brand Logo */}
        <a
          href="/"
          aria-label="2qrcode.com Home"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('directory');
            setMobileMenuOpen(false);
          }}
          className="text-left cursor-pointer transition-transform hover:scale-[1.02] min-w-0 shrink"
        >
          <BrandLogo size="md" />
        </a>

        {/* Zone 2: Simplified 5-link Desktop Nav */}
        <nav aria-label="Primary Navigation" data-no-translate="true" className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-semibold">
          {desktopNavLinks.map((link) => {
            if (link.isAction) {
              return (
                <a
                  key={link.id}
                  href="/?tool=url"
                  onClick={(e) => {
                    e.preventDefault();
                    onQuickCreate();
                  }}
                  className={`whitespace-nowrap transition-all py-1.5 cursor-pointer ${
                    activeView === 'tool'
                      ? 'text-amber-900 font-bold border-b-2 border-amber-700'
                      : 'text-stone-700 hover:text-amber-900'
                  }`}
                >
                  {link.label}
                </a>
              );
            }
            const isActive = activeView === link.id;
            const href = link.id === 'directory' ? '/' : `/?view=${link.id}`;
            return (
              <a
                key={link.id}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.id);
                }}
                className={`whitespace-nowrap transition-all py-1.5 cursor-pointer ${
                  isActive
                    ? 'text-amber-900 font-bold border-b-2 border-amber-700'
                    : 'text-stone-700 hover:text-amber-900'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Search + Champagne Tone Toggle + High-Contrast Language Switcher + CTA + Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Global Tool Search Bar Trigger */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setLangDropdownOpen(false);
              onOpenSearch();
            }}
            aria-label="Search QR code tools"
            title="Search all QR tools (/ or Ctrl+K)"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center gap-2 px-2.5 xl:px-3 py-2 rounded-xl border border-[#CFA96D] bg-[#FFFDF8] hover:bg-white hover:border-amber-600 text-stone-700 hover:text-amber-900 transition-all cursor-pointer shadow-xs"
          >
            <Search className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline text-xs font-semibold whitespace-nowrap">Search tools...</span>
            <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 rounded bg-[#F4E3C7] text-[10px] font-mono font-bold text-amber-950 border border-[#D8B986]">
              /
            </kbd>
          </button>

          {/* Champagne Silk / Pearl Tone Toggle (desktop/tablet top bar; inside drawer on small phones) */}
          <button
            onClick={onToggleTheme}
            className="hidden sm:inline-flex p-2.5 rounded-xl border border-[#D9BE91] bg-[#FFFDF8] text-amber-800 hover:border-amber-600 hover:bg-[#FAF0DE] transition-all cursor-pointer shadow-xs"
            title={isDark ? 'Switch to Warm Silk Champagne' : 'Switch to Pearl Champagne'}
            aria-label="Switch Champagne Background Tone"
          >
            {isDark ? <Sparkles className="w-4 h-4 text-amber-700" aria-hidden="true" /> : <Sun className="w-4 h-4 text-amber-700" aria-hidden="true" />}
          </button>

          {/* High-Contrast Language Selector Button with Country Flag */}
          <div className="relative">
            <button
              onClick={() => {
                setLangDropdownOpen((prev) => !prev);
                setMobileMenuOpen(false);
              }}
              aria-expanded={langDropdownOpen}
              aria-label="Select Language"
              className="min-h-[40px] flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-[#CFA96D] bg-[#FFFDF8] hover:bg-white text-stone-900 text-xs font-extrabold transition-all cursor-pointer shadow-xs"
              title={`Language: ${LANGUAGE_META[currentLang].label}`}
            >
              <CountryFlag lang={currentLang} className="w-4 h-3 sm:w-5 sm:h-3.5" />
              <span data-no-translate="true" className="uppercase font-mono text-[10px] sm:text-[11px] font-black">{currentLang}</span>
              <ChevronDown className="hidden sm:inline w-3.5 h-3.5 text-stone-700" aria-hidden="true" />
            </button>

            {langDropdownOpen && (
              <>
                <div
                  onClick={() => setLangDropdownOpen(false)}
                  className="fixed inset-0 bg-stone-900/45 md:backdrop-blur-xs z-[90]"
                  aria-hidden="true"
                />

                <div
                  role="dialog"
                  aria-label="Language Selector"
                  className="fixed inset-x-3 top-[104px] sm:inset-auto sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-80 bg-[#FFFDF9] text-stone-900 rounded-2xl shadow-[0_24px_60px_rgba(120,82,25,0.25)] border-2 border-[#D4B075] z-[100] overflow-hidden"
                >
                  <div className="px-4 py-3 bg-[#F4E3C7] text-stone-900 border-b border-[#D8B986] flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-extrabold tracking-wide">
                      <Globe className="w-4 h-4 text-amber-800" aria-hidden="true" />
                      <span>Select Language (16)</span>
                    </div>
                    <button
                      onClick={() => setLangDropdownOpen(false)}
                      className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center p-1.5 rounded-lg bg-[#FFFDF9] hover:bg-amber-100 text-stone-800 cursor-pointer border border-[#D8B986]"
                      aria-label="Close Language Menu"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div data-no-translate="true" className="grid grid-cols-2 gap-1.5 p-2.5 max-h-[65vh] overflow-y-auto">
                    {LANGUAGE_CODES.map((code) => {
                      const meta = LANGUAGE_META[code];
                      const active = currentLang === code;
                      return (
                        <button
                          key={code}
                          onClick={() => {
                            onLanguageChange(code);
                            setLangDropdownOpen(false);
                          }}
                          className={`text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between gap-1.5 cursor-pointer transition-all ${
                            active
                              ? 'bg-amber-400 text-stone-950 font-extrabold border-2 border-amber-700 shadow-xs'
                              : 'bg-white hover:bg-[#FAF0DE] text-stone-900 font-semibold border border-[#E5D0AE]'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <CountryFlag lang={code} className="w-5 h-3.5" />
                            <span className="truncate">{meta.label}</span>
                          </span>
                          {active ? (
                            <Check className="w-3.5 h-3.5 text-stone-950 shrink-0" aria-hidden="true" />
                          ) : (
                            <span className="font-mono text-[10px] font-bold text-stone-600 shrink-0">
                              {meta.countryCode}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Primary Action Button (hidden on very small phones so Menu always fits cleanly; placed in drawer on mobile) */}
          <button
            onClick={onQuickCreate}
            data-no-translate="true"
            className="hidden sm:inline-flex items-center px-4 sm:px-5 py-2 sm:py-2.5 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-stone-950 border border-amber-700/25 rounded-xl text-xs font-extrabold tracking-wider uppercase whitespace-nowrap transition-all shadow-[0_4px_16px_rgba(180,115,20,0.22)] cursor-pointer"
          >
            <span>{t.quickCreate}</span>
          </button>

          {/* Mobile & tablet hamburger toggle — always fits clearly inside the header */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen((prev) => !prev);
              setLangDropdownOpen(false);
            }}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
            className="lg:hidden min-h-[40px] inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-[#CFA96D] bg-amber-100 hover:bg-amber-200 text-stone-900 font-extrabold text-xs transition-colors cursor-pointer shrink-0 shadow-xs"
          >
            {mobileMenuOpen ? <X className="w-4 h-4 text-amber-950" aria-hidden="true" /> : <Menu className="w-4 h-4 text-amber-950" aria-hidden="true" />}
            <span className="hidden min-[360px]:inline">Menu</span>
          </button>
        </div>
      </div>

      {/* Always-visible compact quick-nav bar on phones & tablets so Blog and core tools are 1 tap away */}
      <nav
        aria-label="Mobile Quick Navigation"
        data-no-translate="true"
        className="lg:hidden border-t border-[#E6D0AC] bg-[#FFFDF9]/95 px-2.5 py-2 flex items-center gap-2 overflow-x-auto scrollbar-none"
      >
        {mobileQuickLinks.map((link) => {
          const isActive = activeView === link.id;
          const href = link.id === 'directory' ? '/' : `/?view=${link.id}`;
          return (
            <a
              key={link.id}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(link.id);
                setMobileMenuOpen(false);
              }}
              className={`min-h-[36px] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-amber-400 text-stone-950 border border-amber-700/30 font-extrabold shadow-xs'
                  : 'bg-[#FBF2E3] text-stone-900 hover:bg-amber-100 hover:text-amber-950 border border-[#E2CAA4]'
              }`}
            >
              {link.id === 'blog' && <BookOpen className="w-3 h-3 shrink-0" aria-hidden="true" />}
              <span>{link.label}</span>
            </a>
          );
        })}
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#FBF4E7] border-b-2 border-[#D4B075] px-4 py-4 space-y-4 max-h-[82vh] overflow-y-auto shadow-2xl">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenSearch();
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white border border-[#CFA96D] text-stone-600 text-xs font-semibold text-left cursor-pointer shadow-xs"
          >
            <Search className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />
            <span>Search all QR tools (Instagram, Reddit, Wi-Fi, PDF...)</span>
          </button>
          <nav aria-label="Mobile Navigation" data-no-translate="true" className="grid grid-cols-2 gap-1.5">
            {navLinks.map((link) => {
              const isActive = activeView === link.id;
              const href = link.id === 'directory' ? '/' : `/?view=${link.id}`;
              return (
                <a
                  key={link.id}
                  href={href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(link.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-1.5 text-left py-2.5 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-amber-400 text-stone-950 font-extrabold border border-amber-700/30'
                      : 'bg-[#FFFDF8] text-stone-800 hover:bg-[#FAF0DE] hover:text-amber-900 border border-[#DFC7A0]'
                  }`}
                >
                  {link.id === 'blog' && <BookOpen className="w-3.5 h-3.5 text-amber-800 shrink-0" aria-hidden="true" />}
                  <span>{link.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Mobile Quick Actions (moved from top row so phones stay uncrowded) */}
          <div className="sm:hidden flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onQuickCreate();
              }}
              data-no-translate="true"
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-stone-950 border border-amber-700/25 text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.quickCreate}</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-[#D9BE91] bg-[#FFFDF8] text-amber-900 text-xs font-bold cursor-pointer"
              aria-label="Switch Champagne Background Tone"
            >
              {isDark ? <Sparkles className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" /> : <Sun className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />}
              <span>{isDark ? 'Pearl' : 'Silk'}</span>
            </button>
          </div>

          {/* High-Contrast Mobile Language Panel */}
          <div className="p-3 rounded-2xl bg-[#FFFDF9] text-stone-900 border-2 border-[#D4B075] shadow-md space-y-2.5">
            <div className="text-[11px] uppercase font-extrabold text-stone-900 flex items-center justify-between border-b border-[#E6D0AC] pb-2">
              <span className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
                <span>Select Language &amp; Country</span>
              </span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#F4E3C7] text-amber-900 font-bold">
                16 Languages
              </span>
            </div>
            <div data-no-translate="true" className="grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-0.5">
              {LANGUAGE_CODES.map((code) => {
                const meta = LANGUAGE_META[code];
                const active = currentLang === code;
                return (
                  <button
                    key={code}
                    onClick={() => {
                      onLanguageChange(code);
                      setMobileMenuOpen(false);
                    }}
                    className={`text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between gap-1.5 transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-400 text-stone-950 font-extrabold border-2 border-amber-700 shadow-xs'
                        : 'bg-white text-stone-900 font-semibold border border-[#E5D0AE] hover:bg-[#FAF0DE]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <CountryFlag lang={code} className="w-5 h-3.5" />
                      <span className="truncate">{meta.label}</span>
                    </span>
                    <span className="font-mono text-[10px] font-bold text-stone-600 shrink-0">
                      {meta.countryCode}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
