interface FooterProps {
  onAdminClick?: () => void;
}

export function Footer({ onAdminClick }: FooterProps) {
  return (
    <footer className="bg-slate-900 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 sm:gap-8 mb-12">
          {/* Brand */}
          <div className="lg:pr-8">
            <h3 className="text-2xl font-serif font-bold text-pink-500 mb-4">Natural Beauties</h3>
            <p className="text-slate-400 leading-relaxed text-sm">
              Your premium destination for authentic cosmetics and skincare. We believe in enhancing your natural beauty with high-quality products.
            </p>
          </div>

          {/* About */}
          <div>
            <h4 className="text-[11px] font-bold text-slate-200 mb-4 uppercase tracking-widest">ABOUT</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-slate-400 hover:text-pink-400 transition-colors text-sm">About Us</a></li>
              <li><a href="#" className="text-slate-400 hover:text-pink-400 transition-colors text-sm">Privacy Policy</a></li>
              <li><a href="#" className="text-slate-400 hover:text-pink-400 transition-colors text-sm">Refund Policy</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-[11px] font-bold text-slate-200 mb-4 uppercase tracking-widest">SUPPORT</h4>
            <ul className="space-y-3">
              <li><a href="tel:+8801969231893" className="text-slate-400 hover:text-pink-400 transition-colors text-sm">Contact Us</a></li>
              <li><a href="https://wa.me/8801969231893" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-pink-400 transition-colors text-sm">WhatsApp Support</a></li>
              <li><a href="#" className="text-slate-400 hover:text-pink-400 transition-colors text-sm">FAQ</a></li>
            </ul>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-[11px] font-bold text-slate-200 mb-4 uppercase tracking-widest">NAVIGATION</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-slate-400 hover:text-pink-400 transition-colors text-sm">Shop</a></li>
              <li><a href="#" className="text-slate-400 hover:text-pink-400 transition-colors text-sm">Track Order</a></li>
              <li><a href="#" className="text-slate-400 hover:text-pink-400 transition-colors text-sm">Deals & Offers</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} Natural Beauties. All rights reserved.
          </p>
          <div className="flex gap-4">
            <a href="https://www.facebook.com/share/1HYbPXvZq7/" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center hover:bg-pink-700 transition-colors cursor-pointer">
              <span className="text-xs font-bold text-white">FB</span>
            </a>
            <a href="https://www.instagram.com/natural_beauties07?igsh=MWU1MzhubHl4dm1waQ==" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center hover:bg-pink-700 transition-colors cursor-pointer">
              <span className="text-xs font-bold text-white">IG</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
