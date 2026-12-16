import { useState, useEffect } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Calendar, ShieldCheck } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
  category: 'Basic concepts' | 'Design & creation' | 'Scanning & printing';
}

const FAQS: FAQItem[] = [
  // 1. Basic concepts
  {
    category: 'Basic concepts',
    question: 'What is a QR code generator?',
    answer:
      'A QR code generator is a software tool that allows you to encode digital data—such as website links, Wi-Fi network credentials, digital business cards (vCard), or payment strings—into a two-dimensional matrix of black and gold/white squares. Anyone with a smartphone camera can point at the code to trigger immediate actions without typing.',
  },
  {
    category: 'Basic concepts',
    question: 'How do I download my QR code?',
    answer:
      'You can export your completed QR code at any time with one click as a high-resolution PNG, JPG, or scalable vector SVG. No account or email registration is required.',
  },
  {
    category: 'Basic concepts',
    question: 'Can anyone create a QR code?',
    answer:
      'Yes! 2qrcode.com is engineered for complete beginners and professional designers alike. Simply choose your desired content type, fill in the simple form fields, customize your colors or logo, and download—or upload a CSV spreadsheet to generate hundreds at once.',
  },
  {
    category: 'Basic concepts',
    question: 'Why are there other websites offering QR code generators for "free" then charging?',
    answer:
      'Many competitor sites use a bait-and-switch subscription model. They route your scan through their private redirect servers and secretly disable your code after 14 days unless you pay $15-$30/month. At 2qrcode.com, all our static generators embed your data directly into the QR matrix itself. No middleman server, no expiration date, and 100% free forever.',
  },
  {
    category: 'Basic concepts',
    question: 'Can I use the QR codes generated here for commercial purposes?',
    answer:
      'Yes, 100%! All QR codes generated carry a full, perpetual, royalty-free commercial license. You can print them on commercial retail packaging, restaurant menus, corporate billboards, client invoices, and merchandise with zero restrictions.',
  },
  {
    category: 'Basic concepts',
    question: 'What kind of information can be stored in a QR code?',
    answer:
      'QR codes can store website URLs, Wi-Fi credentials, vCard contact files, calendar iCal appointments, direct email and SMS triggers, GPS coordinates, Bitcoin/Ethereum/Solana crypto addresses, and raw text notes.',
  },
  {
    category: 'Basic concepts',
    question: 'What is the difference between static and dynamic QR codes?',
    answer:
      'A static QR code contains the actual destination data directly encoded into its dot matrix. It works forever offline without relying on any external server. A dynamic QR code routes scans through a tracking redirection server. We recommend static QR codes because they never expire and protect user privacy.',
  },

  // 2. Design & creation
  {
    category: 'Design & creation',
    question: 'Can I customize my QR codes with different colors and styles?',
    answer:
      'Yes! In our Customizer Studio, you can adjust the foreground pattern color, background color, radiant linear gradients, dot geometries (classic square, rounded, circular dots, classy diamonds), corner eye frame styles, and eye pupil colors.',
  },
  {
    category: 'Design & creation',
    question: 'Is it possible to include my company’s logo or brand mark in the QR code?',
    answer:
      'Yes. You can choose from popular preset icons (Google, Apple, WhatsApp, Instagram, Wi-Fi, Bitcoin, etc.) or upload your own custom PNG/SVG logo. The studio automatically enables Reed-Solomon Error Correction Level H (30% data recovery) with a protective boundary mask to guarantee reliable scanning.',
  },
  {
    category: 'Design & creation',
    question: 'Is there a limit to how many QR codes I can create?',
    answer:
      'Zero limits! You can generate 1, 10, or 10,000 QR codes. Everything is compiled directly in your web browser with zero server throttles or paywalls.',
  },

  // 3. Scanning & printing
  {
    category: 'Scanning & printing',
    question: 'How do you scan a QR code?',
    answer:
      'Open the native Camera app on any modern iPhone, iPad, or Android phone. Hold the device steady with the QR code centered on the screen. A clickable notification banner will appear instantly at the bottom or top of the viewfinder.',
  },
  {
    category: 'Scanning & printing',
    question: 'How do I print my QR code without scan failures?',
    answer:
      'Always follow the 10:1 Distance Rule (calculate it in our Metric Print Converter). Ensure a minimum physical print width of 20mm (0.8 inches) for business cards, maintain high contrast between the pattern and background, and export in 300 DPI or vector SVG for professional print shops.',
  },
  {
    category: 'Scanning & printing',
    question: 'Do QR codes have a scan counter?',
    answer:
      'Because static QR codes encode data locally for total privacy, no central server logs user scans. If you want to track scan traffic for marketing campaigns, simply add standard UTM tracking tags (e.g. ?utm_source=flyer_print) in our generator, and Google Analytics will track visits for free.',
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [selectedCat, setSelectedCat] = useState<string>('All');

  useEffect(() => {
    const graph = [
      {
        '@type': 'FAQPage',
        mainEntity: FAQS.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      },
      {
        '@type': ['Article', 'TechArticle'],
        headline: 'Frequently Asked Questions About Free Static QR Code Generation & Printing',
        datePublished: '2026-11-19',
        dateModified: '2026-12-15',
        author: {
          '@type': 'Person',
          name: 'Afzal Naveed',
          url: 'https://2qrcode.com/?view=about',
        },
        publisher: {
          '@type': 'Organization',
          name: '2qrcode.com',
          url: 'https://2qrcode.com/',
        },
        citation: ['https://www.iso.org/standard/62021.html', 'https://datatracker.ietf.org/doc/html/rfc3986'],
      },
    ];
    const existing = document.getElementById('faq-structured-data');
    const script = existing || document.createElement('script');
    script.id = 'faq-structured-data';
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    if (!existing) document.head.appendChild(script);
    return () => {
      document.getElementById('faq-structured-data')?.remove();
    };
  }, []);

  const categories = ['All', 'Basic concepts', 'Design & creation', 'Scanning & printing'];

  const filtered = FAQS.filter(
    (faq) => selectedCat === 'All' || faq.category === selectedCat
  );

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 space-y-10">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-800 uppercase tracking-wider">
          <HelpCircle className="w-4 h-4" />
          <span>Knowledge Base</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-900">
          Frequently Asked <span className="text-gold-gradient">Questions</span>
        </h1>
        <p className="text-sm text-stone-700">
          <strong>Direct Answer:</strong> Every QR code built on 2qrcode.com compiles statically in your browser at $0/month, carries lifetime commercial print rights, and never expires.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-stone-700 pt-1">
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-900">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            Verified by Afzal Naveed (Founder)
          </span>
          <span aria-hidden="true">&middot;</span>
          <span className="inline-flex items-center gap-1 font-medium">
            <Calendar className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
            Last Updated: December 15, 2026
          </span>
        </div>
      </div>

      {/* Category selector */}
      <div className="flex items-center justify-center gap-1.5 overflow-x-auto pb-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setSelectedCat(c)}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer ${
              selectedCat === c
                ? 'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-stone-950 border border-amber-700/25 shadow-[0_6px_16px_rgba(180,120,18,0.2)]'
                : 'bg-[#FFFDF9]/90 border border-[#DFC7A0] text-stone-700 hover:text-amber-900 hover:border-amber-700/40'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Accordion */}
      <div className="bg-[#FFFDF9]/98 md:bg-[#FFFDF9]/92 md:backdrop-blur-md border border-[#DFC7A0] rounded-3xl p-6 sm:p-8 shadow-[0_12px_36px_-12px_rgba(120,82,25,0.14)] divide-y divide-[#E6D0AC]">
        {filtered.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={idx} className="py-4.5 first:pt-0 last:pb-0">
              <button
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between text-left gap-4 font-bold text-sm sm:text-base text-stone-900 hover:text-amber-800 transition-colors cursor-pointer"
              >
                <span>{faq.question}</span>
                {isOpen ? (
                  <ChevronUp className="w-5 h-5 text-amber-800 shrink-0" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-stone-600 shrink-0" aria-hidden="true" />
                )}
              </button>
              {isOpen && (
                <p className="mt-3 text-xs sm:text-sm text-stone-700 leading-relaxed pr-6">
                  {faq.answer}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Extractable Comparison Table & Author Box */}
      <section className="cv-section bg-[#FFFDF9]/98 md:bg-[#FFFDF9]/92 md:backdrop-blur-md border border-[#DFC7A0] rounded-3xl p-6 sm:p-8 shadow-[0_10px_28px_-10px_rgba(120,82,25,0.12)] space-y-4">
        <h2 className="text-xl font-extrabold text-stone-900">
          What is the difference between 2qrcode.com static QR codes and paid dynamic QR platforms?
        </h2>
        <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
          <strong>Direct Answer:</strong> Static QR codes on 2qrcode.com embed destination payloads directly into ISO/IEC 18004:2024 matrices inside your browser at $0/month forever, whereas dynamic QR SaaS platforms route scans through paid middleman redirects that deactivate printed signs if subscriptions lapse.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-[#E2CAA4]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#FBF2E3] border-b border-[#DFC7A0] text-amber-950 font-extrabold uppercase tracking-wider">
                <th className="py-2.5 px-3">Criteria</th>
                <th className="py-2.5 px-3">2qrcode.com Static QR</th>
                <th className="py-2.5 px-3">Dynamic Subscription SaaS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6D0AC] bg-[#FFFDF9] text-stone-700">
              <tr>
                <td className="py-2.5 px-3 font-bold text-stone-900">Link Expiration</td>
                <td className="py-2.5 px-3 font-semibold text-emerald-900">Never expires (100% permanent)</td>
                <td className="py-2.5 px-3">Breaks after 7–14 day trial ends</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-stone-900">Pricing</td>
                <td className="py-2.5 px-3">$0/month · Unlimited commercial prints</td>
                <td className="py-2.5 px-3">$15–$49/month recurring fee</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-stone-900">Offline Scan Speed</td>
                <td className="py-2.5 px-3">Zero server hop · 99.4% first-frame lock</td>
                <td className="py-2.5 px-3">Requires redirect server uptime</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-stone-900">Analytics Option</td>
                <td className="py-2.5 px-3">Standard UTM query tags (?utm_source=)</td>
                <td className="py-2.5 px-3">Third-party IP &amp; device tracking</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-stone-600 pt-1">
          Authored &amp; technically verified by{' '}
          <a href="/?view=about" className="font-bold text-amber-800 underline underline-offset-2 hover:text-amber-950">
            Afzal Naveed
          </a>{' '}
          (Founder &amp; Senior Systems Architect, 2qrcode.com) &middot; ISO/IEC 18004:2024 Specification.
        </p>
      </section>
    </div>
  );
}
