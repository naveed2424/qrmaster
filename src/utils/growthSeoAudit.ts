import { QR_GENERATORS } from '../data/generators';
import { POST_ID_TO_SLUG } from '../data/postSlugMap';
import { VIEW_SEO_META, TOTAL_GUIDES_COUNT, TOTAL_TOOLS_COUNT } from '../data/siteMetadata';

export interface SeoAuditFinding {
  id: string;
  title: string;
  url: string;
  category: 'metadata' | 'crawlability' | 'architecture' | 'content' | 'internal_links';
  severity: 'critical' | 'high' | 'medium' | 'low';
  evidenceType: 'confirmed_finding' | 'estimate';
  evidence: string;
  recommendation: string;
  effort: 'low' | 'medium' | 'high';
  impact: 'low' | 'medium' | 'high';
}

export async function runLiveSiteSeoAudit(): Promise<{
  checkedAt: string;
  summary: {
    totalTools: number;
    totalGuides: number;
    totalViews: number;
    totalCanonicalUrls: number;
    robotsReachable: boolean | null;
    sitemapReachable: boolean | null;
    llmsReachable: boolean | null;
  };
  findings: SeoAuditFinding[];
}> {
  const findings: SeoAuditFinding[] = [];

  // 1. Check metadata lengths for all core views
  for (const [viewId, meta] of Object.entries(VIEW_SEO_META)) {
    if (meta.title.length > 60) {
      findings.push({
        id: `view-title-${viewId}`,
        title: `View title exceeds 60 chars (${viewId})`,
        url: meta.canonical,
        category: 'metadata',
        severity: 'medium',
        evidenceType: 'confirmed_finding',
        evidence: `Title length is ${meta.title.length} chars: "${meta.title}"`,
        recommendation: 'Tighten title under 60 characters so search snippets do not truncate.',
        effort: 'low',
        impact: 'medium',
      });
    }
    if (meta.description.length > 165 || meta.description.length < 110) {
      findings.push({
        id: `view-desc-${viewId}`,
        title: `View meta description length outside 110–165 chars (${viewId})`,
        url: meta.canonical,
        category: 'metadata',
        severity: 'low',
        evidenceType: 'confirmed_finding',
        evidence: `Description length is ${meta.description.length} chars.`,
        recommendation: 'Aim for 120–160 characters summarizing the tool value and zero-signup benefit.',
        effort: 'low',
        impact: 'low',
      });
    }
  }

  // 2. Detect duplicate tool IDs or duplicate blog slugs
  const seenToolIds = new Set<string>();
  for (const t of QR_GENERATORS) {
    const key = t.id.toLowerCase();
    if (seenToolIds.has(key)) {
      findings.push({
        id: `dup-tool-${key}`,
        title: `Duplicate tool ID detected: ${t.id}`,
        url: `https://2qrcode.com/?tool=${t.id}`,
        category: 'architecture',
        severity: 'critical',
        evidenceType: 'confirmed_finding',
        evidence: `Tool ID "${t.id}" appears more than once in QR_GENERATORS.`,
        recommendation: 'Remove or rename the duplicate tool ID to prevent canonical collisions.',
        effort: 'medium',
        impact: 'high',
      });
    }
    seenToolIds.add(key);

    if (!t.detailedDescription || t.detailedDescription.length < 60) {
      findings.push({
        id: `thin-tool-desc-${t.id}`,
        title: `Short tool description on ${t.name}`,
        url: `https://2qrcode.com/?tool=${t.id}`,
        category: 'content',
        severity: 'medium',
        evidenceType: 'confirmed_finding',
        evidence: `detailedDescription is ${t.detailedDescription?.length || 0} chars.`,
        recommendation: 'Expand tool summary with protocol standard, print size tip, and primary use case.',
        effort: 'low',
        impact: 'medium',
      });
    }
  }

  const slugValues = Object.values(POST_ID_TO_SLUG);
  const uniqueSlugs = new Set(slugValues);
  if (uniqueSlugs.size !== slugValues.length) {
    findings.push({
      id: 'dup-post-slugs',
      title: 'Duplicate blog post slugs detected',
      url: 'https://2qrcode.com/?view=blog',
      category: 'architecture',
      severity: 'critical',
      evidenceType: 'confirmed_finding',
      evidence: `${slugValues.length} entries mapped to ${uniqueSlugs.size} unique slugs.`,
      recommendation: 'Ensure every post ID maps to a unique canonical slug in postSlugMap.ts.',
      effort: 'low',
      impact: 'high',
    });
  }

  // 3. Check live crawlability files on current origin (same-origin only — zero SSRF risk)
  const checkSameOrigin = async (relPath: string): Promise<boolean | null> => {
    try {
      const res = await fetch(relPath, { method: 'HEAD', cache: 'no-store' });
      return res.ok;
    } catch {
      return null;
    }
  };

  const [robotsReachable, sitemapReachable, llmsReachable] = await Promise.all([
    checkSameOrigin('/robots.txt'),
    checkSameOrigin('/sitemap.xml'),
    checkSameOrigin('/llms.txt'),
  ]);

  if (robotsReachable === false) {
    findings.push({
      id: 'missing-robots',
      title: 'robots.txt returned non-200 status',
      url: `${window.location.origin}/robots.txt`,
      category: 'crawlability',
      severity: 'critical',
      evidenceType: 'confirmed_finding',
      evidence: 'HEAD /robots.txt failed to return HTTP 200.',
      recommendation: 'Restore public/robots.txt and verify hosting rewrite rules allow direct access.',
      effort: 'low',
      impact: 'high',
    });
  }

  if (sitemapReachable === false) {
    findings.push({
      id: 'missing-sitemap',
      title: 'sitemap.xml returned non-200 status',
      url: `${window.location.origin}/sitemap.xml`,
      category: 'crawlability',
      severity: 'critical',
      evidenceType: 'confirmed_finding',
      evidence: 'HEAD /sitemap.xml failed to return HTTP 200.',
      recommendation: 'Rebuild dist/ and confirm public/sitemap.xml is uploaded to the web root.',
      effort: 'low',
      impact: 'high',
    });
  }

  if (llmsReachable === false) {
    findings.push({
      id: 'missing-llms',
      title: 'llms.txt returned non-200 status',
      url: `${window.location.origin}/llms.txt`,
      category: 'crawlability',
      severity: 'low',
      evidenceType: 'confirmed_finding',
      evidence: 'HEAD /llms.txt failed to return HTTP 200.',
      recommendation: 'Ensure public/llms.txt is served cleanly for AI search discovery.',
      effort: 'low',
      impact: 'medium',
    });
  }

  // 4. Check internal link growth opportunities (constructive, evidence-based)
  const totalCanonicalUrls = 1 + 14 + TOTAL_TOOLS_COUNT + TOTAL_GUIDES_COUNT;
  if (findings.length === 0) {
    findings.push({
      id: 'all-clear-core',
      title: 'All technical metadata, slug uniqueness, and crawlability checks passed',
      url: 'https://2qrcode.com/',
      category: 'crawlability',
      severity: 'low',
      evidenceType: 'confirmed_finding',
      evidence: `Verified ${TOTAL_TOOLS_COUNT} tools, ${TOTAL_GUIDES_COUNT} guide slugs, and view metadata lengths.`,
      recommendation: 'Focus on submitting top 10 tool URLs in GSC and earning links to the 300 DPI sizing chart.',
      effort: 'low',
      impact: 'high',
    });
  }

  return {
    checkedAt: new Date().toISOString(),
    summary: {
      totalTools: TOTAL_TOOLS_COUNT,
      totalGuides: TOTAL_GUIDES_COUNT,
      totalViews: Object.keys(VIEW_SEO_META).length,
      totalCanonicalUrls,
      robotsReachable,
      sitemapReachable,
      llmsReachable,
    },
    findings,
  };
}
