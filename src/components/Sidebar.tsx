import { X, Home, ShoppingBag, Tag, Truck, Phone, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const menuItems = [
    { icon: Home, label: 'Home' },
    { icon: ShoppingBag, label: 'Shop' },
    { icon: Tag, label: 'Deals & Offers' },
    { icon: Truck, label: 'Track Order' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
          />
          
          {/* Sidebar */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 left-0 bottom-0 w-[280px] sm:w-[320px] bg-white z-50 shadow-2xl flex flex-col"
          >
            <div className="p-4 flex items-center justify-between border-b border-gray-100">
              <h2 className="text-xl font-serif font-bold text-gray-900">Menu</h2>
              <button 
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4">
              <nav className="flex flex-col gap-1 px-2">
                {menuItems.map((item, idx) => (
                  <a 
                    key={idx}
                    href="#" 
                    onClick={(e) => { e.preventDefault(); onClose(); }}
                    className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-brand-pink-light/30 hover:text-brand-pink rounded-xl transition-colors font-medium"
                  >
                    <item.icon size={20} className="text-gray-400" />
                    {item.label}
                  </a>
                ))}
              </nav>

              <div className="px-6 py-6 mt-6 border-t border-gray-100">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Support</h3>
                <div className="flex flex-col gap-3">
                  <a 
                    href="tel:01969231893" 
                    className="flex items-center justify-center bg-gray-50 hover:bg-gray-100 text-gray-700 py-2.5 rounded-xl transition-colors font-medium border border-gray-100"
                    aria-label="Call Hotline"
                  >
                    <Phone size={18} className="text-gray-500" />
                  </a>
                  <a href="https://wa.me/8801969231893" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 bg-green-100 text-green-600 hover:bg-green-200 py-3 rounded-xl font-medium transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.52 3.48A11.91 11.91 0 0012.05 0C5.5 0 .1 5.4.1 11.95c0 2.1.55 4.15 1.6 5.95L0 24l6.25-1.65a11.9 11.9 0 005.8 1.5h.01c6.55 0 11.95-5.4 11.95-11.95 0-3.2-1.25-6.2-3.49-8.42zM12.06 21.5c-1.8 0-3.55-.5-5.05-1.45l-.35-.2-3.7.98.99-3.6-.23-.37a9.5 9.5 0 01-1.45-5.1c0-5.25 4.27-9.5 9.52-9.5 2.54 0 4.93.99 6.73 2.78a9.44 9.44 0 012.79 6.72c0 5.25-4.27 9.5-9.52 9.5zm5.2-7.15c-.28-.14-1.65-.82-1.9-.92-.25-.1-.43-.14-.62.14-.18.28-.71.92-.87 1.1-.16.18-.32.2-.6.07-.28-.14-1.2-.44-2.28-1.4-.84-.75-1.4-1.67-1.56-1.95-.16-.28-.02-.43.12-.57.13-.13.28-.32.42-.48.14-.16.18-.28.28-.46.1-.18.05-.34-.02-.48-.07-.14-.62-1.5-.85-2.05-.22-.53-.45-.46-.62-.47h-.53c-.18 0-.48.07-.73.34-.25.28-.95.93-.95 2.27 0 1.34.97 2.63 1.1 2.82.14.18 1.9 2.9 4.6 4.07.64.28 1.14.45 1.53.57.64.2 1.22.17 1.68.1.51-.08 1.65-.67 1.88-1.32.23-.65.23-1.2.16-1.32-.07-.12-.25-.2-.53-.34z"/>
                    </svg>
                    WhatsApp Us
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
