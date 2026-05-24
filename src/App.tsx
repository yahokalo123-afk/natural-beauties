import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { CategorySection } from './components/CategorySection';
import { FlashSale } from './components/FlashSale';
import { Sidebar } from './components/Sidebar';
import { LoginModal } from './components/LoginModal';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { AdminPanel } from './components/AdminPanel';
import { ReviewsSection } from './components/ReviewsSection';
import { BackToTop } from './components/BackToTop';
import { CartDrawer } from './components/CartDrawer';
import { ProductDetailsModal } from './components/ProductDetailsModal';
import { ContactPopup } from './components/ContactPopup';
import { Product, Review, CartItem, Category, Combo, Banner, DEFAULT_PLACEHOLDER_IMAGE } from './types';
import { ComboSection } from './components/ComboSection';
import { initialProducts, initialReviews, categories as initialCategories, initialCombos } from './data';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';
import { seedInitialDataIfEmpty } from './firebaseService';

export default function App() {
  const [isAdminView, setIsAdminView] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  
  // Guard URL-based admin switch cleanly for hidden access
  useEffect(() => {
    const checkAdminTrigger = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        if (params.get('admin') === 'true' || window.location.hash === '#admin') {
          setIsAdminView(true);
        }
      } catch (err) {
        console.error('Admin URL trigger check failed:', err);
      }
    };
    checkAdminTrigger();
    window.addEventListener('hashchange', checkAdminTrigger);
    return () => window.removeEventListener('hashchange', checkAdminTrigger);
  }, []);

  // Cart state with safe parsing defense
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('cart');
      return saved ? JSON.parse(saved) : [];
    } catch (err) {
      console.error('Error parsing cart from localStorage:', err);
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isToastVisible, setIsToastVisible] = useState(false);

  // Data state with Firestore real-time synchronization
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [combos, setCombos] = useState<Combo[]>(initialCombos);
  const [banners, setBanners] = useState<Banner[]>([]);

  // Product Details state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('cart', JSON.stringify(cart));
    } catch (err) {
      console.error('Error saving cart to localStorage:', err);
    }
  }, [cart]);

  // Synchronize product ID in URL for deep-linking
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlProductId = params.get('product') || params.get('productId');
      if (urlProductId && products.length > 0) {
        const found = products.find(p => p.id === urlProductId);
        if (found && (!selectedProduct || selectedProduct.id !== urlProductId)) {
          setSelectedProduct(found);
        }
      }
    } catch (err) {
      console.error('Failed to parse URL product ID:', err);
    }
  }, [products]);

  // Sync URL when selectedProduct changes
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlProductId = params.get('product') || params.get('productId');
      if (selectedProduct) {
        if (urlProductId !== selectedProduct.id) {
          params.set('product', selectedProduct.id);
          window.history.pushState(null, '', `?${params.toString()}`);
        }
      } else {
        if (urlProductId) {
          params.delete('product');
          params.delete('productId');
          const finalSearch = params.toString();
          window.history.pushState(null, '', finalSearch ? `?${finalSearch}` : window.location.pathname);
        }
      }
    } catch (err) {
      console.error('Failed to update URL product ID:', err);
    }
  }, [selectedProduct]);

  // Trigger seeding & listen to Firestore real-time updates
  useEffect(() => {
    // Seed initial products/reviews/categories if Firestore is currently empty
    seedInitialDataIfEmpty().catch(err => console.error("Database seeding failed:", err));

    // Listen to real-time changes of products
    const unsubscribeProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      const items: Product[] = [];
      snapshot.forEach((doc) => {
        items.push(doc.data() as Product);
      });
      if (items.length > 0) {
        setProducts(items);
      }
    }, (error) => {
      console.error("Firestore loading products failed:", error);
    });

    // Listen to real-time changes of reviews
    const unsubscribeReviews = onSnapshot(collection(db, 'reviews'), (snapshot) => {
      const items: Review[] = [];
      snapshot.forEach((doc) => {
        items.push(doc.data() as Review);
      });
      if (items.length > 0) {
        setReviews(items);
      }
    }, (error) => {
      console.error("Firestore loading reviews failed:", error);
    });

    // Listen to real-time changes of categories
    const unsubscribeCategories = onSnapshot(collection(db, 'categories'), (snapshot) => {
      const items: Category[] = [];
      snapshot.forEach((doc) => {
        items.push(doc.data() as Category);
      });
      if (items.length > 0) {
        setCategories(items);
      }
    }, (error) => {
      console.error("Firestore loading categories failed:", error);
    });

    // Listen to real-time changes of combos
    const unsubscribeCombos = onSnapshot(collection(db, 'combos'), (snapshot) => {
      const items: Combo[] = [];
      snapshot.forEach((doc) => {
        items.push(doc.data() as Combo);
      });
      if (items.length > 0) {
        setCombos(items);
      }
    }, (error) => {
      console.error("Firestore loading combos failed:", error);
    });

    // Listen to real-time changes of banners
    const unsubscribeBanners = onSnapshot(collection(db, 'banners'), (snapshot) => {
      const items: Banner[] = [];
      snapshot.forEach((doc) => {
        items.push(doc.data() as Banner);
      });
      if (items.length > 0) {
        // Sort chronologically ascending so slides match order of creation
        items.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        setBanners(items);
      } else {
        setBanners([]);
      }
    }, (error) => {
      console.error("Firestore loading banners failed:", error);
    });

    return () => {
      unsubscribeProducts();
      unsubscribeReviews();
      unsubscribeCategories();
      unsubscribeCombos();
      unsubscribeBanners();
    };
  }, []);

  // Category state
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Search state
  const [searchTerm, setSearchTerm] = useState('');

  const handleAddToCart = (product: Product) => {
    const exist = cart.find((item) => item.id === product.id);
    if (exist) {
      setCart(cart.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item)));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
    setToastMessage(`[${product.name}] has been added to your cart!`);
    setIsToastVisible(true);
  };

  const handleComboAddToCart = (combo: Combo) => {
    const comboProduct: Product = {
      id: combo.id,
      name: combo.title,
      price: combo.discountPrice,
      originalPrice: combo.originalPrice,
      imageUrl: combo.images[0] || DEFAULT_PLACEHOLDER_IMAGE,
      categoryId: '__combo__',
      saleTag: 'COMBO',
      description: 'Bundle Offer Package',
      stockStatus: 'in_stock'
    };
    handleAddToCart(comboProduct);
  };

  const handleComboBuyNow = (combo: Combo) => {
    handleComboAddToCart(combo);
    setIsCartOpen(true);
  };
  
  const updateQty = (id: string, type: 'inc' | 'dec') => {
    setCart(
      cart.map((item) =>
        item.id === id
          ? {
              ...item,
              qty: type === 'inc' ? item.qty + 1 : Math.max(1, item.qty - 1),
            }
          : item
      )
    );
  };

  const removeItem = (id: string) => {
    setCart(cart.filter((item) => item.id !== id));
  };
  
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const handleCategorySelect = (categoryId: string | null) => {
    setSelectedCategory(categoryId);
    // Smooth scroll to the products section
    const productsSection = document.getElementById('products-section');
    if (productsSection) {
      setTimeout(() => productsSection.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  };

  const handleHeroCtaClick = (categoryId: string) => {
    setSelectedCategory(categoryId);
    // Smooth scroll to the products section
    const productsSection = document.getElementById('products-section');
    if (productsSection) {
      setTimeout(() => productsSection.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  };

  if (isAdminView) {
    return (
      <AdminPanel 
        products={products} 
        setProducts={setProducts} 
        reviews={reviews} 
        setReviews={setReviews} 
        categories={categories}
        combos={combos}
        setCombos={setCombos}
        banners={banners}
        onClose={() => setIsAdminView(false)} 
      />
    );
  }

  // Filter products by search term
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Header 
        onMenuClick={() => setIsSidebarOpen(true)}
        onLoginClick={() => setIsLoginModalOpen(true)}
        onCartClick={() => setIsCartOpen(true)}
        cartCount={cartCount}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onContactClick={() => setIsContactOpen(!isContactOpen)}
      />
      
      <main className="flex-1 space-y-2 sm:space-y-4 pb-12 sm:pb-24">
        <HeroBanner banners={banners} onCtaClick={handleHeroCtaClick} />
        <CategorySection 
          onSelectCategory={handleCategorySelect}
          selectedCategory={selectedCategory}
          categories={categories}
        />
        <FlashSale 
          products={filteredProducts}
          onAddToCart={handleAddToCart}
          selectedCategory={selectedCategory}
          onClearFilter={() => handleCategorySelect(null)}
          onProductClick={setSelectedProduct}
        />
        <ComboSection 
          combos={combos}
          products={products}
          onAddToCart={handleComboAddToCart}
          onBuyNow={handleComboBuyNow}
        />
        <ReviewsSection reviews={reviews} />
      </main>

      <Footer />

      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />
      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)}
        onCartClick={() => { setIsLoginModalOpen(false); setIsCartOpen(true); }}
        onShowToast={(msg) => { setToastMessage(msg); setIsToastVisible(true); }}
        onOpenAdmin={() => { setIsLoginModalOpen(false); setIsAdminView(true); }}
      />
      <Toast 
        message={toastMessage}
        isVisible={isToastVisible}
        onClose={() => setIsToastVisible(false)}
      />
      <ContactPopup 
        isOpen={isContactOpen} 
        onClose={() => setIsContactOpen(false)} 
      />
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        updateQty={updateQty}
        removeItem={removeItem}
      />
      <ProductDetailsModal
        product={selectedProduct}
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={(p) => {
          handleAddToCart(p);
          setIsCartOpen(true);
        }}
        relatedProducts={products.filter(p => selectedProduct && p.categoryId === selectedProduct.categoryId && p.id !== selectedProduct.id)}
        onProductClick={setSelectedProduct}
        categories={categories}
      />
      <BackToTop />
    </div>
  );
}

