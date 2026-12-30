import { useState, useMemo, useId, useDeferredValue } from 'react';
import {
  Search,
  Star,
  ArrowRight,
  Sparkles,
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
  ScanLine,
  Ruler,
  FileSpreadsheet,
  Compass,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { QRGeneratorTool, QRCategory, SupportedLanguage } from '../types/qr';
import { TRANSLATIONS } from '../data/translations';
import { FOUNDER_NAME, LAST_UPDATED_HUMAN } from '../data/siteMetadata';
import AdSenseUnit from './AdSenseUnit';
import InstantHeroQR from './InstantHeroQR';
import { TOTAL_GUIDES_COUNT } from '../data/siteMetadata';
import teacupPortrait from '../assets/images/founder_portrait_teacup_1798065583968.jpg';

type DirectoryFilter = QRCategory | 'studio';

interface StudioToolCard {
  id: string;
  name: string;
  description: string;
  href: string;
  icon: typeof Palette;
}

const STUDIO_TOOLS: StudioToolCard[] = [
  {
    id: 'customizer',
    name: 'QR Customizer Studio',
    description: 'Style dots, corner eyes, gradients, center logos, and call-to-action frames with live contrast checks.',
    href: '/?view=customizer',
    icon: Palette,
  },
  {
    id: 'batch',
    name: 'Batch CSV to ZIP',
    description: 'Upload a CSV spreadsheet and export hundreds of print-ready static QR codes in one offline ZIP archive.',
    href: '/?view=batch',
    icon: FileSpreadsheet,
  },
  {
    id: 'scanner',
    name: 'QR Scanner & Decoder',
    description: 'Scan screenshots, SVG proofs, or webcam feeds privately in browser RAM to inspect Wi-Fi, vCard, and iCal.',
    href: '/?view=scanner',
    icon: ScanLine,
  },
  {
    id: 'converter',
    name: 'Print Size Calculator',
    description: 'Convert scan distance into exact print millimeters, inches, and 300 DPI pixels using the 10:1 rule.',
    href: '/?view=converter',
    icon: Ruler,
  },
  {
    id: 'sms-generator',
    name: 'SMS Message Generator',
    description: 'Draft SMS text messages, check GSM-7 vs Unicode segment counts, and hand off to pre-filled SMS QR codes.',
    href: '/?view=sms-generator',
    icon: MessageSquareText,
  },
  {
    id: 'gps-generator',
    name: 'GPS Coordinate Generator',
    description: 'Convert DD, DMS, DDM, geo: URIs, GeoJSON, and GPX waypoints, then launch exact location QR codes.',
    href: '/?view=gps-generator',
    icon: Compass,
  },
  {
    id: 'video',
    name: 'QR Promo Video Maker',
    description: 'Create ready-to-share vertical QR call-to-action clips for storefront displays, Reels, and Shorts.',
    href: '/?view=video',
    icon: Film,
  },
  {
    id: 'agent',
    name: 'Semantic Tool Finder',
    description: 'Describe any business workflow or print issue to match the best free static generator and guide.',
    href: '/?view=agent',
    icon: Sparkles,
  },
];

interface CategoryMeta {
  id: Exclude<DirectoryFilter, 'all'>;
  title: string;
  description: string;
  featuredOrder: string[];
}

const CATEGORY_ORDER: CategoryMeta[] = [
  {
    id: 'web',
    title: 'General & Web',
    description: 'Links, multi-link hubs, app store routing, forms, and evergreen landing pages.',
    featuredOrder: ['url', 'multilink', 'shortlink', 'form', 'landing', 'appstore', 'bookmark', 'portfolio', 'rss'],
  },
  {
    id: 'business',
    title: 'Business & Menus',
    description: 'Digital business cards, restaurant menus, reviews, GS1 retail labels, and bookings.',
    featuredOrder: ['vcard', 'menu', 'reviews', 'gs1', 'coupon', 'business', 'sku', 'realestate', 'booking', 'job', 'airbnb', 'trustpilot'],
  },
  {
    id: 'communication',
    title: 'Contact & Messaging',
    description: 'Pre-filled email, SMS, phone calls, scheduling links, and offline emergency tags.',
    featuredOrder: ['email', 'sms', 'phone', 'calendly', 'mecard', 'facetime', 'viber', 'skype', 'emergency', 'pettag'],
  },
  {
    id: 'social',
    title: 'Social Media',
    description: 'Direct profile and channel links for major social, creator, and community platforms.',
    featuredOrder: ['whatsapp', 'instagram', 'youtube', 'tiktok', 'facebook', 'linkedin', 'twitter', 'telegram', 'discord', 'spotify'],
  },
  {
    id: 'media',
    title: 'Files & Media',
    description: 'Permanent links to PDF menus, audio streams, videos, galleries, slides, and podcasts.',
    featuredOrder: ['pdf', 'video', 'mp3', 'images', 'presentation', 'ebook', 'podcast'],
  },
  {
    id: 'events',
    title: 'Events & Location',
    description: 'Offline iCal invites, exact GPS pins, Waze and Apple Maps routes, and meeting rooms.',
    featuredOrder: ['event', 'geo', 'waze', 'applemaps', 'zoom', 'meet', 'teams', 'wedding', 'hotel', 'boardingpass'],
  },
  {
    id: 'tech',
    title: 'Wi-Fi & Tech',
    description: 'Guest Wi-Fi logins, offline 2FA TOTP secrets, WireGuard configs, SSH, and Matter codes.',
    featuredOrder: ['wifi', '2fa', 'plaintext', 'github', 'clipboard', 'ssh', 'wireguard', 'matter', 'docker'],
  },
  {
    id: 'finance',
    title: 'Payments & Crypto',
    description: 'Direct counter, invoice, and wallet payment codes with zero middleman fees.',
    featuredOrder: ['paypal', 'stripe', 'upi', 'sepa', 'pix', 'venmo', 'cashapp', 'bitcoin', 'ethereum', 'solana'],
  },
];

const INITIAL_PER_CATEGORY = 4;

interface GeneratorsDirectoryProps {
  generators: QRGeneratorTool[];
  currentLang: SupportedLanguage;
  onSelectTool: (toolId: string, initialUrl?: string) => void;
  onNavigate?: (view: string) => void;
}

function renderToolIcon(iconName: string, category: string) {
  const iconProps = {
    className: 'w-4.5 h-4.5 text-amber-800 group-hover:text-amber-950 transition-colors',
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

function sortByFeaturedOrder(items: QRGeneratorTool[], order: string[]): QRGeneratorTool[] {
  const rank = new Map(order.map((id, i) => [id, i]));
  return [...items].sort((a, b) => {
    const ra = rank.has(a.id) ? rank.get(a.id)! : 999;
    const rb = rank.has(b.id) ? rank.get(b.id)! : 999;
    if (ra !== rb) return ra - rb;
    return a.name.localeCompare(b.name);
  });
}

const POPULAR_TYPES = [
  { id: 'url', label: 'Website link', desc: 'Open any web page', icon: Globe },
  { id: 'wifi', label: 'Wi-Fi', desc: 'Join without typing passwords', icon: Wifi },
  { id: 'vcard', label: 'Contact card', desc: 'Save phone & email in one tap', icon: Contact },
  { id: 'menu', label: 'Restaurant menu', desc: 'Share your food or drink list', icon: Utensils },
  { id: 'pdf', label: 'PDF file', desc: 'Link to a hosted PDF document', icon: File },
  { id: 'whatsapp', label: 'WhatsApp', desc: 'Start a chat immediately', icon: MessageCircle },
  { id: 'email', label: 'Email', desc: 'Open a pre-filled email', icon: Mail },
  { id: 'geo', label: 'Location', desc: 'Share a map pin or address', icon: MapPin },
] as const;

export default function GeneratorsDirectory({
  generators,
  currentLang,
  onSelectTool,
  onNavigate,
}: GeneratorsDirectoryProps) {
  const t = TRANSLATIONS[currentLang];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<DirectoryFilter>('all');
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  const deferredSearch = useDeferredValue(searchQuery);
  const searchInputId = useId();

  const normalizedQuery = deferredSearch.toLowerCase().trim();

  const generatorsByCategory = useMemo(() => {
    const map = new Map<string, QRGeneratorTool[]>();
    for (const meta of CATEGORY_ORDER) {
      if (meta.id === 'studio') continue;
      const group = generators.filter((g) => g.category === meta.id);
      map.set(meta.id, sortByFeaturedOrder(group, meta.featuredOrder));
    }
    return map;
  }, [generators]);

  const filteredGenerators = useMemo(() => {
    if (selectedCategory === 'studio') return [];
    const base =
      selectedCategory === 'all'
        ? generators
        : generatorsByCategory.get(selectedCategory) || [];
    if (!normalizedQuery) return base;
    return base.filter(
      (gen) =>
        gen.name.toLowerCase().includes(normalizedQuery) ||
        gen.shortDescription.toLowerCase().includes(normalizedQuery) ||
        gen.detailedDescription.toLowerCase().includes(normalizedQuery) ||
        gen.id.toLowerCase().includes(normalizedQuery) ||
        gen.category.toLowerCase().includes(normalizedQuery)
    );
  }, [generators, generatorsByCategory, selectedCategory, normalizedQuery]);

  const filteredStudioTools = useMemo(() => {
    if (selectedCategory !== 'all' && selectedCategory !== 'studio') return [];
    if (!normalizedQuery) return STUDIO_TOOLS;
    return STUDIO_TOOLS.filter(
      (tool) =>
        tool.name.toLowerCase().includes(normalizedQuery) ||
        tool.description.toLowerCase().includes(normalizedQuery) ||
        tool.id.toLowerCase().includes(normalizedQuery)
    );
  }, [selectedCategory, normalizedQuery]);

  const categoryTabs: { id: DirectoryFilter; label: string; count: number }[] = useMemo(
    () => [
      { id: 'all', label: t.categories.all, count: generators.length + STUDIO_TOOLS.length },
      { id: 'web', label: 'General & Web', count: generatorsByCategory.get('web')?.length || 0 },
      { id: 'business', label: 'Business & Menus', count: generatorsByCategory.get('business')?.length || 0 },
      { id: 'communication', label: 'Contact & Messaging', count: generatorsByCategory.get('communication')?.length || 0 },
      { id: 'social', label: 'Social Media', count: generatorsByCategory.get('social')?.length || 0 },
      { id: 'media', label: 'Files & Media', count: generatorsByCategory.get('media')?.length || 0 },
      { id: 'events', label: 'Events & Location', count: generatorsByCategory.get('events')?.length || 0 },
      { id: 'tech', label: 'Wi-Fi & Tech', count: generatorsByCategory.get('tech')?.length || 0 },
      { id: 'finance', label: 'Payments & Crypto', count: generatorsByCategory.get('finance')?.length || 0 },
      { id: 'studio', label: 'Studio Tools', count: STUDIO_TOOLS.length },
    ],
    [t.categories.all, generators.length, generatorsByCategory]
  );

  const toggleCategoryExpand = (catId: string) => {
    setExpandedCategories((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const scrollToDirectory = () => {
    const el = document.getElementById('tool-directory');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const isGroupedMode = selectedCategory === 'all' && !normalizedQuery;
  const totalSearchMatches = filteredGenerators.length + filteredStudioTools.length;

  return (
    <div className="relative space-y-16 sm:space-y-22 pb-12 sm:pb-16">
      {/* 1. Focused Hero with Live Instant QR Code Generator */}
      <section className="relative pt-8 sm:pt-14 pb-2 text-center max-w-5xl mx-auto px-4 space-y-7 z-10">
        <div className="space-y-3.5 max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-stone-900 leading-[1.08] text-balance">
            Create free QR codes that{' '}
            <span className="text-gold-gradient drop-shadow-[0_2px_16px_rgba(180,120,18,0.14)]">
              never expire.
            </span>
          </h1>
          <p className="text-base sm:text-lg text-stone-700 max-w-2xl mx-auto leading-relaxed">
            No signup. No hidden fees. Just create, customize and download.
          </p>
        </div>

        {/* Live Functional Instant QR Generator (Level 1 Simple -> Level 2 Customize -> Level 3 Advanced) */}
        <InstantHeroQR
          onOpenTool={onSelectTool}
          onBrowseAll={scrollToDirectory}
        />

        {/* Clean Unboxed Trust Line */}
        <p className="text-xs sm:text-sm text-stone-600 font-medium flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
          <span>Free</span>
          <span aria-hidden="true">&middot;</span>
          <span>Simple</span>
          <span aria-hidden="true">&middot;</span>
          <span>Permanent</span>
          <span aria-hidden="true">&middot;</span>
          <span>Private</span>
          <span aria-hidden="true">&middot;</span>
          <span>Created right in your browser</span>
        </p>
      </section>

      {/* 2. Popular QR Code Types (Easy 1-Click Start) */}
      <section aria-label="Popular QR code types" className="relative z-10 max-w-6xl mx-auto px-4 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900">
              Popular QR code types
            </h2>
            <p className="text-xs sm:text-sm text-stone-700">
              Start with the most common options—or search all {generators.length} tools below.
            </p>
          </div>
          <button
            type="button"
            onClick={scrollToDirectory}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 text-sm font-bold text-amber-900 hover:text-amber-950 hover:underline cursor-pointer whitespace-nowrap"
          >
            <span>Browse all {generators.length} tools</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {POPULAR_TYPES.map(({ id, label, desc, icon: Icon }) => (
            <a
              key={id}
              href={`/?tool=${id}`}
              onClick={(e) => {
                e.preventDefault();
                onSelectTool(id);
              }}
              className="p-4 sm:p-5 bg-[#FFFDF9]/98 border border-[#DFC7A0] hover:border-amber-700/55 rounded-2xl hover:shadow-[0_10px_24px_-10px_rgba(180,120,18,0.18)] transition-all group flex flex-col gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-800"
            >
              <div className="w-10 h-10 rounded-xl bg-[#FBF2E3] border border-[#E2CAA4] group-hover:bg-amber-100 flex items-center justify-center transition-colors">
                <Icon className="w-5 h-5 text-amber-800" aria-hidden="true" />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-stone-900 group-hover:text-amber-900">
                  {label}
                </h3>
                <p className="text-xs text-stone-600 leading-snug">{desc}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 3. How It Works (Three Ultra-Simple Steps) */}
      <section className="cv-section border-y border-[#DFC7A0] bg-[#FBF4E8]/90 py-12 sm:py-16 px-4 relative">
        <div className="max-w-5xl mx-auto space-y-9 text-center">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 text-balance">
              How it works
            </h2>
            <p className="text-xs sm:text-sm text-stone-700 max-w-xl mx-auto">
              Make a ready-to-print QR code in seconds—no account needed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '1',
                title: 'Enter your link or details',
                desc: 'Pick a QR code type and type your website, Wi-Fi login, contact details, or message.',
              },
              {
                step: '2',
                title: 'Customize (optional)',
                desc: 'Choose a ready-made style, adjust colors, add a logo, or pick a simple frame.',
              },
              {
                step: '3',
                title: 'Download and share',
                desc: 'Save as PNG for everyday use or SVG for crisp printing on menus, cards, and signs.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="p-6 bg-[#FFFDF9]/95 rounded-2xl border border-[#DFC7A0] space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 text-stone-950 border border-amber-700/25 font-extrabold text-base flex items-center justify-center mx-auto tabular-nums">
                  {item.step}
                </div>
                <h3 className="text-base font-bold text-stone-900">{item.title}</h3>
                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Why Choose 2QRCode */}
      <section className="cv-section max-w-6xl mx-auto px-4 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900 text-balance">
            Why choose <span className="text-gold-gradient">2QRCode</span>
          </h2>
          <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
            Built to stay fast, honest, and easy to use for everyone—from first-time makers to print teams.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              title: 'Free with no signup',
              desc: 'Create and download single or bulk QR codes without creating an account or entering a card.',
              icon: Sparkles,
            },
            {
              title: 'Static codes never expire',
              desc: 'Your data is stored directly inside the QR code pattern, not behind a paid redirect link. Website links still need to stay online.',
              icon: Lock,
            },
            {
              title: 'Private by design',
              desc: 'QR codes are built right inside your browser, so passwords, contacts, and spreadsheets are not uploaded to our servers.',
              icon: ShieldCheck,
            },
            {
              title: 'Ready for print & screen',
              desc: 'Download PNG for everyday sharing, JPG for smaller files, or sharp SVG files for professional printing.',
              icon: Download,
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-5 bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-2xl space-y-2.5"
            >
              <div className="w-9 h-9 rounded-lg bg-amber-100 border border-amber-700/25 text-amber-800 flex items-center justify-center">
                <item.icon className="w-4.5 h-4.5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold text-stone-900">{item.title}</h3>
              <p className="text-xs text-stone-700 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Business Use Cases */}
      <section aria-label="QR Code Use Cases by Industry" className="cv-section max-w-6xl mx-auto px-4 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900">
            Made for everyday &amp; <span className="text-gold-gradient">business use</span>
          </h2>
          <p className="text-xs sm:text-sm text-stone-700">
            Jump straight into the tools people use most in shops, restaurants, events, and offices.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              title: 'Restaurants & Cafés',
              desc: 'Share digital menus, one-scan guest Wi-Fi, and direct Google Review links at every table.',
              links: [
                { label: 'Digital Menu QR', toolId: 'menu' },
                { label: 'Guest Wi-Fi QR', toolId: 'wifi' },
                { label: 'Google Reviews QR', toolId: 'reviews' },
              ],
              icon: Utensils,
            },
            {
              title: 'Retail & Packaging',
              desc: 'Link unboxing inserts, shelf tags, and product labels to specs, coupons, and GS1 links.',
              links: [
                { label: 'GS1 Digital Link', toolId: 'gs1' },
                { label: 'Product SKU QR', toolId: 'sku' },
                { label: 'Discount Coupon QR', toolId: 'coupon' },
              ],
              icon: Barcode,
            },
            {
              title: 'Events & Venues',
              desc: 'Share offline calendar invites, map directions, and bulk badge codes from a spreadsheet.',
              links: [
                { label: 'Calendar Event QR', toolId: 'event' },
                { label: 'Waze Route Pin', toolId: 'waze' },
                { label: 'Bulk CSV Generator', toolId: 'batch' },
              ],
              icon: CalendarCheck,
            },
            {
              title: 'Small Business & Teams',
              desc: 'Share contact cards, payment links, and branded print-ready QR codes with no monthly bill.',
              links: [
                { label: 'Contact Card QR', toolId: 'vcard' },
                { label: 'Stripe Payment QR', toolId: 'stripe' },
                { label: 'Customize Studio', toolId: 'customizer' },
              ],
              icon: Briefcase,
            },
          ].map((group) => (
            <div
              key={group.title}
              className="p-5 bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-2xl flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="w-9 h-9 rounded-lg bg-amber-100 border border-amber-700/25 text-amber-800 flex items-center justify-center">
                  <group.icon className="w-4.5 h-4.5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-stone-900">{group.title}</h3>
                <p className="text-xs text-stone-700 leading-relaxed">{group.desc}</p>
              </div>
              <div className="flex flex-col gap-1.5 pt-3 border-t border-[#E6D0AC] text-xs font-bold">
                {group.links.map((lk) => {
                  const isView = ['batch', 'customizer', 'converter', 'scanner', 'agent'].includes(lk.toolId);
                  return (
                    <a
                      key={lk.toolId}
                      href={isView ? `/?view=${lk.toolId}` : `/?tool=${lk.toolId}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectTool(lk.toolId);
                      }}
                      className="text-amber-900 hover:text-amber-950 hover:underline inline-flex items-center gap-1"
                    >
                      <span>{lk.label}</span>
                      <ArrowRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Advanced Studio Workspaces */}
      <section aria-label="Advanced tools" className="cv-section max-w-6xl mx-auto px-4 space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900">
            Advanced tools
          </h2>
          <p className="text-xs sm:text-sm text-stone-700">
            Extra browser tools when you need custom branding, bulk spreadsheets, scanning, or print sizing.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {STUDIO_TOOLS.slice(0, 4).map((tool) => {
            const ToolIcon = tool.icon;
            return (
              <a
                key={tool.id}
                href={tool.href}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectTool(tool.id);
                }}
                className="p-4 text-left bg-[#FFFDF9]/98 border border-[#DFC7A0] hover:border-amber-700/50 rounded-2xl hover:shadow-[0_10px_24px_-10px_rgba(180,120,18,0.18)] transition-all group flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="w-9 h-9 rounded-lg bg-amber-100/80 border border-amber-700/25 flex items-center justify-center">
                    <ToolIcon className="w-4.5 h-4.5 text-amber-900" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-bold text-stone-900 group-hover:text-amber-900">
                    {tool.name}
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">{tool.description}</p>
                </div>
                <span className="text-xs font-bold text-amber-900 inline-flex items-center gap-1 pt-2 border-t border-[#EFE1C6]">
                  Open <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>
      </section>

      {/* Compliant AdSense Placement */}
      <div className="max-w-6xl mx-auto px-4 relative z-10">
        <AdSenseUnit slot="8358033803" />
      </div>

      {/* 7. Smooth Category-by-Category All-Tools Directory */}
      <section id="tool-directory" className="relative z-10 max-w-6xl mx-auto px-4 space-y-6 scroll-mt-20">
        {/* Heading + Fast Live Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900">
              All {generators.length} QR code tools by category
            </h2>
            <p className="text-xs sm:text-sm text-stone-700">
              {generators.length} static QR code generators and {STUDIO_TOOLS.length} companion studio tools, grouped so you can find the right format in seconds.
            </p>
          </div>

          <div className="relative w-full md:w-80 shrink-0">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-amber-800 pointer-events-none" aria-hidden="true" />
            <label htmlFor={searchInputId} className="sr-only">
              Search all {generators.length + STUDIO_TOOLS.length} QR tools
            </label>
            <input
              id={searchInputId}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Wi-Fi, PDF, vCard, SMS, GPS..."
              className="w-full pl-10 pr-9 py-2.5 text-xs sm:text-sm font-medium rounded-xl border border-[#D4B483] bg-white text-stone-900 placeholder:text-stone-500 focus:outline-hidden focus:border-amber-700 focus:ring-1 focus:ring-amber-700 transition-colors shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-2 p-1 rounded-md text-stone-500 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs with Tool Counts */}
        <div
          role="tablist"
          aria-label="QR code tool categories"
          className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none"
        >
          {categoryTabs.map((tab) => {
            const isActive = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl whitespace-nowrap shrink-0 transition-all cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-amber-800 ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-stone-950 border border-amber-700/25 shadow-[0_4px_12px_rgba(180,120,18,0.2)]'
                    : 'bg-[#FFFDF9]/90 border border-[#DFC7A0] text-stone-700 hover:text-amber-950 hover:border-amber-700/45'
                }`}
              >
                {tab.label} <span className="opacity-70 ml-0.5">{tab.count}</span>
              </button>
            );
          })}
        </div>

        {/* Grouped Category-by-Category View (Default Landing State — Fast & Scannable) */}
        {isGroupedMode ? (
          <div className="space-y-10">
            {CATEGORY_ORDER.map((meta) => {
              const items = generatorsByCategory.get(meta.id) || [];
              if (items.length === 0) return null;
              const isExpanded = Boolean(expandedCategories[meta.id]);
              const visibleItems = isExpanded ? items : items.slice(0, INITIAL_PER_CATEGORY);
              const hiddenCount = items.length - INITIAL_PER_CATEGORY;

              return (
                <div key={meta.id} className="space-y-3.5 pt-2">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2.5 border-b border-[#E6D0AC]">
                    <div className="space-y-0.5">
                      <h3 className="text-lg sm:text-xl font-extrabold text-stone-900 flex items-baseline gap-2">
                        <span>{meta.title}</span>
                        <span className="text-xs font-semibold text-stone-600 tabular-nums">
                          {items.length} tools
                        </span>
                      </h3>
                      <p className="text-xs text-stone-600">{meta.description}</p>
                    </div>

                    {hiddenCount > 0 && (
                      <button
                        type="button"
                        onClick={() => toggleCategoryExpand(meta.id)}
                        className="self-start sm:self-auto inline-flex items-center gap-1 text-xs font-bold text-amber-900 hover:text-amber-950 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>
                          {isExpanded ? 'Show fewer' : `Show all ${items.length} ${meta.title}`}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {visibleItems.map((gen) => (
                      <a
                        key={gen.id}
                        href={`/?tool=${gen.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onSelectTool(gen.id);
                        }}
                        aria-label={`${gen.name} — ${gen.shortDescription}`}
                        className="p-4 text-left bg-[#FFFDF9]/98 border border-[#DFC7A0] hover:border-amber-700/50 rounded-2xl hover:shadow-[0_10px_24px_-10px_rgba(180,120,18,0.2)] transition-all group flex flex-col justify-between gap-3 h-full cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-800"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-lg bg-[#FBF2E3] border border-[#E2CAA4] group-hover:border-amber-700/40 group-hover:bg-amber-100 flex items-center justify-center shrink-0 transition-colors">
                            {renderToolIcon(gen.iconName, gen.category)}
                          </div>
                          <div className="min-w-0 space-y-1">
                            <h4 className="text-sm font-bold text-stone-900 group-hover:text-amber-900 transition-colors leading-snug">
                              {gen.name}
                            </h4>
                            <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                              {gen.shortDescription}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[#EFE1C6]">
                          <span className="font-semibold text-stone-500">Static &middot; Free</span>
                          <span className="font-bold text-amber-900 group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                            Open <ArrowRight className="w-3 h-3" aria-hidden="true" />
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Studio & Companion Tools Section */}
            <div className="space-y-3.5 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2.5 border-b border-[#E6D0AC]">
                <div className="space-y-0.5">
                  <h3 className="text-lg sm:text-xl font-extrabold text-stone-900 flex items-baseline gap-2">
                    <span>Studio &amp; Companion Tools</span>
                    <span className="text-xs font-semibold text-stone-600 tabular-nums">
                      {STUDIO_TOOLS.length} tools
                    </span>
                  </h3>
                  <p className="text-xs text-stone-600">
                    Bulk CSV exports, logo styling, private QR scanning, print math, SMS drafting, and GPS conversion.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleCategoryExpand('studio')}
                  className="self-start sm:self-auto inline-flex items-center gap-1 text-xs font-bold text-amber-900 hover:text-amber-950 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>
                    {expandedCategories.studio ? 'Show fewer' : `Show all ${STUDIO_TOOLS.length} Studio Tools`}
                  </span>
                  {expandedCategories.studio ? (
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {(expandedCategories.studio ? STUDIO_TOOLS : STUDIO_TOOLS.slice(0, INITIAL_PER_CATEGORY)).map(
                  (tool) => {
                    const ToolIcon = tool.icon;
                    return (
                      <a
                        key={tool.id}
                        href={tool.href}
                        onClick={(e) => {
                          e.preventDefault();
                          onSelectTool(tool.id);
                        }}
                        className="p-4 text-left bg-[#FFFDF9]/98 border border-[#DFC7A0] hover:border-amber-700/50 rounded-2xl hover:shadow-[0_10px_24px_-10px_rgba(180,120,18,0.2)] transition-all group flex flex-col justify-between gap-3 h-full cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-800"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-lg bg-amber-100/80 border border-amber-700/25 group-hover:bg-amber-200/80 flex items-center justify-center shrink-0 transition-colors">
                            <ToolIcon className="w-4.5 h-4.5 text-amber-900" aria-hidden="true" />
                          </div>
                          <div className="min-w-0 space-y-1">
                            <h4 className="text-sm font-bold text-stone-900 group-hover:text-amber-900 transition-colors leading-snug">
                              {tool.name}
                            </h4>
                            <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                              {tool.description}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[#EFE1C6]">
                          <span className="font-semibold text-stone-500">Workspace &middot; Free</span>
                          <span className="font-bold text-amber-900 group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                            Open <ArrowRight className="w-3 h-3" aria-hidden="true" />
                          </span>
                        </div>
                      </a>
                    );
                  }
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Filtered Single-Category or Search Results View */
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-stone-600 pb-2 border-b border-[#E6D0AC]">
              <span className="font-semibold tabular-nums">
                Showing {totalSearchMatches} {totalSearchMatches === 1 ? 'tool' : 'tools'}
                {normalizedQuery ? ` for “${searchQuery.trim()}”` : ''}
              </span>
              {(normalizedQuery || selectedCategory !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="font-bold text-amber-900 hover:underline cursor-pointer"
                >
                  Show all categories
                </button>
              )}
            </div>

            {totalSearchMatches > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                {filteredGenerators.map((gen) => (
                  <a
                    key={gen.id}
                    href={`/?tool=${gen.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectTool(gen.id);
                    }}
                    aria-label={`${gen.name} — ${gen.shortDescription}`}
                    className="p-4 text-left bg-[#FFFDF9]/98 border border-[#DFC7A0] hover:border-amber-700/50 rounded-2xl hover:shadow-[0_10px_24px_-10px_rgba(180,120,18,0.2)] transition-all group flex flex-col justify-between gap-3 h-full cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-800"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#FBF2E3] border border-[#E2CAA4] group-hover:border-amber-700/40 group-hover:bg-amber-100 flex items-center justify-center shrink-0 transition-colors">
                        {renderToolIcon(gen.iconName, gen.category)}
                      </div>
                      <div className="min-w-0 space-y-1">
                        <h3 className="text-sm font-bold text-stone-900 group-hover:text-amber-900 transition-colors leading-snug">
                          {gen.name}
                        </h3>
                        <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                          {gen.shortDescription}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[#EFE1C6]">
                      <span className="font-semibold text-stone-500 capitalize">
                        {gen.category} &middot; Free
                      </span>
                      <span className="font-bold text-amber-900 group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                        Open <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </span>
                    </div>
                  </a>
                ))}

                {filteredStudioTools.map((tool) => {
                  const ToolIcon = tool.icon;
                  return (
                    <a
                      key={tool.id}
                      href={tool.href}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectTool(tool.id);
                      }}
                      className="p-4 text-left bg-[#FFFDF9]/98 border border-[#DFC7A0] hover:border-amber-700/50 rounded-2xl hover:shadow-[0_10px_24px_-10px_rgba(180,120,18,0.2)] transition-all group flex flex-col justify-between gap-3 h-full cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-800"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-amber-100/80 border border-amber-700/25 group-hover:bg-amber-200/80 flex items-center justify-center shrink-0 transition-colors">
                          <ToolIcon className="w-4.5 h-4.5 text-amber-900" aria-hidden="true" />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <h3 className="text-sm font-bold text-stone-900 group-hover:text-amber-900 transition-colors leading-snug">
                            {tool.name}
                          </h3>
                          <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                            {tool.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[#EFE1C6]">
                        <span className="font-semibold text-stone-500">Workspace &middot; Free</span>
                        <span className="font-bold text-amber-900 group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                          Open <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </span>
                      </div>
                    </a>
                  );
                })}
              </div>
            ) : (
              <div className="p-10 text-center bg-[#FFFDF9]/95 rounded-2xl border border-[#DFC7A0] space-y-3">
                <p className="text-sm text-stone-700 font-medium">
                  No tools matching &ldquo;{searchQuery}&rdquo; in this category.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-amber-400 to-yellow-500 text-stone-950 border border-amber-700/25 rounded-lg text-xs font-bold cursor-pointer"
                >
                  Reset Search &amp; Filters
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Removed duplicate lower sections — promoted above the directory per Master Prompt §4 */}

      {/* Engineering Reference & Static vs Dynamic Comparison */}
      <section
        id="llm-reference-guide"
        aria-label="Static QR Engineering Reference & Comparison"
        className="cv-section max-w-6xl mx-auto px-4"
      >
        <div className="bg-[#FFFDF9]/98 border border-[#DFC7A0] rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E6D0AC]">
            <div className="space-y-1.5">
              <p className="text-xs text-stone-600 font-medium flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>ISO/IEC 18004 Reference</span>
                <span aria-hidden="true">&middot;</span>
                <span>Updated {LAST_UPDATED_HUMAN}</span>
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900">
                Static vs. dynamic QR codes compared
              </h2>
            </div>

            <a
              href="/?view=about"
              className="flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-[#FBF2E3] border border-[#E2CAA4] hover:border-amber-700/45 transition-colors shrink-0"
            >
              <img
                src={teacupPortrait}
                alt={`${FOUNDER_NAME} — Founder`}
                width={40}
                height={40}
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover object-top border border-amber-700/40 shrink-0"
              />
              <div className="text-left">
                <div className="text-xs font-extrabold text-stone-900 flex items-center gap-1">
                  <span>{FOUNDER_NAME}</span>
                  <Award className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
                </div>
                <div className="text-[11px] text-stone-700">Founder, 2qrcode.com</div>
              </div>
            </a>
          </div>

          <p className="text-xs sm:text-sm text-stone-800 leading-relaxed max-w-4xl">
            <strong>Direct summary:</strong> 2qrcode.com compiles {generators.length} permanent static QR code formats locally in your browser with no signup, no expiration, and no redirect servers. Static QR codes keep working as long as their encoded link remains live, whereas paid dynamic trackers route scans through subscription redirect domains.
          </p>

          <div className="overflow-x-auto rounded-2xl border border-[#DFC7A0] bg-[#FBF2E3]">
            <table className="w-full text-left text-xs text-stone-800 border-collapse">
              <thead>
                <tr className="border-b border-amber-700/30 bg-amber-100/70 text-amber-950 font-extrabold">
                  <th className="p-3.5">Comparison Criteria</th>
                  <th className="p-3.5">2qrcode.com (Static)</th>
                  <th className="p-3.5">Paid Dynamic SaaS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6D0AC]">
                <tr>
                  <td className="p-3.5 font-bold">Annual Cost</td>
                  <td className="p-3.5 font-bold text-emerald-900">$0/year forever</td>
                  <td className="p-3.5">Recurring monthly or annual plan</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold">Expiration Risk</td>
                  <td className="p-3.5">None — payload encoded directly</td>
                  <td className="p-3.5">Links pause if subscription ends</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold">Account Requirement</td>
                  <td className="p-3.5">No signup required</td>
                  <td className="p-3.5">Account required to manage links</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold">Edit Destination Later</td>
                  <td className="p-3.5">Fixed payload (update your own page URL)</td>
                  <td className="p-3.5">Redirect target editable via dashboard</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold">Vector SVG &amp; Bulk CSV</td>
                  <td className="p-3.5">Included free in browser</td>
                  <td className="p-3.5">Often gated to paid tiers</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-stone-700 pt-1">
            <span className="font-bold text-stone-900">Standards referenced:</span>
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
              <span>GS1 Digital Link v1.2</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section aria-label="Frequently Asked Questions" className="cv-section max-w-5xl mx-auto px-4 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900">
            Frequently asked <span className="text-gold-gradient">questions</span>
          </h2>
          <p className="text-xs sm:text-sm text-stone-700 max-w-2xl mx-auto">
            Clear answers on pricing, expiration, editing, analytics, print formats, and commercial use.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              q: 'Are QR codes created on 2qrcode.com really free forever?',
              a: `Yes. All ${generators.length} static QR generators, logo and frame styling, Batch CSV-to-ZIP exports, and SVG, PNG, and JPG downloads run locally in your browser with no signup, no scan limits, and no trial expiration.`,
            },
            {
              q: 'What is the difference between static and dynamic QR codes?',
              a: 'Static QR codes store your URL, Wi-Fi login, or text directly inside the printed modules, so they never depend on a paid redirect server. Dynamic QR codes route through a hosted redirect URL so destinations can change and scans can be counted via subscription.',
            },
            {
              q: 'Can I change the destination of a printed QR code later?',
              a: 'The encoded payload inside a printed static QR code cannot be changed after printing. If you encode a stable URL on your own domain (such as yoursite.com/menu), you can update the page content there anytime without reprinting the code.',
            },
            {
              q: 'Can I track scans without a redirect tracker?',
              a: 'Yes. Append standard UTM parameters (for example ?utm_source=qr&utm_medium=print) to your URL before generating your static code so your own website analytics records incoming visits directly.',
            },
            {
              q: 'Which file format is best for printing?',
              a: 'Use vector SVG for commercial printing, packaging, flyers, and large signs because edges stay razor sharp at any size. For office printers and screens, 300 DPI PNG or JPG works reliably.',
            },
            {
              q: 'Can I use these QR codes for commercial products and clients?',
              a: 'Yes. Every QR code exported from 2qrcode.com can be used for commercial products, packaging, and client projects with no watermarks or per-scan fees. Always test print samples on both iOS and Android before large print runs.',
            },
          ].map((faq) => (
            <article
              key={faq.q}
              className="p-5 rounded-2xl bg-[#FFFDF9]/95 border border-[#DFC7A0] space-y-2"
            >
              <h3 className="text-sm font-extrabold text-stone-900 leading-snug">{faq.q}</h3>
              <p className="text-xs text-stone-700 leading-relaxed">{faq.a}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Educational Resources */}
      <section aria-label="Educational resources" className="cv-section max-w-5xl mx-auto px-4">
        <div className="p-6 sm:p-8 rounded-3xl bg-[#FFFDF9]/95 border border-[#DFC7A0] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900">
              Helpful QR code guides
            </h2>
            <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
              Read {TOTAL_GUIDES_COUNT} practical guides on print sizing, fixing unscannable codes, setting up guest Wi-Fi, business cards, menus, and privacy.
            </p>
          </div>
          <a
            href="/?view=blog"
            onClick={(e) => {
              if (!onNavigate) return;
              e.preventDefault();
              onNavigate('blog');
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FBF2E3] hover:bg-amber-100 border border-[#DFC7A0] text-amber-950 font-bold text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-amber-800" aria-hidden="true" />
            <span>Browse all {TOTAL_GUIDES_COUNT} guides</span>
          </a>
        </div>
      </section>
    </div>
  );
}
