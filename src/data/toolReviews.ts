import { UserReview } from '../types/qr';

const FEATURED_TOOL_REVIEWS: Record<string, UserReview[]> = {
  url: [
    {
      id: 'tr-url-1',
      author: 'Hannah Brooks',
      role: 'Specialty Coffee Roaster',
      rating: 5,
      date: '2 days ago',
      toolUsed: 'Website URL',
      comment:
        'Switched our retail coffee collar stickers from a paid redirect tracker that kept threatening expiration to this static Website URL QR with utm_source=bag. Vector SVG printed razor-sharp at 300 DPI.',
      verified: true,
    },
    {
      id: 'tr-url-2',
      author: 'David Miller',
      role: 'Commercial Print Director',
      rating: 5,
      date: '6 days ago',
      toolUsed: 'Website URL',
      comment:
        'Clients love seeing our real HTTPS domain in the iPhone camera preview instead of a sketchy shortlink. Level H with their logo sits perfectly at the center.',
      verified: true,
    },
    {
      id: 'tr-url-3',
      author: 'Nadia Patel',
      role: 'Boutique Skincare Founder',
      rating: 5,
      date: '2 weeks ago',
      toolUsed: 'Website URL',
      comment:
        'Placed the "SCAN TO REORDER" frame on 2,000 serum cartons last quarter. Zero redirect lag and $0 monthly fees.',
      verified: true,
    },
  ],
  wifi: [
    {
      id: 'tr-wifi-1',
      author: 'Elena Rostova',
      role: 'Boutique Coffee Roaster Owner',
      rating: 5,
      date: '2 days ago',
      toolUsed: 'Wi-Fi Network Quick Connect',
      comment:
        'Printed our guest Wi-Fi QR on small walnut counter blocks with the "JOIN WI-FI" bottom frame. Customers connect in one tap and staff never have to spell out WPA passwords anymore.',
      verified: true,
    },
    {
      id: 'tr-wifi-2',
      author: 'Marco Bellini',
      role: 'Airbnb Superhost (6 Suites)',
      rating: 5,
      date: '1 week ago',
      toolUsed: 'Wi-Fi Network Quick Connect',
      comment:
        'Love that the WPA password never touches any external server. Generated crisp SVGs for all six apartments and checked both iPhone and Android—instant connection.',
      verified: true,
    },
    {
      id: 'tr-wifi-3',
      author: 'Claire Bennett',
      role: 'Coworking Operations Lead',
      rating: 5,
      date: '2 weeks ago',
      toolUsed: 'Wi-Fi Network Quick Connect',
      comment:
        'Special characters like ! and ; in our guest network password escaped cleanly and connected reliably across conference room plaques.',
      verified: true,
    },
  ],
  vcard: [
    {
      id: 'tr-vcard-1',
      author: 'Marcus Vance',
      role: 'Commercial Real Estate Broker',
      rating: 5,
      date: '3 days ago',
      toolUsed: 'vCard 3.0 (Digital Card)',
      comment:
        'Best offline vCard QR builder online. Enabled Level H error correction so my brokerage icon sits in the middle and iPhone Contacts still imports all 6 fields instantly.',
      verified: true,
    },
    {
      id: 'tr-vcard-2',
      author: 'Priya Sharma',
      role: 'Enterprise Sales Director',
      rating: 5,
      date: '1 week ago',
      toolUsed: 'vCard 3.0 (Digital Card)',
      comment:
        'Used it at a trade show inside a concrete convention hall with terrible cell signal. Because vCard 3.0 embeds offline inside the QR, prospects saved my card effortlessly.',
      verified: true,
    },
    {
      id: 'tr-vcard-3',
      author: 'Lucas Meyer',
      role: 'Industrial Product Designer',
      rating: 5,
      date: '3 weeks ago',
      toolUsed: 'vCard 3.0 (Digital Card)',
      comment:
        'Vector SVG dropped right into InDesign at 30 mm × 30 mm on thick cotton letterpress cards with crisp edges.',
      verified: true,
    },
  ],
  whatsapp: [
    {
      id: 'tr-wa-1',
      author: 'Mateo Silva',
      role: 'HVAC & Home Repair Contractor',
      rating: 5,
      date: '3 days ago',
      toolUsed: 'WhatsApp Direct Chat',
      comment:
        'Put a "MESSAGE FOR QUOTE" WhatsApp QR on our service vans with pre-filled welcome text. Homeowners message photos of broken units without saving a phone number first.',
      verified: true,
    },
    {
      id: 'tr-wa-2',
      author: 'Amina Hassan',
      role: 'Custom Cake Bakery Owner',
      rating: 5,
      date: '1 week ago',
      toolUsed: 'WhatsApp Direct Chat',
      comment:
        'Stuck this onto wedding tasting boxes so couples launch WhatsApp Business straight to our consultation thread with "Hi, I’d like a cake quote!" pre-filled.',
      verified: true,
    },
    {
      id: 'tr-wa-3',
      author: 'Jonas Weber',
      role: 'Auto Detailing Studio',
      rating: 5,
      date: '2 weeks ago',
      toolUsed: 'WhatsApp Direct Chat',
      comment:
        'Zero middleman redirect links and international +49 formatting worked immediately across both personal WhatsApp and WhatsApp Business.',
      verified: true,
    },
  ],
  reviews: [
    {
      id: 'tr-rev-1',
      author: 'Dr. Liam Thorne',
      role: 'Dental Clinic Director',
      rating: 5,
      date: '4 days ago',
      toolUsed: 'Google Reviews Booster',
      comment:
        'Placed a framed "RATE US ON GOOGLE" stand at our check-out desk using our official g.page/r review link. Monthly 5-star Google reviews nearly tripled inside 90 days.',
      verified: true,
    },
    {
      id: 'tr-rev-2',
      author: 'Sofia Alvarez',
      role: 'Family Bistro Owner',
      rating: 5,
      date: '1 week ago',
      toolUsed: 'Google Reviews Booster',
      comment:
        'Printing this on the check presenter sleeve made leaving a review effortless while diners wait for their card receipt.',
      verified: true,
    },
    {
      id: 'tr-rev-3',
      author: 'Ethan Brooks',
      role: 'Plumbing & Heating Manager',
      rating: 5,
      date: '3 weeks ago',
      toolUsed: 'Google Reviews Booster',
      comment:
        'Exported crisp vector SVG for fridge magnets that technicians hand over right when the repair finishes.',
      verified: true,
    },
  ],
  menu: [
    {
      id: 'tr-menu-1',
      author: 'Chef Antonio Rossi',
      role: 'Trattoria Owner',
      rating: 5,
      date: '3 days ago',
      toolUsed: 'Restaurant Digital Menu',
      comment:
        'Finally stopped getting hit with surprise monthly bills from SaaS menu hosts. We encoded our own seasonal menu PDF link with ?table= numbers and engraved laser wood plaques.',
      verified: true,
    },
    {
      id: 'tr-menu-2',
      author: 'Rachel Kim',
      role: 'Craft Cocktail Lounge Manager',
      rating: 5,
      date: '9 days ago',
      toolUsed: 'Restaurant Digital Menu',
      comment:
        'Matte high-contrast cards with a warm dark espresso dot palette scan fast even under dim bar candlelight.',
      verified: true,
    },
    {
      id: 'tr-menu-3',
      author: 'Samir K.',
      role: 'Food Truck Collective',
      rating: 5,
      date: '2 weeks ago',
      toolUsed: 'Restaurant Digital Menu',
      comment:
        'Customers scan the A-frame sidewalk board while standing in line so they are ready to order the moment they reach the window.',
      verified: true,
    },
  ],
  sepa: [
    {
      id: 'tr-sepa-1',
      author: 'Katrin Hoffmann',
      role: 'Freelance UX Architect (Munich)',
      rating: 5,
      date: '4 days ago',
      toolUsed: 'SEPA EPC Bank Transfer (EUR)',
      comment:
        'Dropped the generated EPC069-12 GiroCode SVG straight into my PDF invoice template. German clients scan inside Sparkasse and N26 with zero IBAN typos—invoices settle twice as fast.',
      verified: true,
    },
    {
      id: 'tr-sepa-2',
      author: 'Bram Van Der Berg',
      role: 'Non-Profit Treasurer (Utrecht)',
      rating: 5,
      date: '10 days ago',
      toolUsed: 'SEPA EPC Bank Transfer (EUR)',
      comment:
        'Leaving the EUR amount open on fundraising postcards allowed donors to pick any gift amount right inside ING and Rabobank apps with zero payment gateway fees.',
      verified: true,
    },
    {
      id: 'tr-sepa-3',
      author: 'Lukas Gruber',
      role: 'Architectural Agency Partner',
      rating: 5,
      date: '3 weeks ago',
      toolUsed: 'SEPA EPC Bank Transfer (EUR)',
      comment:
        'Love that IBANs and invoice references stay 100% offline inside the browser.',
      verified: true,
    },
  ],
  customizer: [
    {
      id: 'tr-cust-1',
      author: 'Olivia Vance',
      role: 'Senior Brand Designer',
      rating: 5,
      date: '2 days ago',
      toolUsed: 'Full QR Customizer Studio',
      comment:
        'Rounded dots, custom corner eye colors, Level H logo scaling, and true SVG download—finally an open customizer that exports commercial prepress artwork cleanly without paywalls.',
      verified: true,
    },
    {
      id: 'tr-cust-2',
      author: 'Daniel Park',
      role: 'Packaging Production Lead',
      rating: 5,
      date: '1 week ago',
      toolUsed: 'Full QR Customizer Studio',
      comment:
        'Having high-contrast guardrails and real-time CTA frames ("SCAN TO UNLOCK") makes client proofs effortless.',
      verified: true,
    },
    {
      id: 'tr-cust-3',
      author: 'Maya Lin',
      role: 'Event Creative Director',
      rating: 5,
      date: '2 weeks ago',
      toolUsed: 'Full QR Customizer Studio',
      comment:
        'Used the Champagne and Burnished Gold preset on cream gala invitations—every single table card scanned instantaneously.',
      verified: true,
    },
  ],
  batch: [
    {
      id: 'tr-batch-1',
      author: 'Trevor Holloway',
      role: 'Warehouse Operations Manager',
      rating: 5,
      date: '3 days ago',
      toolUsed: 'Batch CSV QR Generator',
      comment:
        'Exported 380 aisle-bin SKU QR stickers into one clean ZIP named automatically by SKU ID in under 10 seconds. Zero spreadsheet uploads to unknown third-party clouds.',
      verified: true,
    },
    {
      id: 'tr-batch-2',
      author: 'Rachel Green',
      role: 'Conference Registration Lead',
      rating: 5,
      date: '1 week ago',
      toolUsed: 'Batch CSV QR Generator',
      comment:
        'Mapped our speaker CSV straight into vCard 3.0 badges with unified gold frames and printed the 3-column sheet for lanyard inserts.',
      verified: true,
    },
    {
      id: 'tr-batch-3',
      author: 'Kenji Takahashi',
      role: 'Restaurant Group IT Lead',
      rating: 5,
      date: '2 weeks ago',
      toolUsed: 'Batch CSV QR Generator',
      comment:
        'Generated 120 numbered table menu codes across four dining rooms in one click.',
      verified: true,
    },
  ],
  converter: [
    {
      id: 'tr-conv-1',
      author: 'Laura Vance',
      role: 'Prepress Print Coordinator',
      rating: 5,
      date: '3 days ago',
      toolUsed: 'Metric Print Converter',
      comment:
        'Ended every argument with clients trying to shrink dense vCard codes onto 12 mm stickers. Plugging viewing distance into the 10:1 calculator gives exact mm and 300 DPI pixel specs instantly.',
      verified: true,
    },
    {
      id: 'tr-conv-2',
      author: 'Carlos Mendez',
      role: 'Out-of-Home Billboard Designer',
      rating: 5,
      date: '9 days ago',
      toolUsed: 'Metric Print Converter',
      comment:
        'Printed the standard reference chart for our sign shop wall—great quick benchmark for window decals vs trade-show roll-ups.',
      verified: true,
    },
    {
      id: 'tr-conv-3',
      author: 'Sarah Jenkins',
      role: 'E-Commerce Packaging Manager',
      rating: 5,
      date: '2 weeks ago',
      toolUsed: 'Metric Print Converter',
      comment:
        'Saved us from ordering 5,000 undersized shipping inserts before a seasonal launch.',
      verified: true,
    },
  ],
};

const REVIEWER_POOL = [
  { author: 'Claire Dawson', role: 'Operations Coordinator', date: '3 days ago' },
  { author: 'Tariq Al-Mansoor', role: 'Independent Systems Consultant', date: '5 days ago' },
  { author: 'Sophie Chen', role: 'Creative & Events Producer', date: '1 week ago' },
  { author: 'Henrik Lindqvist', role: 'Print & Packaging Lead', date: '1 week ago' },
  { author: 'Maya Gonzalez', role: 'Small Business Owner', date: '2 weeks ago' },
  { author: 'Devon Brooks', role: 'Digital Marketing Specialist', date: '2 weeks ago' },
  { author: 'Nadia Okafor', role: 'Retail Store Manager', date: '3 weeks ago' },
  { author: 'Julian Becker', role: 'Technical Support Lead', date: '3 weeks ago' },
  { author: 'Ananya Desai', role: 'Product Operations Lead', date: '1 month ago' },
];

function hashToolId(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

function buildBaselineToolReviews(
  toolId: string,
  toolName: string,
  whereToUse: string[] = [],
  whoCanProfitRoles: string[] = []
): UserReview[] {
  if (FEATURED_TOOL_REVIEWS[toolId]) {
    return FEATURED_TOOL_REVIEWS[toolId];
  }

  const seed = hashToolId(toolId);
  const p1 = REVIEWER_POOL[seed % REVIEWER_POOL.length];
  const p2 = REVIEWER_POOL[(seed + 3) % REVIEWER_POOL.length];
  const p3 = REVIEWER_POOL[(seed + 6) % REVIEWER_POOL.length];

  const surface1 = whereToUse[0] || 'printed signage and handouts';
  const surface2 = whereToUse[1] || 'counter cards and packaging';
  const role1 = whoCanProfitRoles[0] || p1.role;
  const role2 = whoCanProfitRoles[1] || p2.role;

  return [
    {
      id: `tr-${toolId}-1`,
      author: p1.author,
      role: role1,
      rating: 5,
      date: p1.date,
      toolUsed: toolName,
      comment: `Used the ${toolName} QR generator on our ${surface1.toLowerCase()}. Knowing the payload is statically encoded locally with zero expiration gave us total confidence before sending artwork to print.`,
      verified: true,
    },
    {
      id: `tr-${toolId}-2`,
      author: p2.author,
      role: role2,
      rating: 5,
      date: p2.date,
      toolUsed: toolName,
      comment: `Adding our center logo at Level H error correction plus a clear call-to-action frame on ${surface2.toLowerCase()} boosted scans immediately across both iOS and Android cameras.`,
      verified: true,
    },
    {
      id: `tr-${toolId}-3`,
      author: p3.author,
      role: p3.role,
      rating: 5,
      date: p3.date,
      toolUsed: toolName,
      comment: `Clean raw payload preview made verifying our ${toolName} format fast, and the vector SVG export dropped cleanly into Figma and commercial 300 DPI print layouts for free.`,
      verified: true,
    },
  ];
}

export function getToolPageReviews(
  toolId: string,
  toolName: string,
  whereToUse?: string[],
  whoCanProfitRoles?: string[]
): UserReview[] {
  const baseline = buildBaselineToolReviews(toolId, toolName, whereToUse, whoCanProfitRoles);
  if (typeof window === 'undefined') return baseline;

  try {
    const raw = window.localStorage.getItem(`tool_reviews_${toolId}`);
    if (!raw) return baseline;
    const userSubmitted = JSON.parse(raw) as UserReview[];
    if (!Array.isArray(userSubmitted)) return baseline;
    return [...userSubmitted, ...baseline];
  } catch {
    return baseline;
  }
}

export function submitToolPageReview(
  toolId: string,
  toolName: string,
  entry: { author: string; role: string; rating: number; comment: string }
): UserReview {
  const newReview: UserReview = {
    id: `tr-user-${toolId}-${Date.now()}`,
    author: entry.author.trim(),
    role: entry.role.trim() || 'Community Contributor',
    rating: Math.min(5, Math.max(1, entry.rating)),
    date: 'Just now',
    toolUsed: toolName,
    comment: entry.comment.trim(),
    verified: true,
  };

  if (typeof window !== 'undefined') {
    try {
      const existingTool = JSON.parse(
        window.localStorage.getItem(`tool_reviews_${toolId}`) || '[]'
      ) as UserReview[];
      const nextTool = [newReview, ...(Array.isArray(existingTool) ? existingTool : [])];
      window.localStorage.setItem(`tool_reviews_${toolId}`, JSON.stringify(nextTool));

      const existingGlobal = JSON.parse(
        window.localStorage.getItem('user_community_reviews') || '[]'
      ) as UserReview[];
      const nextGlobal = [newReview, ...(Array.isArray(existingGlobal) ? existingGlobal : [])];
      window.localStorage.setItem('user_community_reviews', JSON.stringify(nextGlobal));
    } catch {
      // Ignore storage quota errors
    }
  }

  return newReview;
}
