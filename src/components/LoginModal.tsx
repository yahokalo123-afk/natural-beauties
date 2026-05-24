import { X, Search, ShoppingBag, Heart, Settings, LogOut, MessageCircle, Phone, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import React, { useState } from 'react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCartClick?: () => void;
  onShowToast?: (msg: string) => void;
  onOpenAdmin?: () => void;
}

export function LoginModal({ isOpen, onClose, onCartClick, onShowToast, onOpenAdmin }: LoginModalProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [loginError, setLoginError] = useState('');
  
  // Auth state mode
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  
  // Registration Form States
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regError, setRegError] = useState('');
  
  // Dashboard view state
  type DashboardView = 'grid' | 'track_order' | 'settings';
  const [currentView, setCurrentView] = useState<DashboardView>('grid');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    // Check credentials matching admin (admin/admin123 or Eftyadmin/0196923)
    if ((username === 'admin' && password === 'admin123') || (username === 'Eftyadmin' && password === '0196923')) {
      setIsAdminLoggedIn(true);
      localStorage.setItem('adminAuth', 'true');
      if (onShowToast) onShowToast("Welcome Admin!");
      setTimeout(() => {
        setIsAdminLoggedIn(false);
        if (onOpenAdmin) onOpenAdmin();
        setUsername('');
        setPassword('');
      }, 850);
    } else {
      // Check registered users in localStorage
      const registeredStr = localStorage.getItem('registeredUsers');
      const registeredUsers = registeredStr ? JSON.parse(registeredStr) : [];
      const foundUser = registeredUsers.find((u: any) => 
        (u.phone === username || u.email === username || u.name === username) && u.password === password
      );

      if (foundUser) {
        if (onShowToast) onShowToast(`Welcome back, ${foundUser.name}!`);
        setIsLoggedIn(true);
        setCurrentView('grid');
      } else {
        // If credentials check fails
        if (username.toLowerCase().includes('admin') || password.includes('admin') || password === '0196923' || (username === 'admin' && password !== 'admin123')) {
          setPassword('');
          setLoginError('ভুল ইউজারনেম অথবা পাসওয়ার্ড! আবার চেষ্টা করুন।');
        } else {
          // Standard user login simulation for general inputs to maintain backward compatibility smoothly
          setTimeout(() => {
            setIsLoggedIn(true);
            setCurrentView('grid');
          }, 500);
        }
      }
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');

    if (!regName.trim() || !regPhone.trim() || !regPassword.trim()) {
      setRegError('দয়া করে সব প্রয়োজনীয় ক্ষেত্রগুলো পূরণ করুন।');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setRegError('পাসওয়ার্ড দুটি মেলেনি! আবার চেষ্টা করুন।');
      return;
    }

    if (regPhone.trim().length < 11) {
      setRegError('দয়া করে একটি সঠিক মোবাইল নম্বর দিন।');
      return;
    }

    try {
      const registeredStr = localStorage.getItem('registeredUsers');
      const registeredUsers = registeredStr ? JSON.parse(registeredStr) : [];
      
      const userExists = registeredUsers.some((u: any) => u.phone === regPhone || (regEmail && u.email === regEmail));
      if (userExists) {
        setRegError('এই মোবাইল নম্বর বা ইমেইল দিয়ে ইতঃপূর্বে অ্যাকাউন্ট খোলা হয়েছে।');
        return;
      }

      const newUser = {
        name: regName.trim(),
        phone: regPhone.trim(),
        email: regEmail.trim(),
        password: regPassword,
      };

      registeredUsers.push(newUser);
      localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));

      if (onShowToast) {
        onShowToast("Account created successfully! Please log in.");
      }
      
      // Reset registration states and switch back to login
      setRegName('');
      setRegPhone('');
      setRegEmail('');
      setRegPassword('');
      setRegConfirmPassword('');
      setAuthMode('login');
      setUsername(regPhone);
    } catch (err) {
      setRegError('Account creation failed. Please try again.');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername('');
    setPassword('');
  };

  const menuItems = [
    { icon: Search, label: 'Track Order', action: () => setCurrentView('track_order') },
    { icon: ShoppingBag, label: 'Shopping Cart', action: () => { if (onCartClick) onCartClick(); } },
    { icon: Heart, label: 'Wishlist', action: () => { if (onShowToast) onShowToast("You have 4 items in your wishlist."); } },
    { icon: Settings, label: 'Settings', action: () => setCurrentView('settings') },
    { icon: LogOut, label: 'Logout', action: handleLogout },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden pointer-events-auto"
            >
              {!isLoggedIn ? (
                authMode === 'login' ? (
                  // Login Form View
                  <>
                    <div className="flex items-center justify-between p-6 border-b border-gray-100">
                      <h2 className="text-2xl font-serif font-bold text-gray-900">Log in</h2>
                      <button 
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
                      >
                        <X size={20} />
                      </button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6">
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Mobile, Email or Username
                          </label>
                          <input
                            type="text"
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all outline-none"
                            placeholder="Enter your phone or email"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Password
                          </label>
                          <input
                            type="password"
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all outline-none"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-4 mb-6">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="w-4 h-4 rounded text-pink-600 border-gray-300 focus:ring-pink-600"
                          />
                          <span className="text-sm text-gray-600">Remember me</span>
                        </label>
                        <a href="#" className="text-sm font-medium text-pink-600 hover:text-pink-700">
                          Forgot password?
                        </a>
                      </div>

                      <button 
                        type="submit"
                        disabled={isAdminLoggedIn}
                        className="w-full bg-pink-600 hover:bg-pink-700 disabled:opacity-50 text-white font-semibold py-3 sm:py-3.5 rounded-xl transition-all shadow-lg shadow-pink-200 uppercase tracking-wider text-sm active:scale-95 cursor-pointer"
                      >
                        {isAdminLoggedIn ? 'Please wait...' : 'Log in'}
                      </button>

                      {loginError && (
                        <p className="text-red-500 text-sm text-center mt-3 font-semibold transition-all">
                          {loginError}
                        </p>
                      )}

                      <p className="mt-6 text-center text-sm text-gray-600">
                        Don't have an account?{' '}
                        <button 
                          type="button" 
                          onClick={() => { setAuthMode('register'); setLoginError(''); }} 
                          className="font-semibold text-pink-600 hover:text-pink-700 underline focus:outline-none"
                        >
                          Create account
                        </button>
                      </p>
                    </form>
                  </>
                ) : (
                  // Registration Form View
                  <>
                    <div className="flex items-center justify-between p-6 border-b border-gray-100">
                      <h2 className="text-2xl font-serif font-bold text-gray-900">Create Account</h2>
                      <button 
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
                      >
                        <X size={20} />
                      </button>
                    </div>

                    <form onSubmit={handleRegisterSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all outline-none"
                          placeholder="Your name"
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Mobile Number <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all outline-none"
                          placeholder="01xxxxxxxxx"
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Email Address (Optional)
                        </label>
                        <input
                          type="email"
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all outline-none"
                          placeholder="your.email@example.com"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Password <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="password"
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all outline-none"
                          placeholder="••••••••"
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Confirm Password <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="password"
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all outline-none"
                          placeholder="••••••••"
                          value={regConfirmPassword}
                          onChange={(e) => setRegConfirmPassword(e.target.value)}
                          required
                        />
                      </div>

                      <button 
                        type="submit"
                        className="w-full bg-pink-600 hover:bg-pink-700 text-white font-semibold py-3 sm:py-3.5 rounded-xl transition-colors shadow-lg shadow-pink-200 uppercase tracking-wider text-sm active:scale-95 cursor-pointer mt-2"
                      >
                        Create Account
                      </button>

                      {regError && (
                        <p className="text-red-500 text-sm text-center font-semibold transition-all">
                          {regError}
                        </p>
                      )}

                      <p className="text-center text-sm text-gray-600 pt-2">
                        Already have an account?{' '}
                        <button 
                          type="button" 
                          onClick={() => { setAuthMode('login'); setRegError(''); }} 
                          className="font-semibold text-pink-600 hover:text-pink-700 underline focus:outline-none"
                        >
                          Log In
                        </button>
                      </p>
                    </form>
                  </>
                )
              ) : (
                // Authenticated Dashboard Views
                <>
                  <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white">
                    {currentView !== 'grid' && (
                      <button 
                        onClick={() => setCurrentView('grid')}
                        className="p-2 -ml-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
                      >
                        <ArrowLeft size={20} />
                      </button>
                    )}
                    <h2 className={`text-xl font-serif font-bold text-gray-900 ${currentView === 'grid' ? '' : 'ml-2 flex-1'}`}>
                      {currentView === 'grid' && 'My Account'}
                      {currentView === 'track_order' && 'Track Order'}
                      {currentView === 'settings' && 'Settings'}
                    </h2>
                    <button 
                      onClick={onClose}
                      className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div className="p-6 bg-gray-50/50 min-h-[400px]">
                    {currentView === 'grid' && (
                      <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-8"
                      >
                        {/* Grid Menu Buttons */}
                        <div className="grid grid-cols-2 gap-4">
                          {menuItems.map((item, idx) => (
                            <div 
                              key={idx}
                              onClick={item.action}
                              className={`bg-white border border-gray-100 p-4 rounded-2xl flex flex-col items-center justify-center gap-3 hover:bg-pink-50 hover:border-pink-200 hover:text-pink-600 transition-all active:scale-95 duration-200 cursor-pointer shadow-sm ${item.label === 'Logout' ? 'text-red-500 hover:text-red-600 hover:bg-red-50 hover:border-red-200' : 'text-gray-600'}`}
                            >
                              <item.icon size={24} className="mb-1" />
                              <span className="text-sm font-semibold text-center">{item.label}</span>
                            </div>
                          ))}
                        </div>

                        {/* Lower Section Support Links */}
                        <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-2 shadow-sm">
                          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-2 mb-3">Support & Help</h3>
                          <a 
                            href="https://wa.me/8801969231893" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 p-3 hover:bg-green-50 hover:text-green-600 rounded-xl transition-colors cursor-pointer text-gray-600 group"
                          >
                            <MessageCircle size={20} className="text-[#25D366] group-hover:scale-110 transition-transform" />
                            <span className="font-medium">WhatsApp Support</span>
                          </a>
                          <a 
                            href="tel:+8801969231893"
                            className="flex items-center gap-3 p-3 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors cursor-pointer text-gray-600 group"
                          >
                            <Phone size={20} className="text-blue-500 group-hover:scale-110 transition-transform" />
                            <span className="font-medium">Call via Hotline</span>
                          </a>
                        </div>
                      </motion.div>
                    )}

                    {currentView === 'track_order' && (
                      <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-6"
                      >
                        <p className="text-sm text-gray-500">Enter your Order ID to track the current status of your shipment.</p>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5 focus-within:text-pink-600">
                            Order ID
                          </label>
                          <input
                            type="text"
                            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all outline-none"
                            placeholder="e.g. NB-12345678"
                          />
                        </div>
                        <button 
                          className="w-full bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-white font-bold py-3.5 rounded-xl transition-all"
                          onClick={() => { if (onShowToast) onShowToast("Order tracking initiated..."); }}
                        >
                          Track Now
                        </button>
                      </motion.div>
                    )}

                    {currentView === 'settings' && (
                      <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-4"
                      >
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Full Name
                          </label>
                          <input
                            type="text"
                            defaultValue="John Doe"
                            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Phone Number
                          </label>
                          <input
                            type="tel"
                            defaultValue="+8801969231893"
                            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Shipping Address
                          </label>
                          <textarea
                            defaultValue="123 Beauty Lane, Cosmetic City, Dhaka"
                            rows={3}
                            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all outline-none resize-none"
                          />
                        </div>
                        <button 
                          className="w-full bg-pink-600 hover:bg-pink-700 active:scale-[0.98] text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-pink-200 mt-2"
                          onClick={() => { 
                            if (onShowToast) onShowToast("Profile settings updated successfully!");
                            setCurrentView('grid');
                          }}
                        >
                          Save Changes
                        </button>
                      </motion.div>
                    )}

                  </div>
                </>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
