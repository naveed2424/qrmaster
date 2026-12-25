import { useMemo, useState } from 'react';
import {
  MapPin,
  Copy,
  Check,
  Download,
  QrCode,
  Crosshair,
  Shuffle,
  AlertTriangle,
  ArrowRight,
  Compass,
  Navigation,
} from 'lucide-react';
import { QRCustomization } from '../types/qr';
import { buildToolSharePermalink, copyPermalinkText } from '../utils/sharePermalink';

interface GpsGeneratorProps {
  customization: QRCustomization;
  onOpenGeoQr: (url: string) => void;
}

interface LandmarkPreset {
  id: string;
  label: string;
  lat: number;
  lon: number;
  query: string;
}

const LANDMARK_PRESETS: LandmarkPreset[] = [
  {
    id: 'eiffel',
    label: 'Eiffel Tower (Paris)',
    lat: 48.8584,
    lon: 2.2945,
    query: 'Eiffel Tower, Champ de Mars, Paris',
  },
  {
    id: 'liberty',
    label: 'Statue of Liberty (NYC)',
    lat: 40.6892,
    lon: -74.0445,
    query: 'Statue of Liberty, New York',
  },
  {
    id: 'bigben',
    label: 'Big Ben (London)',
    lat: 51.5007,
    lon: -0.1246,
    query: 'Big Ben, Westminster, London',
  },
  {
    id: 'tokyo',
    label: 'Tokyo Tower (Tokyo)',
    lat: 35.6586,
    lon: 139.7454,
    query: 'Tokyo Tower, Minato, Tokyo',
  },
  {
    id: 'sydney',
    label: 'Opera House (Sydney)',
    lat: -33.8568,
    lon: 151.2153,
    query: 'Sydney Opera House, Sydney',
  },
];

const PRECISION_INFO: Record<number, string> = {
  4: '~11 m at equator (block / park)',
  5: '~1.1 m at equator (building entrance)',
  6: '~0.11 m at equator (doorway / sign)',
  7: '~0.011 m at equator (survey reference)',
};

function toDms(value: number, posHem: string, negHem: string): string {
  const hem = value >= 0 ? posHem : negHem;
  const abs = Math.abs(value);
  const deg = Math.floor(abs);
  const minFloat = (abs - deg) * 60;
  const min = Math.floor(minFloat);
  const sec = (minFloat - min) * 60;
  return `${deg}° ${min}' ${sec.toFixed(2)}" ${hem}`;
}

function toDdm(value: number, posHem: string, negHem: string): string {
  const hem = value >= 0 ? posHem : negHem;
  const abs = Math.abs(value);
  const deg = Math.floor(abs);
  const minFloat = (abs - deg) * 60;
  return `${deg}° ${minFloat.toFixed(4)}' ${hem}`;
}

function parseCoordinateInput(raw: string): { lat: number; lon: number } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Strip optional geo: prefix and trailing URI parameters
  const cleaned = trimmed.replace(/^geo:/i, '').split(/[;?]/)[0].trim();

  // Pattern 1: DMS e.g. 48° 51' 30.24" N, 2° 17' 40.20" E
  const dmsRegex =
    /(\d+(?:\.\d+)?)\s*[°d]\s*(\d+(?:\.\d+)?)\s*['′m]\s*(\d+(?:\.\d+)?)\s*["″s]?\s*([NSEW])/gi;
  const dmsMatches = [...cleaned.matchAll(dmsRegex)];
  if (dmsMatches.length === 2) {
    const vals = dmsMatches.map((m) => {
      const deg = parseFloat(m[1]);
      const min = parseFloat(m[2]);
      const sec = parseFloat(m[3]);
      const dir = m[4].toUpperCase();
      let dd = deg + min / 60 + sec / 3600;
      if (dir === 'S' || dir === 'W') dd = -dd;
      return { dd, dir };
    });
    const latObj = vals.find((v) => v.dir === 'N' || v.dir === 'S');
    const lonObj = vals.find((v) => v.dir === 'E' || v.dir === 'W');
    if (latObj && lonObj && Math.abs(latObj.dd) <= 90 && Math.abs(lonObj.dd) <= 180) {
      return { lat: latObj.dd, lon: lonObj.dd };
    }
  }

  // Pattern 2: Decimal degrees pair "lat, lon" or "lat lon"
  const pairMatch = cleaned.match(/^(-?\d+(?:\.\d+)?)\s*[,\s]\s*(-?\d+(?:\.\d+)?)$/);
  if (pairMatch) {
    const lat = parseFloat(pairMatch[1]);
    const lon = parseFloat(pairMatch[2]);
    if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
      return { lat, lon };
    }
  }

  return null;
}

function haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Mean spherical Earth radius in km
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function initialBearingDeg(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δλ = toRad(lon2 - lon1);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function bearingToCardinal(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export default function GpsGenerator({ customization, onOpenGeoQr }: GpsGeneratorProps) {
  const [label, setLabel] = useState<string>('Eiffel Tower, Champ de Mars, Paris');
  const [latInput, setLatInput] = useState<string>('48.8584');
  const [lonInput, setLonInput] = useState<string>('2.2945');
  const [altInput, setAltInput] = useState<string>('');
  const [uncertaintyInput, setUncertaintyInput] = useState<string>('');
  const [precision, setPrecision] = useState<number>(6);
  const [pasteRaw, setPasteRaw] = useState<string>('');
  const [pasteError, setPasteError] = useState<string>('');
  const [geoStatus, setGeoStatus] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Secondary point for distance / bearing calculation
  const [refLatInput, setRefLatInput] = useState<string>('51.5007');
  const [refLonInput, setRefLonInput] = useState<string>('-0.1246');

  const parsed = useMemo(() => {
    const lat = Number(latInput.trim());
    const lon = Number(lonInput.trim());
    const altTrim = altInput.trim();
    const uncTrim = uncertaintyInput.trim();
    const latValid = latInput.trim() !== '' && Number.isFinite(lat) && lat >= -90 && lat <= 90;
    const lonValid = lonInput.trim() !== '' && Number.isFinite(lon) && lon >= -180 && lon <= 180;
    const altNum = altTrim !== '' ? Number(altTrim) : null;
    const altValid = altNum === null || Number.isFinite(altNum);
    const uncNum = uncTrim !== '' ? Number(uncTrim) : null;
    const uncValid = uncNum === null || (Number.isFinite(uncNum) && uncNum >= 0);
    return {
      lat,
      lon,
      latValid,
      lonValid,
      valid: latValid && lonValid,
      altNum: altValid ? altNum : null,
      uncNum: uncValid ? uncNum : null,
      altValid,
      uncValid,
    };
  }, [latInput, lonInput, altInput, uncertaintyInput]);

  const formats = useMemo(() => {
    if (!parsed.valid) return null;
    const latStr = parsed.lat.toFixed(precision);
    const lonStr = parsed.lon.toFixed(precision);
    const dd = `${latStr}, ${lonStr}`;
    const dms = `${toDms(parsed.lat, 'N', 'S')}, ${toDms(parsed.lon, 'E', 'W')}`;
    const ddm = `${toDdm(parsed.lat, 'N', 'S')}, ${toDdm(parsed.lon, 'E', 'W')}`;

    const geoBase =
      parsed.altNum !== null
        ? `geo:${latStr},${lonStr},${parsed.altNum}`
        : `geo:${latStr},${lonStr}`;
    const geoUri = parsed.uncNum !== null ? `${geoBase};u=${parsed.uncNum}` : geoBase;

    const googleMaps = `https://www.google.com/maps/search/?api=1&query=${latStr},${lonStr}`;
    const appleMaps = `https://maps.apple.com/?ll=${latStr},${lonStr}${
      label.trim() ? `&q=${encodeURIComponent(label.trim())}` : ''
    }`;
    const openStreetMap = `https://www.openstreetmap.org/?mlat=${latStr}&mlon=${lonStr}#map=16/${latStr}/${lonStr}`;
    const waze = `https://waze.com/ul?ll=${latStr},${lonStr}&navigate=yes`;

    const coordsArray =
      parsed.altNum !== null
        ? [Number(lonStr), Number(latStr), parsed.altNum]
        : [Number(lonStr), Number(latStr)];

    const geoJson = JSON.stringify(
      {
        type: 'Feature',
        properties: { name: label.trim() || 'GPS Waypoint' },
        geometry: {
          type: 'Point',
          coordinates: coordsArray,
        },
      },
      null,
      2
    );

    return {
      latStr,
      lonStr,
      dd,
      dms,
      ddm,
      geoUri,
      googleMaps,
      appleMaps,
      openStreetMap,
      waze,
      geoJson,
    };
  }, [parsed, precision, label]);

  const distanceInfo = useMemo(() => {
    if (!parsed.valid) return null;
    const rLat = Number(refLatInput.trim());
    const rLon = Number(refLonInput.trim());
    if (
      refLatInput.trim() === '' ||
      refLonInput.trim() === '' ||
      !Number.isFinite(rLat) ||
      !Number.isFinite(rLon) ||
      Math.abs(rLat) > 90 ||
      Math.abs(rLon) > 180
    ) {
      return null;
    }
    const km = haversineDistanceKm(parsed.lat, parsed.lon, rLat, rLon);
    const bearing = initialBearingDeg(parsed.lat, parsed.lon, rLat, rLon);
    return {
      km,
      miles: km * 0.621371,
      meters: km * 1000,
      nautical: km * 0.539957,
      bearing,
      cardinal: bearingToCardinal(bearing),
    };
  }, [parsed, refLatInput, refLonInput]);

  const handleCopy = async (key: string, value: string) => {
    if (!value) return;
    const ok = await copyPermalinkText(value);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    }
  };

  const handleApplyPaste = () => {
    const res = parseCoordinateInput(pasteRaw);
    if (!res) {
      setPasteError(
        'Could not parse coordinates. Try "48.8584, 2.2945", "geo:48.8584,2.2945", or DMS like 48° 51\' 30.24" N, 2° 17\' 40.20" E.'
      );
      return;
    }
    setPasteError('');
    setLatInput(res.lat.toFixed(precision));
    setLonInput(res.lon.toFixed(precision));
    setGeoStatus('Parsed coordinates into Decimal Degrees.');
  };

  const handleUseMyLocation = () => {
    if (!('geolocation' in navigator)) {
      setGeoStatus('Browser geolocation is not available in this browser or context.');
      return;
    }
    setGeoStatus('Requesting location permission from your browser…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatInput(pos.coords.latitude.toFixed(precision));
        setLonInput(pos.coords.longitude.toFixed(precision));
        if (pos.coords.altitude !== null && Number.isFinite(pos.coords.altitude)) {
          setAltInput(pos.coords.altitude.toFixed(1));
        }
        if (Number.isFinite(pos.coords.accuracy)) {
          setUncertaintyInput(Math.round(pos.coords.accuracy).toString());
        }
        setLabel('Current Browser Location');
        setGeoStatus(
          `Captured locally (reported accuracy: ±${Math.round(pos.coords.accuracy)} m). Coordinates were not uploaded to a server.`
        );
      },
      (err) => {
        setGeoStatus(
          err.code === 1
            ? 'Location permission denied. You can enter or paste coordinates manually.'
            : 'Unable to retrieve location right now. Try entering coordinates manually.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleGenerateSample = () => {
    // Bounded to land-friendly latitudes (-55 to 65) for illustrative QA/testing
    const lat = (Math.random() * 120 - 55).toFixed(precision);
    const lon = (Math.random() * 360 - 180).toFixed(precision);
    setLatInput(lat);
    setLonInput(lon);
    setAltInput('');
    setUncertaintyInput('');
    setLabel('Random Sample Coordinate');
    setGeoStatus('Generated a random illustrative coordinate for testing (may fall over water).');
  };

  const triggerDownload = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadGpx = () => {
    if (!formats) return;
    const safeName = escapeXml(label.trim() || 'GPS Waypoint');
    const eleTag = parsed.altNum !== null ? `\n    <ele>${parsed.altNum}</ele>` : '';
    const gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="2qrcode.com GPS Generator" xmlns="http://www.topografix.com/GPX/1/1">
  <wpt lat="${formats.latStr}" lon="${formats.lonStr}">${eleTag}
    <name>${safeName}</name>
    <desc>Generated locally in browser via 2qrcode.com</desc>
  </wpt>
</gpx>
`;
    triggerDownload('gps-waypoint.gpx', gpx, 'application/gpx+xml;charset=utf-8');
  };

  const handleDownloadTxt = () => {
    if (!formats) return;
    const txt = [
      `Label: ${label.trim() || '(none)'}`,
      `Decimal Degrees (DD): ${formats.dd}`,
      `DMS: ${formats.dms}`,
      `DDM: ${formats.ddm}`,
      `RFC 5870 geo: URI: ${formats.geoUri}`,
      `Google Maps: ${formats.googleMaps}`,
      `Apple Maps: ${formats.appleMaps}`,
      `OpenStreetMap: ${formats.openStreetMap}`,
      `Waze: ${formats.waze}`,
      '',
      'GeoJSON (note [longitude, latitude] order per RFC 7946):',
      formats.geoJson,
    ].join('\n');
    triggerDownload('gps-coordinates.txt', txt, 'text/plain;charset=utf-8');
  };

  const handleSendToQr = () => {
    if (!formats) return;
    const permalink = buildToolSharePermalink(
      'geo',
      {
        query: label.trim(),
        latitude: formats.latStr,
        longitude: formats.lonStr,
      },
      customization
    );
    onOpenGeoQr(permalink);
  };

  const copyRow = (key: string, title: string, value: string, mono = true) => (
    <div className="p-3 rounded-xl bg-[#FBF2E3] border border-[#E2CAA4] space-y-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase text-stone-700">{title}</span>
        <button
          type="button"
          onClick={() => void handleCopy(key, value)}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-amber-50 border border-[#CFA96D] text-[11px] font-bold text-stone-900 cursor-pointer shrink-0"
        >
          {copiedKey === key ? (
            <Check className="w-3 h-3 text-emerald-700" aria-hidden="true" />
          ) : (
            <Copy className="w-3 h-3" aria-hidden="true" />
          )}
          <span>{copiedKey === key ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <code
        className={`block text-[11px] sm:text-xs text-stone-900 break-all ${
          mono ? 'font-mono' : 'font-sans'
        }`}
      >
        {value}
      </code>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 space-y-8">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
          <MapPin className="w-4 h-4" aria-hidden="true" />
          <span>Browser-Local GPS Coordinate &amp; Geo URI Generator</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-900">
          GPS Generator &amp; Coordinate Converter
        </h1>
        <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
          Convert and generate GPS coordinates across Decimal Degrees (DD), DMS, DDM, RFC 5870 <code>geo:</code> URIs, GeoJSON, GPX 1.1 waypoints, and universal map links—or hand them straight to a scannable GPS QR code.
        </p>
      </div>

      {/* Main Tool Card */}
      <div className="bg-[#FFFDF9]/98 border border-[#DFC7A0] rounded-3xl p-5 sm:p-8 shadow-[0_12px_36px_-12px_rgba(120,82,25,0.14)] space-y-6">
        {/* Landmark Presets & Quick Actions */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
              Illustrative Presets &amp; Quick Input
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleUseMyLocation}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-600/30 text-xs font-bold text-emerald-950 cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Use My Location</span>
              </button>
              <button
                type="button"
                onClick={handleGenerateSample}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-600/35 text-xs font-bold text-amber-950 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Generate Sample Point</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {LANDMARK_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setLatInput(p.lat.toFixed(precision));
                  setLonInput(p.lon.toFixed(precision));
                  setAltInput('');
                  setUncertaintyInput('');
                  setLabel(p.query);
                  setGeoStatus('');
                  setPasteError('');
                }}
                className="px-3 py-1.5 rounded-xl bg-[#FBF2E3] hover:bg-amber-100 border border-[#DFC7A0] text-xs font-bold text-stone-800 cursor-pointer transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>

          {geoStatus && (
            <p className="text-xs font-medium text-stone-700 bg-[#FBF2E3] border border-[#E2CAA4] rounded-xl px-3 py-2">
              {geoStatus}
            </p>
          )}
        </div>

        {/* Smart Paste Parser */}
        <div className="space-y-1.5">
          <label
            htmlFor="gps-smart-paste"
            className="block text-xs font-extrabold uppercase tracking-wider text-stone-800"
          >
            Paste Combined Coordinates (Optional: DD, <code>geo:</code> URI, or DMS)
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="gps-smart-paste"
              type="text"
              value={pasteRaw}
              onChange={(e) => setPasteRaw(e.target.value)}
              placeholder={`e.g. 48.8584, 2.2945 or 48° 51' 30.24" N, 2° 17' 40.20" E`}
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-[#CFA96D] text-stone-900 text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <button
              type="button"
              onClick={handleApplyPaste}
              className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-50 text-xs font-extrabold cursor-pointer whitespace-nowrap"
            >
              Parse Coordinates
            </button>
          </div>
          {pasteError && (
            <p className="text-xs font-semibold text-rose-800 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{pasteError}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Structured Inputs + Distance Calc */}
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="gps-label" className="block text-xs font-extrabold uppercase tracking-wider text-stone-800">
                Place Name / Waypoint Label
              </label>
              <input
                id="gps-label"
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Venue name, loading dock, or trailhead"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#CFA96D] text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="gps-lat" className="block text-xs font-extrabold uppercase tracking-wider text-stone-800">
                  Latitude (-90 to 90)
                </label>
                <input
                  id="gps-lat"
                  type="text"
                  inputMode="decimal"
                  value={latInput}
                  onChange={(e) => setLatInput(e.target.value)}
                  placeholder="48.8584"
                  className={`w-full px-3 py-2.5 rounded-xl bg-white border text-stone-900 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                    parsed.latValid ? 'border-[#CFA96D]' : 'border-rose-500'
                  }`}
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="gps-lon" className="block text-xs font-extrabold uppercase tracking-wider text-stone-800">
                  Longitude (-180 to 180)
                </label>
                <input
                  id="gps-lon"
                  type="text"
                  inputMode="decimal"
                  value={lonInput}
                  onChange={(e) => setLonInput(e.target.value)}
                  placeholder="2.2945"
                  className={`w-full px-3 py-2.5 rounded-xl bg-white border text-stone-900 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                    parsed.lonValid ? 'border-[#CFA96D]' : 'border-rose-500'
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="gps-alt" className="block text-[11px] font-extrabold uppercase tracking-wider text-stone-700">
                  Altitude m (Optional)
                </label>
                <input
                  id="gps-alt"
                  type="text"
                  inputMode="decimal"
                  value={altInput}
                  onChange={(e) => setAltInput(e.target.value)}
                  placeholder="e.g. 35"
                  className={`w-full px-3 py-2 rounded-xl bg-white border text-stone-900 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                    parsed.altValid ? 'border-[#CFA96D]' : 'border-rose-500'
                  }`}
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="gps-unc" className="block text-[11px] font-extrabold uppercase tracking-wider text-stone-700">
                  Uncertainty u= m (Opt.)
                </label>
                <input
                  id="gps-unc"
                  type="text"
                  inputMode="decimal"
                  value={uncertaintyInput}
                  onChange={(e) => setUncertaintyInput(e.target.value)}
                  placeholder="e.g. 15"
                  className={`w-full px-3 py-2 rounded-xl bg-white border text-stone-900 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                    parsed.uncValid ? 'border-[#CFA96D]' : 'border-rose-500'
                  }`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="gps-precision" className="block text-xs font-extrabold uppercase tracking-wider text-stone-800">
                Decimal Precision
              </label>
              <select
                id="gps-precision"
                value={precision}
                onChange={(e) => setPrecision(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#CFA96D] text-stone-900 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {[4, 5, 6, 7].map((p) => (
                  <option key={p} value={p}>
                    {p} decimals — {PRECISION_INFO[p]}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-stone-600 leading-snug">
                East–west longitude spacing shrinks by cos(latitude) away from the equator.
              </p>
            </div>

            {!parsed.valid && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs text-rose-900 font-semibold flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>Enter valid numeric bounds: latitude between -90 and 90, longitude between -180 and 180.</span>
              </div>
            )}

            {/* Point A -> Point B Haversine Calculator */}
            <div className="p-4 rounded-2xl bg-[#FBF2E3] border border-[#E2CAA4] space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-950">
                <Compass className="w-4 h-4 text-amber-800" aria-hidden="true" />
                <span>Distance &amp; Bearing to Point B</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  inputMode="decimal"
                  aria-label="Point B Latitude"
                  value={refLatInput}
                  onChange={(e) => setRefLatInput(e.target.value)}
                  placeholder="Point B Lat"
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-[#CFA96D] text-xs font-mono text-stone-900"
                />
                <input
                  type="text"
                  inputMode="decimal"
                  aria-label="Point B Longitude"
                  value={refLonInput}
                  onChange={(e) => setRefLonInput(e.target.value)}
                  placeholder="Point B Lon"
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-[#CFA96D] text-xs font-mono text-stone-900"
                />
              </div>
              {distanceInfo ? (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded-lg bg-white border border-[#E2CAA4]">
                    <div className="text-[10px] font-bold uppercase text-stone-500">Great-Circle</div>
                    <div className="font-mono font-extrabold text-stone-900">
                      {distanceInfo.km < 1
                        ? `${Math.round(distanceInfo.meters)} m`
                        : `${distanceInfo.km.toFixed(2)} km`}
                    </div>
                    <div className="text-[10px] font-mono text-stone-600">
                      {distanceInfo.miles.toFixed(2)} mi · {distanceInfo.nautical.toFixed(2)} nmi
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-[#E2CAA4]">
                    <div className="text-[10px] font-bold uppercase text-stone-500">Initial Bearing</div>
                    <div className="font-mono font-extrabold text-stone-900 inline-flex items-center gap-1">
                      <Navigation className="w-3 h-3 text-amber-800" aria-hidden="true" />
                      <span>
                        {distanceInfo.bearing.toFixed(1)}° ({distanceInfo.cardinal})
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-stone-600">Enter valid Point A and Point B coordinates to calculate.</p>
              )}
            </div>

            {/* Downloads & QR Handoff */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadGpx}
                disabled={!formats}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white hover:bg-[#FAF0DE] disabled:opacity-50 border border-[#CFA96D] text-xs font-extrabold text-stone-900 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download .GPX</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                disabled={!formats}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white hover:bg-[#FAF0DE] disabled:opacity-50 border border-[#CFA96D] text-xs font-extrabold text-stone-900 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download .TXT</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleSendToQr}
              disabled={!formats}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 disabled:opacity-50 text-stone-950 border border-amber-700/25 text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-sm"
            >
              <QrCode className="w-4 h-4" aria-hidden="true" />
              <span>Turn Into Scannable GPS QR Code</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Right: Multi-Format Outputs */}
          <div className="lg:col-span-7 space-y-2.5">
            {formats ? (
              <>
                {copyRow('dd', 'Decimal Degrees (DD — lat, lon)', formats.dd)}
                {copyRow('dms', 'Degrees, Minutes, Seconds (DMS)', formats.dms)}
                {copyRow('ddm', 'Degrees, Decimal Minutes (DDM)', formats.ddm)}
                {copyRow('geo', 'RFC 5870 geo: URI (QR / Mobile Standard)', formats.geoUri)}
                {copyRow('gmaps', 'Google Maps Universal URL (No API Key)', formats.googleMaps)}
                {copyRow('amaps', 'Apple Maps Link', formats.appleMaps)}
                {copyRow('osm', 'OpenStreetMap Link', formats.openStreetMap)}
                {copyRow('waze', 'Waze Navigation Link', formats.waze)}

                <div className="p-3 rounded-xl bg-[#291D0E] text-amber-50 border border-amber-900/50 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase text-amber-200">
                      GeoJSON Feature (RFC 7946 — note [lon, lat] order!)
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopy('geojson', formats.geoJson)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 text-[11px] font-extrabold cursor-pointer"
                    >
                      {copiedKey === 'geojson' ? (
                        <Check className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3 h-3" aria-hidden="true" />
                      )}
                      <span>{copiedKey === 'geojson' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="text-[11px] font-mono text-amber-50/95 overflow-x-auto leading-relaxed">
                    {formats.geoJson}
                  </pre>
                </div>
              </>
            ) : (
              <div className="p-8 rounded-2xl bg-[#FBF2E3] border border-[#E2CAA4] text-center text-sm text-stone-700">
                Enter valid latitude and longitude values on the left to generate all coordinate formats, map links, and GeoJSON output.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Honest Scope & Privacy Box */}
      <div className="bg-[#FFFDF9]/95 border border-[#DFC7A0] rounded-2xl p-6 space-y-2.5 text-xs sm:text-sm text-stone-700 leading-relaxed">
        <h2 className="text-base font-extrabold text-stone-900">
          What this GPS Generator does—and does not—do
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Browser-local math &amp; optional geolocation:</strong> Coordinate conversion, RFC 5870 formatting, Haversine distance calculations, and GPX/TXT generation run inside your browser without uploading coordinates to a 2qrcode.com server. Pressing <em>Use My Location</em> asks your browser/OS for permission and reads your device reading locally. Loading the surrounding webpage still triggers standard requests (hosting, Google Fonts, advertising scripts, and lightweight site analytics).
          </li>
          <li>
            <strong>Spherical approximation:</strong> Distance and bearing use the Haversine formula with a mean Earth radius of 6,371 km. Do not use it for aviation, maritime navigation, land surveying, or emergency dispatch.
          </li>
          <li>
            <strong>Privacy on public signage:</strong> Avoid encoding or publishing exact home addresses or sensitive private locations inside public QR codes, printed flyers, or open repositories.
          </li>
          <li>
            <strong>Verify pins before printing:</strong> Open the generated Google Maps, Apple Maps, or OpenStreetMap link—or test-scan your exported QR code—to confirm the pin lands on the right entrance or parking gate.
          </li>
        </ul>
      </div>
    </div>
  );
}
