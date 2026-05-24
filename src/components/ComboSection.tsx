import { ShoppingCart, Flame, ChevronRight, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { Combo, Product, DEFAULT_PLACEHOLDER_IMAGE } from '../types';

interface ComboSectionProps {
  combos: Combo[];
  products: Product[];
  onAddToCart: (combo: Combo) => void;
  onBuyNow: (combo: Combo) => void;
}

export function ComboSection({ combos, products, onAddToCart, onBuyNow }: ComboSectionProps) {
  if (combos.length === 0) return null;

  // Helper to calculate discount percentage
  const calculateDiscount = (original: number, discount: number) => {
    if (!original || original <= discount) return 0;
    return Math.round(((original - discount) / original) * 100);
  };

  // Helper to resolve product details in combo
  const getComboProducts = (combo: Combo): Product[] => {
    return combo.productIds
      .map(id => products.find(p => p.id === id))
      .filter((p): p is Product => !!p);
  };

  return (
    <section id="combos-section" className="py-12 bg-gradient-to-b from-pink-50/40 via-white to-white border-t border-pink-100/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-pink-100/70 border border-pink-200/50 text-pink-700 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-3">
              <Flame size={12} className="animate-pulse" />
              <span>Double Savings</span>
            </div>
            <h2 className="text-2xl sm:text-3.5xl font-serif font-bold text-slate-900 tracking-tight flex items-center gap-2">
              Combo Packages & <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-rose-500">Bundle Offers</span>
            </h2>
            <p className="text-slate-500 text-sm mt-2 max-w-xl">
              Get the ultimate skincare combinations curated by beauty experts. Specially priced with an extra discount!
            </p>
          </div>
          
          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 select-none">
            <Sparkles size={14} className="text-pink-400" />
            <span>Mix, Match & Save More</span>
          </div>
        </div>

        {/* Combos Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {combos.map((combo, index) => {
            const resolvedProducts = getComboProducts(combo);
            const discountPercent = calculateDiscount(combo.originalPrice, combo.discountPrice);
            
            // Check if any product in the combo is out of stock
            const isAnyStockOut = resolvedProducts.some(p => p.stockStatus === 'stock_out');

            return (
              <motion.div
                key={combo.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group relative bg-white border border-gray-150 rounded-3xl overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col sm:flex-row"
              >
                {/* Images / Preview Layout */}
                <div className="relative w-full sm:w-[220px] h-[220px] bg-slate-50 shrink-0 overflow-hidden border-b sm:border-b-0 sm:border-r border-gray-150">
                  {/* Big primary Image */}
                  <img
                    src={combo.images[0] || DEFAULT_PLACEHOLDER_IMAGE}
                    alt={combo.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  {/* Overlay list of tiny thumbnails of included items */}
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-white/95 backdrop-blur-md px-2.5 py-2 rounded-xl border border-white/50 shadow-sm flex items-center gap-2 max-w-[calc(100%-20px)] overflow-hidden">
                    <span className="text-[10px] font-extrabold text-slate-500 uppercase shrink-0">Bundle:</span>
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                      {resolvedProducts.map((prod) => (
                        <div key={prod.id} className="relative w-7 h-7 bg-pink-50 border border-pink-100 rounded-full overflow-hidden shrink-0 group/thumb">
                          <img
                            src={prod.imageUrl}
                            alt={prod.name}
                            title={prod.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Discount Tag */}
                  {discountPercent > 0 && (
                    <div className="absolute top-3 left-3 bg-rose-600 border border-rose-500/10 text-white font-extrabold text-xs px-2.5 py-1 rounded-xl shadow-md uppercase tracking-wider flex items-center gap-1 transform -rotate-1">
                      <Sparkles size={11} />
                      <span>-{discountPercent}%</span>
                    </div>
                  )}

                  {/* Stock Out Blanket */}
                  {isAnyStockOut && (
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[0.5px] flex items-center justify-center z-10">
                      <span className="bg-rose-600 text-white font-black text-[10px] tracking-widest px-3 py-1.5 rounded-xl uppercase shadow-lg">
                        Unavailable
                      </span>
                    </div>
                  )}
                </div>

                {/* Info Text / Action Layout */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Tiny Package identifier */}
                    <div className="text-[10px] font-bold text-pink-600 uppercase tracking-widest mb-1">Expert Curated Combo</div>
                    
                    {/* Title */}
                    <h3 className="font-bold text-slate-800 text-base sm:text-lg leading-snug group-hover:text-pink-600 transition-colors">
                      {combo.title}
                    </h3>

                    {/* Resolved product bullet descriptors */}
                    <ul className="mt-3.5 space-y-1.5">
                      {resolvedProducts.map((prod) => (
                        <li key={prod.id} className="flex items-center gap-2 text-xs text-slate-600">
                          <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${prod.stockStatus === 'stock_out' ? 'bg-red-400' : 'bg-pink-400'}`} />
                          <span className={`truncate max-w-[180px] sm:max-w-none ${prod.stockStatus === 'stock_out' ? 'line-through text-slate-400' : ''}`}>
                            {prod.name}
                          </span>
                          {prod.stockStatus === 'stock_out' && (
                            <span className="text-[8px] uppercase font-bold text-red-500 bg-red-50 px-1 py-0.5 rounded shrink-0">Out of Stock</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Price and Add buttons */}
                  <div className="mt-6">
                    {/* Prices */}
                    <div className="flex items-baseline gap-2 mb-4">
                      <span className="text-xl sm:text-2xl font-extrabold text-pink-700">
                        ৳{combo.discountPrice.toFixed(0)}
                      </span>
                      {combo.originalPrice > combo.discountPrice && (
                        <span className="text-xs sm:text-sm text-slate-400 line-through">
                          ৳{combo.originalPrice.toFixed(0)}
                        </span>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2.5">
                      <button
                        onClick={() => onBuyNow(combo)}
                        disabled={isAnyStockOut}
                        className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-200 text-white shadow-md flex items-center justify-center gap-1.5 ${
                          isAnyStockOut
                            ? 'bg-gray-100 text-gray-400 border border-gray-200 shadow-none cursor-not-allowed'
                            : 'bg-gradient-to-r from-pink-600 to-rose-500 hover:brightness-105 active:scale-95 shadow-pink-100'
                        }`}
                      >
                        Buy Now
                      </button>
                      <button
                        onClick={() => onAddToCart(combo)}
                        disabled={isAnyStockOut}
                        className={`py-2.5 px-3 rounded-xl border font-bold transition-all duration-200 active:scale-95 flex items-center justify-center ${
                          isAnyStockOut
                            ? 'border-gray-100 text-gray-400 bg-transparent cursor-not-allowed'
                            : 'border-pink-200 hover:border-pink-300 text-pink-600 hover:bg-pink-50/50'
                        }`}
                        title="Add bundle to cart"
                      >
                        <ShoppingCart size={15} />
                      </button>
                    </div>
                    {isAnyStockOut && (
                      <p className="text-[10px] text-red-500 font-semibold mt-2.5 text-center sm:text-left">
                        ⚠️ One or more products in this bundle are currently out of stock.
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
