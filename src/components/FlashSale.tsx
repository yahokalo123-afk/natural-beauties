import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, DEFAULT_PLACEHOLDER_IMAGE } from '../types';

interface FlashSaleProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  selectedCategory: string | null;
  onClearFilter: () => void;
  onProductClick: (product: Product) => void;
}

export function FlashSale({ products, onAddToCart, selectedCategory, onClearFilter, onProductClick }: FlashSaleProps) {
  const [visibleCount, setVisibleCount] = useState(4);
  const [timeLeft, setTimeLeft] = useState({ hrs: 2, mins: 45, secs: 12 });

  useEffect(() => {
    // Set continuous end time based on mount time + 2h 45m 12s
    const initialMs = (2 * 60 * 60 * 1000) + (45 * 60 * 1000) + (12 * 1000);
    const endTime = Date.now() + initialMs;

    const timerInterval = setInterval(() => {
      const now = Date.now();
      const distance = endTime - now;

      if (distance <= 0) {
        clearInterval(timerInterval);
        setTimeLeft({ hrs: 0, mins: 0, secs: 0 });
        return;
      }

      const hrs = Math.floor(distance / (1000 * 60 * 60));
      const mins = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft({ hrs, mins, secs });
    }, 1000);

    return () => clearInterval(timerInterval);
  }, []);

  const displayedProducts = selectedCategory 
    ? products.filter(p => p.categoryId === selectedCategory)
    : products;

  // Reset visible limit whenever selected category or product list changes
  useEffect(() => {
    setVisibleCount(4);
  }, [selectedCategory, products]);

  return (
    <section className="py-12 bg-[#FCE4EC]/30" id="products-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <h3 className="text-lg font-bold text-slate-900">
              {selectedCategory ? 'Filtered Products' : '⚡ Flash Sale'}
            </h3>
            {!selectedCategory && (
              <div className="flex gap-1.5 text-xs font-mono font-bold text-white bg-pink-700 px-3 py-1 rounded-lg items-center shadow-sm">
                <span>{String(timeLeft.hrs).padStart(2, '0')}</span>
                <span className="animate-pulse">:</span>
                <span>{String(timeLeft.mins).padStart(2, '0')}</span>
                <span className="animate-pulse">:</span>
                <span>{String(timeLeft.secs).padStart(2, '0')}</span>
              </div>
            )}
          </div>
          {selectedCategory && (
            <button 
              onClick={onClearFilter}
              className="text-sm font-semibold text-pink-700 hover:text-pink-800 transition-colors"
            >
              Show All
            </button>
          )}
        </div>

        {displayedProducts.length > 0 ? (
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <AnimatePresence mode="popLayout">
                {displayedProducts.slice(0, visibleCount).map((product, index) => (
                  <motion.div 
                    key={product.id} 
                    layout
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ 
                      type: "spring", 
                      stiffness: 100, 
                      damping: 15,
                      delay: index >= 4 ? (index % 4) * 0.08 : 0 
                    }}
                    onClick={() => onProductClick(product)}
                    className="bg-white rounded-2xl p-4 flex flex-col border border-pink-50 shadow-sm group hover:shadow-md transition-shadow cursor-pointer"
                  >
                    <div className="relative aspect-[4/5] sm:aspect-square overflow-hidden bg-pink-50 rounded-xl mb-3 flex items-center justify-center">
                      <img 
                        src={product.imageUrl} 
                        alt={product.name} 
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
                        }}
                        className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${product.stockStatus === 'stock_out' ? 'blur-[1px] brightness-75' : ''}`}
                      />
                      {product.stockStatus === 'stock_out' ? (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center z-10">
                          <span className="bg-rose-600 text-white font-extrabold text-[11px] tracking-wider px-3 py-1.5 rounded-xl uppercase shadow-md">
                            Stock Out
                          </span>
                        </div>
                      ) : (product.saleTag || product.originalPrice) && (
                        <div className="absolute top-2 left-2 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full z-10">
                          {product.saleTag || 'SALE'}
                        </div>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-slate-800 mb-1 line-clamp-1 text-left">
                      {product.name}
                    </h4>
                    <div className="flex items-baseline gap-2 mb-3 mt-auto pt-2">
                      <span className="text-pink-700 font-bold text-lg">
                        ৳{product.price.toFixed(2)}
                      </span>
                      {product.originalPrice && (
                        <span className="text-slate-400 text-xs line-through">
                          ৳{product.originalPrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                    <button 
                      onClick={(e) => { 
                        if (product.stockStatus === 'stock_out') {
                          e.stopPropagation();
                          return;
                        }
                        e.stopPropagation(); 
                        onAddToCart(product); 
                      }}
                      disabled={product.stockStatus === 'stock_out'}
                      className={`w-full py-2 rounded-xl text-xs font-bold active:scale-95 transition-all uppercase mt-2 ${
                        product.stockStatus === 'stock_out' 
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed active:scale-100' 
                          : 'bg-pink-600 text-white hover:bg-pink-700'
                      }`}
                      aria-label={product.stockStatus === 'stock_out' ? "Out of stock" : "Add to cart"}
                    >
                      {product.stockStatus === 'stock_out' ? 'Stock Out' : 'Add to Cart'}
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {visibleCount < displayedProducts.length && (
              <div className="flex justify-center mt-10">
                <button 
                  id="see-more-products-btn"
                  onClick={() => {
                    setVisibleCount(prev => Math.min(prev + 4, displayedProducts.length));
                  }}
                  className="px-8 py-3 bg-pink-600 text-white font-bold rounded-xl hover:bg-pink-700 active:scale-95 transition-all shadow-md flex items-center gap-2 cursor-pointer duration-200"
                >
                  See More
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-500 text-lg font-medium">No products found 😢</p>
            {selectedCategory && (
              <button 
                onClick={onClearFilter}
                className="mt-4 px-6 py-2 bg-pink-50 border border-pink-200 text-pink-700 rounded-full font-semibold hover:bg-pink-100 transition-colors"
              >
                Clear Category Filter
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
