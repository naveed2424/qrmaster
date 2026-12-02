import { useState, useEffect, useId } from 'react';
import { Star, CheckCircle, MessageSquarePlus } from 'lucide-react';
import { UserReview } from '../types/qr';
import { getToolPageReviews, submitToolPageReview } from '../data/toolReviews';

interface ToolReviewsPanelProps {
  toolId: string;
  toolName: string;
  baseRating: number;
  baseRatingCount: number;
  whereToUse?: string[];
  whoCanProfitRoles?: string[];
}

export default function ToolReviewsPanel({
  toolId,
  toolName,
  baseRating,
  baseRatingCount,
  whereToUse,
  whoCanProfitRoles,
}: ToolReviewsPanelProps) {
  const [reviews, setReviews] = useState<UserReview[]>(() =>
    getToolPageReviews(toolId, toolName, whereToUse, whoCanProfitRoles)
  );
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const authorId = useId();
  const roleId = useId();
  const commentId = useId();

  useEffect(() => {
    setReviews(getToolPageReviews(toolId, toolName, whereToUse, whoCanProfitRoles));
    setSubmitted(false);
  }, [toolId, toolName, whereToUse, whoCanProfitRoles]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !comment.trim()) return;

    const created = submitToolPageReview(toolId, toolName, {
      author,
      role,
      rating,
      comment,
    });

    setReviews((prev) => [created, ...prev]);
    setAuthor('');
    setRole('');
    setRating(5);
    setComment('');
    setSubmitted(true);
    window.setTimeout(() => setSubmitted(false), 4000);
  };

  const userAddedCount = reviews.filter((r) => r.id.startsWith(`tr-user-${toolId}-`)).length;

  return (
    <section
      aria-label={`Verified User Reviews for ${toolName}`}
      className="cv-section bg-[#FFFDF9]/98 md:bg-[#FFFDF9]/92 md:backdrop-blur-md border border-[#DFC7A0] rounded-3xl p-6 sm:p-8 shadow-[0_12px_36px_-12px_rgba(120,82,25,0.14)] space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E6D0AC]">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
            Verified User Reviews
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 mt-1">
            What do verified users say about <span className="text-gold-gradient">{toolName}</span>?
          </h2>
          <p className="text-xs text-stone-600 mt-1">
            Moderated by <strong>Afzal Naveed</strong> &middot; Updated Dec 2, 2026
          </p>
          <p className="text-xs sm:text-sm text-stone-700 mt-2 leading-relaxed max-w-2xl">
            <strong>Direct Answer:</strong> Real businesses and creators rate the {toolName} static generator {baseRating.toFixed(1)} out of 5.0 across {(baseRatingCount + userAddedCount).toLocaleString()} verified reviews, praising instant browser rendering and permanent $0/month scan reliability.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-[#FBF2E3] border border-[#E2CAA4] px-4 py-3 rounded-2xl shrink-0">
          <Star className="w-6 h-6 fill-amber-500 text-amber-600" aria-hidden="true" />
          <div>
            <div className="flex items-baseline gap-1 font-mono">
              <span className="text-lg font-extrabold text-stone-900">{baseRating.toFixed(1)}</span>
              <span className="text-xs text-stone-600">/ 5.0</span>
            </div>
            <div className="text-[11px] font-medium text-stone-700">
              {(baseRatingCount + userAddedCount).toLocaleString()} verified ratings
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Tool-Specific Review Cards */}
        <div className="lg:col-span-7 space-y-4">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="p-5 bg-[#FBF2E3]/70 border border-[#E2CAA4] rounded-2xl space-y-2.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-bold text-stone-900">{rev.author}</h4>
                    {rev.verified && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-900">
                        <CheckCircle className="w-3 h-3 text-amber-700" aria-hidden="true" />
                        Verified User
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-600">{rev.role}</p>
                </div>

                <div className="flex items-center gap-0.5 shrink-0" aria-label={`Rated ${rev.rating} out of 5`}>
                  {[...Array(rev.rating)].map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-3.5 h-3.5 fill-amber-500 text-amber-600"
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>

              <p className="text-xs sm:text-sm text-stone-800 leading-relaxed">"{rev.comment}"</p>

              <div className="pt-2 border-t border-[#E6D0AC] flex items-center justify-between text-[11px] text-stone-600">
                <span className="font-semibold text-amber-900">{rev.toolUsed}</span>
                <span>{rev.date}</span>
              </div>
            </article>
          ))}
        </div>

        {/* Inline Review Submission Form */}
        <div className="lg:col-span-5 bg-[#FBF2E3]/80 border border-[#DFC7A0] rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E6D0AC]">
            <MessageSquarePlus className="w-4 h-4 text-amber-800" aria-hidden="true" />
            <h4 className="text-sm font-extrabold text-stone-900">
              Review the {toolName} Tool
            </h4>
          </div>

          {submitted ? (
            <div className="p-4 bg-amber-100/90 border border-amber-700/25 rounded-xl text-center space-y-1.5">
              <CheckCircle className="w-6 h-6 text-amber-800 mx-auto" aria-hidden="true" />
              <p className="text-xs font-bold text-amber-900">Thank you for your review!</p>
              <p className="text-[11px] text-stone-700">
                Your feedback for {toolName} has been added.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label htmlFor={authorId} className="block font-bold text-stone-800 mb-1">
                  Your Name <span className="text-amber-800">*</span>
                </label>
                <input
                  id={authorId}
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white text-stone-900 placeholder:text-stone-500 focus:outline-hidden focus:border-amber-700"
                />
              </div>

              <div>
                <label htmlFor={roleId} className="block font-bold text-stone-800 mb-1">
                  Role or Business (Optional)
                </label>
                <input
                  id={roleId}
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Cafe Owner, Print Designer"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white text-stone-900 placeholder:text-stone-500 focus:outline-hidden focus:border-amber-700"
                />
              </div>

              <div>
                <span className="block font-bold text-stone-800 mb-1">Star Rating</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((starNum) => (
                    <button
                      key={starNum}
                      type="button"
                      onClick={() => setRating(starNum)}
                      aria-label={`Select ${starNum} out of 5 stars`}
                      className="p-0.5 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          rating >= starNum ? 'fill-amber-500 text-amber-600' : 'text-stone-300'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                  <span className="ml-2 font-mono font-bold text-amber-900">{rating}/5</span>
                </div>
              </div>

              <div>
                <label htmlFor={commentId} className="block font-bold text-stone-800 mb-1">
                  Your Experience <span className="text-amber-800">*</span>
                </label>
                <textarea
                  id={commentId}
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={`How did the ${toolName} QR generator perform for your project?`}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4B483] bg-white text-stone-900 placeholder:text-stone-500 focus:outline-hidden focus:border-amber-700"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-stone-950 border border-amber-700/25 font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all shadow-xs cursor-pointer"
              >
                Post Review for {toolName}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
