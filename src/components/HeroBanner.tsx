import { useState, useEffect } from 'react';
import { ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Banner, DEFAULT_PLACEHOLDER_IMAGE } from '../types';
import brandBannerImg from '../assets/images/brand_banner_1779610722775.png';

// Fallback slides in case the dynamic banners array is empty or loading
const fallbackSlides: Banner[] = [
  {
    id: 'b1',
    url: brandBannerImg,
    heading: 'Glow With Confidence',
    subheading: 'Discover our new organic skincare line.',
    cta: 'Shop Skincare',
    categoryId: '2'
  },
  {
    id: 'b2',
    url: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&q=80&w=1600&h=600',
    heading: 'Perfect Your Look',
    subheading: 'Premium cosmetics for everyday beauty.',
    cta: 'Explore Makeup',
    categoryId: '3'
  }
];

interface HeroBannerProps {
  banners: Banner[];
  onCtaClick: (categoryId: string) => void;
}

export function HeroBanner({ banners, onCtaClick }: HeroBannerProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const activeSlides = banners && banners.length > 0 ? banners : fallbackSlides;

  useEffect(() => {
    // Reset index if slides list changes to avoid index out of bounds
    setCurrentSlide(0);
  }, [activeSlides.length]);

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % activeSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  if (activeSlides.length === 0) return null;

  const current = activeSlides[currentSlide] || activeSlides[0];

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-pink-50 to-rose-100 min-h-[400px] sm:min-h-[500px]">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          <div className="absolute inset-0 bg-black/20 z-10" />
          <img
            src={current.url}
            alt={current.heading}
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
            }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 z-20 flex items-center">
            <div className="max-w-7xl mx-auto px-6 sm:px-8 w-full">
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="max-w-md bg-white/90 backdrop-blur p-8 rounded-2xl shadow-xl border border-white/50"
              >
                <h2 className="text-3xl sm:text-4xl font-serif font-bold text-gray-900 mb-2 leading-tight">
                  {current.heading}
                </h2>
                {current.subheading && (
                  <p className="text-gray-600 mb-6 font-medium">
                    {current.subheading}
                  </p>
                )}
                {current.categoryId && (
                  <button 
                    onClick={() => onCtaClick(current.categoryId || '1')}
                    className="group flex items-center justify-center w-full gap-2 bg-pink-700 hover:bg-pink-800 active:scale-95 text-white py-3 px-6 rounded-full font-bold shadow-lg shadow-pink-200 transition-all"
                  >
                    {current.cta || 'Shop Now'}
                    <ChevronRight size={18} className="transition-transform group-hover:translate-x-1" />
                  </button>
                )}
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
      
      {/* Slide indicators */}
      {activeSlides.length > 1 && (
        <div className="absolute bottom-6 left-0 right-0 z-30 flex justify-center gap-2">
          {activeSlides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`w-2.5 h-2.5 rounded-full transition-all ${idx === currentSlide ? 'bg-white w-8' : 'bg-white/50 hover:bg-white/80'}`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
