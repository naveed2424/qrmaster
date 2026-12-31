import { useState, useEffect, useRef, useId, useDeferredValue } from 'react';
import {
  Download,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  Upload,
  X,
  Globe,
  ArrowRight,
} from 'lucide-react';
import { QRCustomization } from '../types/qr';
import {
  renderQRToCanvas,
  exportHighResCanvas,
  downloadCanvasAsSvg,
} from '../utils/qrCanvas';
import {
  evaluateQrScannability,
  validateAndReadLogoFile,
} from '../utils/qrSafety';
import {
  QR_STYLE_PRESETS,
  DEFAULT_SIMPLE_QR_SETTINGS,
  validateWebsiteLink,
  getPlainScannabilitySummary,
} from '../utils/qrPresets';
import { trackQrEvent } from '../utils/analytics';

interface InstantHeroQRProps {
  onOpenTool: (toolId: string, initialUrl?: string) => void;
  onBrowseAll: () => void;
}

type DownloadFormat = 'png' | 'svg' | 'jpg';

const FORMAT_OPTIONS: { id: DownloadFormat; title: string; subtitle: string }[] = [
  { id: 'png', title: 'PNG', subtitle: 'Best for everyday use' },
  { id: 'svg', title: 'SVG', subtitle: 'Best for printing and resizing' },
  { id: 'jpg', title: 'JPG', subtitle: 'Smaller file for quick sharing' },
];

const QUICK_FRAMES = [
  { id: 'none' as const, label: 'None', text: 'SCAN ME' },
  { id: 'bottom-bar' as const, label: 'Scan Me', text: 'SCAN ME' },
  { id: 'polaroid' as const, label: 'Card', text: 'VISIT WEBSITE' },
  { id: 'minimal-tag' as const, label: 'Border', text: 'VIEW MENU' },
];

export default function InstantHeroQR({ onOpenTool, onBrowseAll }: InstantHeroQRProps) {
  const inputId = useId();
  const fgColorId = useId();
  const bgColorId = useId();
  const frameTextId = useId();
  const logoFileRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [rawUrl, setRawUrl] = useState('');
  const [settings, setSettings] = useState<QRCustomization>(DEFAULT_SIMPLE_QR_SETTINGS);
  const [activePresetId, setActivePresetId] = useState<string>('classic');
  const [showCustomize, setShowCustomize] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState<DownloadFormat>('png');
  const [logoError, setLogoError] = useState<string | null>(null);
  const [downloadDone, setDownloadDone] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const validation = validateWebsiteLink(rawUrl);
  const effectivePayload = validation.valid
    ? validation.normalized
    : 'https://2qrcode.com';
  const showInlineError = hasInteracted && rawUrl.trim().length > 0 && !validation.valid;

  const deferredPayload = useDeferredValue(effectivePayload);
  const deferredSettings = useDeferredValue(settings);

  const scannability = evaluateQrScannability(settings);
  const scanSummary = getPlainScannabilitySummary(scannability);

  useEffect(() => {
    let cancelled = false;
    const rafId = requestAnimationFrame(() => {
      if (cancelled || !canvasRef.current) return;
      void renderQRToCanvas(canvasRef.current, deferredPayload, deferredSettings, false);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [deferredPayload, deferredSettings]);

  const updateSettings = (patch: Partial<QRCustomization>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const applyPreset = (presetId: string) => {
    const preset = QR_STYLE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(presetId);
    updateSettings(preset.patch);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setLogoError(null);
    const result = await validateAndReadLogoFile(file);
    if (!result.ok) {
      setLogoError(result.error);
      return;
    }
    updateSettings({
      customLogoUrl: result.dataUrl,
      logoPreset: null,
      errorCorrection: 'H',
    });
  };

  const handleDownload = async (format: DownloadFormat = downloadFormat) => {
    const safeUrl = validation.valid ? validation.normalized : 'https://2qrcode.com';
    const filename = `2qrcode-${Date.now()}.${format}`;
    if (format === 'svg') {
      await downloadCanvasAsSvg(safeUrl, settings, filename);
    } else {
      await exportHighResCanvas(safeUrl, settings, format, filename);
    }
    trackQrEvent('qr_downloaded', { tool_id: 'hero-instant-url', format });
    setDownloadDone(true);
    window.setTimeout(() => setDownloadDone(false), 2200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasInteracted(true);
    if (rawUrl.trim().length > 0 && !validation.valid) return;
    void handleDownload(downloadFormat);
  };

  return (
    <div className="max-w-4xl mx-auto bg-[#FFFDF9]/98 border border-[#DFC7A0] rounded-3xl shadow-[0_18px_46px_-14px_rgba(120,82,25,0.20)] p-5 sm:p-8 text-left space-y-6">
      {/* Level 1: Simple input + live preview */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
        <form onSubmit={handleSubmit} className="md:col-span-7 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor={inputId}
              className="block text-base sm:text-lg font-extrabold text-stone-900"
            >
              What should your QR code open?
            </label>
            <p className="text-xs sm:text-sm text-stone-600">
              Paste a website link below. Your QR code updates right away.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2.5 px-3.5 bg-white rounded-xl border border-[#D4B483] focus-within:border-amber-700 focus-within:ring-2 focus-within:ring-amber-600/25 transition-all">
              <Globe className="w-4.5 h-4.5 text-amber-800 shrink-0" aria-hidden="true" />
              <input
                id={inputId}
                type="text"
                inputMode="url"
                autoComplete="url"
                value={rawUrl}
                onChange={(e) => {
                  setRawUrl(e.target.value);
                  if (!hasInteracted) setHasInteracted(true);
                }}
                placeholder="https://example.com"
                aria-invalid={showInlineError}
                aria-describedby={showInlineError ? `${inputId}-error` : undefined}
                className="w-full py-3.5 text-sm sm:text-base font-medium bg-transparent text-stone-900 placeholder:text-stone-600 focus:outline-hidden"
              />
              {rawUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setRawUrl('');
                    setHasInteracted(false);
                  }}
                  aria-label="Clear website link"
                  className="p-2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-stone-700 hover:text-stone-950 hover:bg-stone-100 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
            {showInlineError && (
              <p
                id={`${inputId}-error`}
                role="alert"
                className="text-xs font-semibold text-rose-800 flex items-center gap-1.5"
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{validation.message}</span>
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-3.5 min-h-[48px] bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-stone-950 border border-amber-700/25 font-extrabold rounded-xl text-sm inline-flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(180,120,18,0.24)] cursor-pointer transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {downloadDone
                  ? 'Downloaded!'
                  : `Download ${downloadFormat.toUpperCase()}`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowCustomize((prev) => !prev)}
              aria-expanded={showCustomize}
              className="w-full sm:w-auto px-4 py-3.5 min-h-[48px] bg-[#FBF2E3] hover:bg-[#F4E3C8] border border-[#DFC7A0] text-stone-900 font-bold rounded-xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
            >
              <SlidersHorizontal className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />
              <span>Customize</span>
              {showCustomize ? (
                <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-stone-600">
            <button
              type="button"
              onClick={onBrowseAll}
              className="min-h-[36px] py-1.5 font-semibold text-amber-900 hover:text-amber-950 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Need Wi-Fi, contact card, menu, or PDF?</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </form>

        {/* Live QR preview column */}
        <div className="md:col-span-5 flex flex-col items-center gap-3">
          <div className="p-4 bg-white rounded-2xl border border-[#DFC7A0] shadow-[0_10px_28px_-10px_rgba(120,82,25,0.18)] flex items-center justify-center w-full max-w-[236px]">
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={`Live QR code preview for ${effectivePayload}`}
              className="w-full h-auto aspect-auto object-contain"
            />
          </div>

          <p className="text-xs text-stone-600 font-medium text-center">
            {rawUrl.trim() && validation.valid
              ? 'Ready to download'
              : 'Sample preview — type your link to update'}
          </p>

          {/* Plain-English scanability indicator with icon + text (not color alone) */}
          <div
            className={`w-full max-w-[236px] px-3 py-2 rounded-xl border text-xs flex items-start gap-2 ${
              scannability.status === 'optimal'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-amber-50 border-amber-400 text-amber-950'
            }`}
          >
            {scannability.status === 'optimal' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div className="leading-snug">
              <div className="font-bold">{scanSummary.headline}</div>
              {scannability.status !== 'optimal' && (
                <div className="text-[11px] mt-0.5">{scanSummary.detail}</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Level 2: Optional Customize controls */}
      {showCustomize && (
        <div className="pt-6 border-t border-[#E6D0AC] space-y-6">
          {/* One-click Style Presets */}
          <div className="space-y-2.5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
              Style presets
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
              {QR_STYLE_PRESETS.map((preset) => {
                const isSelected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    aria-pressed={isSelected}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-800 ${
                      isSelected
                        ? 'border-amber-700 bg-amber-100/90 text-stone-950 shadow-xs'
                        : 'border-[#E2CAA4] bg-[#FBF2E3] hover:border-amber-700/50 text-stone-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0 border border-stone-900/20"
                        style={{ backgroundColor: preset.swatch }}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-bold truncate">{preset.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Colors, Logo & Frame */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Colors */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-stone-800">Colors</div>
              <div className="flex items-center gap-3">
                <label
                  htmlFor={fgColorId}
                  className="flex-1 flex items-center gap-2 px-3 py-2 bg-[#FBF2E3] border border-[#E2CAA4] rounded-xl text-xs font-semibold text-stone-800 cursor-pointer"
                >
                  <input
                    id={fgColorId}
                    type="color"
                    value={settings.fgColor}
                    onChange={(e) =>
                      updateSettings({
                        fgColor: e.target.value,
                        useGradient: false,
                        eyeFrameColor: e.target.value,
                        eyeBallColor: e.target.value,
                      })
                    }
                    className="w-6 h-6 rounded border border-[#D4B483] cursor-pointer bg-transparent p-0"
                  />
                  <span>Code color</span>
                </label>

                <label
                  htmlFor={bgColorId}
                  className="flex-1 flex items-center gap-2 px-3 py-2 bg-[#FBF2E3] border border-[#E2CAA4] rounded-xl text-xs font-semibold text-stone-800 cursor-pointer"
                >
                  <input
                    id={bgColorId}
                    type="color"
                    value={settings.bgColor}
                    onChange={(e) => updateSettings({ bgColor: e.target.value })}
                    className="w-6 h-6 rounded border border-[#D4B483] cursor-pointer bg-transparent p-0"
                  />
                  <span>Background</span>
                </label>
              </div>
            </div>

            {/* Optional logo */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-stone-800">Center logo (optional)</div>
              <input
                ref={logoFileRef}
                type="file"
                aria-label="Upload a logo for your QR code"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => logoFileRef.current?.click()}
                  className="flex-1 px-3 py-2.5 bg-[#FBF2E3] hover:bg-[#F4E3C8] border border-[#E2CAA4] rounded-xl text-xs font-bold text-stone-900 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
                  <span>{settings.customLogoUrl ? 'Change logo' : 'Add logo'}</span>
                </button>
                {settings.customLogoUrl && (
                  <button
                    type="button"
                    onClick={() => updateSettings({ customLogoUrl: null, logoPreset: null })}
                    aria-label="Remove logo"
                    className="px-3 py-2.5 bg-white hover:bg-stone-100 border border-[#DFC7A0] rounded-xl text-xs font-bold text-stone-700 cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
              {logoError && (
                <p role="alert" className="text-[11px] font-semibold text-rose-800">
                  {logoError}
                </p>
              )}
            </div>

            {/* Simple frame */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-stone-800">Frame</div>
              <div className="grid grid-cols-4 gap-1.5">
                {QUICK_FRAMES.map((frame) => {
                  const active = settings.frameType === frame.id;
                  return (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() =>
                        updateSettings({
                          frameType: frame.id,
                          frameText: frame.text,
                        })
                      }
                      aria-pressed={active}
                      className={`py-2 px-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                        active
                          ? 'bg-amber-400 text-stone-950 border-amber-700/30'
                          : 'bg-[#FBF2E3] text-stone-700 border-[#E2CAA4] hover:border-amber-700/40'
                      }`}
                    >
                      {frame.label}
                    </button>
                  );
                })}
              </div>
              {settings.frameType !== 'none' && (
                <div>
                  <label htmlFor={frameTextId} className="sr-only">
                    Frame text
                  </label>
                  <input
                    id={frameTextId}
                    type="text"
                    maxLength={24}
                    value={settings.frameText}
                    onChange={(e) => updateSettings({ frameText: e.target.value })}
                    placeholder="SCAN ME"
                    className="w-full mt-1 px-3 py-1.5 text-xs font-bold uppercase tracking-wide rounded-lg border border-[#D4B483] bg-white text-stone-900"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Download format */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-stone-800">File format</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {FORMAT_OPTIONS.map((fmt) => {
                const active = downloadFormat === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setDownloadFormat(fmt.id)}
                    aria-pressed={active}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-100/90 border-amber-700 text-stone-950'
                        : 'bg-[#FBF2E3] border-[#E2CAA4] text-stone-800 hover:border-amber-700/40'
                    }`}
                  >
                    <div className="text-xs font-extrabold">{fmt.title}</div>
                    <div className="text-[11px] text-stone-600">{fmt.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Level 3: Expandable Advanced settings */}
          <div className="pt-2 border-t border-[#EBD9BA]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowAdvanced((prev) => !prev)}
                aria-expanded={showAdvanced}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-700 hover:text-amber-900 cursor-pointer py-1"
              >
                <span>Advanced settings</span>
                {showAdvanced ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  onOpenTool('url', validation.valid ? validation.normalized : undefined)
                }
                className="text-xs font-bold text-amber-900 hover:text-amber-950 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Open full design studio</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {showAdvanced && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-[#FBF2E3]/80 border border-[#E2CAA4]">
                {/* Scan reliability (Error correction) */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-stone-800">Scan reliability</div>
                  <p className="text-[11px] text-stone-600">
                    Higher levels help damaged codes or logos still scan.
                  </p>
                  <div className="grid grid-cols-4 gap-1.5 pt-1">
                    {([
                      { id: 'L', label: 'Low' },
                      { id: 'M', label: 'Std' },
                      { id: 'Q', label: 'Better' },
                      { id: 'H', label: 'High' },
                    ] as const).map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => updateSettings({ errorCorrection: lvl.id })}
                        aria-pressed={settings.errorCorrection === lvl.id}
                        className={`py-2 rounded-lg border text-[11px] font-bold cursor-pointer ${
                          settings.errorCorrection === lvl.id
                            ? 'bg-amber-400 text-stone-950 border-amber-700/30'
                            : 'bg-white text-stone-700 border-[#DFC7A0]'
                        }`}
                      >
                        {lvl.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Empty space around the code (Quiet zone) */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-stone-800">Empty space around the code</div>
                  <p className="text-[11px] text-stone-600">
                    A wider border helps phone cameras spot the code faster.
                  </p>
                  <div className="grid grid-cols-4 gap-1.5 pt-1">
                    {[
                      { value: 16, label: 'Small' },
                      { value: 24, label: 'Std' },
                      { value: 40, label: 'Wide' },
                      { value: 60, label: 'XL' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => updateSettings({ quietZone: opt.value })}
                        aria-pressed={(settings.quietZone ?? 24) === opt.value}
                        className={`py-2 rounded-lg border text-[11px] font-bold cursor-pointer ${
                          (settings.quietZone ?? 24) === opt.value
                            ? 'bg-amber-400 text-stone-950 border-amber-700/30'
                            : 'bg-white text-stone-700 border-[#DFC7A0]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Download resolution */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-stone-800">Download size</div>
                  <p className="text-[11px] text-stone-600">
                    For posters or signs, SVG stays sharp at any size.
                  </p>
                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    {[
                      { value: 512, label: '512 px' },
                      { value: 1024, label: '1024 px' },
                      { value: 2048, label: '2048 px' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => updateSettings({ size: opt.value })}
                        aria-pressed={settings.size === opt.value}
                        className={`py-2 rounded-lg border text-[11px] font-mono font-bold cursor-pointer ${
                          settings.size === opt.value
                            ? 'bg-amber-400 text-stone-950 border-amber-700/30'
                            : 'bg-white text-stone-700 border-[#DFC7A0]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
