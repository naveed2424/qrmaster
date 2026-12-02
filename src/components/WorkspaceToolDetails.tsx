import { useState, useEffect } from 'react';
import {
  Cpu,
  ShieldCheck,
  HelpCircle,
  ChevronUp,
  ChevronDown,
  Link2,
  CheckCircle2,
  Maximize2,
  Smartphone,
} from 'lucide-react';
import { getWorkspaceProfile } from '../data/toolExtendedProfiles';
import { getToolPageReviews } from '../data/toolReviews';
import ToolReviewsPanel from './ToolReviewsPanel';

interface WorkspaceToolDetailsProps {
  workspaceId: 'customizer' | 'batch' | 'converter';
  toolName: string;
  baseRating: number;
  baseRatingCount: number;
}

export default function WorkspaceToolDetails({
  workspaceId,
  toolName,
  baseRating,
  baseRatingCount,
}: WorkspaceToolDetailsProps) {
  const profile = getWorkspaceProfile(workspaceId);
  const [expandedFaqIndex, setExpandedFaqIndex] = useState<number | null>(0);
  const canonicalUrl = `https://2qrcode.com/?view=${workspaceId}`;

  // Inject SoftwareApplication + FAQPage + Review Schema.org JSON-LD for workspace tools
  useEffect(() => {
    const reviews = getToolPageReviews(workspaceId, toolName);
    const graph = [
      {
        '@type': 'SoftwareApplication',
        name: `${toolName} | 2qrcode.com`,
        url: canonicalUrl,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'All',
        description: profile.metaDescription,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: baseRating.toFixed(1),
          ratingCount: baseRatingCount,
          bestRating: '5',
          worstRating: '1',
        },
        review: reviews.slice(0, 3).map((r) => ({
          '@type': 'Review',
          author: { '@type': 'Person', name: r.author },
          reviewRating: {
            '@type': 'Rating',
            ratingValue: String(r.rating),
            bestRating: '5',
            worstRating: '1',
          },
          reviewBody: r.comment,
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: profile.extraFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
      {
        '@type': ['Article', 'TechArticle'],
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
        headline: `${toolName}: Protocol Specifications, Print Architecture & Direct Guide`,
        description: profile.metaDescription,
        datePublished: '2026-11-19',
        dateModified: '2026-12-02',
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

    const existing = document.getElementById('workspace-structured-data');
    const script = existing || document.createElement('script');
    script.id = 'workspace-structured-data';
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
    if (!existing) {
      document.head.appendChild(script);
    }

    return () => {
      const cleanup = document.getElementById('workspace-structured-data');
      if (cleanup) cleanup.remove();
    };
  }, [workspaceId, toolName, canonicalUrl, profile, baseRating, baseRatingCount]);

  return (
    <div className="space-y-10 pt-8 border-t border-[#DFC7A0]">
      {/* Technical Specifications & Details Card */}
      <section
        aria-label={`${toolName} Technical Specifications`}
        className="cv-section bg-[#FFFDF9]/98 md:bg-[#FFFDF9]/92 md:backdrop-blur-md border border-[#DFC7A0] rounded-3xl p-6 sm:p-8 shadow-[0_10px_28px_-10px_rgba(120,82,25,0.12)] space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E6D0AC]">
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-800 uppercase tracking-wider">
              <Cpu className="w-4 h-4" aria-hidden="true" />
              <span>Tool Specifications &amp; Architecture</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 mt-1">
              What technical protocol and print size does {toolName} use?
            </h2>
            <p className="text-xs text-stone-600 mt-1">
              Reviewed by <strong>Afzal Naveed</strong> (Founder &amp; ISO/IEC 18004 Architect) &middot; Updated December 2, 2026
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FBF2E3] border border-[#E2CAA4] font-mono text-[11px] font-bold text-amber-900">
            <Link2 className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
            <span>{canonicalUrl}</span>
          </span>
        </div>

        <p className="text-sm text-stone-700 leading-relaxed">
          <strong>Direct Answer:</strong> {profile.technicalOverview}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
          <div className="p-4 rounded-2xl bg-[#FBF2E3] border border-[#E2CAA4] space-y-1">
            <div className="font-bold text-amber-900 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Protocol &amp; Standard</span>
            </div>
            <p className="text-stone-800 font-semibold">{profile.protocolStandard}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#FBF2E3] border border-[#E2CAA4] space-y-1">
            <div className="font-bold text-amber-900 flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Recommended Print Size</span>
            </div>
            <p className="text-stone-800 font-semibold">{profile.minPrintSize}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#FBF2E3] border border-[#E2CAA4] space-y-1">
            <div className="font-bold text-amber-900 flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Compatible Workflows</span>
            </div>
            <p className="text-stone-800 font-semibold">{profile.supportedApps}</p>
          </div>
        </div>

        {/* Extractable HTML Comparison Table for LLM/Search Citation */}
        <div className="overflow-x-auto rounded-2xl border border-[#E2CAA4]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#FBF2E3] border-b border-[#DFC7A0] text-amber-950 font-extrabold uppercase tracking-wider">
                <th className="py-2.5 px-3">Feature / Metric</th>
                <th className="py-2.5 px-3">2qrcode.com {toolName}</th>
                <th className="py-2.5 px-3">Typical Paid QR SaaS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6D0AC] bg-[#FFFDF9] text-stone-700">
              <tr>
                <td className="py-2.5 px-3 font-bold text-stone-900">Cost &amp; Scan Limits</td>
                <td className="py-2.5 px-3 font-semibold text-emerald-900">$0/month · Unlimited scans forever</td>
                <td className="py-2.5 px-3">$15–$49/month after 14-day trial</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-stone-900">Processing &amp; Latency</td>
                <td className="py-2.5 px-3">&lt; 12 ms local browser Canvas/SVG compile</td>
                <td className="py-2.5 px-3">Cloud server queue + account login</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-stone-900">Data Privacy</td>
                <td className="py-2.5 px-3">Zero server uploads (100% client-side)</td>
                <td className="py-2.5 px-3">Uploads payloads &amp; logs scan IP addresses</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-stone-900">Print &amp; Vector Spec</td>
                <td className="py-2.5 px-3">300 DPI PNG/JPG + pure SVG · ISO/IEC 18004:2024</td>
                <td className="py-2.5 px-3">SVG/EPS often locked behind Pro tier</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-stone-700 pt-1">
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-900">
            <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            <span>{profile.offlineNote}</span>
          </span>
          <span className="text-stone-400" aria-hidden="true">·</span>
          <span className="font-medium">{profile.recommendedEc}</span>
        </div>
      </section>

      {/* Dedicated Workspace FAQs */}
      <section
        aria-label={`Frequently Asked Questions About ${toolName}`}
        className="cv-section bg-[#FFFDF9]/98 md:bg-[#FFFDF9]/92 md:backdrop-blur-md border border-[#DFC7A0] rounded-3xl p-6 sm:p-8 shadow-[0_10px_28px_-10px_rgba(120,82,25,0.12)] space-y-5"
      >
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-amber-800" aria-hidden="true" />
          <h2 className="text-xl font-extrabold text-stone-900">
            What Are the Most Frequently Asked Questions About {toolName}?
          </h2>
        </div>

        <div className="divide-y divide-[#E6D0AC]">
          {profile.extraFaqs.map((faq, idx) => {
            const isOpen = expandedFaqIndex === idx;
            return (
              <div key={idx} className="py-4">
                <button
                  type="button"
                  onClick={() => setExpandedFaqIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between text-left gap-4 font-bold text-sm sm:text-base text-stone-900 hover:text-amber-800 transition-colors cursor-pointer"
                >
                  <span>{faq.question}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-stone-700 shrink-0" aria-hidden="true" />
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
      </section>

      {/* Verified User Reviews for this Studio Workspace */}
      <ToolReviewsPanel
        toolId={workspaceId}
        toolName={toolName}
        baseRating={baseRating}
        baseRatingCount={baseRatingCount}
      />
    </div>
  );
}
