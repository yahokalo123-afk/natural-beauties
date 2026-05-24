import { useState } from 'react';
import { X, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CartItem, DEFAULT_PLACEHOLDER_IMAGE } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  updateQty: (id: string, type: 'inc' | 'dec') => void;
  removeItem: (id: string) => void;
}

export function CartDrawer({ isOpen, onClose, cart, updateQty, removeItem }: CartDrawerProps) {
  const [shippingDetails, setShippingDetails] = useState({ name: '', phone: '', address: '' });
  
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const isFormValid = shippingDetails.name.trim() !== '' &&
                      shippingDetails.address.trim() !== '' &&
                      /^(?:\+8801|01)[3-9]\d{8}$/.test(shippingDetails.phone);

  const handleWhatsAppOrder = () => {
    if (!isFormValid) return;

    const message = `Order Details:\n${cart
      .map((i) => `${i.name} x${i.qty} = ৳${(i.price * i.qty).toFixed(2)}`)
      .join('\n')}\n-----------------\nTotal: ৳${subtotal.toFixed(2)}\n\nDelivery Details:\nName: ${shippingDetails.name}\nPhone: ${shippingDetails.phone}\nAddress: ${shippingDetails.address}`;

    window.open(`https://wa.me/8801969231893?text=${encodeURIComponent(message)}`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-[320px] sm:w-[400px] bg-white z-[60] shadow-2xl flex flex-col font-sans"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-xl font-serif font-bold text-slate-900">Your Cart</h2>
              <button 
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {cart.length === 0 ? (
                <div className="text-center mt-12 text-slate-500 flex flex-col items-center">
                  <div className="w-16 h-16 bg-pink-50 rounded-full flex items-center justify-center mb-4">
                    <span className="text-2xl">🛍️</span>
                  </div>
                  <p className="font-medium text-lg text-slate-700 mb-2">Your cart is empty</p>
                  <p className="text-sm">Looks like you haven't added anything yet.</p>
                  <button 
                    onClick={onClose}
                    className="mt-6 px-6 py-2 bg-pink-600 text-white font-bold rounded-full text-sm hover:bg-pink-700 transition"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {cart.map((item) => (
                    <div key={item.id} className="flex gap-4">
                      <div className="w-20 h-20 bg-pink-50 rounded-xl overflow-hidden shrink-0 border border-pink-100">
                        <img 
                          src={item.imageUrl} 
                          alt={item.name} 
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
                          }}
                          className="w-full h-full object-cover" 
                        />
                      </div>
                      <div className="flex flex-col flex-1 py-1">
                        <div className="flex justify-between items-start mb-1">
                          <h3 className="font-bold text-sm text-slate-800 line-clamp-2 leading-tight pr-4">{item.name}</h3>
                          <button 
                            onClick={() => removeItem(item.id)}
                            className="text-slate-300 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <div className="text-pink-700 font-bold text-sm mb-auto">
                          ৳{item.price.toFixed(2)}
                        </div>
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg">
                            <button 
                              onClick={() => updateQty(item.id, 'dec')}
                              className="px-2.5 py-1 text-slate-600 hover:text-pink-600 transition-colors"
                            >
                              -
                            </button>
                            <span className="text-sm font-semibold text-slate-800 w-6 text-center">{item.qty}</span>
                            <button 
                              onClick={() => updateQty(item.id, 'inc')}
                              className="px-2.5 py-1 text-slate-600 hover:text-pink-600 transition-colors"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-gray-100 bg-slate-50 flex flex-col pt-0">
                <div className="p-5 border-b border-gray-100 bg-white">
                  <h3 className="font-bold text-slate-800 mb-3 text-sm uppercase tracking-wide">Shipping Details</h3>
                  <div className="space-y-3">
                    <input 
                      type="text" 
                      placeholder="Full Name" 
                      value={shippingDetails.name}
                      onChange={(e) => setShippingDetails({ ...shippingDetails, name: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-colors"
                    />
                    <div>
                      <input 
                        type="tel" 
                        placeholder="Phone Number (e.g. 017...)" 
                        value={shippingDetails.phone}
                        onChange={(e) => setShippingDetails({ ...shippingDetails, phone: e.target.value })}
                        className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 outline-none transition-colors ${
                           shippingDetails.phone.length > 0 && !/^(?:\+8801|01)[3-9]\d{8}$/.test(shippingDetails.phone) 
                             ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                             : 'border-gray-200 focus:ring-pink-500 focus:border-pink-500'
                        }`}
                      />
                      {shippingDetails.phone.length > 0 && !/^(?:\+8801|01)[3-9]\d{8}$/.test(shippingDetails.phone) && (
                        <p className="text-xs text-red-500 mt-1">দয়া করে একটি সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন</p>
                      )}
                    </div>
                    <textarea 
                      placeholder="Delivery Address" 
                      value={shippingDetails.address}
                      onChange={(e) => setShippingDetails({ ...shippingDetails, address: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none resize-none transition-colors"
                      rows={2}
                    />
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-slate-600 font-medium">Subtotal</span>
                    <span className="text-xl font-bold text-slate-900">৳{subtotal.toFixed(2)}</span>
                  </div>
                  <button
                    disabled={!isFormValid}
                    onClick={handleWhatsAppOrder}
                    className={`w-full py-3.5 rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 ${
                      !isFormValid 
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-60' 
                        : 'bg-pink-600 text-white hover:bg-pink-700 cursor-pointer active:scale-95 transition-all'
                    }`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 shrink-0 fill-current rounded-full p-0.5 border-2 ${!isFormValid ? 'text-gray-500 border-gray-500' : 'bg-transparent text-white border-white'}`} viewBox="0 0 24 24">
                      <path d="M20.52 3.48A11.91 11.91 0 0012.05 0C5.5 0 .1 5.4.1 11.95c0 2.1.55 4.15 1.6 5.95L0 24l6.25-1.65a11.9 11.9 0 005.8 1.5h.01c6.55 0 11.95-5.4 11.95-11.95 0-3.2-1.25-6.2-3.49-8.42zM12.06 21.5c-1.8 0-3.55-.5-5.05-1.45l-.35-.2-3.7.98.99-3.6-.23-.37a9.5 9.5 0 01-1.45-5.1c0-5.25 4.27-9.5 9.52-9.5 2.54 0 4.93.99 6.73 2.78a9.44 9.44 0 012.79 6.72c0 5.25-4.27 9.5-9.52 9.5zm5.2-7.15c-.28-.14-1.65-.82-1.9-.92-.25-.1-.43-.14-.62.14-.18.28-.71.92-.87 1.1-.16.18-.32.2-.6.07-.28-.14-1.2-.44-2.28-1.4-.84-.75-1.4-1.67-1.56-1.95-.16-.28-.02-.43.12-.57.13-.13.28-.32.42-.48.14-.16.18-.28.28-.46.1-.18.05-.34-.02-.48-.07-.14-.62-1.5-.85-2.05-.22-.53-.45-.46-.62-.47h-.53c-.18 0-.48.07-.73.34-.25.28-.95.93-.95 2.27 0 1.34.97 2.63 1.1 2.82.14.18 1.9 2.9 4.6 4.07.64.28 1.14.45 1.53.57.64.2 1.22.17 1.68.1.51-.08 1.65-.67 1.88-1.32.23-.65.23-1.2.16-1.32-.07-.12-.25-.2-.53-.34z"/>
                    </svg>
                    <span>Proceed to Checkout</span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
