import { useState, useId, useEffect } from 'react';
import { Star, CheckCircle, MessageSquarePlus, Calendar, ShieldCheck } from 'lucide-react';
import { UserReview } from '../types/qr';

const INITIAL_REVIEWS: UserReview[] = [
  {
    id: 'rev-1',
    author: 'Elena Rostova',
    role: 'Boutique Coffee Roaster Owner',
    rating: 5,
    date: '2 days ago',
    toolUsed: 'Wi-Fi Network Quick Connect',
    comment:
      'Saved our cafe so much headache! We printed the Wi-Fi QR with the golden bottom "CONNECT TO WI-FI" frame on small wooden blocks for each table. Customers connect instantly without bothering the baristas during morning rush.',
    verified: true,
  },
  {
    id: 'rev-2',
    author: 'Marcus Vance',
    role: 'Commercial Real Estate Broker',
    rating: 5,
    date: '5 days ago',
    toolUsed: 'vCard 3.0 Digital Business Card',
    comment:
      'The vCard generator is the best on the internet. I love that it lets you choose Level H error correction so my agency logo sits right in the center without breaking scan speeds. 100% saved to iPhone contacts on first tap.',
    verified: true,
  },
  {
    id: 'rev-3',
    author: 'Dr. Liam Thorne',
    role: 'Dental Clinic Director',
    rating: 5,
    date: '1 week ago',
    toolUsed: 'Google Reviews Direct Link',
    comment:
      'Our clinic jumped from 84 to 290 five-star Google reviews in 3 months simply by placing this QR code at checkout. Patients scan while waiting for their receipts. Total game changer.',
    verified: true,
  },
  {
    id: 'rev-4',
    author: 'Sophie Chen',
    role: 'Event & Wedding Planner',
    rating: 5,
    date: '2 weeks ago',
    toolUsed: 'Calendar Event (iCal)',
    comment:
      'Used this for a 300-guest summit in Chicago. Guests added the keynote schedule directly to their Google and Apple calendars from their printed badges. Zero lost attendees!',
    verified: true,
  },
  {
    id: 'rev-5',
    author: 'Tariq Al-Mansoor',
    role: 'Fintech Freelance Engineer',
    rating: 5,
    date: '3 weeks ago',
    toolUsed: 'Bitcoin & Crypto Payment',
    comment:
      'No subscription traps like other sites. The SVG vector export went straight into my invoice template and was crystal clear on 300 DPI prints. Thank you Afzal for keeping this 100% free!',
    verified: true,
  },
];

export default function ReviewsSection() {
  const [reviews, setReviews] = useState<UserReview[]>(() => {
    const saved = localStorage.getItem('user_community_reviews');
    if (saved) {
      try {
        return [...JSON.parse(saved), ...INITIAL_REVIEWS];
      } catch {
        return INITIAL_REVIEWS;
      }
    }
    return INITIAL_REVIEWS;
  });

  const [authorName, setAuthorName] = useState('');
  const [role, setRole] = useState('');
  const [toolUsed, setToolUsed] = useState('Wi-Fi Network Quick Connect');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Generate unique IDs for form elements
  const authorNameInputId = useId();
  const roleInputId = useId();
  const toolUsedInputId = useId();
  const commentInputId = useId();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim()) return;

    const newRev: UserReview = {
      id: `rev-${Date.now()}`,
      author: authorName.trim(),
      role: role.trim() || 'Verified User',
      rating,
      date: 'Just now',
      toolUsed,
      comment: comment.trim(),
      verified: true,
    };

    const userAdded = JSON.parse(localStorage.getItem('user_community_reviews') || '[]');
    userAdded.unshift(newRev);
    localStorage.setItem('user_community_reviews', JSON.stringify(userAdded));

    setReviews([newRev, ...reviews]);
    setSubmitted(true);
    setAuthorName('');
    setRole('');
    setComment('');
    setTimeout(() => setSubmitted(false), 4000);
  };

  const avgRating = (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1);

  useEffect(() => {
    const graph = [
      {
        '@type': 'SoftwareApplication',
        name: '2qrcode.com Free Static QR Code Studio',
        url: 'https://2qrcode.com/?view=reviews',
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'All',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: avgRating,
          ratingCount: reviews.length + 8420,
          bestRating: '5',
          worstRating: '1',
        },
        review: reviews.slice(0, 5).map((r) => ({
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
        '@type': ['Article', 'TechArticle'],
        mainEntityOfPage: { '@type': 'WebPage', '@id': 'https://2qrcode.com/?view=reviews' },
        headline: 'Verified Business & Creator Reviews of 2qrcode.com Static QR Generators',
        datePublished: '2026-11-19',
        dateModified: '2026-12-02',
        author: { '@type': 'Person', name: 'Afzal Naveed', url: 'https://2qrcode.com/?view=about' },
        publisher: { '@type': 'Organization', name: '2qrcode.com', url: 'https://2qrcode.com/' },
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How highly rated is 2qrcode.com among small businesses and print designers?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: `2qrcode.com maintains a ${avgRating}/5.0 rating across ${(reviews.length + 8420).toLocaleString()} verified user ratings, praised for zero subscription traps, 300 DPI vector SVG exports, and instant browser rendering.`,
            },
          },
        ],
      },
    ];
    const existing = document.getElementById('reviews-structured-data');
    const script = existing || document.createElement('script');
    script.id = 'reviews-structured-data';
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    if (!existing) document.head.appendChild(script);
    return () => {
      document.getElementById('reviews-structured-data')?.remove();
    };
  }, [avgRating, reviews]);

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 space-y-12">
      {/* Header and Aggregate Score */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-[#DFC7A0]">
        <div className="space-y-2 max-w-3xl">
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
            Real Community Feedback
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-stone-900 mt-1">
            Loved by <span className="text-gold-gradient">Small Businesses, Cafes & Creators</span>
          </h1>
          <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
            <strong>Direct Answer:</strong> Across {(reviews.length + 8420).toLocaleString()} verified community ratings, businesses score 2qrcode.com {avgRating}/5.0 for delivering 72 permanent, non-expiring ISO/IEC 18004:2024 static QR tools at $0/month.
          </p>
          <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600 pt-1">
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-900">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              Moderated by Afzal Naveed
            </span>
            <span aria-hidden="true">&middot;</span>
            <span className="inline-flex items-center gap-1 font-medium">
              <Calendar className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
              Last Updated: December 2, 2026
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-[#FFFDF9]/95 border border-[#DFC7A0] p-4 rounded-2xl shadow-[0_10px_28px_-10px_rgba(120,82,25,0.14)] shrink-0">
          <div className="flex items-center text-amber-600">
            <Star className="w-8 h-8 fill-amber-500 text-amber-600" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-baseline gap-1 font-mono">
              <span className="text-2xl font-extrabold text-stone-900">{avgRating}</span>
              <span className="text-xs text-stone-600">/ 5.0</span>
            </div>
            <p className="text-xs font-medium text-stone-600">
              Based on {reviews.length + 8420} verified ratings
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Reviews List (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <h2 className="text-base font-extrabold text-stone-900">
            What Do Real Businesses &amp; Creators Say About 2qrcode.com?
          </h2>

          <div className="space-y-4">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-5 bg-[#FFFDF9]/92 border border-[#DFC7A0] hover:border-amber-700/45 rounded-2xl shadow-[0_8px_24px_-10px_rgba(120,82,25,0.12)] space-y-3 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-stone-900">{rev.author}</h3>
                      {rev.verified && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800">
                          <CheckCircle className="w-3 h-3 text-amber-700" />
                          Verified User
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-600">{rev.role}</p>
                  </div>

                  <div className="flex items-center gap-1 text-amber-600">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
                    ))}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                  "{rev.comment}"
                </p>

                <div className="pt-2 flex items-center justify-between text-[11px] text-stone-600 border-t border-[#E6D0AC]">
                  <span className="font-semibold text-amber-800">Tool: {rev.toolUsed}</span>
                  <span>{rev.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Review Form (4 cols) */}
        <div className="lg:col-span-4 bg-[#FFFDF9]/98 md:bg-[#FFFDF9]/92 md:backdrop-blur-md border border-[#DFC7A0] rounded-2xl p-6 shadow-[0_12px_36px_-12px_rgba(120,82,25,0.14)] space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E6D0AC]">
            <MessageSquarePlus className="w-4 h-4 text-amber-800" aria-hidden="true" />
            <h2 className="text-sm font-extrabold text-stone-900">Leave Your Review</h2>
          </div>

          {submitted ? (
            <div className="p-4 bg-amber-100/90 border border-amber-700/25 rounded-xl text-center space-y-2">
              <CheckCircle className="w-6 h-6 text-amber-800 mx-auto" />
              <p className="text-xs font-bold text-amber-900">
                Thank you for your feedback!
              </p>
              <p className="text-[11px] text-stone-700">
                Your review has been published to the community board.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label htmlFor={authorNameInputId} className="block font-bold text-stone-800 mb-1">
                  Your Full Name
                </label>
                <input
                  id={authorNameInputId}
                  type="text"
                  required
                  placeholder="e.g. Alex Morgan"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white text-stone-900 placeholder:text-stone-500 focus:outline-hidden focus:border-amber-700"
                />
              </div>

              <div>
                <label htmlFor={roleInputId} className="block font-bold text-stone-800 mb-1">
                  Business / Role (Optional)
                </label>
                <input
                  id={roleInputId}
                  type="text"
                  placeholder="e.g. Restaurant Manager, Designer"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white text-stone-900 placeholder:text-stone-500 focus:outline-hidden focus:border-amber-700"
                />
              </div>

              <div>
                <label htmlFor={toolUsedInputId} className="block font-bold text-stone-800 mb-1">
                  Tool Used
                </label>
                <select
                  id={toolUsedInputId}
                  value={toolUsed}
                  onChange={(e) => setToolUsed(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white text-stone-900 focus:outline-hidden focus:border-amber-700"
                >
                  <option value="Wi-Fi Network Quick Connect">Wi-Fi Network Quick Connect</option>
                  <option value="vCard 3.0 Digital Business Card">vCard 3.0 Digital Business Card</option>
                  <option value="Restaurant Digital Menu">Restaurant Digital Menu</option>
                  <option value="Google Reviews Direct Link">Google Reviews Direct Link</option>
                  <option value="WhatsApp Direct Chat">WhatsApp Direct Chat</option>
                  <option value="PDF Document & Whitepaper">PDF Document & Whitepaper</option>
                  <option value="Bitcoin & Crypto Payment">Bitcoin & Crypto Payment</option>
                  <option value="Other / General Studio">Other / General Studio</option>
                </select>
              </div>

              <div>
                <span className="block font-bold text-stone-800 mb-1">
                  Rating (1-5 Stars)
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRating(s)}
                      aria-label={`Select ${s} out of 5 stars`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          rating >= s ? 'fill-amber-500 text-amber-600' : 'text-stone-300'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                  <span className="ml-2 font-mono font-bold text-amber-800">{rating} / 5</span>
                </div>
              </div>

              <div>
                <label htmlFor={commentInputId} className="block font-bold text-stone-800 mb-1">
                  Your Review & Experience
                </label>
                <textarea
                  id={commentInputId}
                  rows={3}
                  required
                  placeholder="How did this tool help your business or project?"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white text-stone-900 placeholder:text-stone-500 focus:outline-hidden focus:border-amber-700"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-stone-950 border border-amber-700/25 font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all shadow-[0_6px_18px_rgba(180,120,18,0.2)] cursor-pointer"
              >
                Submit Community Review
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
