import { Menu, Search, User, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  onMenuClick: () => void;
  onLoginClick: () => void;
  onCartClick: () => void;
  cartCount: number;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onContactClick: () => void;
}

export function Header({ onMenuClick, onLoginClick, onCartClick, cartCount, searchTerm, onSearchChange, onContactClick }: HeaderProps) {
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-pink-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-6">
          {/* Mobile menu button and Logo */}
          <div className={`flex items-center gap-4 ${isMobileSearchOpen ? 'hidden sm:flex' : 'flex'}`}>
            <button
              onClick={onMenuClick}
              className="p-2 -ml-2 text-slate-600 hover:text-pink-700 hover:bg-pink-50 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-pink-200"
            >
              <Menu size={24} />
            </button>
            <a href="#" className="flex-shrink-0 text-xl sm:text-2xl font-serif font-bold text-pink-700 tracking-tight">
              Natural Beauties
            </a>
          </div>

          {/* Search Bar - Desktop */}
          <div className="hidden sm:flex flex-1 max-w-xl mx-8">
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search size={16} className="text-pink-400" />
              </div>
              <input
                type="text"
                placeholder="Search for products..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-slate-50 border border-pink-100 rounded-full py-2.5 pl-10 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 focus:bg-white transition-all shadow-sm"
              />
              {searchTerm && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-pink-600 transition-colors"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          {/* Search Bar - Mobile overlay */}
          {isMobileSearchOpen && (
            <div className="flex-1 flex sm:hidden items-center animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="relative w-full">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search size={16} className="text-pink-400" />
                </div>
                <input
                  autoFocus
                  type="text"
                  placeholder="Search for products..."
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full bg-slate-50 border border-pink-100 rounded-full py-2 pl-10 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-pink-200 transition-all"
                />
                {searchTerm && (
                  <button
                    onClick={() => onSearchChange('')}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-pink-600 transition-colors"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Right action buttons */}
          <div className="flex items-center gap-2 sm:gap-5">
            {/* CONTACT US Link */}
            <button
              onClick={onContactClick}
              className={`text-xs sm:text-sm font-semibold tracking-wider text-slate-700 hover:text-pink-700 hover:bg-pink-50 px-3 py-2 rounded-full uppercase transition-all duration-250 cursor-pointer ${isMobileSearchOpen ? 'hidden sm:inline-block' : 'inline-block'}`}
            >
              Contact Us
            </button>

            {/* Mobile Search Toggle Button */}
            {!isMobileSearchOpen && (
              <button 
                onClick={() => setIsMobileSearchOpen(true)}
                className="sm:hidden group flex items-center gap-1 focus:outline-none"
              >
                <div className="p-2 group-hover:bg-pink-50 rounded-full transition-colors">
                  <Search size={22} className="text-slate-600 group-hover:text-pink-700" />
                </div>
              </button>
            )}
            
            {isMobileSearchOpen && (
               <button 
               onClick={() => { setIsMobileSearchOpen(false); onSearchChange(''); }}
               className="sm:hidden p-2 text-slate-500 hover:text-pink-600 transition-colors"
             >
               <X size={22} />
             </button>
            )}

            <button 
              onClick={onLoginClick}
              className={`group flex items-center gap-1 focus:outline-none ${isMobileSearchOpen ? 'hidden sm:flex' : 'flex'}`}
            >
              <div className="p-2 group-hover:bg-pink-50 rounded-full transition-colors">
                <User size={22} className="text-slate-600 group-hover:text-pink-700" />
              </div>
            </button>
            
            <button 
              onClick={onCartClick} 
              className={`relative group focus:outline-none ${isMobileSearchOpen ? 'hidden sm:flex' : 'flex'}`}
            >
              <div className="p-2 group-hover:bg-pink-50 rounded-full transition-colors">
                <ShoppingBag size={22} className="text-slate-600 group-hover:text-pink-700" />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 bg-pink-600 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full border-2 border-white">
                    {cartCount}
                  </span>
                )}
              </div>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
