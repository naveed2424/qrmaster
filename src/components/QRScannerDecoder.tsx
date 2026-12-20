import { useState, useRef, useEffect } from 'react';
import {
  ScanLine,
  Upload,
  Camera,
  CameraOff,
  ShieldCheck,
  ShieldAlert,
  Copy,
  Check,
  ExternalLink,
  Calendar,
  Wifi,
  Contact,
  Eye,
  EyeOff,
  RefreshCw,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import {
  decodeQrFromFile,
  decodeQrFromImageData,
  parseDecodedPayload,
  DecodedQrResult,
} from '../utils/qrDecoder';
import { trackQrEvent } from '../utils/analytics';
import WorkspaceToolDetails from './WorkspaceToolDetails';

interface QRScannerDecoderProps {
  onSelectTool: (toolId: string) => void;
}

const SAMPLE_QR_PAYLOADS: { label: string; payload: string }[] = [
  {
    label: 'Sample iCalendar Event',
    payload: [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      'SUMMARY:2QRCode Launch & Print Lab Q&A',
      'DTSTART:20261220T150000Z',
      'DTEND:20261220T160000Z',
      'LOCATION:Virtual Briefing Room',
      'DESCRIPTION:Live demonstration of permanent ISO/IEC 18004 static QR workflows.',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n'),
  },
  {
    label: 'Sample Guest Wi-Fi',
    payload: 'WIFI:T:WPA;S:CafeChampagne_5G;P:Espresso2026;H:false;;',
  },
  {
    label: 'Sample vCard 3.0',
    payload: [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'FN:Naveed Afzal',
      'ORG:2qrcode.com',
      'TITLE:Founder & QR Systems Architect',
      'EMAIL:contact@2qrcode.com',
      'URL:https://2qrcode.com/',
      'END:VCARD',
    ].join('\r\n'),
  },
];

export default function QRScannerDecoder({ onSelectTool }: QRScannerDecoderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const scanCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const [mode, setMode] = useState<'image' | 'camera'>('image');
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDecoding, setIsDecoding] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [decodedResult, setDecodedResult] = useState<DecodedQrResult | null>(null);
  const [copiedRaw, setCopiedRaw] = useState(false);
  const [showSensitive, setShowSensitive] = useState(false);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    trackQrEvent('scanner_opened');
    return () => {
      stopCamera();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const applyDecodedString = (rawText: string, source: string) => {
    const parsed = parseDecodedPayload(rawText);
    setDecodedResult(parsed);
    setShowSensitive(false);
    setErrorMsg(null);
    trackQrEvent('qr_decoded', {
      decoded_type: parsed.type,
      source,
    });
  };

  const handleImageFile = async (file: File) => {
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('Image exceeds 15 MB limit. Please choose a smaller screenshot or photo.');
      return;
    }

    stopCamera();
    setErrorMsg(null);
    setIsDecoding(true);

    const objUrl = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return objUrl;
    });

    try {
      const raw = await decodeQrFromFile(file);
      if (!raw) {
        setDecodedResult(null);
        setErrorMsg(
          'No valid QR code found in this image. Ensure the 3 corner finder squares and 4-module Quiet Zone are sharp and well-lit.'
        );
      } else {
        applyDecodedString(raw, 'image_upload');
      }
    } catch {
      setDecodedResult(null);
      setErrorMsg('Could not read this image file. Upload a PNG, JPG, WebP, or SVG QR code.');
    } finally {
      setIsDecoding(false);
    }
  };

  const handlePasteEvent = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith('image/')) {
        const blob = items[i].getAsFile();
        if (blob) {
          e.preventDefault();
          void handleImageFile(blob);
          return;
        }
      }
    }
  };

  const startCamera = async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Webcam scanning is unavailable in this browser or context. Use Image Upload instead.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);

      window.setTimeout(() => {
        if (!videoRef.current) return;
        videoRef.current.srcObject = stream;
        void videoRef.current.play();

        const tick = () => {
          if (!videoRef.current || !scanCanvasRef.current || !streamRef.current) return;
          const video = videoRef.current;
          if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
            const canvas = scanCanvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const raw = decodeQrFromImageData(imgData);
              if (raw) {
                applyDecodedString(raw, 'webcam');
                stopCamera();
                return;
              }
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      }, 60);
    } catch {
      stopCamera();
      setErrorMsg('Camera permission was denied or no webcam was found. Upload or paste a QR image instead.');
    }
  };

  const handleCopyRaw = async () => {
    if (!decodedResult) return;
    try {
      await navigator.clipboard.writeText(decodedResult.rawText);
      setCopiedRaw(true);
      window.setTimeout(() => setCopiedRaw(false), 2000);
    } catch {
      // Clipboard blocked in restricted frames
    }
  };

  const handleDownloadIcs = () => {
    if (!decodedResult?.icalEvent) return;
    const blob = new Blob([decodedResult.icalEvent.rawIcs], {
      type: 'text/calendar;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${decodedResult.icalEvent.summary.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'event'}.ics`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadVcf = () => {
    if (!decodedResult?.rawVcard) return;
    const blob = new Blob([decodedResult.rawVcard], {
      type: 'text/vcard;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'decoded-contact.vcf';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div onPaste={handlePasteEvent} className="max-w-6xl mx-auto py-8 sm:py-12 px-4 space-y-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E6D0AC]">
        <div className="space-y-2.5 max-w-3xl">
          <div className="text-xs font-semibold text-amber-800 tracking-wide">
            2qrcode.com · Client-Side Privacy Inspector &amp; iCalendar Decoder
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-stone-900 leading-tight">
            QR Code <span className="text-gold-gradient">Scanner &amp; Decoder</span>
          </h1>
          <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
            Scan any QR image or live camera frame locally in browser memory. Inspect URLs for quishing red flags, extract Wi-Fi passwords, decode vCard contacts, and parse <strong>iCalendar (BEGIN:VCALENDAR)</strong> event QR codes into downloadable <code className="font-mono text-amber-900">.ics</code> invites with zero server uploads.
          </p>
        </div>

        <div className="p-4 bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-2xl shadow-xs flex items-center gap-3 shrink-0">
          <ShieldCheck className="w-7 h-7 text-emerald-700 shrink-0" aria-hidden="true" />
          <div>
            <div className="font-mono text-sm font-extrabold text-stone-900">100% Client-Side</div>
            <div className="text-[11px] text-stone-600 font-medium">
              Zero Auto-Redirect · Zero Image Upload
            </div>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Input Capture (Upload / Paste / Camera) */}
        <div className="lg:col-span-6 p-6 bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl shadow-[0_12px_36px_-12px_rgba(120,82,25,0.14)] space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-extrabold text-stone-900 flex items-center gap-2">
              <ScanLine className="w-4 h-4 text-amber-800" aria-hidden="true" />
              <span>Select Capture Source</span>
            </h2>

            <div className="flex items-center gap-1 p-1 bg-[#FBF2E3] border border-[#E2CAA4] rounded-xl">
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setMode('image');
                }}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
                  mode === 'image'
                    ? 'bg-amber-400 text-stone-950 font-extrabold shadow-xs'
                    : 'text-stone-700 hover:text-stone-900'
                }`}
              >
                Upload / Paste Image
              </button>
              <button
                type="button"
                onClick={() => setMode('camera')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
                  mode === 'camera'
                    ? 'bg-amber-400 text-stone-950 font-extrabold shadow-xs'
                    : 'text-stone-700 hover:text-stone-900'
                }`}
              >
                Webcam Scan
              </button>
            </div>
          </div>

          {mode === 'image' ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const f = e.dataTransfer.files?.[0];
                if (f) void handleImageFile(f);
              }}
              className={`p-7 border-2 border-dashed rounded-2xl text-center space-y-4 transition-colors ${
                isDragging
                  ? 'border-amber-700 bg-amber-100/70'
                  : 'border-[#D4B483] bg-[#FBF2E3]/75 hover:border-amber-700/60'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                aria-label="Upload QR code image to decode"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (f) void handleImageFile(f);
                }}
                className="hidden"
              />

              {previewUrl ? (
                <div className="flex justify-center">
                  <img
                    src={previewUrl}
                    alt="Uploaded QR preview"
                    className="max-h-48 rounded-xl border border-[#DFC7A0] bg-white p-2 object-contain shadow-xs"
                  />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-700/25 text-amber-800 flex items-center justify-center mx-auto">
                  <Upload className="w-5 h-5" aria-hidden="true" />
                </div>
              )}

              <div className="space-y-1">
                <div className="text-sm font-bold text-stone-900">
                  {isDecoding ? 'Decoding QR matrix locally...' : 'Drop a QR code screenshot, paste (Ctrl+V), or browse'}
                </div>
                <p className="text-xs text-stone-700">
                  Supports PNG, JPG, WebP, and SVG files up to 15 MB. Nothing leaves your device.
                </p>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-stone-950 border border-amber-700/25 font-extrabold text-xs uppercase rounded-xl cursor-pointer shadow-xs"
              >
                Choose QR Image
              </button>
            </div>
          ) : (
            <div className="p-5 bg-[#FBF2E3] border border-[#E2CAA4] rounded-2xl space-y-4 text-center">
              <div className="relative aspect-video bg-stone-950 rounded-xl overflow-hidden flex items-center justify-center border border-[#D4B483]">
                {cameraActive ? (
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-stone-300 text-xs space-y-2 p-6">
                    <Camera className="w-8 h-8 mx-auto text-amber-400" aria-hidden="true" />
                    <p>Point a printed card or phone screen at your webcam after starting the scanner.</p>
                  </div>
                )}
                <canvas ref={scanCanvasRef} className="hidden" />
              </div>

              <div className="flex justify-center gap-3">
                {!cameraActive ? (
                  <button
                    type="button"
                    onClick={() => void startCamera()}
                    className="px-5 py-2.5 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-stone-950 border border-amber-700/25 font-extrabold text-xs uppercase rounded-xl flex items-center gap-2 cursor-pointer"
                  >
                    <Camera className="w-4 h-4" aria-hidden="true" />
                    <span>Start Webcam Scanner</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="px-5 py-2.5 bg-white border border-rose-300 text-rose-800 font-bold text-xs uppercase rounded-xl flex items-center gap-2 cursor-pointer"
                  >
                    <CameraOff className="w-4 h-4" aria-hidden="true" />
                    <span>Stop Camera</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-300 rounded-xl flex items-start gap-2.5 text-xs text-rose-900 font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-700" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Quick Interactive Payload Samples */}
          <div className="pt-2 space-y-2">
            <div className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
              <span>Test Structured Decoder Presets:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_QR_PAYLOADS.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => applyDecodedString(sample.payload, 'preset')}
                  className="px-3 py-1.5 rounded-lg bg-[#FBF2E3] hover:bg-amber-100 border border-[#D4B483] text-xs font-bold text-stone-800 cursor-pointer transition-colors"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Structured Inspector Output */}
        <div className="lg:col-span-6 p-6 bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-3xl shadow-[0_12px_36px_-12px_rgba(120,82,25,0.14)] space-y-5">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E6D0AC]">
            <div>
              <h2 className="text-base font-extrabold text-stone-900">
                Decoded Payload &amp; Safety Audit
              </h2>
              <p className="text-xs text-stone-600 mt-0.5">
                {decodedResult ? decodedResult.typeLabel : 'Awaiting QR scan or image upload'}
              </p>
            </div>
            {decodedResult && (
              <span className="px-2.5 py-1 rounded-md bg-amber-100 text-amber-950 border border-amber-700/25 font-mono text-[11px] font-extrabold uppercase">
                {decodedResult.type}
              </span>
            )}
          </div>

          {!decodedResult ? (
            <div className="p-10 text-center bg-[#FBF2E3]/70 border border-[#E2CAA4] rounded-2xl space-y-3">
              <ScanLine className="w-9 h-9 text-amber-800 mx-auto opacity-80" aria-hidden="true" />
              <h3 className="text-sm font-bold text-stone-900">Ready to Inspect Any QR Code</h3>
              <p className="text-xs text-stone-700 max-w-md mx-auto leading-relaxed">
                Upload a QR screenshot, paste from your clipboard, or use a sample preset on the left to preview parsed iCalendar events, Wi-Fi keys, vCard contacts, or suspicious redirect links.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Quishing Security Assessment Banner for URLs */}
              {decodedResult.security && (
                <div
                  className={`p-3.5 rounded-2xl border text-xs space-y-1.5 ${
                    decodedResult.security.riskLevel === 'safe'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : decodedResult.security.riskLevel === 'caution'
                      ? 'bg-amber-100/85 border-amber-400 text-amber-950'
                      : 'bg-rose-50 border-rose-300 text-rose-950'
                  }`}
                >
                  <div className="font-extrabold flex items-center gap-1.5">
                    {decodedResult.security.riskLevel === 'safe' ? (
                      <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="w-4 h-4 text-rose-700 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      Link Security Check:{' '}
                      {decodedResult.security.riskLevel === 'safe'
                        ? 'Clean HTTPS Format'
                        : decodedResult.security.riskLevel === 'caution'
                        ? 'Caution Recommended'
                        : 'High Phishing / Scheme Risk'}
                    </span>
                  </div>
                  <ul className="space-y-0.5 text-[11px] leading-snug">
                    {decodedResult.security.flags.map((flag, i) => (
                      <li key={i}>&bull; {flag}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Structured Extracted Fields */}
              <div className="space-y-2">
                {decodedResult.fields.map((field, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[#FBF2E3] border border-[#E2CAA4] flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold text-amber-900 uppercase tracking-wider">
                        {field.label}
                      </div>
                      <div className="mt-0.5 font-mono text-stone-900 break-all">
                        {field.sensitive && !showSensitive
                          ? '••••••••••••'
                          : field.value}
                      </div>
                    </div>
                    {field.sensitive && (
                      <button
                        type="button"
                        onClick={() => setShowSensitive((v) => !v)}
                        aria-label={showSensitive ? 'Hide sensitive value' : 'Reveal sensitive value'}
                        className="p-1.5 rounded-lg bg-white border border-[#D4B483] text-stone-700 hover:text-stone-950 cursor-pointer shrink-0"
                      >
                        {showSensitive ? (
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2.5 pt-1">
                {decodedResult.icalEvent && (
                  <button
                    type="button"
                    onClick={handleDownloadIcs}
                    className="px-4 py-2.5 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-stone-950 border border-amber-700/25 font-extrabold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Download .ics Calendar Invite</span>
                  </button>
                )}

                {decodedResult.rawVcard && (
                  <button
                    type="button"
                    onClick={handleDownloadVcf}
                    className="px-4 py-2.5 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-stone-950 border border-amber-700/25 font-extrabold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Contact className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Save .vcf Contact</span>
                  </button>
                )}

                {decodedResult.security?.isSafeToOpen && (
                  <a
                    href={decodedResult.rawText}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-stone-950 border border-amber-700/25 font-extrabold text-xs rounded-xl inline-flex items-center gap-1.5 shadow-xs"
                  >
                    <span>Open Verified URL</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => void handleCopyRaw()}
                  className="px-3.5 py-2.5 bg-white hover:bg-[#FBF2E3] border border-[#D4B483] text-stone-900 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedRaw ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedRaw ? 'Copied Raw Text!' : 'Copy Raw String'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectTool(decodedResult.recommendedRecreateToolId)}
                  className="px-3.5 py-2.5 bg-[#FBF2E3] hover:bg-amber-100 border border-[#D4B483] text-amber-950 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
                  <span>Recreate Permanent Static QR</span>
                </button>
              </div>

              {/* Raw Decoded String */}
              <div className="space-y-1.5 pt-2 border-t border-[#E6D0AC]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-stone-600">
                  Raw Decoded Payload
                </div>
                <pre className="p-3 rounded-xl bg-stone-900 text-amber-100 font-mono text-[11px] overflow-x-auto whitespace-pre-wrap break-all">
                  {decodedResult.rawText}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Supported Standards Quick Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#FFFDF9]/92 border border-[#DFC7A0] space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-amber-900 uppercase">
            <Calendar className="w-4 h-4" aria-hidden="true" />
            <span>iCalendar (BEGIN:VCALENDAR)</span>
          </div>
          <p className="text-xs text-stone-700 leading-relaxed">
            Automatically parses RFC 5545 <code className="font-mono">VEVENT</code> blocks, timestamps, and locations, and exports ready-to-import <code className="font-mono">.ics</code> calendar files.
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-[#FFFDF9]/92 border border-[#DFC7A0] space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-amber-900 uppercase">
            <Wifi className="w-4 h-4" aria-hidden="true" />
            <span>Wi-Fi &amp; 2FA Secrets</span>
          </div>
          <p className="text-xs text-stone-700 leading-relaxed">
            Extracts <code className="font-mono">WIFI:T:WPA</code> credentials and <code className="font-mono">otpauth://</code> parameters locally with masked password toggles so secrets never leak.
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-[#FFFDF9]/92 border border-[#DFC7A0] space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-amber-900 uppercase">
            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
            <span>Anti-Quishing Inspector</span>
          </div>
          <p className="text-xs text-stone-700 leading-relaxed">
            Flags <code className="font-mono">http://</code> links, URL shorteners, punycode lookalike domains, raw IP addresses, and blocks <code className="font-mono">javascript:</code> schemes before you visit.
          </p>
        </div>
      </div>

      <WorkspaceToolDetails
        workspaceId="scanner"
        toolName="QR Code Scanner & iCalendar Decoder"
        baseRating={4.9}
        baseRatingCount={2840}
      />
    </div>
  );
}
