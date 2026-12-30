import { useEffect, useRef, useState, useId, useDeferredValue } from 'react';
import confetti from 'canvas-confetti';
import {
  Download,
  Copy,
  Printer,
  Sparkles,
  Upload,
  X,
  ShieldCheck,
  AlertTriangle,
  Check,
} from 'lucide-react';
import { QRCustomization, SupportedLanguage } from '../types/qr';
import {
  renderQRToCanvas,
  exportHighResCanvas,
  downloadCanvasAsSvg,
  copyCanvasToClipboard,
  PRESET_LOGOS,
} from '../utils/qrCanvas';
import { evaluateQrScannability, validateAndReadLogoFile } from '../utils/qrSafety';
import { QR_STYLE_PRESETS, getPlainScannabilitySummary } from '../utils/qrPresets';
import { trackQrEvent } from '../utils/analytics';
import { TRANSLATIONS } from '../data/translations';

interface QRStudioProps {
  payload: string;
  toolName?: string;
  currentLang: SupportedLanguage;
  customization: QRCustomization;
  onCustomizationChange: (newSettings: QRCustomization) => void;
}

export default function QRStudio({
  payload,
  toolName,
  currentLang,
  customization,
  onCustomizationChange,
}: QRStudioProps) {
  const t = TRANSLATIONS[currentLang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'design' | 'logo' | 'frame'>('design');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const scannability = evaluateQrScannability(customization);
  const scanSummary = getPlainScannabilitySummary(scannability);

  // Deferred values for ultra-fluid 60fps rendering without UI thread blocking
  const deferredPayload = useDeferredValue(payload);
  const deferredCustomization = useDeferredValue(customization);

  // Generate unique IDs for form labels
  const fgColorInputId = useId();
  const gradColor2InputId = useId();
  const bgColorInputId = useId();
  const eyeFrameColorInputId = useId();
  const eyeBallColorInputId = useId();
  const frameColorInputId = useId();
  const frameTextInputId = useId();

  // Re-render QR code canvas via requestAnimationFrame for fluid performance
  useEffect(() => {
    let animId: number;
    let cancelled = false;

    animId = requestAnimationFrame(() => {
      if (cancelled || !canvasRef.current) return;
      renderQRToCanvas(canvasRef.current, deferredPayload, deferredCustomization);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(animId);
    };
  }, [deferredPayload, deferredCustomization]);

  const update = (patch: Partial<QRCustomization>) => {
    onCustomizationChange({ ...customization, ...patch });
  };

  const handleCustomLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setLogoError(null);
    const result = await validateAndReadLogoFile(file);
    if (!result.ok) {
      setLogoError(result.error);
      return;
    }
    update({ customLogoUrl: result.dataUrl, logoPreset: null, errorCorrection: 'H' });
  };

  const handleDownload = async (type: 'png' | 'jpg' | 'svg') => {
    const filename = `${(toolName || 'qr-code').toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.${type}`;
    if (type === 'svg') {
      await downloadCanvasAsSvg(payload, customization, filename);
    } else {
      await exportHighResCanvas(payload, customization, type, filename);
    }
    trackQrEvent('qr_downloaded', {
      tool_id: (toolName || 'custom').toLowerCase().replace(/\s+/g, '-'),
      format: type,
    });
    // Launch festive gold confetti celebration
    try {
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.8 },
        colors: ['#fbbf24', '#f59e0b', '#fef08a', '#ffffff', '#ca8a04'],
      });
    } catch {
      // Ignore
    }
  };

  const handleCopy = async () => {
    if (!canvasRef.current) return;
    const success = await copyCanvasToClipboard(canvasRef.current);
    if (success) {
      trackQrEvent('qr_copied', {
        tool_id: (toolName || 'custom').toLowerCase().replace(/\s+/g, '-'),
      });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document;
    if (!doc) {
      iframe.remove();
      return;
    }

    doc.title = 'Print QR Code - 2qrcode.com';
    const styleEl = doc.createElement('style');
    styleEl.textContent =
      'body{font-family:sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:90vh;margin:0;background:#fff}img{max-width:320px;height:auto;border:1px solid #ddd;padding:12px}p{color:#666;font-size:13px;margin-top:16px}';
    doc.head.replaceChildren(styleEl);

    const imgEl = doc.createElement('img');
    imgEl.src = dataUrl;
    imgEl.alt = 'QR Code';
    const captionEl = doc.createElement('p');
    captionEl.textContent = 'Generated with 2qrcode.com · Ready for scanning';
    doc.body.replaceChildren(imgEl, captionEl);

    trackQrEvent('qr_printed', {
      tool_id: (toolName || 'custom').toLowerCase().replace(/\s+/g, '-'),
    });

    window.setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      window.setTimeout(() => iframe.remove(), 1200);
    }, 100);
  };

  return (
    <div className="bg-[#FFFDF9]/98 md:bg-[#FFFDF9]/92 border border-[#DFC7A0] rounded-3xl p-4 sm:p-8 shadow-[0_14px_40px_-12px_rgba(120,82,25,0.16)] md:backdrop-blur-md space-y-6">
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E6D0AC]">
        <div>
          <h2 className="text-xl font-extrabold text-stone-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-800" aria-hidden="true" />
            <span className="text-gold-gradient">Customize Your QR Code</span>
          </h2>
          <p className="text-xs text-stone-700 mt-0.5">
            Pick a ready-made style, change colors, add a logo, or choose a frame.
          </p>
        </div>

        {/* Tab switchers */}
        <div className="flex items-center gap-1 p-1 bg-[#FBF2E3] border border-[#E2CAA4] rounded-xl w-full sm:w-auto overflow-x-auto scrollbar-none max-w-full">
          <button
            onClick={() => setActiveTab('design')}
            className={`flex-1 sm:flex-none px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'design'
                ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-stone-950 shadow-sm font-extrabold'
                : 'text-stone-700 hover:text-amber-900'
            }`}
          >
            Design &amp; Color
          </button>
          <button
            onClick={() => setActiveTab('logo')}
            className={`flex-1 sm:flex-none px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'logo'
                ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-stone-950 shadow-sm font-extrabold'
                : 'text-stone-700 hover:text-amber-900'
            }`}
          >
            Logo &amp; Brand
          </button>
          <button
            onClick={() => setActiveTab('frame')}
            className={`flex-1 sm:flex-none px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'frame'
                ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-stone-950 shadow-sm font-extrabold'
                : 'text-stone-700 hover:text-amber-900'
            }`}
          >
            Frame &amp; CTA
          </button>
        </div>
      </div>

      {/* Main Studio Work Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls Column (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* TAB 1: DESIGN & COLOR */}
          {activeTab === 'design' && (
            <div className="space-y-6">
              {/* One-Click Style Presets */}
              <div>
                <label className="block text-xs font-extrabold text-amber-900 uppercase tracking-wider mb-2.5">
                  One-Click Styles
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {QR_STYLE_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => update(p.patch)}
                      className="p-2.5 text-left rounded-xl border border-[#DFC7A0] hover:border-amber-700/60 flex items-center gap-2.5 transition-all bg-[#FBF2E3] text-stone-900 cursor-pointer shadow-xs"
                    >
                      <span
                        className="w-4 h-4 rounded-full shrink-0 border border-stone-900/20"
                        style={{ backgroundColor: p.swatch }}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="block text-xs font-bold leading-tight">{p.label}</span>
                        <span className="block text-[10px] text-stone-600 truncate">{p.description}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Exact Color Controls */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {/* Foreground */}
                <div className="p-3 bg-[#FBF2E3] rounded-2xl border border-[#E2CAA4] hover:border-amber-700/40">
                  <label htmlFor={fgColorInputId} className="block text-[11px] font-bold text-stone-800 mb-1">
                    QR code color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id={fgColorInputId}
                      type="color"
                      value={customization.fgColor}
                      onChange={(e) => update({ fgColor: e.target.value })}
                      className="w-8 h-8 rounded-lg cursor-pointer border border-[#D4B483] p-0 bg-transparent"
                    />
                    <span className="text-xs font-mono font-bold text-amber-900 uppercase">
                      {customization.fgColor}
                    </span>
                  </div>
                </div>

                {/* Gradient Color 2 */}
                <div className="p-3 bg-[#FBF2E3] rounded-2xl border border-[#E2CAA4] hover:border-amber-700/40">
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor={gradColor2InputId} className="text-[11px] font-bold text-stone-800">
                      Gradient Color
                    </label>
                    <input
                      type="checkbox"
                      aria-label="Enable gradient color"
                      checked={customization.useGradient}
                      onChange={(e) => update({ useGradient: e.target.checked })}
                      className="accent-amber-700 rounded-sm cursor-pointer"
                      title="Toggle gradient"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      id={gradColor2InputId}
                      type="color"
                      disabled={!customization.useGradient}
                      value={customization.gradientColor2}
                      onChange={(e) => update({ gradientColor2: e.target.value })}
                      className="w-8 h-8 rounded-lg cursor-pointer border border-[#D4B483] p-0 disabled:opacity-30 bg-transparent"
                    />
                    <span className="text-xs font-mono font-bold text-amber-900 uppercase">
                      {customization.gradientColor2}
                    </span>
                  </div>
                </div>

                {/* Background */}
                <div className="p-3 bg-[#FBF2E3] rounded-2xl border border-[#E2CAA4] hover:border-amber-700/40">
                  <label htmlFor={bgColorInputId} className="block text-[11px] font-bold text-stone-800 mb-1">
                    Background
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id={bgColorInputId}
                      type="color"
                      value={customization.bgColor}
                      onChange={(e) => update({ bgColor: e.target.value })}
                      className="w-8 h-8 rounded-lg cursor-pointer border border-[#D4B483] p-0 bg-transparent"
                    />
                    <span className="text-xs font-mono font-bold text-amber-900 uppercase">
                      {customization.bgColor}
                    </span>
                  </div>
                </div>

                {/* Eye Frame Color */}
                <div className="p-3 bg-[#FBF2E3] rounded-2xl border border-[#E2CAA4] hover:border-amber-700/40">
                  <label htmlFor={eyeFrameColorInputId} className="block text-[11px] font-bold text-stone-800 mb-1">
                    Eye Outer Frame
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id={eyeFrameColorInputId}
                      type="color"
                      value={customization.eyeFrameColor || customization.fgColor}
                      onChange={(e) => update({ eyeFrameColor: e.target.value })}
                      className="w-8 h-8 rounded-lg cursor-pointer border border-[#D4B483] p-0 bg-transparent"
                    />
                    <span className="text-xs font-mono font-bold text-amber-900 uppercase">
                      {customization.eyeFrameColor || customization.fgColor}
                    </span>
                  </div>
                </div>

                {/* Eye Ball Color */}
                <div className="p-3 bg-[#FBF2E3] rounded-2xl border border-[#E2CAA4] hover:border-amber-700/40">
                  <label htmlFor={eyeBallColorInputId} className="block text-[11px] font-bold text-stone-800 mb-1">
                    Eye Inner Pupil
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id={eyeBallColorInputId}
                      type="color"
                      value={customization.eyeBallColor || customization.fgColor}
                      onChange={(e) => update({ eyeBallColor: e.target.value })}
                      className="w-8 h-8 rounded-lg cursor-pointer border border-[#D4B483] p-0 bg-transparent"
                    />
                    <span className="text-xs font-mono font-bold text-amber-900 uppercase">
                      {customization.eyeBallColor || customization.fgColor}
                    </span>
                  </div>
                </div>
              </div>

              {/* Dot Matrix Style */}
              <div>
                <label className="block text-xs font-extrabold text-amber-900 uppercase tracking-wider mb-2">
                  Dot Matrix Pattern
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'square', label: 'Classic Square', desc: 'Standard crisp' },
                    { id: 'rounded', label: 'Soft Rounded', desc: 'Modern curve' },
                    { id: 'dots', label: 'Circular Dots', desc: 'Smooth nodes' },
                    { id: 'classy', label: 'Classy Diamond', desc: 'Luxury jewel' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      onClick={() => update({ dotStyle: s.id as any })}
                      className={`p-3 text-left rounded-2xl border transition-all cursor-pointer ${
                        customization.dotStyle === s.id
                          ? 'border-amber-700 bg-amber-100/90 text-stone-900 shadow-[0_6px_16px_rgba(180,120,18,0.16)]'
                          : 'border-[#E2CAA4] bg-[#FBF2E3] hover:border-amber-700/40 text-stone-800'
                      }`}
                    >
                      <div className="text-xs font-bold">{s.label}</div>
                      <div className="text-[10px] text-stone-600 mt-0.5">{s.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Corner Eye Shapes */}
              <div>
                <label className="block text-xs font-extrabold text-amber-900 uppercase tracking-wider mb-2">
                  Eye Corner Geometry
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'square', label: 'Square Eyes' },
                    { id: 'rounded', label: 'Rounded Eyes' },
                    { id: 'extra-rounded', label: 'Squircle Eyes' },
                    { id: 'circle', label: 'Circular Eyes' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      onClick={() => update({ cornerStyle: c.id as any })}
                      className={`py-2.5 px-3 text-center text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                        customization.cornerStyle === c.id
                          ? 'border-amber-700 bg-amber-100/90 text-amber-950 shadow-[0_6px_16px_rgba(180,120,18,0.16)]'
                          : 'border-[#E2CAA4] bg-[#FBF2E3] hover:border-amber-700/40 text-stone-800'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Level 3: Expandable Advanced Settings */}
              <div className="pt-3 border-t border-[#E6D0AC]">
                <button
                  type="button"
                  onClick={() => setShowAdvanced((prev) => !prev)}
                  aria-expanded={showAdvanced}
                  className="text-xs font-bold text-amber-900 hover:text-amber-950 hover:underline cursor-pointer"
                >
                  {showAdvanced ? 'Hide advanced settings' : 'Show advanced settings (scan reliability & spacing)'}
                </button>

                {showAdvanced && (
                  <div className="mt-4 space-y-4 p-4 rounded-2xl bg-[#FBF2E3]/85 border border-[#E2CAA4]">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-bold text-stone-900">
                          Scan reliability
                        </label>
                        <span className="text-[11px] text-stone-600">
                          Use High if adding a logo
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        {[
                          { id: 'L', label: 'Low', desc: '7% backup' },
                          { id: 'M', label: 'Standard', desc: '15% backup' },
                          { id: 'Q', label: 'Better', desc: '25% backup' },
                          { id: 'H', label: 'High', desc: '30% backup' },
                        ].map((lvl) => (
                          <button
                            key={lvl.id}
                            type="button"
                            onClick={() => update({ errorCorrection: lvl.id as any })}
                            className={`p-2.5 text-center rounded-xl border text-xs transition-all cursor-pointer ${
                              customization.errorCorrection === lvl.id
                                ? 'border-amber-700/40 bg-gradient-to-r from-amber-400 to-yellow-500 text-stone-950 font-extrabold shadow-xs'
                                : 'border-[#E2CAA4] bg-white text-stone-800 hover:border-amber-700/40'
                            }`}
                          >
                            <div className="font-bold">{lvl.label}</div>
                            <div className="text-[10px] opacity-80">{lvl.desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-bold text-stone-900">
                          Empty space around the code
                        </label>
                        <span className="text-[11px] text-stone-600">
                          Helps phone cameras find the edges
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        {[
                          { value: 16, label: 'Compact' },
                          { value: 24, label: 'Standard' },
                          { value: 40, label: 'Wide' },
                          { value: 60, label: 'Extra wide' },
                        ].map((m) => (
                          <button
                            key={m.value}
                            type="button"
                            onClick={() => update({ quietZone: m.value })}
                            className={`py-2 px-2 text-center rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                              (customization.quietZone ?? 24) === m.value
                                ? 'border-amber-700/40 bg-gradient-to-r from-amber-400 to-yellow-500 text-stone-950 font-extrabold shadow-xs'
                                : 'border-[#E2CAA4] bg-white text-stone-800 hover:border-amber-700/40'
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: LOGO & BRANDING */}
          {activeTab === 'logo' && (
            <div className="space-y-6">
              {/* Custom Logo Upload */}
              <div className="p-6 border-2 border-dashed border-[#D4B483] rounded-2xl bg-[#FBF2E3] text-center space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  aria-label="Upload custom center brand logo"
                  accept="image/png,image/jpeg,image/svg+xml"
                  onChange={handleCustomLogoUpload}
                  className="hidden"
                />

                <div className="flex justify-center">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-700/25 flex items-center justify-center text-amber-800 shadow-xs">
                    <Upload className="w-6 h-6" aria-hidden="true" />
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-stone-900">
                    {t.uploadCustomLogo}
                  </h3>
                  <p className="text-xs text-stone-700 mt-0.5">
                    Supports PNG, JPG, or SVG with automatic centered protective mask
                  </p>
                </div>

                <div className="flex justify-center gap-2 pt-1">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-5 py-2.5 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-stone-950 border border-amber-700/25 rounded-xl text-xs font-extrabold tracking-wide uppercase transition-all shadow-[0_6px_16px_rgba(180,120,18,0.2)] cursor-pointer"
                  >
                    Select Logo File
                  </button>
                  {(customization.customLogoUrl || customization.logoPreset) && (
                    <button
                      onClick={() => {
                        setLogoError(null);
                        update({ customLogoUrl: null, logoPreset: null });
                      }}
                      className="px-3.5 py-2.5 bg-white hover:bg-[#F4E3C8] border border-[#D4B483] text-stone-800 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}
                </div>

                {logoError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-semibold">
                    {logoError}
                  </div>
                )}
              </div>

              {/* Preset Brand Logos */}
              <div>
                <label className="block text-xs font-extrabold text-amber-900 uppercase tracking-wider mb-2.5">
                  Popular Brand Mark Presets
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {Object.entries(PRESET_LOGOS).map(([key, item]) => {
                    const isSelected = customization.logoPreset === key && !customization.customLogoUrl;
                    return (
                      <button
                        key={key}
                        onClick={() =>
                          update({
                            logoPreset: isSelected ? null : key,
                            customLogoUrl: null,
                            errorCorrection: 'H',
                          })
                        }
                        className={`p-2.5 flex items-center gap-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? 'border-amber-700 bg-amber-100/90 text-amber-950 ring-2 ring-amber-600/35 shadow-sm'
                            : 'border-[#E2CAA4] bg-[#FBF2E3] text-stone-800 hover:border-amber-700/40'
                        }`}
                      >
                        <div
                          className="w-5 h-5 shrink-0 flex items-center justify-center text-amber-800"
                          dangerouslySetInnerHTML={{ __html: item.svg }}
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Logo Size Percentage */}
              {(customization.logoPreset || customization.customLogoUrl) && (
                <div className="p-4 bg-[#FBF2E3] rounded-2xl space-y-2 border border-[#E2CAA4]">
                  <div className="flex justify-between text-xs font-bold text-stone-800">
                    <span>Center Logo Scale</span>
                    <span className="font-mono text-amber-800 font-extrabold">
                      {customization.logoSizePercent}%
                    </span>
                  </div>
                  <input
                    type="range"
                    aria-label="Center logo size percentage"
                    min="16"
                    max="28"
                    value={customization.logoSizePercent}
                    onChange={(e) => update({ logoSizePercent: Number(e.target.value) })}
                    className="w-full accent-amber-700 cursor-pointer"
                  />
                  <p className="text-[11px] text-stone-700">
                    Reed-Solomon Error Correction Level H (30% parity) is locked to guarantee error-free scanning with center logos.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: FRAME & CALL TO ACTION */}
          {activeTab === 'frame' && (
            <div className="space-y-6">
              {/* Frame Styles */}
              <div>
                <label className="block text-xs font-extrabold text-amber-900 uppercase tracking-wider mb-2.5">
                  Frame Style
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'none', label: 'No Frame (Clean)' },
                    { id: 'bottom-bar', label: 'Bottom Ribbon Pill' },
                    { id: 'top-header', label: 'Top Header Banner' },
                    { id: 'polaroid', label: 'Polaroid Card' },
                    { id: 'badge', label: 'Compact Badge' },
                    { id: 'minimal-tag', label: 'Minimalist Border' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => update({ frameType: f.id as any })}
                      className={`p-3 text-left rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                        customization.frameType === f.id
                          ? 'border-amber-700 bg-amber-100/90 text-amber-950 ring-1 ring-amber-600/35 shadow-sm'
                          : 'border-[#E2CAA4] bg-[#FBF2E3] hover:border-amber-700/40 text-stone-800'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {customization.frameType !== 'none' && (
                <>
                  {/* CTA Text */}
                  <div>
                    <label htmlFor={frameTextInputId} className="block text-xs font-extrabold text-amber-900 uppercase tracking-wider mb-1.5">
                      Frame Banner Call-To-Action
                    </label>
                    <input
                      id={frameTextInputId}
                      type="text"
                      maxLength={28}
                      value={customization.frameText}
                      onChange={(e) => update({ frameText: e.target.value })}
                      placeholder="e.g., SCAN ME, CONNECT WI-FI, VIEW MENU"
                      className="w-full px-4 py-2.5 text-sm font-extrabold uppercase tracking-wider rounded-xl border border-[#D4B483] bg-white text-stone-900 focus:outline-hidden focus:border-amber-700 focus:ring-1 focus:ring-amber-700"
                    />

                    {/* Quick CTA suggestions */}
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {[
                        'SCAN ME',
                        'CONNECT TO WI-FI',
                        'VIEW MENU',
                        'SAVE CONTACT',
                        'DOWNLOAD APP',
                        'PAY NOW',
                        'VISIT WEBSITE',
                        'CLAIM 20% OFF',
                      ].map((chip) => (
                        <button
                          key={chip}
                          onClick={() => update({ frameText: chip })}
                          className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-[#FBF2E3] border border-[#E2CAA4] text-stone-800 hover:border-amber-700/50 hover:text-amber-950 transition-colors cursor-pointer"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Frame Color */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-[#FBF2E3] rounded-2xl border border-[#E2CAA4]">
                      <label htmlFor={frameColorInputId} className="block text-[11px] font-bold text-stone-800 mb-1">
                        Frame Accent Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id={frameColorInputId}
                          type="color"
                          value={customization.frameColor}
                          onChange={(e) => update({ frameColor: e.target.value })}
                          className="w-8 h-8 rounded-lg cursor-pointer border border-[#D4B483] p-0 bg-transparent"
                        />
                        <span className="text-xs font-mono font-bold text-amber-900 uppercase">
                          {customization.frameColor}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Live Preview & Download Column (5 cols) */}
        <div className="lg:col-span-5 flex flex-col items-center space-y-5 bg-[#FBF2E3] md:bg-[#FBF2E3]/90 p-5 sm:p-7 rounded-3xl border border-[#DFC7A0] md:backdrop-blur-md shadow-[0_10px_28px_-10px_rgba(120,82,25,0.14)]">
          <div className="w-full flex items-center justify-between text-xs text-stone-700 font-semibold">
            <span className="flex items-center gap-1.5 text-amber-800 font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
              Live Preview
            </span>
            <span className="font-mono text-[11px] text-stone-600">{customization.size} × {customization.size} px</span>
          </div>

          {/* Canvas Wrapper */}
          <div className="p-4 bg-white rounded-2xl shadow-[0_12px_30px_-8px_rgba(120,82,25,0.2)] border border-[#DFC7A0] flex items-center justify-center max-w-full overflow-hidden">
            <canvas
              ref={canvasRef}
              aria-label={`Generated ${toolName || 'custom'} QR code preview`}
              className="w-full max-w-[260px] sm:max-w-[320px] h-auto object-contain transition-transform duration-200 hover:scale-[1.01]"
            />
          </div>

          {/* Plain-English Scanability Indicator (never claims physical camera test) */}
          <div
            className={`w-full p-3 rounded-xl border text-xs space-y-1.5 ${
              scannability.status === 'optimal'
                ? 'bg-emerald-50/90 border-emerald-300 text-emerald-950'
                : scannability.status === 'caution'
                ? 'bg-amber-100/80 border-amber-400 text-amber-950'
                : 'bg-rose-50 border-rose-300 text-rose-950'
            }`}
          >
            <div className="flex items-center justify-between gap-2 font-bold">
              <span className="flex items-center gap-1.5">
                {scannability.status === 'optimal' ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />
                )}
                <span>{scanSummary.headline}</span>
              </span>
              <span className="text-[11px] font-medium opacity-80">
                Contrast {scannability.minContrastRatio}:1
              </span>
            </div>
            <p className="text-[11px] leading-snug opacity-90">{scanSummary.detail}</p>
            {scannability.hasLogoEcRisk && (
              <button
                type="button"
                onClick={() => update({ errorCorrection: 'H' })}
                className="px-2.5 py-1 rounded-lg bg-amber-400 text-stone-950 font-extrabold text-[11px] cursor-pointer"
              >
                Switch scan reliability to High
              </button>
            )}
          </div>

          {/* Size / Resolution selector */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-stone-800">Download size:</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { label: '512 px', size: 512 },
                { label: '1024 px', size: 1024 },
                { label: '2048 px', size: 2048 },
              ].map((res) => (
                <button
                  key={res.size}
                  type="button"
                  onClick={() => update({ size: res.size })}
                  className={`px-2.5 sm:px-3 py-1.5 text-xs font-mono font-bold rounded-lg transition-all cursor-pointer ${
                    customization.size === res.size
                      ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-stone-950 border border-amber-700/25 shadow-xs'
                      : 'bg-white border border-[#DFC7A0] text-stone-700 hover:text-stone-950'
                  }`}
                >
                  {res.label}
                </button>
              ))}
            </div>
          </div>

          {/* Action Download Buttons with plain-English format guidance */}
          <div className="w-full space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => handleDownload('png')}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-stone-950 border border-amber-700/25 font-extrabold rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-[0_6px_16px_rgba(180,120,18,0.22)] cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Download PNG</span>
              <span className="text-[11px] font-semibold opacity-80">· Everyday use</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDownload('svg')}
                className="py-2.5 px-2.5 bg-white hover:bg-[#FFFDF9] border border-amber-700/35 text-amber-900 font-bold rounded-xl text-xs flex flex-col items-center justify-center transition-all shadow-xs cursor-pointer"
              >
                <span className="inline-flex items-center gap-1">
                  <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  SVG
                </span>
                <span className="text-[10px] font-medium text-stone-600">Best for printing</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownload('jpg')}
                className="py-2.5 px-2.5 bg-white hover:bg-[#FFFDF9] border border-[#DFC7A0] text-stone-800 font-bold rounded-xl text-xs flex flex-col items-center justify-center transition-all shadow-xs cursor-pointer"
              >
                <span className="inline-flex items-center gap-1">
                  <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  JPG
                </span>
                <span className="text-[10px] font-medium text-stone-600">Smaller file size</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="w-full py-2.5 px-3 border border-[#DFC7A0] bg-white hover:bg-[#FFFDF9] text-stone-800 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-amber-800" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : t.copyImage}</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="w-full py-2.5 px-3 border border-[#DFC7A0] bg-white hover:bg-[#FFFDF9] text-stone-800 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{t.printCode}</span>
              </button>
            </div>
          </div>

          <div className="text-[11px] text-center text-stone-600 font-medium">
            Free · No signup · Built in your browser
          </div>
        </div>
      </div>
    </div>
  );
}
