import { X, ShoppingCart, ChevronLeft, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Category, DEFAULT_PLACEHOLDER_IMAGE } from '../types';
import { useState } from 'react';

interface ProductDetailsModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  relatedProducts: Product[];
  onProductClick: (product: Product) => void;
  categories: Category[];
}

export function ProductDetailsModal({
  product,
  isOpen,
  onClose,
  onAddToCart,
  onBuyNow,
  relatedProducts,
  onProductClick,
  categories
}: ProductDetailsModalProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  if (!product) return null;

  const images = product.thumbnails && product.thumbnails.length > 0
    ? [product.imageUrl, ...product.thumbnails]
    : [product.imageUrl, product.imageUrl, product.imageUrl]; // Fallback dummy thumbnails

  const handleWhatsAppOrder = () => {
    const message = `I want to order ${product.name}`;
    window.open(`https://wa.me/8801969231893?text=${encodeURIComponent(message)}`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="fixed inset-0 z-[100] bg-white overflow-y-auto"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 py-3 sm:px-6 lg:px-8 flex items-center justify-between">
            <button 
              onClick={onClose}
              className="flex items-center gap-2 text-slate-600 hover:text-pink-600 transition-colors font-medium"
            >
              <ChevronLeft size={20} />
              <span>Back</span>
            </button>
            <button 
              onClick={onClose}
              className="p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 rounded-full transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
              {/* Product Images (Left) */}
              <div className="flex flex-col gap-4">
                <div className="aspect-square bg-slate-50 rounded-2xl overflow-hidden border border-gray-100 flex items-center justify-center relative">
                  <img 
                    src={images[activeImageIndex]} 
                    alt={product.name} 
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
                    }}
                    className="w-full h-full object-cover"
                  />
                  {(product.saleTag || product.originalPrice) && (
                    <div className="absolute top-4 left-4 bg-rose-500 text-white text-xs font-bold px-3 py-1 rounded-full z-10 shadow-sm">
                      {product.saleTag || 'SALE'}
                    </div>
                  )}
                </div>
                {/* Thumbnails */}
                <div className="grid grid-cols-4 gap-3 sm:gap-4">
                  {images.map((img, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${activeImageIndex === idx ? 'border-pink-600 scale-95 shadow-md' : 'border-transparent hover:border-pink-200'}`}
                    >
                      <img 
                        src={img} 
                        alt={`${product.name} thumbnail`} 
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
                        }}
                        className="w-full h-full object-cover" 
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Product Info (Right) */}
              <div className="flex flex-col">
                <div className="mb-2">
                  <span className="text-xs font-bold tracking-widest text-pink-600 uppercase">
                    {categories.find(c => c.id === product.categoryId)?.name || 'Premium Category'}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 mb-4 leading-tight">
                  {product.name}
                </h1>
                
                <div className="flex items-baseline gap-3 mb-6">
                  <span className="text-3xl font-bold text-pink-700">
                    ৳{product.price.toFixed(2)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-lg text-slate-400 line-through">
                      ৳{product.originalPrice.toFixed(2)}
                    </span>
                  )}
                </div>

                <div className="prose prose-sm sm:prose text-slate-600 mb-8">
                  <p>
                    {product.description || 'Experience the ultimate care and nourishment with this specially formulated product. Designed to bring out your natural beauty and provide lasting results.'}
                  </p>
                </div>

                {/* Action Buttons */}
                {product.stockStatus === 'stock_out' ? (
                  <div className="mb-6 p-4 bg-rose-50 border border-rose-105 rounded-2xl flex items-center gap-3 text-rose-700">
                    <span className="text-xl">⚠️</span>
                    <div className="text-sm">
                      <p className="font-extrabold">Temporarily Out of Stock</p>
                      <p className="text-rose-600/90 text-xs mt-0.5">Please check back later or contact us to pre-order this item.</p>
                    </div>
                  </div>
                ) : null}

                <div className="flex flex-col sm:flex-row gap-3 mb-8">
                  <button 
                    onClick={() => onBuyNow(product)}
                    disabled={product.stockStatus === 'stock_out'}
                    className={`flex-1 text-white py-4 px-6 rounded-xl font-bold transition-all shadow-md flex items-center justify-center gap-2 ${
                      product.stockStatus === 'stock_out'
                        ? 'bg-gray-200 text-gray-450 cursor-not-allowed shadow-none'
                        : 'bg-orange-500 hover:bg-orange-600 active:scale-[0.98] shadow-orange-200'
                    }`}
                  >
                    Buy Now
                  </button>
                  <button 
                    onClick={() => onAddToCart(product)}
                    disabled={product.stockStatus === 'stock_out'}
                    className={`flex-1 text-white py-4 px-6 rounded-xl font-bold transition-all shadow-md flex items-center justify-center gap-2 ${
                      product.stockStatus === 'stock_out'
                        ? 'bg-gray-200 text-gray-450 cursor-not-allowed shadow-none'
                        : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.98] shadow-blue-200'
                    }`}
                  >
                    <ShoppingCart size={20} />
                    Add to Cart
                  </button>
                </div>

                <button
                  onClick={handleWhatsAppOrder}
                  disabled={product.stockStatus === 'stock_out'}
                  className={`w-full text-white py-4 px-6 rounded-xl font-bold transition-all shadow-md flex items-center justify-center gap-3 mb-10 ${
                    product.stockStatus === 'stock_out'
                      ? 'bg-gray-200 text-gray-450 cursor-not-allowed shadow-none'
                      : 'bg-[#25D366] hover:bg-[#20bd5a] active:scale-[0.98]'
                  }`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 shrink-0 fill-current border-2 rounded-full p-0.5 ${
                    product.stockStatus === 'stock_out' ? 'bg-gray-300 text-gray-400 border-gray-400' : 'bg-[#25D366] text-white border-white'
                  }`} viewBox="0 0 24 24">
                    <path d="M20.52 3.48A11.91 11.91 0 0012.05 0C5.5 0 .1 5.4.1 11.95c0 2.1.55 4.15 1.6 5.95L0 24l6.25-1.65a11.9 11.9 0 005.8 1.5h.01c6.55 0 11.95-5.4 11.95-11.95 0-3.2-1.25-6.2-3.49-8.42zM12.06 21.5c-1.8 0-3.55-.5-5.05-1.45l-.35-.2-3.7.98.99-3.6-.23-.37a9.5 9.5 0 01-1.45-5.1c0-5.25 4.27-9.5 9.52-9.5 2.54 0 4.93.99 6.73 2.78a9.44 9.44 0 012.79 6.72c0 5.25-4.27 9.5-9.52 9.5zm5.2-7.15c-.28-.14-1.65-.82-1.9-.92-.25-.1-.43-.14-.62.14-.18.28-.71.92-.87 1.1-.16.18-.32.2-.6.07-.28-.14-1.2-.44-2.28-1.4-.84-.75-1.4-1.67-1.56-1.95-.16-.28-.02-.43.12-.57.13-.13.28-.32.42-.48.14-.16.18-.28.28-.46.1-.18.05-.34-.02-.48-.07-.14-.62-1.5-.85-2.05-.22-.53-.45-.46-.62-.47h-.53c-.18 0-.48.07-.73.34-.25.28-.95.93-.95 2.27 0 1.34.97 2.63 1.1 2.82.14.18 1.9 2.9 4.6 4.07.64.28 1.14.45 1.53.57.64.2 1.22.17 1.68.1.51-.08 1.65-.67 1.88-1.32.23-.65.23-1.2.16-1.32-.07-.12-.25-.2-.53-.34z"/>
                  </svg>
                  <span>Order via WhatsApp</span>
                </button>

                {/* Specifications / Summary */}
                <div className="border-t border-gray-100 pt-8">
                  <h3 className="font-bold text-slate-800 mb-4 text-lg">Product Specifications</h3>
                  <ul className="space-y-3 text-sm text-slate-600">
                    {product.specifications && product.specifications.length > 0 ? (
                      product.specifications.map((spec, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 bg-pink-500 rounded-full mt-1.5 shrink-0"></span>
                          <span>{spec}</span>
                        </li>
                      ))
                    ) : (
                      <>
                        <li className="flex items-start gap-2">
                           <span className="w-1.5 h-1.5 bg-pink-500 rounded-full mt-1.5 shrink-0"></span>
                           <span>Suitable for all skin types and daily use.</span>
                        </li>
                        <li className="flex items-start gap-2">
                           <span className="w-1.5 h-1.5 bg-pink-500 rounded-full mt-1.5 shrink-0"></span>
                           <span>Clinically tested and dermatologist recommended.</span>
                        </li>
                        <li className="flex items-start gap-2">
                           <span className="w-1.5 h-1.5 bg-pink-500 rounded-full mt-1.5 shrink-0"></span>
                           <span>Cruelty-free and formulated without harsh chemicals.</span>
                        </li>
                      </>
                    )}
                  </ul>
                </div>
              </div>
            </div>

            {/* Related Products */}
            {relatedProducts.length > 0 && (
              <div className="mt-16 md:mt-24 border-t border-gray-100 pt-12">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-bold text-slate-900">Related Products</h3>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                  {relatedProducts.slice(0, 4).map(rp => (
                    <div 
                      key={rp.id}
                      onClick={() => onProductClick(rp)}
                      className="cursor-pointer group"
                    >
                      <div className="aspect-[4/5] bg-pink-50 rounded-2xl overflow-hidden mb-3">
                        <img 
                          src={rp.imageUrl} 
                          alt={rp.name} 
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
                          }}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                      <h4 className="font-bold text-sm text-slate-800 line-clamp-1 mb-1 group-hover:text-pink-600 transition-colors">{rp.name}</h4>
                      <div className="text-pink-700 font-bold">৳{rp.price.toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
