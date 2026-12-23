export interface SisterSite {
  id: 'fixpdf' | 'naviseo';
  name: string;
  url: string;
  tagline: string;
  description: string;
}

export const SISTER_SITES: SisterSite[] = [
  {
    id: 'fixpdf',
    name: 'FixPDF (fixpdf.org)',
    url: 'https://fixpdf.org/',
    tagline: 'Free PDF Repair, Compress & Convert',
    description:
      'Repair corrupted PDFs, shrink heavy menu or manual files for instant mobile loading, and prepare print-ready documents before turning them into QR codes.',
  },
  {
    id: 'naviseo',
    name: 'NAVISEO (naviseo.org)',
    url: 'https://naviseo.org/',
    tagline: 'Free Technical SEO & Audit Tools',
    description:
      'Audit Core Web Vitals, crawlability, meta structure, and mobile usability on the landing pages behind your printed QR codes.',
  },
];
