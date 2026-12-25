import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, ArrowRight, Layers, Palette, Ruler, ScanLine, BookOpen, Sparkles, MessageSquareText, MapPin } from 'lucide-react';
import { QR_GENERATORS } from '../data/generators';

interface GlobalToolSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTool: (toolId: string) => void;
  onNavigate: (view: string) => void;
}

interface SearchEntry {
  kind: 'tool' | 'view';
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  searchBlob: string;
}

const TOOL_ALIASES: Record<string, string> = {
  instagram: 'ig insta reels stories',
  facebook: 'fb meta page group',
  whatsapp: 'wa chat message business',
  youtube: 'yt video shorts channel',
  tiktok: 'tt video reels',
  twitter: 'x tweet post thread',
  linkedin: 'li job career profile',
  telegram: 'tg group channel bot',
  discord: 'server invite gaming',
  spotify: 'music song playlist podcast',
  threads: 'meta instagram text',
  twitch: 'stream live gaming',
  pinterest: 'pin board moodboard',
  snapchat: 'snap add friend',
  bluesky: 'bsky at protocol',
  reddit: 'subreddit ama forum r/',
  mastodon: 'fediverse decentralized server',
  medium: 'blog essay article publication',
  substack: 'newsletter email subscribe',
  line: 'japan taiwan thailand official account lin.ee',
  signal: 'encrypted private secure chat group',
  wifi: 'wi-fi internet password guest network',
  vcard: 'contact business card vcf',
  menu: 'restaurant cafe food dining',
  reviews: 'google review star rating feedback',
  sepa: 'iban girocode eur bank invoice',
  pix: 'brazil br code instant pay',
  upi: 'india gpay phonepe paytm',
  sku: 'gs1 barcode product inventory',
  pdf: 'document brochure menu file',
  event: 'calendar ical ics rsvp meeting',
  geo: 'google maps gps coordinates location',
};

const WORKSPACE_ENTRIES: SearchEntry[] = [
  {
    kind: 'view',
    id: 'batch',
    title: 'Batch CSV to ZIP QR Generator',
    subtitle: 'Generate hundreds of QR codes from a spreadsheet locally in your browser.',
    badge: 'Workspace',
    searchBlob: 'batch csv zip bulk spreadsheet mass generate multiple',
  },
  {
    kind: 'view',
    id: 'customizer',
    title: 'QR Customizer Studio (Logo & Frames)',
    subtitle: 'Customize dot patterns, corner eyes, gradients, center logos, and CTA banners.',
    badge: 'Workspace',
    searchBlob: 'customizer studio design logo frame color gradient dot svg',
  },
  {
    kind: 'view',
    id: 'converter',
    title: 'Print Size & 300 DPI Calculator',
    subtitle: 'Apply the ISO 10:1 scan-distance ratio for mm, inches, and 300 DPI pixels.',
    badge: 'Workspace',
    searchBlob: 'converter print math size 300 dpi mm inch distance 10:1 calculator',
  },
  {
    kind: 'view',
    id: 'scanner',
    title: 'QR Scanner & iCalendar Decoder',
    subtitle: 'Scan webcam or uploaded QR images privately and inspect payloads locally.',
    badge: 'Workspace',
    searchBlob: 'scanner decoder read upload webcam verify test ical ics phishing',
  },
  {
    kind: 'view',
    id: 'blog',
    title: 'QR Engineering Guides & Blog',
    subtitle: 'Browse practical tutorials, print checklists, and tool playbooks.',
    badge: 'Guides',
    searchBlob: 'blog guides tutorials articles help documentation how to',
  },
  {
    kind: 'view',
    id: 'sms-generator',
    title: 'SMS Text Message Generator & Segment Counter',
    subtitle: 'Compose SMS drafts, check GSM-7 vs Unicode segments, copy sms: links & make QR codes.',
    badge: 'Workspace',
    searchBlob: 'sms text message generator composer segment gsm unicode ucs2 character counter smsto template',
  },
  {
    kind: 'view',
    id: 'gps-generator',
    title: 'GPS Generator & Coordinate Converter',
    subtitle: 'Convert DD, DMS, DDM, RFC 5870 geo: URIs, GeoJSON, GPX waypoints, distance & QR codes.',
    badge: 'Workspace',
    searchBlob: 'gps generator coordinates converter latitude longitude dd dms ddm geo uri geojson gpx haversine distance bearing map pin',
  },
  {
    kind: 'view',
    id: 'agent',
    title: 'Semantic Tool & Keyword Finder',
    subtitle: 'Describe your goal in plain English to match the right QR generator.',
    badge: 'Finder',
    searchBlob: 'semantic keyword finder search match workflow',
  },
];

const ALL_TOOL_ENTRIES: SearchEntry[] = QR_GENERATORS.map((tool) => ({
  kind: 'tool',
  id: tool.id,
  title: tool.name,
  subtitle: tool.shortDescription,
  badge: tool.category,
  searchBlob: `${tool.id} ${tool.name} ${tool.category} ${tool.badge || ''} ${tool.shortDescription} ${TOOL_ALIASES[tool.id] || ''}`.toLowerCase(),
}));

const POPULAR_IDS = ['url', 'wifi', 'vcard', 'instagram', 'whatsapp', 'facebook', 'reddit', 'substack', 'menu', 'pdf'];

function renderWorkspaceIcon(id: string) {
  switch (id) {
    case 'batch': return <Layers className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />;
    case 'customizer': return <Palette className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />;
    case 'converter': return <Ruler className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />;
    case 'scanner': return <ScanLine className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />;
    case 'sms-generator': return <MessageSquareText className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />;
    case 'gps-generator': return <MapPin className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />;
    case 'blog': return <BookOpen className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />;
    default: return <Sparkles className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />;
  }
}

export default function GlobalToolSearch({
  isOpen,
  onClose,
  onSelectTool,
  onNavigate,
}: GlobalToolSearchProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setActiveIndex(0);
    const t = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(t);
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const popularTools = POPULAR_IDS.map((id) => ALL_TOOL_ENTRIES.find((e) => e.id === id)).filter(Boolean) as SearchEntry[];
      return [...popularTools, ...WORKSPACE_ENTRIES.slice(0, 4)];
    }

    const tokens = q.split(/\s+/).filter(Boolean);
    const scored: { entry: SearchEntry; score: number }[] = [];

    for (const entry of [...ALL_TOOL_ENTRIES, ...WORKSPACE_ENTRIES]) {
      if (!tokens.every((tok) => entry.searchBlob.includes(tok))) continue;
      let score = 0;
      const titleLower = entry.title.toLowerCase();
      if (entry.id === q) score += 100;
      if (titleLower.startsWith(q)) score += 60;
      else if (titleLower.includes(q)) score += 40;
      if (entry.badge.toLowerCase() === q) score += 25;
      if (entry.kind === 'tool') score += 5;
      scored.push({ entry, score });
    }

    scored.sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title));
    return scored.slice(0, 20).map((s) => s.entry);
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length === 0 ? 0 : (prev - 1 + results.length) % results.length));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        const picked = results[activeIndex];
        if (picked.kind === 'view') onNavigate(picked.id);
        else onSelectTool(picked.id);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, results, activeIndex, onClose, onSelectTool, onNavigate]);

  if (!isOpen) return null;

  const handlePick = (entry: SearchEntry) => {
    if (entry.kind === 'view') onNavigate(entry.id);
    else onSelectTool(entry.id);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Search ${QR_GENERATORS.length} Free QR Code Generators`}
      className="fixed inset-0 z-[120] flex items-start justify-center px-3 pt-16 sm:pt-24 bg-stone-950/55 md:backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#FFFDF9] border-2 border-[#D4B075] rounded-3xl shadow-[0_24px_70px_rgba(70,45,10,0.32)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-2.5 px-4 py-3.5 bg-[#FBF2E3] border-b border-[#E2CAA4]">
          <Search className="w-5 h-5 text-amber-800 shrink-0" aria-hidden="true" />
          <label htmlFor="global-tool-search-input" className="sr-only">
            Search all {QR_GENERATORS.length} QR code generators and workspaces
          </label>
          <input
            ref={inputRef}
            id="global-tool-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${QR_GENERATORS.length} QR tools (e.g., Instagram, Reddit, Wi-Fi, Signal, PDF, vCard)...`}
            className="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-stone-900 placeholder-stone-500 font-medium focus:outline-hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="px-2 py-1 rounded-lg text-xs font-bold text-stone-700 hover:bg-[#F3E2C5] cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tool search"
            className="p-1.5 rounded-xl bg-white border border-[#DFC7A0] text-stone-800 hover:bg-amber-100 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Quick Social & Category Filter Pills */}
        <div className="px-4 py-2.5 bg-[#FFFDF9] border-b border-[#EFE0C6] flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="font-bold text-stone-600 mr-1">Quick:</span>
          {['social', 'instagram', 'facebook', 'reddit', 'line', 'signal', 'wifi', 'vcard', 'menu'].map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="px-2.5 py-1 rounded-full bg-[#FBF2E3] hover:bg-amber-200/70 border border-[#DFC7A0] text-stone-800 font-bold capitalize cursor-pointer transition-colors"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div className="max-h-[56vh] overflow-y-auto divide-y divide-[#F0E1C6] p-2">
          {results.length === 0 ? (
            <div className="py-12 px-4 text-center space-y-2">
              <p className="text-sm font-bold text-stone-900">No tools matched “{query}”</p>
              <p className="text-xs text-stone-600">
                Try platform names like Instagram, WhatsApp, Reddit, Mastodon, Substack, LINE, Signal, Wi-Fi, PDF, or SEPA.
              </p>
            </div>
          ) : (
            results.map((entry, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={`${entry.kind}-${entry.id}`}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handlePick(entry)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                    isActive ? 'bg-amber-100/90 text-stone-950' : 'hover:bg-[#FBF2E3]'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-0.5 w-8 h-8 rounded-xl bg-[#FBF2E3] border border-[#DFC7A0] flex items-center justify-center shrink-0">
                      {entry.kind === 'view' ? (
                        renderWorkspaceIcon(entry.id)
                      ) : (
                        <Search className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs sm:text-sm font-extrabold text-stone-900 truncate">
                          {entry.title}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-[#E2CAA4] text-[10px] font-bold uppercase tracking-wide text-amber-900 shrink-0">
                          {entry.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-600 line-clamp-1 mt-0.5">
                        {entry.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className={`w-4 h-4 shrink-0 transition-transform ${isActive ? 'text-amber-900 translate-x-0.5' : 'text-stone-400'}`} aria-hidden="true" />
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2.5 bg-[#FBF2E3] border-t border-[#E2CAA4] flex items-center justify-between text-[11px] text-stone-600 font-medium">
          <span>
            {query.trim()
              ? `Showing ${results.length} matching result${results.length === 1 ? '' : 's'}`
              : `Popular picks · Type to search all ${QR_GENERATORS.length} tools`}
          </span>
          <span className="hidden sm:inline font-mono text-[10px]">↑↓ Navigate · Enter Open · Esc Close</span>
        </div>
      </div>
    </div>
  );
}
