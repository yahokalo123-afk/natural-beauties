import { Review, DEFAULT_PLACEHOLDER_IMAGE } from '../types';

interface ReviewsSectionProps {
  reviews: Review[];
}

export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  const visibleReviews = reviews.filter((r) => r.isVisible);

  if (visibleReviews.length === 0) return null;

  return (
    <section className="py-16 bg-gradient-to-br from-pink-50/50 to-rose-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-serif font-bold text-center text-slate-900 mb-12">
          What Our Customers Say
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {visibleReviews.map((review) => (
            <div key={review.id} className="bg-white rounded-3xl p-6 shadow-sm border border-pink-100 flex flex-col h-full hover:shadow-md transition-shadow">
              <div className="absolute top-0 right-0 -mr-2 -mt-2 text-6xl text-pink-100 font-serif leading-none select-none">"</div>
              <div className="flex-1 flex flex-col items-center text-center relative z-10">
                <div className="w-24 h-24 rounded-full overflow-hidden mb-4 border-4 border-pink-50">
                  <img 
                    src={review.imageUrl} 
                    alt={review.productName} 
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h4 className="text-sm font-bold text-pink-700 uppercase tracking-widest mb-3">
                  {review.productName}
                </h4>
                <p className="text-slate-600 text-sm leading-relaxed mb-6 flex-1 italic">
                  "{review.comment}"
                </p>
                <div className="w-8 h-1 bg-pink-200 rounded-full mb-4"></div>
                <span className="text-xs font-bold text-slate-400 tracking-wide uppercase">
                  {review.customerName}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
