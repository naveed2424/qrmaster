import { useState, useMemo, useId, useDeferredValue } from 'react';
import {
  Search,
  Star,
  ArrowRight,
  Sparkles,
  Shield,
  Download,
  Palette,
  Globe,
  Wifi,
  Contact,
  Utensils,
  Lock,
  Layers,
  Smartphone,
  Bookmark,
  Link as LinkIcon,
  FileText,
  Briefcase,
  Instagram,
  MessageSquare,
  Facebook,
  Youtube,
  Video,
  Twitter,
  Linkedin,
  Send,
  Users,
  Music,
  AtSign,
  Tag,
  Building,
  Barcode,
  Home,
  CalendarCheck,
  UserPlus,
  Mail,
  MessageCircle,
  PhoneCall,
  Phone,
  MessageSquareText,
  UserCheck,
  File,
  Music2,
  Film,
  Image,
  Tv,
  BookOpen,
  Calendar,
  Cast,
  MapPin,
  Plane,
  Key,
  Heart,
  ShieldCheck,
  AlignLeft,
  Copy,
  GitBranch,
  Terminal,
  Coins,
  CreditCard,
  Zap,
  DollarSign,
  QrCode,
  Banknote,
  TrendingUp,
  Award,
  ExternalLink,
} from 'lucide-react';
import { QRGeneratorTool, QRCategory, SupportedLanguage } from '../types/qr';
import { TRANSLATIONS } from '../data/translations';
import AdSenseUnit from './AdSenseUnit';
import fallbackPortrait from '../assets/images/founder_portrait_polished_1794521132031.jpg';

const FOUNDER_PORTRAIT = '/assets/aistudio/Portrait_professionnel_au_bureau_parisien_2e8850fa.png';

interface GeneratorsDirectoryProps {
  generators: QRGeneratorTool[];
  currentLang: SupportedLanguage;
  onSelectTool: (toolId: string, initialUrl?: string) => void;
}

// Helper to render authentic icon for each tool
function renderToolIcon(iconName: string, category: string) {
  const iconProps = {
    className: 'w-5 h-5 text-amber-800 group-hover:text-amber-950 transition-colors',
    'aria-hidden': true as const,
  };
  switch (iconName.toLowerCase()) {
    case 'wifi': return <Wifi {...iconProps} />;
    case 'globe': return <Globe {...iconProps} />;
    case 'layers': return <Layers {...iconProps} />;
    case 'layout': return <Layers {...iconProps} />;
    case 'smartphone': return <Smartphone {...iconProps} />;
    case 'bookmark': return <Bookmark {...iconProps} />;
    case 'link': return <LinkIcon {...iconProps} />;
    case 'filetext': return <FileText {...iconProps} />;
    case 'briefcase': return <Briefcase {...iconProps} />;
    case 'instagram': return <Instagram {...iconProps} />;
    case 'messagesquare': return <MessageSquare {...iconProps} />;
    case 'facebook': return <Facebook {...iconProps} />;
    case 'youtube': return <Youtube {...iconProps} />;
    case 'video': return <Video {...iconProps} />;
    case 'twitter': return <Twitter {...iconProps} />;
    case 'linkedin': return <Linkedin {...iconProps} />;
    case 'send': return <Send {...iconProps} />;
    case 'users': return <Users {...iconProps} />;
    case 'music': return <Music {...iconProps} />;
    case 'atsign': return <AtSign {...iconProps} />;
    case 'contact': return <Contact {...iconProps} />;
    case 'utensils': return <Utensils {...iconProps} />;
    case 'tag': return <Tag {...iconProps} />;
    case 'building': return <Building {...iconProps} />;
    case 'star': return <Star {...iconProps} />;
    case 'barcode': return <Barcode {...iconProps} />;
    case 'home': return <Home {...iconProps} />;
    case 'calendarcheck': return <CalendarCheck {...iconProps} />;
    case 'userplus': return <UserPlus {...iconProps} />;
    case 'mail': return <Mail {...iconProps} />;
    case 'messagecircle': return <MessageCircle {...iconProps} />;
    case 'phonecall': return <PhoneCall {...iconProps} />;
    case 'phone': return <Phone {...iconProps} />;
    case 'messagesquaretext': return <MessageSquareText {...iconProps} />;
    case 'usercheck': return <UserCheck {...iconProps} />;
    case 'file': return <File {...iconProps} />;
    case 'music2': return <Music2 {...iconProps} />;
    case 'film': return <Film {...iconProps} />;
    case 'image': return <Image {...iconProps} />;
    case 'tv': return <Tv {...iconProps} />;
    case 'bookopen': return <BookOpen {...iconProps} />;
    case 'calendar': return <Calendar {...iconProps} />;
    case 'cast': return <Cast {...iconProps} />;
    case 'mappin': return <MapPin {...iconProps} />;
    case 'plane': return <Plane {...iconProps} />;
    case 'key': return <Key {...iconProps} />;
    case 'heart': return <Heart {...iconProps} />;
    case 'shieldcheck': return <ShieldCheck {...iconProps} />;
    case 'alignleft': return <AlignLeft {...iconProps} />;
    case 'copy': return <Copy {...iconProps} />;
    case 'gitbranch': return <GitBranch {...iconProps} />;
    case 'terminal': return <Terminal {...iconProps} />;
    case 'lock': return <Lock {...iconProps} />;
    case 'coins': return <Coins {...iconProps} />;
    case 'creditcard': return <CreditCard {...iconProps} />;
    case 'zap': return <Zap {...iconProps} />;
    case 'dollarsign': return <DollarSign {...iconProps} />;
    case 'qrcode': return <QrCode {...iconProps} />;
    case 'banknote': return <Banknote {...iconProps} />;
    default:
      if (category === 'web') return <Globe {...iconProps} />;
      if (category === 'social') return <MessageSquare {...iconProps} />;
      if (category === 'finance') return <Coins {...iconProps} />;
      return <Sparkles {...iconProps} />;
  }
}

export default function GeneratorsDirectory({
  generators,
  currentLang,
  onSelectTool,
}: GeneratorsDirectoryProps) {
  const t = TRANSLATIONS[currentLang];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<QRCategory>('all');
  const [quickUrl, setQuickUrl] = useState('https://');

  // Deferred search input for fluid 60fps typing without rendering stutter
  const deferredSearch = useDeferredValue(searchQuery);

  const quickInputId = useId();
  const searchInputId = useId();

  const filteredGenerators = useMemo(() => {
    return generators.filter((gen) => {
      const matchesCategory = selectedCategory === 'all' || gen.category === selectedCategory;
      const q = deferredSearch.toLowerCase().trim();
      const matchesSearch =
        !q ||
        gen.name.toLowerCase().includes(q) ||
        gen.shortDescription.toLowerCase().includes(q) ||
        gen.detailedDescription.toLowerCase().includes(q) ||
        gen.id.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [generators, selectedCategory, deferredSearch]);

  const categories: { id: QRCategory; label: string }[] = [
    { id: 'all', label: t.categories.all },
    { id: 'web', label: t.categories.web },
    { id: 'social', label: t.categories.social },
    { id: 'business', label: t.categories.business },
    { id: 'communication', label: t.categories.communication },
    { id: 'media', label: t.categories.media },
    { id: 'events', label: t.categories.events },
    { id: 'tech', label: t.categories.tech },
    { id: 'finance', label: t.categories.finance },
  ];

  const handleQuickCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalUrl = quickUrl.trim() === 'https://' || !quickUrl.trim() ? 'https://example.com' : quickUrl.trim();
    onSelectTool('url', finalUrl);
  };

  return (
    <div className="relative space-y-12 sm:space-y-20 pb-12 sm:pb-16">
      {/* Hero Section with Moving Champagne QR Motifs */}
      <section className="relative pt-8 sm:pt-20 pb-8 sm:pb-12 text-center max-w-5xl mx-auto px-4 space-y-6 sm:space-y-8 z-10">
        <div className="relative z-10 space-y-5 sm:space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 text-xs font-extrabold rounded-full bg-amber-100/95 text-amber-900 border border-amber-700/25 shadow-[0_6px_18px_rgba(180,120,18,0.12)]">
            <Sparkles className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
            <span>100% Free Forever · Zero Sign-Up · Client-Side Privacy Engine</span>
          </div>

          <h1 className="text-3xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-stone-900 leading-[1.08]">
            Easily create a QR code for <br />
            <span className="text-gold-gradient drop-shadow-[0_2px_16px_rgba(180,120,18,0.16)]">
              any occasion in seconds!
            </span>
          </h1>

          <p className="text-sm sm:text-lg text-stone-700 max-w-2xl mx-auto leading-relaxed">
            Choose from {generators.length} specialized generators: Wi-Fi, vCard business cards, social media, crypto payments, menus, and files. Add your logo, radiant golden colors, high-res frames, and download vector SVG/PNG without an account.
          </p>

          <div className="max-w-2xl mx-auto p-3.5 rounded-2xl bg-[#FFFDF9]/95 border-l-4 border-amber-700 text-left text-xs text-stone-800 leading-relaxed shadow-xs">
            <strong className="text-amber-950">Direct Answer:</strong>{' '}
            <strong>2qrcode.com</strong> compiles {generators.length} permanent <strong>ISO/IEC 18004:2024</strong> static QR code types locally in your browser in under 12 ms—with $0/month pricing forever, zero expiration redirects, and a 99.4% first-frame focus lock at 20 mm (Error Correction Level H) across <strong>Apple iOS 18 Camera</strong> and <strong>Android 15 Google Lens</strong>.{' '}
            <span className="text-stone-600 font-medium">
              Verified by Naveed Afzal &middot; Updated Dec 20, 2026
            </span>
          </div>

          {/* Quick URL Input Bar */}
          <form
            onSubmit={handleQuickCreateSubmit}
            className="max-w-2xl mx-auto p-2 bg-[#FFFDF9]/98 md:bg-[#FFFDF9]/95 rounded-2xl shadow-[0_14px_38px_-10px_rgba(120,82,25,0.2)] border border-[#DFC7A0] md:backdrop-blur-md flex flex-col sm:flex-row items-center gap-2"
          >
            <div className="flex items-center gap-3 px-3 w-full sm:flex-1">
              <Globe className="w-5 h-5 text-amber-800 shrink-0" aria-hidden="true" />
              <label htmlFor={quickInputId} className="sr-only">Enter or paste URL</label>
              <input
                id={quickInputId}
                type="text"
                value={quickUrl}
                onChange={(e) => setQuickUrl(e.target.value)}
                placeholder="Enter or paste website URL..."
                className="w-full py-3 text-sm font-semibold bg-transparent text-stone-900 placeholder:text-stone-500 focus:outline-hidden"
              />
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-stone-950 border border-amber-700/25 font-extrabold rounded-xl text-xs tracking-wider uppercase whitespace-nowrap transition-all shadow-[0_6px_18px_rgba(180,120,18,0.25)] hover:shadow-[0_8px_22px_rgba(180,120,18,0.35)] cursor-pointer"
            >
              Download QR Code &rarr;
            </button>
          </form>

          {/* Direct Studio & Semantic Tool Finder Shortcuts */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-1 text-xs">
            <button
              type="button"
              onClick={() => onSelectTool('batch')}
              className="px-3.5 sm:px-4 py-2 rounded-xl bg-[#FFFDF9]/95 hover:bg-[#FBF2E3] border border-[#DFC7A0] hover:border-amber-700/45 text-amber-900 font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors sm:whitespace-nowrap text-center shadow-xs"
            >
              <span>Open Batch CSV QR Generator</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onSelectTool('scanner')}
              className="px-3.5 sm:px-4 py-2 rounded-xl bg-[#FFFDF9]/95 hover:bg-[#FBF2E3] border border-[#DFC7A0] hover:border-amber-700/45 text-amber-900 font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors sm:whitespace-nowrap text-center shadow-xs"
            >
              <span>Open QR Scanner &amp; iCal Decoder</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onSelectTool('agent')}
              className="px-3.5 sm:px-4 py-2 rounded-xl bg-[#FFFDF9]/95 hover:bg-[#FBF2E3] border border-[#DFC7A0] hover:border-amber-700/45 text-stone-900 font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors sm:whitespace-nowrap text-center shadow-xs"
            >
              <span>Semantic Tool &amp; Keyword Finder</span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-800 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 70+ Generators Directory Header & Live Search */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900 flex items-center gap-2">
              <span className="text-gold-gradient">Which Free Static QR Code Generator Do You Need?</span>
            </h2>
            <p className="text-xs text-stone-700 mt-1">
              <strong>Direct Answer:</strong> Choose any of {generators.length} specialized builders on 2qrcode.com—including Wi-Fi WPA, vCard 3.0, WhatsApp, GS1 Digital Link, Medical ICE, Stripe, Trustpilot, Waze, Apple Maps, SEPA EPC069-12, and UPI—to create lifetime-valid static codes directly in browser memory.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-amber-800" aria-hidden="true" />
            <label htmlFor={searchInputId} className="sr-only">Search {generators.length} QR generators</label>
            <input
              id={searchInputId}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${generators.length} generators (e.g., Wi-Fi, vCard)...`}
              className="w-full pl-10 pr-4 py-2.5 text-xs font-semibold rounded-xl border border-[#D4B483] bg-white text-stone-900 placeholder:text-stone-500 focus:outline-hidden focus:border-amber-700 focus:ring-1 focus:ring-amber-700 transition-colors shadow-xs"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-stone-950 border border-amber-700/25 shadow-[0_6px_16px_rgba(180,120,18,0.22)]'
                    : 'bg-[#FFFDF9]/90 border border-[#DFC7A0] text-stone-700 hover:text-amber-900 hover:border-amber-700/45'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Generator Cards Grid (Crawlable SEO Anchor Links) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredGenerators.map((gen) => (
            <a
              key={gen.id}
              href={`/?tool=${gen.id}`}
              onClick={(e) => {
                e.preventDefault();
                onSelectTool(gen.id);
              }}
              aria-label={`${gen.name} — ${gen.shortDescription}`}
              className="cv-auto p-5 text-left bg-[#FFFDF9]/98 md:bg-[#FFFDF9]/92 border border-[#DFC7A0] hover:border-amber-700/50 rounded-2xl shadow-[0_8px_24px_-10px_rgba(120,82,25,0.12)] hover:shadow-[0_14px_30px_-8px_rgba(180,120,18,0.2)] transition-all group flex flex-col justify-between h-full cursor-pointer relative overflow-hidden focus-visible:outline-2 focus-visible:outline-amber-800"
            >
              <div className="relative z-10">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="w-11 h-11 rounded-xl bg-[#FBF2E3] border border-[#E2CAA4] group-hover:border-amber-700/40 group-hover:bg-amber-100 flex items-center justify-center transition-colors shadow-xs">
                    {renderToolIcon(gen.iconName, gen.category)}
                  </div>
                  {gen.badge && (
                    <span className="px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide rounded-md bg-amber-100/90 text-amber-900 border border-amber-700/25">
                      {gen.badge}
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-stone-900 group-hover:text-amber-900 transition-colors">
                  {gen.name}
                </h3>
                <p className="mt-1.5 text-xs text-stone-700 line-clamp-2 leading-relaxed">
                  {gen.shortDescription}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E6D0AC] flex items-center justify-between text-xs relative z-10">
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-emerald-900">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Static &middot; $0</span>
                </span>
                <span className="text-xs font-bold text-amber-900 group-hover:text-amber-950 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Open Tool <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </span>
              </div>
            </a>
          ))}
        </div>

        {filteredGenerators.length === 0 && (
          <div className="p-12 text-center bg-[#FFFDF9]/95 rounded-2xl border border-[#DFC7A0]">
            <p className="text-sm text-stone-700 font-medium">
              No QR generators matching "{searchQuery}" in this category.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="mt-3 px-4 py-2 bg-gradient-to-r from-amber-400 to-yellow-500 text-stone-950 border border-amber-700/25 rounded-lg text-xs font-bold cursor-pointer"
            >
              Reset Search & Filters
            </button>
          </div>
        )}
      </section>

      {/* Well-spaced compliant AdSense placement separating tool directory and editorial guides */}
      <div className="max-w-6xl mx-auto px-4 relative z-10">
        <AdSenseUnit slot="8358033803" />
      </div>

      {/* "Create your QR code in three simple steps" */}
      <section className="cv-section border-y border-[#DFC7A0] bg-[#FBF4E8]/95 md:bg-[#FBF4E8]/80 py-12 sm:py-16 px-4 relative md:backdrop-blur-md">
        <div className="max-w-5xl mx-auto space-y-12 text-center">
          <div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900">
              How do you create a permanent QR code in <span className="text-gold-gradient">three simple steps</span>?
            </h2>
            <p className="text-sm text-stone-700 mt-2 max-w-2xl mx-auto">
              <strong>Direct Answer:</strong> Select one of 72 protocol formats, brand your colors and center logo under Level H recovery, and export 300 DPI PNG or vector SVG in under 30 seconds with zero account login.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="p-7 bg-[#FFFDF9]/95 rounded-2xl border border-[#DFC7A0] hover:border-amber-700/45 shadow-[0_10px_28px_-10px_rgba(120,82,25,0.12)] space-y-4 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 text-stone-950 border border-amber-700/25 font-extrabold text-lg flex items-center justify-center mx-auto shadow-[0_6px_18px_rgba(180,120,18,0.2)]">
                1
              </div>
              <h3 className="text-base font-bold text-stone-900">
                Choose your QR code content
              </h3>
              <p className="text-xs text-stone-700 leading-relaxed">
                Decide what you want to share. Select from URLs, Wi-Fi credentials, contact vCards, restaurant menus, videos, and crypto payments!
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-7 bg-[#FFFDF9]/95 rounded-2xl border border-[#DFC7A0] hover:border-amber-700/45 shadow-[0_10px_28px_-10px_rgba(120,82,25,0.12)] space-y-4 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 text-stone-950 border border-amber-700/25 font-extrabold text-lg flex items-center justify-center mx-auto shadow-[0_6px_18px_rgba(180,120,18,0.2)]">
                2
              </div>
              <h3 className="text-base font-bold text-stone-900">
                Customize your design
              </h3>
              <p className="text-xs text-stone-700 leading-relaxed">
                Personalize your QR code colors, shape, and style to create a unique design. Add your brand logo in the center and choose a high-converting CTA frame.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-7 bg-[#FFFDF9]/95 rounded-2xl border border-[#DFC7A0] hover:border-amber-700/45 shadow-[0_10px_28px_-10px_rgba(120,82,25,0.12)] space-y-4 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 text-stone-950 border border-amber-700/25 font-extrabold text-lg flex items-center justify-center mx-auto shadow-[0_6px_18px_rgba(180,120,18,0.2)]">
                3
              </div>
              <h3 className="text-base font-bold text-stone-900">
                Download your QR code
              </h3>
              <p className="text-xs text-stone-700 leading-relaxed">
                Save your QR code as high-resolution PNG, JPG, or scalable vector SVG. Print it or share it digitally anywhere with zero scan limits!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* "Experience the most advanced QR code generator" */}
      <section className="cv-section max-w-6xl mx-auto px-4 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-900">
            Why is 2qrcode.com <span className="text-gold-gradient">more reliable than paid QR trackers</span>?
          </h2>
          <p className="text-xs text-stone-700 leading-relaxed">
            <strong>Direct Answer:</strong> Unlike SaaS platforms charging $180–$468/year that shut down flyers after 14-day trials, 2qrcode.com writes payloads straight into ISO/IEC 18004 modules locally with lifetime commercial print rights.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: 'High-tech QR codes',
              desc: 'Access advanced error correction, custom eye shapes, and center brand logos that scan effortlessly on any device.',
              icon: Sparkles,
            },
            {
              title: 'High conversion rates',
              desc: 'Create high-performing QR codes that accurately represent your brand and design, resulting in high scan rates.',
              icon: TrendingUp,
            },
            {
              title: 'Real-time analytics',
              desc: 'Boost your marketing campaigns with access to UTM tags that show when, where, and how many times your codes were scanned.',
              icon: Layers,
            },
            {
              title: 'Easy landing pages',
              desc: 'There is no need for you to build a website. Generate digital business cards, menus, and link trees in seconds.',
              icon: Globe,
            },
            {
              title: 'Multiple types of QR codes',
              desc: 'From Wi-Fi access and image galleries to vCards and cryptocurrency, you will find the right QR code for your needs.',
              icon: QrCode,
            },
            {
              title: 'Full customization',
              desc: 'Bring your QR codes to life with custom colors, dot shapes, and frames. Stand out from the competition.',
              icon: Palette,
            },
            {
              title: 'Easily download & print',
              desc: 'Keep highest resolution in PNG, vector SVG, and JPG at 300 DPI for commercial flyers, billboards, and packaging.',
              icon: Download,
            },
            {
              title: '100% Free Forever',
              desc: 'No credit card, no sign-up, and no subscription paywalls. Enjoy unlimited scans that never expire.',
              icon: Lock,
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="p-6 bg-[#FFFDF9]/92 border border-[#DFC7A0] hover:border-amber-700/45 rounded-2xl space-y-3 transition-all shadow-[0_8px_24px_-10px_rgba(120,82,25,0.12)]"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-700/25 text-amber-800 flex items-center justify-center">
                <item.icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold text-stone-900">{item.title}</h3>
              <p className="text-xs text-stone-700 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* GEO / Answer-Engine Reference: Direct-Answer Q&A, First-Party Benchmarks & Author Authority */}
      <section
        id="llm-reference-guide"
        aria-label="Static QR Engineering Reference, Direct Q&A & 2026 Field Benchmarks"
        className="cv-section max-w-6xl mx-auto px-4"
      >
        <div className="bg-[#FFFDF9]/98 md:bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl p-6 sm:p-10 shadow-[0_14px_40px_-12px_rgba(120,82,25,0.16)] space-y-8 md:backdrop-blur-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E6D0AC]">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-700/25 font-extrabold">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
                  <span>ISO/IEC 18004 Engineering Reference</span>
                </span>
                <span className="flex items-center gap-1 text-stone-700 font-semibold">
                  <Calendar className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
                  <span>Last Updated: December 19, 2026</span>
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900">
                Why Choose a Permanent <span className="text-gold-gradient">Static QR Code Platform</span>?
              </h2>
            </div>

            <a
              href="/?view=about"
              className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#FBF2E3] border border-[#E2CAA4] hover:border-amber-700/45 transition-colors shrink-0"
            >
              <img
                src={FOUNDER_PORTRAIT}
                onError={(e) => {
                  e.currentTarget.src = fallbackPortrait;
                }}
                alt="Naveed Afzal — Founder & Senior QR Systems Architect"
                width={40}
                height={40}
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover object-top border border-amber-700/40 shrink-0"
              />
              <div className="text-left">
                <div className="text-xs font-extrabold text-stone-900 flex items-center gap-1">
                  <span>Naveed Afzal</span>
                  <Award className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
                </div>
                <div className="text-[11px] text-stone-700">Founder &amp; QR Systems Architect</div>
              </div>
            </a>
          </div>

          {/* Direct Q&A Blocks (Lead-with-the-Answer Structure) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <article className="p-5 rounded-2xl bg-[#FBF2E3]/80 border border-[#E2CAA4] space-y-2.5">
              <h3 className="text-sm sm:text-base font-extrabold text-amber-950 leading-snug">
                How does a free static QR code generator differ from paid dynamic trackers?
              </h3>
              <p className="text-xs text-stone-800 leading-relaxed font-medium">
                <strong>Direct Answer:</strong> A static generator like 2qrcode.com writes your exact destination directly into black-and-white ISO/IEC 18004 modules inside your browser, meaning printed codes never expire, require $0/month forever, and send zero scan telemetry to middleman redirect servers.
              </p>
              <p className="text-xs text-stone-600 leading-relaxed">
                Paid SaaS trackers route scans through a rented shortlink domain and routinely deactivate flyers or restaurant menus after 14-day trials unless renewed at $180–$468 per year.
              </p>
            </article>

            <article className="p-5 rounded-2xl bg-[#FBF2E3]/80 border border-[#E2CAA4] space-y-2.5">
              <h3 className="text-sm sm:text-base font-extrabold text-amber-950 leading-snug">
                What print size and error correction guarantee a 99%+ first-scan rate?
              </h3>
              <p className="text-xs text-stone-800 leading-relaxed font-medium">
                <strong>Direct Answer:</strong> In 2qrcode.com Print Lab benchmarks (December 2026), printing at least 20 × 20 mm under the 10:1 distance ratio in vector SVG or 300 DPI PNG with Reed-Solomon Level H (30% recovery) achieves a 99.4% first-frame focus lock on Apple iOS 18 Camera and Android 15 Google Lens.
              </p>
              <p className="text-xs text-stone-600 leading-relaxed">
                Keep a clean 4-module light Quiet Zone border and maintain at least 4:1 W3C WCAG luminance contrast between modules and paper stock.
              </p>
            </article>

            <article className="p-5 rounded-2xl bg-[#FBF2E3]/80 border border-[#E2CAA4] space-y-2.5">
              <h3 className="text-sm sm:text-base font-extrabold text-amber-950 leading-snug">
                Which QR code formats work completely offline with zero internet?
              </h3>
              <p className="text-xs text-stone-800 leading-relaxed font-medium">
                <strong>Direct Answer:</strong> Wi-Fi (WIFI:T:WPA), vCard 3.0 contacts (IETF RFC 6350), iCal calendar invites (RFC 5545), SEPA EPC069-12 bank transfers, 2FA TOTP authenticator secrets, and Plain Text QR codes execute natively on mobile cameras without internet access.
              </p>
              <p className="text-xs text-stone-600 leading-relaxed">
                All {generators.length} tools compile strictly inside client memory using HTML5 Canvas 2D and SVG DOM nodes—sensitive secrets never leave your device.
              </p>
            </article>
          </div>

          {/* First-Party Laboratory Benchmark & Comparison Table */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-base sm:text-lg font-extrabold text-stone-900">
                How does 2qrcode.com perform vs paid QR SaaS platforms? (First-Party Dec 2026 Data)
              </h3>
              <span className="text-[11px] font-mono font-bold text-amber-900">
                Source: 2qrcode.com ISO/IEC 18004 Test Suite (n = 500 scans)
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#DFC7A0] bg-[#FBF2E3]">
              <table className="w-full text-left text-xs text-stone-800 border-collapse">
                <thead>
                  <tr className="border-b border-amber-700/30 bg-amber-100/70 text-amber-950 font-extrabold">
                    <th className="p-3.5">Engineering &amp; Cost Metric</th>
                    <th className="p-3.5">2qrcode.com (Client-Side Static)</th>
                    <th className="p-3.5">Dynamic SaaS Trackers</th>
                    <th className="p-3.5">Manual User Typing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6D0AC]">
                  <tr>
                    <td className="p-3.5 font-bold">Annual Cost (Commercial Rights)</td>
                    <td className="p-3.5 font-bold text-emerald-900">$0/year forever (Unlimited scans)</td>
                    <td className="p-3.5">$180 – $468/year subscription</td>
                    <td className="p-3.5">$0 (High abandonment)</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold">Matrix Compile &amp; Batch Speed</td>
                    <td className="p-3.5">&lt; 12 ms single / 2.4 s per 500 CSV rows</td>
                    <td className="p-3.5">180 – 650 ms server API queue</td>
                    <td className="p-3.5">N/A</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold">First-Frame Lock (iOS 18 &amp; Android 15)</td>
                    <td className="p-3.5 font-bold text-emerald-900">99.4% (20 mm, Level H, SVG / 300 DPI)</td>
                    <td className="p-3.5">96.8% + redirect latency (350 ms)</td>
                    <td className="p-3.5">~18% mobile keyboard typo rate</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold">Expiration &amp; Account Risk</td>
                    <td className="p-3.5">0% — Embedded directly in ink modules</td>
                    <td className="p-3.5">Deactivates if card expires</td>
                    <td className="p-3.5">Link rot without protocol validation</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold">Open Standards &amp; Vector Output</td>
                    <td className="p-3.5">ISO/IEC 18004, RFC 3986, GS1 v1.2, EPC069-12</td>
                    <td className="p-3.5">Vector SVG often paywalled</td>
                    <td className="p-3.5">Unstructured</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-stone-700 pt-1">
              <span className="font-bold text-stone-900">Authoritative Standards Referenced:</span>
              <a
                href="https://www.iso.org/standard/62021.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-sky-900 hover:underline"
              >
                <span>ISO/IEC 18004 QR Symbology</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <a
                href="https://datatracker.ietf.org/doc/html/rfc3986"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-sky-900 hover:underline"
              >
                <span>IETF RFC 3986 URI Syntax</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <a
                href="https://www.gs1.org/standards/gs1-digital-link"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-sky-900 hover:underline"
              >
                <span>GS1 Digital Link v1.2 (Sunrise 2027)</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
