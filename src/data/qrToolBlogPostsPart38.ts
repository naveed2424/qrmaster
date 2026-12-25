import { BlogPost } from '../types/qr';

import blogGeoImg from '../assets/images/blog_geo_realestate_1795183947689.jpg';

export const QR_TOOL_BLOG_POSTS_PART38: BlogPost[] = [
  // POST 239 — GPS Generator Guide: Coordinates, DD vs. DMS, Geo URIs, GPX & QR Handoff
  {
    id: 'post-239',
    slug: 'gps-generator-coordinates-dms-geo-uri-gpx-guide',
    title: 'GPS Generator Guide: Coordinates, DD vs. DMS, Geo URIs, GPX & QR Handoff',
    seoTitle: 'GPS Generator Guide: DD, DMS, GPX & GeoJSON | 2qrcode.com',
    metaDescription:
      'Learn how DD, DMS, DDM, RFC 5870 geo: URIs, GeoJSON [lon, lat] order, decimal precision, Haversine distance, and GPX waypoints work with QR codes.',
    primaryKeyword: 'gps generator',
    secondaryKeywords: [
      'gps coordinate generator dd dms ddm',
      'rfc 5870 geo uri generator',
      'gpx waypoint generator online',
      'geojson longitude latitude order',
    ],
    category: 'QR Tutorials & Guides',
    excerpt:
      'Generate, validate, and convert GPS coordinates across Decimal Degrees (DD), DMS, DDM, RFC 5870 geo: URIs, GeoJSON, GPX 1.1 waypoints, and universal map links—then move the verified pin straight into a static GPS QR code.',
    featuredImage: blogGeoImg,
    featuredImageAlt:
      'Outdoor property sign displaying a printed location QR code used to share exact coordinates with visitors and couriers',
    readTime: '8 min read',
    date: 'December 25, 2026',
    author: 'Naveed Afzal',
    authorRole: 'Founder & Senior QR Systems Architect',
    tags: [
      'GPS Generator',
      'Geo URI',
      'DD DMS DDM',
      'GeoJSON',
      'GPX Waypoint',
    ],
    relatedToolIds: ['geo', 'applemaps', 'waze', 'vcard'],
    keyTakeaways: [
      'Most map links, QR codes, and RFC 5870 `geo:` URIs expect `latitude, longitude` order, whereas RFC 7946 GeoJSON expects `[longitude, latitude]` order—mixing the two places a pin in the wrong part of the world.',
      'Decimal Degrees (DD) is the compact choice for APIs and QR payloads; DMS and DDM remain common on paper maps, marine charts, and handheld GPS receivers.',
      'The GPS Generator on 2qrcode.com converts DD, DMS, DDM, RFC 5870 `geo:` URIs (with optional altitude and `;u=` uncertainty), GeoJSON, Google/Apple/OpenStreetMap/Waze links, and `.gpx` 1.1 waypoints locally in browser JavaScript.',
      'Great-circle distance and initial bearing use the spherical Haversine approximation (mean Earth radius 6,371 km) and are not suitable for aviation, maritime navigation, land surveying, or emergency dispatch.',
      'East–west longitude spacing shrinks by `cos(latitude)` away from the equator, so decimal-place precision represents a narrower east–west distance at higher latitudes.',
    ],
    faqs: [
      {
        question: 'Why does GeoJSON put longitude before latitude?',
        answer:
          'IETF RFC 7946 defines GeoJSON coordinate arrays in mathematical `[x, y]` order, which maps to `[longitude, latitude]` (and optional elevation as the third value). By contrast, RFC 5870 `geo:` URIs and Google Maps URLs use `latitude, longitude`.',
      },
      {
        question: 'How many decimal places should I use for a storefront or event entrance pin?',
        answer:
          'Five decimal places (`0.00001°`) corresponds to roughly 1.1 meters of latitude (and equal or smaller longitude depending on latitude), which is generally sufficient for building entrances, loading docks, and trailheads. Six decimals narrows that to about 0.11 m.',
      },
      {
        question: 'Does the GPS Generator upload my location if I click Use My Location?',
        answer:
          'No. Clicking Use My Location requests permission through your browser/OS geolocation API and fills the input fields directly in browser memory. However, loading the surrounding webpage still involves standard web hosting requests, Google Fonts, Google AdSense scripts, and lightweight site analytics.',
      },
      {
        question: 'What does the `;u=` parameter do inside an RFC 5870 `geo:` URI?',
        answer:
          'RFC 5870 defines `u` as an optional uncertainty radius in meters around the stated point (for example, `geo:48.8584,2.2945;u=15`). Some clients use it to show an accuracy circle, while simpler apps ignore optional parameters and read only latitude and longitude.',
      },
      {
        question: 'Why is Haversine distance slightly different from GIS or surveying tools?',
        answer:
          'Haversine treats Earth as a sphere with a mean radius of 6,371 km, whereas WGS 84 is an oblate ellipsoid slightly wider at the equator than the poles. For quick route estimates and sanity checks, Haversine is practical; for engineering, aviation, marine, or legal surveys, use ellipsoidal geodetic tooling.',
      },
    ],
    content: `A **GPS generator** converts and formats geographic coordinates into the exact structure your map app, developer API, GPS handheld, or printed QR code expects—without manual arithmetic errors or swapped latitude/longitude values.

This guide explains **Decimal Degrees (DD)**, **Degrees-Minutes-Seconds (DMS)**, **Degrees-Decimal-Minutes (DDM)**, **RFC 5870 \`geo:\` URIs**, **RFC 7946 GeoJSON**, **GPX 1.1 waypoints**, and universal map links, plus how to hand a checked pin straight to a static QR code. Everything here was checked against the live \`src/components/GpsGenerator.tsx\` implementation on **2qrcode.com** by **Naveed Afzal**, Founder & Senior QR Systems Architect, alongside [IETF RFC 5870](https://datatracker.ietf.org/doc/rfc5870/), [IETF RFC 7946 (GeoJSON)](https://datatracker.ietf.org/doc/html/rfc7946), and Google’s Maps URLs guide.

---

## Coordinate Formats Compared

Choosing the right format avoids parsing failures across web apps, navigation tools, and physical signage:

| Format | Example (Eiffel Tower) | Coordinate Order | Best For | Common Mistake |
| :--- | :--- | :--- | :--- | :--- |
| **Decimal Degrees (DD)** | \`48.858400, 2.294500\` | \`lat, lon\` | Spreadsheets, databases, general copy/paste | Omitting the minus sign for South (\`S\`) or West (\`W\`) |
| **DMS (Degrees, Minutes, Seconds)** | \`48° 51' 30.24" N, 2° 17' 40.20" E\` | \`lat, lon\` | Paper maps, printed plaques, traditional surveying notes | Copying typographic quotes inconsistently or dropping \`N/S/E/W\` |
| **DDM (Degrees, Decimal Minutes)** | \`48° 51.5040' N, 2° 17.6700' E\` | \`lat, lon\` | Marine charts, aviation logs, handheld geocaching units | Entering decimal minutes as seconds |
| **RFC 5870 \`geo:\` URI** | \`geo:48.858400,2.294500\` | \`lat,lon[,alt][;u=m]\` | Mobile deep links and compact static QR payloads | Adding spaces after the comma or mixing incompatible params |
| **GeoJSON Point (RFC 7946)** | \`"coordinates": [2.2945, 48.8584]\` | \`[lon, lat[, alt]]\` | Web mapping libraries, APIs, GIS pipelines | Passing \`[lat, lon]\` instead of \`[lon, lat]\` |
| **Google Maps Universal URL** | \`https://www.google.com/maps/search/?api=1&query=48.858400,2.294500\` | \`lat,lon\` | Cross-platform web links (no API key needed) | Expecting a rich business card from raw coordinates alone |
| **GPX 1.1 Waypoint** | \`<wpt lat="48.858400" lon="2.294500">\` | XML attributes | Handheld GPS receivers, hiking apps, route backups | Unescaped XML characters (\`&\`, \`<\`) inside waypoint names |

---

## Step-by-Step: Using the GPS Generator on 2qrcode.com

Open the browser-local [GPS Generator & Coordinate Converter](view:gps-generator):

1. **Choose a starting input:**
   - Pick one of five illustrative landmark presets (*Eiffel Tower*, *Statue of Liberty*, *Big Ben*, *Tokyo Tower*, or *Opera House*) to verify output formatting.
   - Click **Generate Sample Point** if you need a random bounded coordinate for software QA or map testing (note that random points may fall over water).
   - Or click **Use My Location** to ask your browser/OS for your current reading (optional; never runs automatically on page load).
2. **Paste an existing coordinate string (optional):** Drop a combined string such as \`48.8584, 2.2945\`, \`geo:48.8584,2.2945\`, or DMS notation like \`48° 51' 30.24" N, 2° 17' 40.20" E\` into **Paste Combined Coordinates** and click **Parse Coordinates**.
3. **Adjust bounds, optional elevation, and precision:**
   - Verify **Latitude (-90 to 90)** and **Longitude (-180 to 180)**. Out-of-range inputs highlight with a warning notice.
   - Add optional **Altitude m** and **Uncertainty u= m** if you want those fields reflected in the RFC 5870 \`geo:\` URI and \`.gpx\` \`<ele>\` element.
   - Pick **Decimal Precision** (\`4\`, \`5\`, \`6\`, or \`7\` decimals).
4. **Copy any output format in one click:** Use the generated boxes for **DD**, **DMS**, **DDM**, **RFC 5870 \`geo:\` URI**, **Google Maps Universal URL**, **Apple Maps Link**, **OpenStreetMap Link**, **Waze Navigation Link**, and **GeoJSON Feature** (clearly labeled with \`[lon, lat]\` order).
5. **Check distance and bearing (optional):** Enter a second coordinate pair inside **Distance & Bearing to Point B** to estimate great-circle distance (km / m, miles, nautical miles) and initial compass bearing (\`0°–360°\` plus cardinal direction).
6. **Download or create a QR code:**
   - Click **Download .GPX** for \`gps-waypoint.gpx\` (GPX 1.1 XML) or **Download .TXT** for a full text summary.
   - Click **Turn Into Scannable GPS QR Code** to open the [Google Maps & GPS Location QR Code Generator](tool:geo) pre-populated with your place label, latitude, and longitude.

---

## Decimal Precision Reference (Approximate Ground Spacing)

One degree of latitude covers roughly 111.32 km on Earth. Longitude spacing starts near the same value at the equator and narrows toward the poles proportionally to \`cos(latitude)\`:

| Decimals | Degrees | Approx. North–South Spacing | Approx. East–West at 45° Lat | Typical Practical Use |
| :--- | :--- | :--- | :--- | :--- |
| **4** | \`0.0001°\` | ~11.1 m | ~7.9 m | City block, park zone, large campus area |
| **5** | \`0.00001°\` | ~1.11 m | ~0.79 m | Building entrance, loading dock, trailhead |
| **6** | \`0.000001°\` | ~0.11 m | ~0.08 m | Doorway, signage post, parking bay |
| **7** | \`0.0000001°\` | ~0.011 m | ~0.008 m | Survey reference records (consumer phones rarely reach this accuracy) |

---

## Troubleshooting GPS Coordinates, Links & Location QR Codes

| Problem | Possible Cause | What to Check | Recommended Solution |
| :--- | :--- | :--- | :--- |
| Pin lands in the wrong continent or ocean | Swapped \`lat, lon\` and \`lon, lat\`, or missing \`-\` for South/West | Confirm latitude is within \`[-90, 90]\` and longitude matches the hemisphere | Verify against the labeled DD box and remember GeoJSON uses \`[lon, lat]\` |
| **Parse Coordinates** rejects pasted text | Unusual delimiter, missing \`N/S/E/W\`, or extra address text mixed in | Inspect the string inside **Paste Combined Coordinates** | Keep only the coordinate pair (or \`geo:\` URI) in DD or DMS format with hemisphere letters |
| Browser **Use My Location** shows wide error (\`±50 m+\`) | Indoors, blocked sky view, desktop IP fallback, or denied permission | Check the reported accuracy note under the preset buttons | Move outdoors for better GNSS lock, or look up the exact entrance pin and enter manually |
| Map QR opens a bare pin with no business details | Raw coordinates alone do not attach a commercial place card | Test the generated Google Maps link on a phone | Include a venue label in printed text beside the QR code, or encode the verified place URL |
| Phone camera opens the wrong map app or ignores \`geo:\` | Older scanner or desktop OS without a default \`geo:\` handler | Test-scan with both iOS Camera and Android Google Lens | Compare our [offline GPS QR guide](post:gps-qr-code-generator-exact-coordinates-offline) and [Google Maps exact pin guide](post:google-maps-location-qr-code-generator-exact-pin) for venue signage |

---

## Pre-Publish and Pre-Print Checklist

1. Open the generated Google Maps, Apple Maps, or OpenStreetMap link on a phone to confirm the pin lands at the correct entrance or gate—not just the street center.
2. Verify hemisphere signs (\`+\` / \`-\`) before importing coordinates into spreadsheets or APIs, especially for GeoJSON \`[lon, lat]\` arrays.
3. For event flyers, wedding cards, or delivery maps, test-scan any exported QR proof using the local [QR Scanner & Decoder](view:scanner) and size the printed square with the [10:1 Print Metric Converter](view:converter).
4. If distributing downloadable trail maps or venue direction sheets as PDFs, shrink heavy attachments first with [FixPDF](https://fixpdf.org/)—a companion PDF utility operated by Naveed Afzal—so visitors on weak rural mobile data can open them cleanly.
5. If embedding the generated map link on a venue or event landing page you operate, check crawlability, mobile layout, canonical tags, and HTTPS status with [NAVISEO](https://naviseo.org/) (also operated by Naveed Afzal).

---

## Privacy, Accuracy, and Limitations (Verified From Source Code)

- **Browser-local math & optional geolocation:** Inside \`src/components/GpsGenerator.tsx\`, coordinate parsing, format conversions, Haversine distance/bearing math, and \`.gpx\` / \`.txt\` generation execute inside browser JavaScript without sending coordinates to a 2qrcode.com server. Clicking **Turn Into Scannable GPS QR Code** encodes the label and coordinates inside a local \`cfg\` URL parameter opened on \`/?tool=geo\`.
- **The surrounding webpage:** Loading 2qrcode.com still initiates standard web requests—including hosting delivery, Google Fonts stylesheets, Google AdSense advertising scripts (\`pagead2.googlesyndication.com\`), and lightweight site event analytics. Because of those surrounding assets, it would be inaccurate to describe the entire website as free of network requests or cookies.
- **Not navigation or survey software:** Haversine assumes a spherical Earth (6,371 km mean radius). Do not rely on these outputs for aviation, marine navigation, legal land surveying, or emergency dispatch.
- **Protect private locations:** Avoid publishing exact home addresses or sensitive personal coordinates on public flyers, websites, or open source repositories.

---

## Next Steps

Open the [GPS Generator & Coordinate Converter](view:gps-generator) to validate and convert your coordinates, download a \`.gpx\` waypoint or copy a GeoJSON feature, then launch the pre-filled [Google Maps & GPS Location QR Code Generator](tool:geo) for SVG or PNG export.

---

## References

1. [IETF RFC 5870 — A Uniform Resource Identifier for Geographic Locations (‘geo’ URI)](https://datatracker.ietf.org/doc/rfc5870/)
2. [IETF RFC 7946 — The GeoJSON Format](https://datatracker.ietf.org/doc/html/rfc7946)

*Authored by **Naveed Afzal**, Founder & Senior QR Systems Architect at 2qrcode.com. Companion tools [FixPDF](https://fixpdf.org/) and [NAVISEO](https://naviseo.org/) are operated by Naveed Afzal.*`,
  },
];
