import { X, Facebook, Instagram, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ContactPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ContactPopup({ isOpen, onClose }: ContactPopupProps) {
  const contacts = [
    {
      name: 'Facebook',
      subtitle: 'Follow our page',
      href: 'https://www.facebook.com/share/1HYbPXvZq7/',
      icon: Facebook,
      iconColor: 'bg-blue-100 text-[#1877F2]',
    },
    {
      name: 'Instagram',
      subtitle: 'See our latest posts',
      href: 'https://www.instagram.com/natural_beauties07?igsh=MWU1MzhubHl4dm1waQ==',
      icon: Instagram,
      iconColor: 'bg-pink-100 text-[#E1306C]',
    },
    {
      name: 'WhatsApp',
      subtitle: 'Message us directly',
      href: 'https://wa.me/8801969231893',
      icon: MessageCircle,
      iconColor: 'bg-green-100 text-[#25D366]',
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          className="fixed bottom-6 right-6 w-80 bg-white shadow-2xl rounded-xl border border-gray-100 z-50 p-4 transition-all duration-300 pointer-events-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-100">
            <h3 className="font-serif font-bold text-gray-850 text-base">Contact Us</h3>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* List Rows */}
          <div className="space-y-2">
            {contacts.map((contact, idx) => {
              const IconComponent = contact.icon;
              return (
                <a
                  key={idx}
                  href={contact.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:bg-gray-50 transition-colors p-2 flex items-center space-x-3 cursor-pointer rounded-lg border border-transparent hover:border-gray-100 group"
                >
                  <div className={`p-2 rounded-lg ${contact.iconColor} transition-transform group-hover:scale-105`}>
                    <IconComponent size={20} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-800">{contact.name}</p>
                    <p className="text-xs text-gray-500 font-medium">{contact.subtitle}</p>
                  </div>
                </a>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
