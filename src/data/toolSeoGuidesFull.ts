import {
  BlogPost,
  QRGeneratorTool,
  QRToolBacklinkAnchor,
  QRToolSEOArticle,
  QRToolSEOImage,
} from '../types/qr';
import { BLOG_POSTS } from './blogPosts';
import { TOOL_SEO_GUIDES } from './toolSeoGuides';
import { ToolTechnicalProfile } from './toolExtendedProfiles';

function extractMatchedPost(toolId: string): BlogPost | undefined {
  return (
    BLOG_POSTS.find((p) => p.relatedToolIds?.[0] === toolId) ||
    BLOG_POSTS.find((p) => p.relatedToolIds?.includes(toolId))
  );
}

function extractSecondImage(post: BlogPost | undefined, tool: QRGeneratorTool): QRToolSEOImage {
  if (post) {
    const match = post.content.match(/!\[([^\]]*)\]\(([^)]+)\)/);
    if (match && match[2]) {
      return {
        src: match[2],
        alt: match[1] || `${tool.name} QR code real-world print and scan setup`,
        caption:
          match[1] ||
          `Production field setup demonstrating ${tool.name} static QR deployment in physical print.`,
      };
    }
    if (post.featuredImage) {
      return {
        src: post.featuredImage,
        alt: post.featuredImageAlt || `${tool.name} QR code generator deployment showcase`,
        caption: `Real-world print workflow for ${tool.name} QR codes rendered at 300 DPI.`,
      };
    }
  }
  return {
    src: '/assets/aistudio/Portrait_professionnel_dans_un_bureau_moderne_7ddf5c42.png',
    alt: `${tool.name} QR code architecture by 2qrcode.com`,
    caption: `ISO/IEC 18004 static payload blueprint for ${tool.name} QR codes.`,
  };
}

function stripInlineImageBlocks(markdown: string): string {
  return markdown
    .split('\n\n')
    .filter((block) => !/^!\[[^\]]*\]\([^)]+\)\s*$/.test(block.trim()))
    .join('\n\n')
    .trim();
}

function extractFirstExternalReference(markdown: string): { label: string; url: string } {
  const match = markdown.match(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/i);
  if (match && match[2] && !match[2].includes('2qrcode.com')) {
    return { label: match[1], url: match[2] };
  }
  return {
    label: 'ISO/IEC 18004 QR Code Encoding Standard',
    url: 'https://www.iso.org/standard/62021.html',
  };
}

function buildToolLongTailKeywords(
  tool: QRGeneratorTool,
  post: BlogPost | undefined,
  techProfile: ToolTechnicalProfile
): string[] {
  const baseName = tool.name.toLowerCase();
  const candidates = [
    ...(post?.secondaryKeywords || []),
    `how to use ${baseName} qr code`,
    `where to use ${baseName} qr code in print`,
    `free permanent ${baseName} qr code generator without expiration`,
    `${techProfile.protocolStandard.toLowerCase()} qr code maker`,
  ];
  const primaryLower = (post?.primaryKeyword || '').toLowerCase();
  const seen = new Set<string>(primaryLower ? [primaryLower] : []);
  const deduped: string[] = [];

  for (const item of candidates) {
    const clean = item.trim();
    const norm = clean.toLowerCase();
    if (!clean || seen.has(norm)) continue;
    seen.add(norm);
    deduped.push(clean);
    if (deduped.length >= 6) break;
  }

  return deduped;
}

function buildToolBacklinks(
  tool: QRGeneratorTool,
  post: BlogPost | undefined
): QRToolBacklinkAnchor[] {
  const links: QRToolBacklinkAnchor[] = [];

  if (post) {
    links.push({
      anchorKeyword: `Read full ${tool.name} field study & blog`,
      targetType: 'post',
      target: post.slug,
      contextNote: `Open the dedicated editorial case study: "${post.title.slice(0, 72)}..."`,
    });
  }

  const relatedToolIds = (post?.relatedToolIds || [])
    .filter((id) => id && id !== tool.id)
    .slice(0, 2);

  for (const relId of relatedToolIds) {
    links.push({
      anchorKeyword: `${relId.toUpperCase()} QR Code Generator`,
      targetType: 'tool',
      target: relId,
      contextNote: `Pair your ${tool.name} workflow with a permanent ${relId} QR code for cross-channel touchpoints.`,
    });
  }

  links.push({
    anchorKeyword: 'Batch CSV Bulk QR Code Generator',
    targetType: 'view',
    target: 'batch',
    contextNote: `Generate hundreds of branded ${tool.name} QR variations from a spreadsheet into one ZIP file.`,
  });

  links.push({
    anchorKeyword: '10:1 Print Distance & 300 DPI Calculator',
    targetType: 'view',
    target: 'converter',
    contextNote: `Calculate minimum print millimeters for your ${tool.name} stickers, flyers, and posters.`,
  });

  const extRef = extractFirstExternalReference(post?.content || '');
  links.push({
    anchorKeyword: extRef.label,
    targetType: 'external',
    target: extRef.url,
    contextNote: `Official technical specification and interoperability reference for ${tool.name} payloads.`,
  });

  return links.slice(0, 6);
}

function buildSynthesizedToolGuide(
  tool: QRGeneratorTool,
  techProfile: ToolTechnicalProfile
): QRToolSEOArticle {
  const post = extractMatchedPost(tool.id);
  const firstImage: QRToolSEOImage = post?.featuredImage
    ? {
        src: post.featuredImage,
        alt: post.featuredImageAlt || `${tool.name} QR code real-world application`,
        caption:
          post.featuredImageAlt ||
          `Field deployment showcasing a custom ${tool.name} QR code built without redirect middlemen.`,
      }
    : extractSecondImage(post, tool);

  const secondImage = extractSecondImage(post, tool);

  const primaryKeyword =
    post?.primaryKeyword || `free ${tool.name.toLowerCase()} qr code generator`;
  const longTailKeywords = buildToolLongTailKeywords(tool, post, techProfile);

  const problemBullets = [
    `**Zero Manual Typing Errors:** Manually entering ${tool.name} details on mobile keyboards causes frequent typos, broken visits, and abandoned user sessions. Encoding structured \`${techProfile.protocolStandard}\` data removes friction in a single camera scan.`,
    `**No Subscription Lockouts or Expired Links:** Dynamic SaaS QR dashboards frequently shut off printed signs after free trials end. Every matrix generated here stores the complete payload statically on your device—never relying on rented redirect servers.`,
    `**Offline Privacy & Zero Tracking:** ${techProfile.offlineNote} Payload construction runs 100% inside your browser Canvas with zero external data logging.`,
    `**Print Longevity Across Surfaces:** Using **${techProfile.recommendedEc}** keeps scannability intact even when folded on packaging or adorned with a custom brand logo.`,
  ].join('\n- ');

  const placementBullets = tool.guide.whereToUse
    .map(
      (loc) =>
        `**${loc}:** Place a high-contrast ${tool.name} QR matrix sized at **${techProfile.minPrintSize}** with a crisp 4-module Quiet Zone border and concise call-to-action label.`
    )
    .join('\n- ');

  const industryBullets = tool.guide.whoCanProfit
    .map(
      (prof) =>
        `**${prof.role}:** ${prof.benefit}`
    )
    .join('\n- ');

  const stepList = tool.guide.howToUse
    .map((step, idx) => `${idx + 1}. ${step}`)
    .join('\n');

  const postBodyCleaned = post ? stripInlineImageBlocks(post.content) : '';

  const contentSections = [
    `### What ${tool.name} QR Codes Do & Which Problems They Solve`,
    `${tool.detailedDescription} Designed specifically around **${techProfile.protocolStandard}** and **${techProfile.encodingMode}**, this tool bridges offline physical media directly to digital action across ${techProfile.supportedApps}.`,
    `${tool.guide.wayToUse}`,
    `- ${problemBullets}`,
    `---`,
    `### Where to Use ${tool.name} QR Codes (High-Converting Placements & Audiences)`,
    `Selecting the right physical placement determines scan volume just as much as design contrast. Practitioners achieve the strongest conversion rates when placing **${tool.name}** matrices directly at high-intent decision moments:`,
    `- ${placementBullets}`,
    `#### Teams & Industries That Gain the Highest ROI`,
    `- ${industryBullets}`,
    `---`,
    `### How to Use & Print a Permanent ${tool.name} QR Code Step-by-Step`,
    `Follow this verified production sequence to generate, brand, and preflight your static ${tool.name} QR code before going to press:`,
    stepList,
    `**Technical Verification Checklist:** Export vector **SVG** for commercial brochures, signs, and labels, or high-resolution **PNG/JPG** for web decks. Keep foreground-to-background luminance contrast above 4:1, verify compatibility with **${techProfile.recommendedEc}**, and test real-world scan lock at your target distance using our [10:1 Print Metric Calculator](view:converter).`,
    postBodyCleaned ? `---\n\n${postBodyCleaned}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const keyTakeaways =
    post?.keyTakeaways && post.keyTakeaways.length > 0
      ? post.keyTakeaways
      : [
          `Encodes genuine ${techProfile.protocolStandard} syntax statically so printed ${tool.name} QR codes work permanently at $0/month.`,
          `Solves mobile typing friction across real-world placements including ${tool.guide.whereToUse.slice(0, 3).join(', ')}.`,
          `Pair ${techProfile.recommendedEc} with at least ${techProfile.minPrintSize} physical width for reliable first-frame focus.`,
          `Compatible natively across ${techProfile.supportedApps} with zero third-party redirect bloat.`,
        ];

  return {
    toolId: tool.id,
    seoTitle: techProfile.seoTitle,
    metaDescription: techProfile.metaDescription,
    primaryKeyword,
    longTailKeywords,
    lastUpdated: '2026-11-26',
    author: post?.author || 'Afzal Naveed',
    authorRole: post?.authorRole || 'Founder & ISO/IEC 18004 Systems Architect',
    headline: `${tool.name} QR Code Guide: Problems Solved, Real-World Placements & How to Use`,
    executiveSummary: `${tool.detailedDescription} Built on ${techProfile.protocolStandard} (${techProfile.encodingMode}), this free static generator creates lifetime-valid QR matrices inside your browser with zero account sign-ups, zero tracking proxies, and crisp SVG/PNG export.`,
    keyTakeaways,
    images: [firstImage, secondImage],
    backlinks: buildToolBacklinks(tool, post),
    content: contentSections,
    expandedFaqs: post?.faqs,
  };
}

const GUIDE_CACHE = new Map<string, QRToolSEOArticle>();

export function getFullToolSeoGuide(
  tool: QRGeneratorTool,
  techProfile: ToolTechnicalProfile
): QRToolSEOArticle {
  if (TOOL_SEO_GUIDES[tool.id]) {
    return TOOL_SEO_GUIDES[tool.id];
  }
  const cached = GUIDE_CACHE.get(tool.id);
  if (cached) {
    return cached;
  }
  const built = buildSynthesizedToolGuide(tool, techProfile);
  GUIDE_CACHE.set(tool.id, built);
  return built;
}
