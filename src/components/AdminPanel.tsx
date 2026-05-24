import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Trash2, Edit2, Eye, EyeOff, X, LogOut, LayoutDashboard, Package, MessageSquare, ChevronDown, Plus, Search, Sparkles, Image as ImageIcon } from 'lucide-react';
import { Product, Review, Category, Combo, Banner, DEFAULT_PLACEHOLDER_IMAGE } from '../types';
import { 
  uploadImage, 
  dbSaveProduct, 
  dbDeleteProduct, 
  dbSaveReview, 
  dbDeleteReview,
  dbSaveCategory,
  dbDeleteCategory,
  dbSaveCombo,
  dbDeleteCombo,
  dbSaveBanner,
  dbDeleteBanner
} from '../firebaseService';

// Validate file before uploading to Firebase Storage
const validateFileForUpload = (file: File): Promise<void> => {
  return new Promise((resolve, reject) => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      reject(new Error('দয়া করে শুধুমাত্র JPG, PNG বা WEBP ফরম্যাটের ছবি আপলোড করুন।'));
      return;
    }
    
    // Check size limit: Maximum file size 5MB
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('ছবির সাইজ ৫ মেগাবাইটের (5MB) চেয়ে কম হতে হবে।'));
      return;
    }
    
    resolve();
  });
};

interface AdminPanelProps {
  products: Product[];
  setProducts: (products: Product[]) => void;
  reviews: Review[];
  setReviews: (reviews: Review[]) => void;
  categories: Category[];
  combos: Combo[];
  setCombos: (combos: Combo[]) => void;
  banners: Banner[];
  onClose: () => void;
}

export function AdminPanel({ products, setProducts, reviews, setReviews, categories, combos, setCombos, banners, onClose }: AdminPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'reviews' | 'combos' | 'banners'>('dashboard');
  
  // File upload state definitions
  const [productFile, setProductFile] = useState<File | null>(null);
  const [reviewFile, setReviewFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Banner Form State
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bannerForm, setBannerForm] = useState({
    url: '',
    heading: '',
    subheading: '',
    cta: 'Shop Now',
    categoryId: '1',
    link: ''
  });
  const [bannerImageError, setBannerImageError] = useState('');

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    price: '',
    originalPrice: '',
    imageUrl: '',
    categoryId: '1',
    saleTag: '',
    description: '',
    stockStatus: 'in_stock',
    specifications: ''
  });

  // Review Form State
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [reviewForm, setReviewForm] = useState({
    productName: '',
    customerName: '',
    comment: '',
    imageUrl: '',
    isVisible: true
  });

  // Combo Form State
  const [editingComboId, setEditingComboId] = useState<string | null>(null);
  const [comboForm, setComboForm] = useState({
    title: '',
    discountPrice: '',
    originalPrice: '',
    imageUrl: '',
    productIds: [] as string[]
  });
  const [useProductImages, setUseProductImages] = useState(true);
  const [comboFile, setComboFile] = useState<File | null>(null);
  const [comboError, setComboError] = useState('');
  const [comboSearch, setComboSearch] = useState('');

  // Validation Error States for Responsive Image Upload
  const [productImageError, setProductImageError] = useState('');
  const [reviewImageError, setReviewImageError] = useState('');
  const [categoryError, setCategoryError] = useState('');

  // Dynamic Select2 custom category picker state
  const [categorySearch, setCategorySearch] = useState('');
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isAddingNewCategoryInline, setIsAddingNewCategoryInline] = useState(false);
  const [newCatForm, setNewCatForm] = useState({ name: '', imageUrl: '' });
  const [newCatFile, setNewCatFile] = useState<File | null>(null);
  const categoryDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(event.target as Node)) {
        setIsCategoryDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const adminAuth = localStorage.getItem('adminAuth');
    if (adminAuth === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'Eftyadmin' && password === '0196923') {
      setIsAuthenticated(true);
      localStorage.setItem('adminAuth', 'true');
    } else {
      alert('Invalid credentials');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('adminAuth');
  };

  // --- Product Handlers ---
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!productForm.imageUrl && !productFile) {
      setProductImageError('একটি ছবি আপলোড করুন অথবা ছবিটির লিংক যোগ করুন।');
      return;
    }
    setProductImageError('');
    setIsUploading(true);

    try {
      let finalImageUrl = productForm.imageUrl;
      if (productFile) {
        finalImageUrl = await uploadImage(productFile, 'products');
      }

      const productId = editingProductId || `p_${Date.now()}`;
      const productData: Product = {
        id: productId,
        name: productForm.name,
        price: parseFloat(productForm.price),
        originalPrice: productForm.originalPrice ? parseFloat(productForm.originalPrice) : undefined,
        imageUrl: finalImageUrl,
        categoryId: productForm.categoryId,
        saleTag: productForm.saleTag || undefined,
        description: productForm.description || undefined,
        stockStatus: (productForm.stockStatus || 'in_stock') as 'in_stock' | 'stock_out',
        specifications: productForm.specifications ? productForm.specifications.split('\n').map(s => s.trim()).filter(Boolean) : undefined
      };

      await dbSaveProduct(productData);
      setEditingProductId(null);
      setProductFile(null);
      setProductForm({ name: '', price: '', originalPrice: '', imageUrl: '', categoryId: '1', saleTag: '', description: '', stockStatus: 'in_stock', specifications: '' });
    } catch (err: any) {
      setProductImageError(err.message || 'Error saving product.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreateCategoryInline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatForm.name.trim()) {
      setCategoryError('ক্যাটাগরির নাম দিন।');
      return;
    }
    setCategoryError('');
    setIsUploading(true);

    try {
      let finalImageUrl = newCatForm.imageUrl || 'https://images.unsplash.com/photo-1556228578-8d89f6aca8d3?auto=format&fit=crop&q=80&w=300&h=300';
      if (newCatFile) {
        finalImageUrl = await uploadImage(newCatFile, 'categories');
      }

      const newId = `cat_${Date.now()}`;
      const categoryData: Category = {
        id: newId,
        name: newCatForm.name.trim(),
        imageUrl: finalImageUrl
      };

      await dbSaveCategory(categoryData);
      setProductForm(prev => ({ ...prev, categoryId: newId }));
      setIsAddingNewCategoryInline(false);
      setNewCatForm({ name: '', imageUrl: '' });
      setNewCatFile(null);
      setCategorySearch('');
      setIsCategoryDropdownOpen(false);
    } catch (err: any) {
      setCategoryError(err.message || 'Error occurred while saving category.');
    } finally {
      setIsUploading(false);
    }
  };

  const editProduct = (product: Product) => {
    setProductImageError('');
    setProductFile(null);
    setEditingProductId(product.id);
    setProductForm({
      name: product.name,
      price: product.price.toString(),
      originalPrice: product.originalPrice ? product.originalPrice.toString() : '',
      imageUrl: product.imageUrl,
      categoryId: product.categoryId,
      saleTag: product.saleTag || '',
      description: product.description || '',
      stockStatus: product.stockStatus || 'in_stock',
      specifications: product.specifications ? product.specifications.join('\n') : ''
    });
  };

  const deleteProduct = async (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        await dbDeleteProduct(id);
      } catch (err) {
        console.error('Failed to delete product:', err);
      }
    }
  };

  // --- Banner Handlers ---
  const handleBannerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerForm.url && !bannerFile) {
      setBannerImageError('দয়া করে একটি ব্যানার ছবি আপলোড করুন অথবা ছবিটির লিংক যোগ করুন।');
      return;
    }
    setBannerImageError('');
    setIsUploading(true);

    try {
      let finalImageUrl = bannerForm.url;
      if (bannerFile) {
        finalImageUrl = await uploadImage(bannerFile, 'banners');
      }

      const bannerId = editingBannerId || `b_${Date.now()}`;
      const existingBanner = banners.find(b => b.id === bannerId);
      const createdAt = existingBanner?.createdAt || Date.now();

      const bannerData: Banner = {
        id: bannerId,
        url: finalImageUrl.trim(),
        heading: bannerForm.heading.trim(),
        subheading: bannerForm.subheading ? bannerForm.subheading.trim() : undefined,
        cta: bannerForm.cta ? bannerForm.cta.trim() : 'Shop Now',
        categoryId: bannerForm.categoryId || '1',
        link: bannerForm.link ? bannerForm.link.trim() : undefined,
        createdAt: createdAt
      };

      await dbSaveBanner(bannerData);
      setEditingBannerId(null);
      setBannerFile(null);
      setBannerForm({ url: '', heading: '', subheading: '', cta: 'Shop Now', categoryId: '1', link: '' });
    } catch (err: any) {
      setBannerImageError(err.message || 'Error occurred while saving banner.');
    } finally {
      setIsUploading(false);
    }
  };

  const editBannerState = (banner: Banner) => {
    setBannerImageError('');
    setBannerFile(null);
    setEditingBannerId(banner.id);
    setBannerForm({
      url: banner.url || '',
      heading: banner.heading || '',
      subheading: banner.subheading || '',
      cta: banner.cta || 'Shop Now',
      categoryId: banner.categoryId || '1',
      link: banner.link || ''
    });
  };

  const deleteBannerState = async (id: string) => {
    if (confirm('Are you sure you want to delete this banner?')) {
      try {
        await dbDeleteBanner(id);
      } catch (err) {
        console.error('Failed to delete banner:', err);
      }
    }
  };

  // --- Review Handlers ---
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!reviewForm.imageUrl && !reviewFile) {
      setReviewImageError('ক্রেতার বা রিভিউ ছবি আপলোড করুন অথবা ছবির লিংক দিন।');
      return;
    }
    setReviewImageError('');
    setIsUploading(true);

    try {
      let finalImageUrl = reviewForm.imageUrl;
      if (reviewFile) {
        finalImageUrl = await uploadImage(reviewFile, 'reviews');
      }

      const reviewId = editingReviewId || `r_${Date.now()}`;
      const reviewData: Review = {
        id: reviewId,
        productName: reviewForm.productName,
        customerName: reviewForm.customerName,
        comment: reviewForm.comment,
        imageUrl: finalImageUrl,
        isVisible: reviewForm.isVisible
      };

      await dbSaveReview(reviewData);
      setEditingReviewId(null);
      setReviewFile(null);
      setReviewForm({ productName: '', customerName: '', comment: '', imageUrl: '', isVisible: true });
    } catch (err: any) {
      setReviewImageError(err.message || 'Error saving review.');
    } finally {
      setIsUploading(false);
    }
  };

  const editReview = (review: Review) => {
    setReviewImageError('');
    setReviewFile(null);
    setEditingReviewId(review.id);
    setReviewForm(review);
  };

  const deleteReview = async (id: string) => {
    if (confirm('Are you sure you want to delete this review?')) {
      try {
        await dbDeleteReview(id);
      } catch (err) {
        console.error('Failed to delete review:', err);
      }
    }
  };

  const toggleReviewVisibility = async (id: string) => {
    const review = reviews.find(r => r.id === id);
    if (review) {
      try {
        await dbSaveReview({ ...review, isVisible: !review.isVisible });
      } catch (err) {
        console.error('Failed to toggle review visibility:', err);
      }
    }
  };

  // --- Combo Handlers ---
  const handleComboSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setComboError('');

    if (!comboForm.title.trim()) {
      setComboError('Combo title is required.');
      return;
    }

    if (comboForm.productIds.length === 0) {
      setComboError('Please select at least one product for this combo.');
      return;
    }

    const dPrice = parseFloat(comboForm.discountPrice);
    const oPrice = parseFloat(comboForm.originalPrice);

    if (isNaN(dPrice) || dPrice < 0) {
      setComboError('Please provide a valid discounted price.');
      return;
    }

    if (isNaN(oPrice) || oPrice < 0) {
      setComboError('Please provide a valid original price.');
      return;
    }

    setIsUploading(true);

    try {
      let finalImageUrl = comboForm.imageUrl;

      if (comboFile) {
        await validateFileForUpload(comboFile);
        finalImageUrl = await uploadImage(comboFile, 'combos');
      }

      // Collect images
      let imagesList: string[] = [];
      if (finalImageUrl && !useProductImages) {
        imagesList = [finalImageUrl];
      } else {
        imagesList = comboForm.productIds
          .map(pid => products.find(p => p.id === pid)?.imageUrl)
          .filter((url): url is string => !!url);
        
        if (finalImageUrl) {
          imagesList.unshift(finalImageUrl);
        }
      }

      if (imagesList.length === 0) {
        imagesList = [DEFAULT_PLACEHOLDER_IMAGE];
      }

      const comboData: Combo = {
        id: editingComboId || `c_${Date.now()}`,
        title: comboForm.title,
        productIds: comboForm.productIds,
        discountPrice: dPrice,
        originalPrice: oPrice,
        images: imagesList,
        createdAt: Date.now()
      };

      await dbSaveCombo(comboData);

      // Clean form
      setEditingComboId(null);
      setComboFile(null);
      setComboForm({
        title: '',
        discountPrice: '',
        originalPrice: '',
        imageUrl: '',
        productIds: []
      });
      setUseProductImages(true);
    } catch (err: any) {
      setComboError(err.message || 'Error occurred while saving the combo package.');
    } finally {
      setIsUploading(false);
    }
  };

  const editCombo = (combo: Combo) => {
    setComboError('');
    setComboFile(null);
    setEditingComboId(combo.id);
    setComboForm({
      title: combo.title,
      discountPrice: combo.discountPrice.toString(),
      originalPrice: combo.originalPrice.toString(),
      imageUrl: combo.images[0] === DEFAULT_PLACEHOLDER_IMAGE ? '' : combo.images[0],
      productIds: combo.productIds
    });
    // Check if combo uses product images
    setUseProductImages(combo.images.length > 1 || (combo.images.length === 1 && combo.productIds.includes(combo.images[0])));
  };

  const handleComboDelete = async (comboId: string) => {
    if (window.confirm('Are you sure you want to delete this combo package?')) {
      try {
        await dbDeleteCombo(comboId);
      } catch (err: any) {
        setComboError(err.message || 'Error deleting combo package.');
      }
    }
  };

  const toggleProductForCombo = (productId: string) => {
    let newIds = [...comboForm.productIds];
    if (newIds.includes(productId)) {
      newIds = newIds.filter(id => id !== productId);
    } else {
      newIds.push(productId);
    }

    // Auto calculate original price sum
    const sum = newIds.reduce((acc, id) => {
      const prod = products.find(p => p.id === id);
      return acc + (prod ? prod.price : 0);
    }, 0);

    setComboForm({
      ...comboForm,
      productIds: newIds,
      originalPrice: sum > 0 ? sum.toFixed(2) : ''
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-[100] bg-slate-50 flex items-center justify-center font-sans p-4">
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 w-full max-w-sm relative">
          <button 
            onClick={onClose} 
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 p-2 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
          <div className="text-center mb-8 mt-2">
            <h2 className="text-2xl font-bold text-slate-800">Admin Login</h2>
            <p className="text-sm text-slate-500 mt-2">Enter credentials to access the panel.</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Username</label>
              <input 
                type="text" 
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                required 
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all" 
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Password</label>
              <input 
                type="password" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                required 
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all" 
              />
            </div>
            <button 
              type="submit" 
              className="w-full bg-slate-900 text-white font-bold py-3.5 rounded-xl hover:bg-slate-800 active:scale-[0.98] transition-all"
            >
              Login to Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-slate-50 flex flex-col font-sans overflow-hidden">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <LayoutDashboard className="text-pink-600" />
          Admin Dashboard
        </h1>
        <div className="flex items-center gap-4">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-red-600 transition-colors bg-gray-50 hover:bg-red-50 px-4 py-2 rounded-full"
          >
            <LogOut size={16} />
            Logout
          </button>
          <button 
            onClick={onClose}
            className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors hidden sm:block"
            title="Exit Admin"
          >
            <X size={20} className="text-slate-600" />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-auto flex flex-col sm:flex-row">
        {/* Admin Sidebar Navigation */}
        <div className="w-full sm:w-64 bg-white border-r border-gray-200 p-4 shrink-0 shadow-sm flex flex-row sm:flex-col gap-2 overflow-x-auto sm:overflow-x-visible">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-3 text-left px-4 py-3 rounded-xl font-medium transition-colors shrink-0 ${activeTab === 'dashboard' ? 'bg-pink-50 text-pink-700' : 'text-slate-600 hover:bg-gray-50'}`}
          >
            <LayoutDashboard size={18} />
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('products')}
            className={`flex items-center gap-3 text-left px-4 py-3 rounded-xl font-medium transition-colors shrink-0 ${activeTab === 'products' ? 'bg-pink-50 text-pink-700' : 'text-slate-600 hover:bg-gray-50'}`}
          >
            <Package size={18} />
            Manage Products
          </button>
          <button 
            onClick={() => setActiveTab('reviews')}
            className={`flex items-center gap-3 text-left px-4 py-3 rounded-xl font-medium transition-colors shrink-0 ${activeTab === 'reviews' ? 'bg-pink-50 text-pink-700' : 'text-slate-600 hover:bg-gray-50'}`}
          >
            <MessageSquare size={18} />
            Manage Reviews
          </button>
          <button 
            onClick={() => setActiveTab('combos')}
            className={`flex items-center gap-3 text-left px-4 py-3 rounded-xl font-medium transition-colors shrink-0 ${activeTab === 'combos' ? 'bg-pink-50 text-pink-700' : 'text-slate-600 hover:bg-gray-50'}`}
          >
            <Sparkles size={18} />
            Manage Combos
          </button>
          <button 
            onClick={() => setActiveTab('banners')}
            className={`flex items-center gap-3 text-left px-4 py-3 rounded-xl font-medium transition-colors shrink-0 ${activeTab === 'banners' ? 'bg-pink-50 text-pink-700' : 'text-slate-600 hover:bg-gray-50'}`}
          >
            <ImageIcon size={18} />
            Manage Banners
          </button>
        </div>

        {/* Admin Content Area */}
        <div className="flex-1 p-4 sm:p-8 overflow-y-auto">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && (
              <div className="space-y-8 max-w-4xl">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">Overview</h2>
                  <p className="text-slate-500">Welcome back to your store administration.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Package size={28} />
                    </div>
                    <div>
                      <div className="text-3xl font-black text-slate-800">{products.length}</div>
                      <div className="text-sm font-bold text-slate-500 uppercase tracking-wide">Total Products</div>
                    </div>
                  </div>
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-pink-50 text-pink-600 flex items-center justify-center shrink-0">
                      <MessageSquare size={28} />
                    </div>
                    <div>
                      <div className="text-3xl font-black text-slate-800">{reviews.length}</div>
                      <div className="text-sm font-bold text-slate-500 uppercase tracking-wide">Customer Reviews</div>
                    </div>
                  </div>
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                      <ImageIcon size={28} />
                    </div>
                    <div>
                      <div className="text-3xl font-black text-slate-800">{banners.length}</div>
                      <div className="text-sm font-bold text-slate-500 uppercase tracking-wide">Dynamic Banners</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'products' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Product Form */}
                <div className="lg:col-span-1 border border-gray-200 bg-white p-6 rounded-3xl shadow-sm h-fit sticky top-0">
                  <h2 className="text-lg font-bold mb-6 text-slate-800">{editingProductId ? 'Edit Product' : 'Add New Product'}</h2>
                  <form onSubmit={handleProductSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Product Name</label>
                      <input required type="text" value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">Product Image</label>
                      
                      {productForm.imageUrl ? (
                        <div className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-50 aspect-square max-h-[220px] mx-auto flex items-center justify-center p-2 mb-2">
                          <img 
                            src={productForm.imageUrl} 
                            alt="Product Preview" 
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
                            }}
                            className="max-h-full max-w-full object-contain rounded-lg" 
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button
                              type="button"
                              onClick={() => {
                                setProductFile(null);
                                setProductForm(prev => ({ ...prev, imageUrl: '' }));
                                setProductImageError('');
                              }}
                              className="bg-red-600 hover:bg-red-700 text-white rounded-xl px-4 py-2 text-xs font-bold transition-all active:scale-95 shadow-md cursor-pointer"
                            >
                              Remove Image
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div 
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onDrop={async (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const files = e.dataTransfer.files;
                            if (files && files.length > 0) {
                              try {
                                await validateFileForUpload(files[0]);
                                setProductFile(files[0]);
                                setProductForm(prev => ({ ...prev, imageUrl: URL.createObjectURL(files[0]) }));
                                setProductImageError('');
                              } catch (err: any) {
                                setProductImageError(err.message || 'Error uploading file.');
                              }
                            }
                          }}
                          className="border-2 border-dashed border-gray-300 hover:border-pink-500 hover:bg-pink-50/20 transition-all rounded-2xl p-6 text-center cursor-pointer flex flex-col items-center justify-center group"
                          onClick={() => {
                            const input = document.getElementById('product-file-input');
                            if (input) input.click();
                          }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-400 group-hover:text-pink-500 transition-colors mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <p className="text-sm font-semibold text-slate-700">Choose a file or drag here</p>
                          <p className="text-xs text-gray-400 mt-1">Supports: JPG, PNG, WEBP (Max 5MB)</p>
                          <input 
                            id="product-file-input"
                            type="file" 
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden" 
                            onChange={async (e) => {
                              const files = e.target.files;
                              if (files && files.length > 0) {
                                try {
                                  await validateFileForUpload(files[0]);
                                  setProductFile(files[0]);
                                  setProductForm(prev => ({ ...prev, imageUrl: URL.createObjectURL(files[0]) }));
                                  setProductImageError('');
                                } catch (err: any) {
                                  setProductImageError(err.message || 'Error uploading file.');
                                }
                              }
                            }}
                          />
                        </div>
                      )}
                      
                      {/* File upload ONLY */}

                      {productImageError && (
                        <p className="text-xs text-red-500 mt-2 font-semibold bg-red-50 border border-red-100 rounded-lg px-3 py-2 flex items-center gap-1.5 transition-all">
                          <span>⚠️</span> {productImageError}
                        </p>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Price (৳)</label>
                        <input required type="number" step="0.01" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Original Price</label>
                        <input type="number" step="0.01" value={productForm.originalPrice} onChange={e => setProductForm({...productForm, originalPrice: e.target.value})} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Description</label>
                      <textarea value={productForm.description} onChange={e => setProductForm({...productForm, description: e.target.value})} rows={3} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors resize-none"></textarea>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Specifications (one per line)</label>
                      <textarea value={productForm.specifications} onChange={e => setProductForm({...productForm, specifications: e.target.value})} placeholder="e.g. Suitable for all skin types&#10;Clinically tested&#10;Dermatologist recommended" rows={3} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors resize-none"></textarea>
                    </div>
                    <div className="relative" ref={categoryDropdownRef}>
                      <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Category</label>
                      
                      {/* Dropdown Toggle Button */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsCategoryDropdownOpen(!isCategoryDropdownOpen);
                          setIsAddingNewCategoryInline(false);
                          setCategorySearch('');
                        }}
                        className="w-full px-3 py-2.5 bg-gray-55 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors flex items-center justify-between text-left"
                      >
                        <span className="truncate">
                          {categories.find(cat => cat.id === productForm.categoryId)?.name || 'Select a Category...'}
                        </span>
                        <ChevronDown size={16} className={`text-slate-400 transition-transform ${isCategoryDropdownOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {/* Dropdown Menu */}
                      {isCategoryDropdownOpen && (
                        <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden">
                          {!isAddingNewCategoryInline ? (
                            <div className="p-2">
                              {/* Search Input */}
                              <div className="relative mb-2">
                                <Search className="absolute left-2.5 top-2.5 text-slate-400" size={14} />
                                <input
                                  type="text"
                                  placeholder="Search or add category..."
                                  value={categorySearch}
                                  onChange={e => setCategorySearch(e.target.value)}
                                  className="w-full p-2 pl-8 border border-gray-150 rounded-lg text-xs bg-gray-50 focus:outline-none focus:border-pink-500"
                                />
                              </div>

                              {/* Categories List */}
                              <div className="max-h-48 overflow-y-auto space-y-0.5">
                                {categories
                                  .filter(cat => cat.name.toLowerCase().includes(categorySearch.toLowerCase()))
                                  .map(cat => (
                                    <button
                                      key={cat.id}
                                      type="button"
                                      onClick={() => {
                                        setProductForm({ ...productForm, categoryId: cat.id });
                                        setIsCategoryDropdownOpen(false);
                                      }}
                                      className={`w-full p-2 rounded-lg text-left text-xs flex items-center gap-2 hover:bg-slate-50 transition-colors ${
                                        productForm.categoryId === cat.id ? 'bg-pink-50 text-pink-700 font-semibold' : 'text-slate-700'
                                      }`}
                                    >
                                      <div className="w-5 h-5 rounded-full overflow-hidden bg-pink-100 border border-pink-200">
                                        <img src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover" />
                                      </div>
                                      <span>{cat.name}</span>
                                    </button>
                                  ))}

                                {categories.filter(cat => cat.name.toLowerCase().includes(categorySearch.toLowerCase())).length === 0 && (
                                  <div className="p-3 text-center text-xs text-slate-400">ক্যাটাগরি খুঁজে পাওয়া যায়নি।</div>
                                )}
                              </div>

                              {/* Inline Creator Quick Link */}
                              <div className="border-t border-gray-100 mt-2 pt-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsAddingNewCategoryInline(true);
                                    setNewCatForm({ name: categorySearch, imageUrl: '' });
                                    setCategoryError('');
                                  }}
                                  className="w-full py-2 hover:bg-pink-50 text-pink-600 font-bold hover:text-pink-705 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors"
                                >
                                  <Plus size={14} />
                                  <span>{categorySearch ? `"${categorySearch}" যোগ করুন` : 'নতুন ক্যাটাগরি যোগ করুন'}</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            /* Inline Category Creator Form */
                            <div className="p-3.5 space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-705">새로운 카테고리 추가</span>
                                <button
                                  type="button"
                                  onClick={() => setIsAddingNewCategoryInline(false)}
                                  className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-500 transition-colors"
                                >
                                  <X size={14} />
                                </button>
                              </div>

                              <div>
                                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">ক্যাটাগরির নাম</label>
                                <input
                                  type="text"
                                  placeholder="যেমন: Lip Care"
                                  value={newCatForm.name}
                                  onChange={e => setNewCatForm({ ...newCatForm, name: e.target.value })}
                                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs"
                                />
                              </div>

                              <div>
                                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">ক্যাটাগরির ছবি</label>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={e => {
                                    if (e.target.files && e.target.files[0]) {
                                      setNewCatFile(e.target.files[0]);
                                    }
                                  }}
                                  className="w-full text-[10px] text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100"
                                />
                              </div>

                              {categoryError && <p className="text-[10px] text-red-500 font-semibold">{categoryError}</p>}

                              <button
                                type="button"
                                onClick={handleCreateCategoryInline}
                                disabled={isUploading}
                                className="w-full py-1.5 bg-pink-603 hover:bg-pink-700 text-white font-bold rounded-lg text-xs transition-colors flex items-center justify-center"
                              >
                                {isUploading ? 'সংরক্ষণ হচ্ছে...' : 'ক্যাটাগরি সংরক্ষণ করুন'}
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Sale Tag (Optional)</label>
                      <input type="text" placeholder="e.g. SALE" value={productForm.saleTag} onChange={e => setProductForm({...productForm, saleTag: e.target.value})} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors" />
                    </div>
                    <div>
                      <label htmlFor="product-stock-status" className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">
                        STOCK STATUS
                      </label>
                      <select 
                        id="product-stock-status" 
                        name="stock_status" 
                        value={productForm.stockStatus} 
                        onChange={e => setProductForm({...productForm, stockStatus: e.target.value})}
                        className="w-full h-11 px-3 bg-white border border-gray-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none transition-all cursor-pointer appearance-none"
                        style={{
                          backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%234A5568"><path d="M7 10l5 5 5-5z"/></svg>')`,
                          backgroundRepeat: 'no-repeat',
                          backgroundPosition: 'right 12px center',
                          backgroundSize: '16px'
                        }}
                      >
                        <option value="in_stock">In Stock</option>
                        <option value="stock_out">Stock Out</option>
                      </select>
                    </div>
                    <button 
                      type="submit" 
                      disabled={isUploading}
                      className="w-full mt-4 bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isUploading && (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      )}
                      {editingProductId ? (isUploading ? 'Updating...' : 'Update Product') : (isUploading ? 'Adding...' : 'Add Product')}
                    </button>
                    {editingProductId && (
                      <button type="button" onClick={() => { setEditingProductId(null); setProductFile(null); setProductImageError(''); setProductForm({ name: '', price: '', originalPrice: '', imageUrl: '', categoryId: '1', saleTag: '', description: '', stockStatus: 'in_stock', specifications: '' }); }} className="w-full mt-2 bg-gray-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-gray-200 transition-colors">
                        Cancel Edit
                      </button>
                    )}
                  </form>
                </div>

                {/* Products List */}
                <div className="lg:col-span-2">
                  <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 border-b border-gray-100 text-slate-500">
                          <tr>
                            <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Product Details</th>
                            <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Price</th>
                            <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {products.map(product => (
                            <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                              <td className="px-6 py-4 flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-pink-50 border border-pink-100 overflow-hidden shrink-0">
                                  <img 
                                    src={product.imageUrl} 
                                    alt={product.name} 
                                    onError={(e) => {
                                      e.currentTarget.onerror = null;
                                      e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
                                    }}
                                    className="w-full h-full object-cover" 
                                  />
                                </div>
                                <div>
                                  <div className="font-bold text-slate-800 mb-0.5 flex items-center gap-1.5 flex-wrap">
                                    <span>{product.name}</span>
                                    {product.stockStatus === 'stock_out' ? (
                                      <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 bg-rose-100 text-rose-700 rounded-md tracking-wider">Stock Out</span>
                                    ) : (
                                      <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 bg-emerald-100 text-emerald-700 rounded-md tracking-wider">In Stock</span>
                                    )}
                                  </div>
                                  <div className="text-xs text-slate-500 max-w-[200px] truncate">{product.description || 'No description'}</div>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <span className="font-bold text-pink-600">৳{product.price.toFixed(2)}</span>
                                {product.originalPrice && <div className="text-xs text-slate-400 line-through">৳{product.originalPrice.toFixed(2)}</div>}
                              </td>
                              <td className="px-6 py-4 text-right">
                                <div className="flex justify-end gap-2">
                                  <button onClick={() => editProduct(product)} className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition-colors">
                                    <Edit2 size={18} />
                                  </button>
                                  <button onClick={() => deleteProduct(product.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors">
                                    <Trash2 size={18} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Review Form */}
                <div className="lg:col-span-1 border border-gray-200 bg-white p-6 rounded-3xl shadow-sm h-fit sticky top-0">
                  <h2 className="text-lg font-bold mb-6 text-slate-800">{editingReviewId ? 'Edit Review' : 'Add New Review'}</h2>
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Product Name</label>
                      <input required type="text" value={reviewForm.productName} onChange={e => setReviewForm({...reviewForm, productName: e.target.value})} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Customer Name</label>
                      <input required type="text" value={reviewForm.customerName} onChange={e => setReviewForm({...reviewForm, customerName: e.target.value})} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Review Text</label>
                      <textarea required value={reviewForm.comment} onChange={e => setReviewForm({...reviewForm, comment: e.target.value})} rows={4} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors resize-none"></textarea>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">Review Photo (Customer / Product)</label>
                      
                      {reviewForm.imageUrl ? (
                        <div className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-50 aspect-square max-h-[180px] mx-auto flex items-center justify-center p-2 mb-2">
                          <img 
                            src={reviewForm.imageUrl} 
                            alt="Review Preview" 
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
                            }}
                            className="max-h-full max-w-full object-contain rounded-lg" 
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button
                              type="button"
                              onClick={() => {
                                setReviewFile(null);
                                setReviewForm(prev => ({ ...prev, imageUrl: '' }));
                                setReviewImageError('');
                              }}
                              className="bg-red-600 hover:bg-red-700 text-white rounded-xl px-4 py-2 text-xs font-bold transition-all active:scale-95 shadow-md cursor-pointer"
                            >
                              Remove Image
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div 
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onDrop={async (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const files = e.dataTransfer.files;
                            if (files && files.length > 0) {
                              try {
                                await validateFileForUpload(files[0]);
                                setReviewFile(files[0]);
                                setReviewForm(prev => ({ ...prev, imageUrl: URL.createObjectURL(files[0]) }));
                                setReviewImageError('');
                              } catch (err: any) {
                                setReviewImageError(err.message || 'Error uploading file.');
                              }
                            }
                          }}
                          className="border-2 border-dashed border-gray-300 hover:border-pink-500 hover:bg-pink-50/20 transition-all rounded-2xl p-6 text-center cursor-pointer flex flex-col items-center justify-center group"
                          onClick={() => {
                            const input = document.getElementById('review-file-input');
                            if (input) input.click();
                          }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-400 group-hover:text-pink-500 transition-colors mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <p className="text-sm font-semibold text-slate-700">Choose a file or drag here</p>
                          <p className="text-xs text-gray-400 mt-1">Supports: JPG, PNG, WEBP (Max 5MB)</p>
                          <input 
                            id="review-file-input"
                            type="file" 
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden" 
                            onChange={async (e) => {
                              const files = e.target.files;
                              if (files && files.length > 0) {
                                try {
                                  await validateFileForUpload(files[0]);
                                  setReviewFile(files[0]);
                                  setReviewForm(prev => ({ ...prev, imageUrl: URL.createObjectURL(files[0]) }));
                                  setReviewImageError('');
                                } catch (err: any) {
                                  setReviewImageError(err.message || 'Error uploading file.');
                                }
                              }
                            }}
                          />
                        </div>
                      )}
                      
                      {/* File upload ONLY */}

                      {reviewImageError && (
                        <p className="text-xs text-red-500 mt-2 font-semibold bg-red-50 border border-red-100 rounded-lg px-3 py-2 flex items-center gap-1.5 transition-all">
                          <span>⚠️</span> {reviewImageError}
                        </p>
                      )}
                    </div>
                    <label className="flex items-center gap-3 cursor-pointer mt-4 p-3 bg-gray-50 border border-gray-200 rounded-xl">
                      <input type="checkbox" checked={reviewForm.isVisible} onChange={e => setReviewForm({...reviewForm, isVisible: e.target.checked})} className="w-5 h-5 text-pink-600 rounded border-gray-300 focus:ring-pink-500" />
                      <span className="text-sm font-bold text-slate-700">Visible on Homepage</span>
                    </label>
                    <button 
                      type="submit" 
                      disabled={isUploading}
                      className="w-full mt-4 bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isUploading && (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      )}
                      {editingReviewId ? (isUploading ? 'Updating...' : 'Update Review') : (isUploading ? 'Adding...' : 'Add Review')}
                    </button>
                    {editingReviewId && (
                      <button type="button" onClick={() => { setEditingReviewId(null); setReviewFile(null); setReviewImageError(''); setReviewForm({ productName: '', customerName: '', comment: '', imageUrl: '', isVisible: true }); }} className="w-full mt-2 bg-gray-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-gray-200 transition-colors">
                        Cancel Edit
                      </button>
                    )}
                  </form>
                </div>

                {/* Reviews List */}
                <div className="lg:col-span-2">
                  <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 border-b border-gray-100 text-slate-500">
                          <tr>
                            <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Customer Focus</th>
                            <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Feedback</th>
                            <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {reviews.map(review => (
                            <tr key={review.id} className={`hover:bg-slate-50 transition-colors ${!review.isVisible ? 'opacity-50' : ''}`}>
                              <td className="px-6 py-4">
                                <div className="font-bold text-slate-800">{review.customerName}</div>
                                <div className="text-xs text-pink-600 font-bold mt-0.5">{review.productName}</div>
                              </td>
                              <td className="px-6 py-4 max-w-[250px]">
                                <div className="truncate text-slate-600 italic">"{review.comment}"</div>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <div className="flex justify-end gap-2">
                                  <button onClick={() => toggleReviewVisibility(review.id)} className={`p-2 rounded-lg transition-colors ${review.isVisible ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-100'}`} title={review.isVisible ? 'Hide from visible' : 'Show on homepage'}>
                                    {review.isVisible ? <Eye size={18} /> : <EyeOff size={18} />}
                                  </button>
                                  <button onClick={() => editReview(review)} className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition-colors">
                                    <Edit2 size={18} />
                                  </button>
                                  <button onClick={() => deleteReview(review.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors">
                                    <Trash2 size={18} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'combos' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Combo Form */}
                <div className="lg:col-span-1 border border-gray-200 bg-white p-6 rounded-3xl shadow-sm h-fit sticky top-0 font-sans">
                  <h2 className="text-lg font-bold mb-6 text-slate-800">{editingComboId ? 'Edit Combo Package' : 'Create New Combo Package'}</h2>
                  <form onSubmit={handleComboSubmit} className="space-y-4 font-sans">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Combo Title</label>
                      <input required type="text" placeholder="e.g. Glowing Skin Suite" value={comboForm.title} onChange={e => setComboForm({...comboForm, title: e.target.value})} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors" />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Select Bundled Products ({comboForm.productIds.length} selected)</label>
                      
                      {/* Search box for selecting products */}
                      <div className="relative mb-3">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                          type="text"
                          placeholder="Search products to add..."
                          value={comboSearch}
                          onChange={(e) => setComboSearch(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors outline-none"
                        />
                      </div>

                      <div className="max-h-52 overflow-y-auto border border-gray-150 rounded-2xl p-3 bg-gray-50/50 space-y-1 divide-y divide-gray-100">
                        {products
                          .filter(p => p.name.toLowerCase().includes(comboSearch.toLowerCase()))
                          .map(product => {
                            const isSelected = comboForm.productIds.includes(product.id);
                            return (
                              <button
                                type="button"
                                key={product.id}
                                onClick={() => toggleProductForCombo(product.id)}
                                className={`w-full flex items-center justify-between py-2 text-left transition-all ${
                                  isSelected ? 'bg-pink-50/50 rounded-lg px-2 text-pink-700' : 'hover:bg-gray-100 rounded-lg px-2 text-slate-700'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <img src={product.imageUrl} alt="" className="w-8 h-8 rounded object-cover" />
                                  <div className="text-left">
                                    <div className="text-xs font-semibold truncate max-w-[150px]">{product.name}</div>
                                    <div className="text-[10px] text-slate-400">৳{product.price}</div>
                                  </div>
                                </div>
                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                  isSelected ? 'border-pink-500 bg-pink-500 text-white' : 'border-gray-300'
                                }`}>
                                  {isSelected && <span className="text-[10px]">✓</span>}
                                </div>
                              </button>
                            );
                          })}
                        {products.length === 0 && (
                          <p className="text-xs text-slate-400 text-center py-4">No products found.</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Original Price (৳)</label>
                        <input required type="number" step="any" placeholder="Auto-calculated" value={comboForm.originalPrice} onChange={e => setComboForm({...comboForm, originalPrice: e.target.value})} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Combo Price (৳)</label>
                        <input required type="number" step="any" placeholder="Special Selling Price" value={comboForm.discountPrice} onChange={e => setComboForm({...comboForm, discountPrice: e.target.value})} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-705 mb-2 uppercase tracking-wider font-sans">Custom Combo Cover Image (Optional)</label>
                      
                      {comboForm.imageUrl ? (
                        <div className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-50 aspect-square max-h-[140px] mx-auto flex items-center justify-center p-2 mb-2">
                          <img 
                            src={comboForm.imageUrl} 
                            alt="Combo Cover Preview" 
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
                            }}
                            className="max-h-full max-w-full object-contain rounded-lg" 
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button
                              type="button"
                              onClick={() => {
                                setComboFile(null);
                                setComboForm(prev => ({ ...prev, imageUrl: '' }));
                              }}
                              className="bg-red-600 hover:bg-red-700 text-white rounded-xl px-3 py-1.5 text-[10px] font-bold transition-all active:scale-95 shadow-md cursor-pointer"
                            >
                              Remove Image
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div 
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onDrop={async (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const files = e.dataTransfer.files;
                            if (files && files.length > 0) {
                              try {
                                await validateFileForUpload(files[0]);
                                setComboFile(files[0]);
                                setComboForm(prev => ({ ...prev, imageUrl: URL.createObjectURL(files[0]) }));
                              } catch (err: any) {
                                setComboError(err.message || 'Error uploading file.');
                              }
                            }
                          }}
                          className="border-2 border-dashed border-gray-300 hover:border-pink-500 hover:bg-pink-50/20 transition-all rounded-2xl p-4 text-center cursor-pointer flex flex-col items-center justify-center group"
                          onClick={() => {
                            const input = document.getElementById('combo-file-input');
                            if (input) input.click();
                          }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400 group-hover:text-pink-500 transition-colors mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <p className="text-xs font-semibold text-slate-705">Choose custom cover file or drag here</p>
                          <input 
                            id="combo-file-input"
                            type="file" 
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden" 
                            onChange={async (e) => {
                              const files = e.target.files;
                              if (files && files.length > 0) {
                                try {
                                  await validateFileForUpload(files[0]);
                                  setComboFile(files[0]);
                                  setComboForm(prev => ({ ...prev, imageUrl: URL.createObjectURL(files[0]) }));
                                } catch (err: any) {
                                  setComboError(err.message || 'Error uploading file.');
                                }
                              }
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <label className="flex items-start gap-3 cursor-pointer p-3 bg-gray-50 border border-gray-200 rounded-xl">
                      <input type="checkbox" checked={useProductImages} onChange={e => setUseProductImages(e.target.checked)} className="mt-0.5 w-5 h-5 text-pink-600 rounded border-gray-300 focus:ring-pink-500" />
                      <div>
                        <span className="text-xs font-bold text-slate-700 block mb-0.5">Use product images as thumbs</span>
                        <span className="text-[10px] text-slate-400 block">Creates a collage list underneath the combo card.</span>
                      </div>
                    </label>

                    {comboError && (
                      <p className="text-xs text-red-500 font-semibold bg-red-50 border border-red-100 rounded-lg px-3 py-2 flex items-center gap-1.5">
                        <span>⚠️</span> {comboError}
                      </p>
                    )}

                    <button 
                      type="submit" 
                      disabled={isUploading}
                      className="w-full mt-4 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isUploading && (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      )}
                      {editingComboId ? (isUploading ? 'Updating...' : 'Update Combo Package') : (isUploading ? 'Creating...' : 'Create Combo Package')}
                    </button>
                    {editingComboId && (
                      <button type="button" onClick={() => { setEditingComboId(null); setComboFile(null); setComboError(''); setComboForm({ title: '', discountPrice: '', originalPrice: '', imageUrl: '', productIds: [] }); setUseProductImages(true); }} className="w-full mt-2 bg-gray-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-gray-200 transition-colors">
                        Cancel Edit
                      </button>
                    )}
                  </form>
                </div>

                {/* Combos List */}
                <div className="lg:col-span-2">
                  <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden p-6 font-sans">
                    <h3 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider">Active Combo Packages ({combos.length})</h3>
                    {combos.length === 0 ? (
                      <div className="text-center py-10">
                        <p className="text-slate-400 text-sm">No combo packages created yet. Use the form to make your first offer bundle.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {combos.map(combo => {
                          const discountPct = combo.originalPrice > combo.discountPrice ? Math.round(((combo.originalPrice - combo.discountPrice) / combo.originalPrice) * 100) : 0;
                          return (
                            <div key={combo.id} className="border border-gray-150 rounded-2xl p-4 hover:shadow-md transition-all flex flex-col justify-between bg-white">
                              <div>
                                <div className="flex justify-between items-start gap-2 mb-2">
                                  <h4 className="font-bold text-slate-800 text-sm leading-snug truncate max-w-[150px]">{combo.title}</h4>
                                  {discountPct > 0 && (
                                    <span className="text-[9px] font-extrabold uppercase bg-pink-100 text-pink-700 tracking-wider px-2 py-0.5 rounded-full">
                                      {discountPct}% Off
                                    </span>
                                  )}
                                </div>
                                <div className="flex gap-1.5 overflow-x-auto py-2">
                                  {combo.productIds.map(pid => {
                                    const p = products.find(prod => prod.id === pid);
                                    return (
                                      <div key={pid} className="w-10 h-10 border border-gray-200 rounded bg-slate-50 shrink-0 overflow-hidden relative" title={p?.name || 'Unknown Product'}>
                                        <img src={p?.imageUrl || DEFAULT_PLACEHOLDER_IMAGE} alt="" className="w-full h-full object-cover" />
                                      </div>
                                    );
                                  })}
                                </div>
                                <div className="text-xs text-slate-500 mt-2">
                                  Products: <span className="font-bold text-slate-600">{combo.productIds.length}</span>
                                </div>
                              </div>
                              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                                <div className="flex flex-col">
                                  <span className="text-[9px] text-slate-400 font-bold uppercase">Combo Price</span>
                                  <span className="font-black text-pink-700 text-sm">৳{combo.discountPrice}</span>
                                </div>
                                <div className="flex gap-1">
                                  <button onClick={() => editCombo(combo)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit Combo">
                                    <Edit2 size={16} />
                                  </button>
                                  <button onClick={() => handleComboDelete(combo.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete Combo">
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'banners' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fadeIn">
                {/* Banner Form */}
                <div className="lg:col-span-1 border border-gray-200 bg-white p-6 rounded-3xl shadow-sm h-fit sticky top-0">
                  <h2 className="text-lg font-bold mb-6 text-slate-800">{editingBannerId ? 'Edit Banner Slide' : 'Add New Banner Slide'}</h2>
                  <form onSubmit={handleBannerSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Heading Text</label>
                      <input required type="text" placeholder="e.g. Glow With Confidence" value={bannerForm.heading} onChange={e => setBannerForm({...bannerForm, heading: e.target.value})} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Sub-heading</label>
                      <input type="text" placeholder="e.g. Discover our new organic skincare line." value={bannerForm.subheading} onChange={e => setBannerForm({...bannerForm, subheading: e.target.value})} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">Banner Image</label>
                      
                      {bannerForm.url ? (
                        <div className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-50 h-[120px] mb-2 flex items-center justify-center p-2">
                          <img 
                            src={bannerForm.url} 
                            alt="Banner Preview" 
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE;
                            }}
                            className="max-h-full max-w-full object-cover rounded-lg" 
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button type="button" onClick={() => setBannerForm({...bannerForm, url: ''})} className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-all">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center hover:border-pink-300 transition-colors bg-gray-50/50">
                          <input 
                            type="file" 
                            id="banner-upload" 
                            accept="image/*"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                try {
                                  await validateFileForUpload(file);
                                  setBannerFile(file);
                                  setBannerImageError('');
                                  const localUrl = URL.createObjectURL(file);
                                  setBannerForm({ ...bannerForm, url: localUrl });
                                } catch (err: any) {
                                  setBannerImageError(err.message || 'Invalid file.');
                                }
                              }
                            }}
                            className="hidden" 
                          />
                          <label htmlFor="banner-upload" className="cursor-pointer flex flex-col items-center gap-2">
                            <ImageIcon className="text-gray-400" size={32} />
                            <span className="text-xs font-bold text-slate-600 uppercase">Upload Image File</span>
                            <span className="text-[10px] text-gray-400 font-medium">JPG, PNG or WEBP (Max 5MB)</span>
                          </label>
                        </div>
                      )}
                      
                      {bannerImageError && (
                        <p className="text-red-500 font-bold text-xs mt-1 bg-red-50 px-3 py-1.5 rounded-lg border border-red-100">{bannerImageError}</p>
                      )}

                      <div className="mt-3">
                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Or Paste Image URL</label>
                        <input type="text" placeholder="https://example.com/banner-image.jpg" value={bannerFile ? 'Using Uploaded File' : bannerForm.url} disabled={!!bannerFile} onChange={e => setBannerForm({...bannerForm, url: e.target.value})} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">CTA Button Text</label>
                      <input type="text" placeholder="e.g. Shop Skincare" value={bannerForm.cta} onChange={e => setBannerForm({...bannerForm, cta: e.target.value})} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors" />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Button Action (Category Redirect)</label>
                      <select value={bannerForm.categoryId} onChange={e => setBannerForm({...bannerForm, categoryId: e.target.value})} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors">
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Or Alternative URL Link (Optional)</label>
                      <input type="text" placeholder="e.g. /shop" value={bannerForm.link} onChange={e => setBannerForm({...bannerForm, link: e.target.value})} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white transition-colors" />
                    </div>

                    <button 
                      type="submit" 
                      disabled={isUploading}
                      className="w-full bg-pink-600 hover:bg-pink-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-xl transition-all shadow-md shadow-pink-100 uppercase text-xs"
                    >
                      {editingBannerId ? (isUploading ? 'Updating...' : 'Update Slide') : (isUploading ? 'Adding...' : 'Save Banner Slide')}
                    </button>
                    {editingBannerId && (
                      <button 
                        type="button" 
                        onClick={() => { setEditingBannerId(null); setBannerFile(null); setBannerImageError(''); setBannerForm({ url: '', heading: '', subheading: '', cta: 'Shop Now', categoryId: '1', link: '' }); }} 
                        className="w-full mt-2 bg-gray-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-gray-200 transition-colors uppercase text-xs"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </form>
                </div>

                {/* Banner List */}
                <div className="lg:col-span-2 border border-gray-200 bg-white p-6 rounded-3xl shadow-sm">
                  <h2 className="text-lg font-bold mb-6 text-slate-800 flex items-center gap-2">
                    <ImageIcon className="text-pink-600" size={20} />
                    Active Landing Banners on Website ({banners.length})
                  </h2>

                  <div className="space-y-4">
                    {banners.length === 0 ? (
                      <div className="text-center py-12 text-slate-400">
                        <ImageIcon className="mx-auto mb-3 opacity-30" size={48} />
                        No dynamic banners. Default fallback slides are being shown.
                      </div>
                    ) : (
                      banners.map((banner, index) => {
                        const targetCategory = categories.find(c => c.id === banner.categoryId);
                        return (
                          <div key={banner.id} className="border border-gray-150 rounded-2xl p-4 bg-gray-50/50 flex flex-col sm:flex-row gap-4 items-center justify-between hover:bg-gray-50/80 transition-all">
                            <div className="flex items-center gap-4 w-full sm:w-auto">
                              <span className="text-xs font-bold bg-pink-100 text-pink-700 px-2.5 py-1 rounded-lg shrink-0">Slide {index + 1}</span>
                              <img 
                                src={banner.url} 
                                alt={banner.heading} 
                                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = DEFAULT_PLACEHOLDER_IMAGE; }}
                                className="w-24 h-14 object-cover rounded-xl border border-gray-200 bg-white shadow-sm shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <h4 className="text-sm font-bold text-gray-900 truncate max-w-[200px] sm:max-w-[280px]">{banner.heading}</h4>
                                <p className="text-xs text-gray-500 truncate max-w-[200px] sm:max-w-[250px]">{banner.subheading || 'No subheading'}</p>
                                <div className="flex gap-2.5 mt-1.5 flex-wrap">
                                  {targetCategory && (
                                    <span className="text-[10px] bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded-md uppercase">Redirects to: {targetCategory.name}</span>
                                  )}
                                  {banner.link && (
                                    <span className="text-[10px] bg-sky-50 text-sky-700 font-bold px-2 py-0.5 rounded-md">Path: {banner.link}</span>
                                  )}
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex gap-2 w-full sm:w-auto justify-end border-t sm:border-t-0 pt-3 sm:pt-0 shrink-0">
                              <button 
                                onClick={() => editBannerState(banner)} 
                                className="flex items-center gap-1.5 text-xs bg-amber-500 hover:bg-amber-600 text-white px-3 py-2 rounded-xl font-bold uppercase transition"
                              >
                                <Edit2 size={12} />
                                Edit
                              </button>
                              <button 
                                onClick={() => deleteBannerState(banner.id)} 
                                className="flex items-center gap-1.5 text-xs bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-xl font-bold uppercase transition"
                              >
                                <Trash2 size={12} />
                                Remove
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
