import React, { useState, useEffect, useMemo } from 'react';
import { ShoppingBag, X, Menu, ArrowRight, Check, Star, Plus, Minus, ShieldCheck, Truck, Clock } from 'lucide-react';

// --- MOCK DATA GENERATOR (1,000 Items) ---
const generateShoes = () => {
  const categories = ['Chelsea Boots', 'Derbies', 'Oxfords', 'Monk Straps'];
  const materials = ['Full-Grain Leather', 'Suede Leather', 'Calfskin'];
  const colors = ['Onyx Black', 'Walnut Brown', 'Cognac', 'Burgundy', 'Navy Suede'];
  
  const baseImages = {
    'Chelsea Boots': 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&q=80&w=800',
    'Derbies': 'https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&q=80&w=800',
    'Oxfords': 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=800',
    'Monk Straps': 'https://images.unsplash.com/photo-1620138546344-7b2c38516fc5?auto=format&fit=crop&q=80&w=800'
  };

  return Array.from({ length: 1000 }, (_, i) => {
    const category = categories[Math.floor(Math.random() * categories.length)];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const material = materials[Math.floor(Math.random() * materials.length)];
    
    // Base pricing between ₹4,999 and ₹14,999
    const price = Math.floor(Math.random() * 100) * 100 + 4999; 
    
    return {
      id: i + 1,
      name: `The ${color.split(' ')[0]} ${category.split(' ')[0]}`,
      category,
      color,
      material,
      price,
      image: baseImages[category],
      rating: (Math.random() * 1 + 4).toFixed(1), // 4.0 to 5.0
      reviews: Math.floor(Math.random() * 200) + 10
    };
  });
};

const MOCK_SHOES = generateShoes();

// --- COMPONENTS ---

const formatPrice = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export default function App() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [visibleCount, setVisibleCount] = useState(12);
  const [toastMessage, setToastMessage] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  // --- GSAP INJECTION & INITIALIZATION ---
  useEffect(() => {
    let ctx;
    const initGSAP = () => {
      if (!window.gsap) return;
      const gsap = window.gsap;
      
      ctx = gsap.context(() => {
        // Navbar animations
        gsap.fromTo(".nav-elem",
          { y: -20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: "power2.out" }
        );
        
        // Hero section animations
        const tl = gsap.timeline();
        tl.fromTo(".hero-bg", { scale: 1.1, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.5, ease: "power2.out" })
          .fromTo(".hero-title", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power3.out" }, "-=1")
          .fromTo(".hero-subtitle", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, "-=0.7")
          .fromTo(".hero-btn", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, "-=0.6")
          .fromTo(".hero-features", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, "-=0.4");
      });
    };

    if (!window.gsap) {
      let script = document.getElementById("gsap-script");
      if (!script) {
        script = document.createElement("script");
        script.id = "gsap-script";
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js";
        document.head.appendChild(script);
      }
      script.addEventListener("load", initGSAP);
      script.addEventListener("error", () => console.warn("Failed to load GSAP animations."));
    } else {
      initGSAP();
    }

    return () => { 
      const script = document.getElementById("gsap-script");
      if (script) script.removeEventListener("load", initGSAP);
      if (ctx) ctx.revert(); 
    };
  }, []);

  // Animate newly loaded cards
  useEffect(() => {
    if (window.gsap && document.querySelectorAll(".product-card:not(.animated)").length > 0) {
      window.gsap.fromTo(".product-card:not(.animated)",
        { y: 40, opacity: 0 },
        { 
          y: 0, 
          opacity: 1, 
          duration: 0.5, 
          stagger: 0.05, 
          ease: "power2.out", 
          onComplete: function() {
            this.targets().forEach(t => t.classList.add('animated'));
          }
        }
      );
    }
  }, [visibleCount, activeCategory]);

  // Navbar scroll listener
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // --- DERIVED STATE ---
  const filteredShoes = useMemo(() => {
    if (activeCategory === 'All') return MOCK_SHOES;
    return MOCK_SHOES.filter(shoe => shoe.category === activeCategory);
  }, [activeCategory]);

  const visibleShoes = useMemo(() => {
    return filteredShoes.slice(0, visibleCount);
  }, [filteredShoes, visibleCount]);

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }, [cart]);

  const cartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }, [cart]);

  // --- HANDLERS ---
  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    setVisibleCount(12); // Reset count on category change
    
    // Remove animated class from all cards to re-trigger GSAP
    document.querySelectorAll(".product-card").forEach(el => el.classList.remove('animated'));
  };

  const handleLoadMore = () => {
    setVisibleCount(prev => prev + 12);
  };

  const addToCart = (shoe) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === shoe.id);
      if (existing) {
        return prev.map(item => item.id === shoe.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...shoe, qty: 1 }];
    });
    
    // Show toast
    setToastMessage(`${shoe.name} added to cart`);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const updateQuantity = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.qty + delta);
        return { ...item, qty: newQty };
      }
      return item;
    }).filter(item => item.qty > 0));
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    alert(`Thank you for choosing The Badger. \nYour order total is ${formatPrice(cartTotal)}. \n\n(This is a fully functional front-end simulation.)`);
    setCart([]);
    setIsCartOpen(false);
  };

  return (
    <div id="home" className="min-h-screen bg-stone-950 text-stone-200 font-sans selection:bg-amber-800 selection:text-white pb-20">
      
      {/* --- NAVBAR --- */}
      <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-stone-950/90 backdrop-blur-md border-b border-stone-800 py-3' : 'bg-transparent py-5'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-4 nav-elem">
            <Menu className="w-6 h-6 text-stone-300 cursor-pointer hover:text-white transition-colors lg:hidden" />
            <span className="text-xl md:text-2xl font-bold tracking-widest uppercase text-white cursor-pointer">
              The Badger<span className="text-amber-600">.</span>
            </span>
          </div>
          
          <div className="hidden lg:flex items-center gap-8 nav-elem">
            <a href="#home" className="text-sm uppercase tracking-wider text-stone-300 hover:text-white transition-colors">Home</a>
            <a href="#shop" className="text-sm uppercase tracking-wider text-amber-500 font-medium">Shop</a>
            <a href="#heritage" className="text-sm uppercase tracking-wider text-stone-300 hover:text-white transition-colors">Heritage</a>
          </div>

          <div className="flex items-center gap-6 nav-elem">
            <div className="relative cursor-pointer group" onClick={() => setIsCartOpen(true)}>
              <ShoppingBag className="w-6 h-6 text-stone-300 group-hover:text-amber-500 transition-colors" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-amber-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border border-stone-950">
                  {cartCount}
                </span>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <header className="relative w-full h-screen min-h-[600px] flex items-center justify-center overflow-hidden">
        {/* Dark overlay & image */}
        <div className="absolute inset-0 bg-stone-950 z-0">
          <img 
            src="https://images.unsplash.com/photo-1499013819532-e4ff41b00669?q=80&w=2000&auto=format&fit=crop" 
            alt="Premium Leather Shoes" 
            className="hero-bg w-full h-full object-cover opacity-40 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-transparent to-stone-950/90"></div>
        </div>

        <div className="relative z-10 text-center max-w-4xl px-6 pt-20">
          <h1 className="hero-title text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight leading-tight">
            Step into <br/> <span className="text-amber-500 italic font-serif">Uncompromised</span> Elegance.
          </h1>
          <p className="hero-subtitle text-lg md:text-xl text-stone-400 mb-10 max-w-2xl mx-auto font-light">
            Premium leather Chelsea boots, Derbies, and Oxfords handcrafted for the modern gentleman at <strong className="text-stone-200 font-medium">thebadger.co.in</strong>.
          </p>
          <a 
            href="#shop"
            className="hero-btn inline-flex items-center justify-center gap-2 bg-amber-700 hover:bg-amber-600 text-white px-8 py-4 rounded-full font-medium tracking-wide transition-all transform hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(180,83,9,0.3)]"
          >
            Explore the Collection <ArrowRight className="w-5 h-5" />
          </a>
        </div>
        
        {/* Features bottom bar */}
        <div className="hero-features absolute bottom-0 left-0 w-full border-t border-stone-800 bg-stone-950/80 backdrop-blur-md hidden md:flex">
          <div className="max-w-7xl mx-auto w-full px-6 py-4 flex justify-between items-center divide-x divide-stone-800">
            <div className="flex-1 flex items-center justify-center gap-3 text-sm text-stone-400">
              <ShieldCheck className="w-5 h-5 text-amber-600" /> Full-Grain Leather
            </div>
            <div className="flex-1 flex items-center justify-center gap-3 text-sm text-stone-400">
              <Clock className="w-5 h-5 text-amber-600" /> Handcrafted Precision
            </div>
            <div className="flex-1 flex items-center justify-center gap-3 text-sm text-stone-400">
              <Truck className="w-5 h-5 text-amber-600" /> Free Shipping in India
            </div>
          </div>
        </div>
      </header>

      {/* --- SHOP SECTION --- */}
      <main id="shop" className="max-w-7xl mx-auto px-6 py-24">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">The Collection</h2>
            <p className="text-stone-400 text-sm">Showing {visibleShoes.length} of {filteredShoes.length} masterpieces.</p>
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
            {['All', 'Chelsea Boots', 'Derbies', 'Oxfords'].map(cat => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`whitespace-nowrap px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                  activeCategory === cat 
                    ? 'bg-amber-700 text-white shadow-md' 
                    : 'bg-stone-900 text-stone-400 hover:bg-stone-800 hover:text-white border border-stone-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {visibleShoes.map((shoe) => (
            <div key={shoe.id} className="product-card group relative bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden hover:border-amber-900/50 transition-colors">
              
              {/* Image Container */}
              <div className="relative h-64 overflow-hidden bg-stone-950">
                <img 
                  src={shoe.image} 
                  alt={shoe.name} 
                  className="w-full h-full object-cover object-center group-hover:scale-110 group-hover:opacity-80 transition-all duration-700 ease-out mix-blend-luminosity hover:mix-blend-normal"
                />
                
                {/* Overlay Add to Cart Button */}
                <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out bg-gradient-to-t from-stone-950 to-transparent">
                  <button 
                    onClick={() => addToCart(shoe)}
                    className="w-full bg-amber-600 hover:bg-amber-500 text-white py-3 rounded-xl font-medium text-sm transition-colors shadow-lg flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add to Cart
                  </button>
                </div>
                
                <div className="absolute top-3 left-3 bg-stone-950/80 backdrop-blur px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider text-amber-500 uppercase border border-stone-800">
                  {shoe.category}
                </div>
              </div>
              
              {/* Product Info */}
              <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-medium text-stone-100 group-hover:text-amber-500 transition-colors line-clamp-1">
                    {shoe.name}
                  </h3>
                </div>
                
                <p className="text-sm text-stone-500 mb-4">{shoe.color} • {shoe.material}</p>
                
                <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-1 text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span className="text-xs font-medium text-stone-300">{shoe.rating}</span>
                    <span className="text-xs text-stone-600">({shoe.reviews})</span>
                  </div>
                  <span className="text-lg font-bold text-white">{formatPrice(shoe.price)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Load More Button */}
        {visibleCount < filteredShoes.length && (
          <div className="mt-16 flex justify-center">
            <button 
              onClick={handleLoadMore}
              className="px-8 py-3 rounded-full border border-stone-700 text-stone-300 hover:text-white hover:border-amber-600 hover:bg-amber-600/10 transition-all font-medium text-sm tracking-wide"
            >
              Load More Shoes
            </button>
          </div>
        )}
      </main>

      {/* --- FOOTER --- */}
      <footer className="border-t border-stone-900 bg-stone-950 pt-16 pb-8 mt-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          <div id="heritage">
            <span className="text-2xl font-bold tracking-widest uppercase text-white mb-4 block">
              The Badger<span className="text-amber-600">.</span>
            </span>
            <p className="text-stone-500 text-sm leading-relaxed max-w-sm">
              Defining modern masculinity through premium, handcrafted leather footwear. Designed for those who walk their own path.
            </p>
          </div>
          <div>
            <h4 className="text-white font-medium mb-4 uppercase tracking-wider text-sm">Collections</h4>
            <ul className="space-y-2 text-stone-500 text-sm">
              <li><a href="#shop" onClick={() => handleCategoryChange('Chelsea Boots')} className="hover:text-amber-500 transition-colors">Chelsea Boots</a></li>
              <li><a href="#shop" onClick={() => handleCategoryChange('Derbies')} className="hover:text-amber-500 transition-colors">Classic Derbies</a></li>
              <li><a href="#shop" onClick={() => handleCategoryChange('Oxfords')} className="hover:text-amber-500 transition-colors">Formal Oxfords</a></li>
              <li><a href="#shop" onClick={() => handleCategoryChange('Monk Straps')} className="hover:text-amber-500 transition-colors">Monk Straps</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-medium mb-4 uppercase tracking-wider text-sm">Customer Care</h4>
            <ul className="space-y-2 text-stone-500 text-sm">
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">Shipping & Returns</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">Shoe Care Guide</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">Size Guide</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-amber-500 transition-colors">Contact Us</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 border-t border-stone-900 pt-8 flex flex-col md:flex-row items-center justify-between text-stone-600 text-xs">
          <p>© 2026 thebadger.co.in. All rights reserved.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-stone-300">Privacy Policy</a>
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-stone-300">Terms of Service</a>
          </div>
        </div>
      </footer>

      {/* --- CART DRAWER OVERLAY --- */}
      {isCartOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] transition-opacity"
          onClick={() => setIsCartOpen(false)}
        />
      )}

      {/* --- CART DRAWER --- */}
      <div 
        className={`fixed top-0 right-0 h-full w-full sm:w-[450px] bg-stone-950 border-l border-stone-800 z-[70] transform transition-transform duration-500 ease-in-out shadow-2xl flex flex-col ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Cart Header */}
        <div className="flex items-center justify-between p-6 border-b border-stone-800">
          <h2 className="text-xl font-bold text-white flex items-center gap-3">
            <ShoppingBag className="w-5 h-5 text-amber-500" /> 
            Your Cart ({cartCount})
          </h2>
          <button 
            onClick={() => setIsCartOpen(false)}
            className="p-2 text-stone-400 hover:text-white hover:bg-stone-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-stone-500 space-y-4">
              <ShoppingBag className="w-16 h-16 opacity-20" />
              <p className="text-lg">Your cart is empty.</p>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="text-amber-600 hover:text-amber-500 font-medium underline underline-offset-4 mt-2"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex gap-4 bg-stone-900/50 p-4 rounded-xl border border-stone-800/50">
                <div className="w-24 h-24 rounded-lg overflow-hidden bg-stone-950 flex-shrink-0">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover mix-blend-luminosity" />
                </div>
                
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-stone-200 line-clamp-1">{item.name}</h4>
                    <p className="text-xs text-stone-500 mt-1">{item.color} • Size: 42</p>
                  </div>
                  
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-3 bg-stone-950 border border-stone-800 rounded-lg px-2 py-1">
                      <button 
                        onClick={() => updateQuantity(item.id, -1)}
                        className="text-stone-400 hover:text-white transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-sm font-medium w-4 text-center">{item.qty}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, 1)}
                        className="text-stone-400 hover:text-white transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-bold text-white text-sm">{formatPrice(item.price * item.qty)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Cart Footer */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-stone-800 bg-stone-950">
            <div className="flex items-center justify-between mb-2 text-stone-400">
              <span>Subtotal</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>
            <div className="flex items-center justify-between mb-6 text-stone-400">
              <span>Shipping</span>
              <span className="text-emerald-500 text-sm">Complimentary</span>
            </div>
            <div className="flex items-center justify-between mb-6 text-lg font-bold text-white">
              <span>Total</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>
            
            <button 
              onClick={handleCheckout}
              className="w-full bg-amber-600 hover:bg-amber-500 text-white py-4 rounded-xl font-bold tracking-wide transition-all transform active:scale-[0.98] shadow-[0_0_15px_rgba(217,119,6,0.2)] flex justify-center items-center gap-2"
            >
              Proceed to Secure Checkout <ArrowRight className="w-5 h-5" />
            </button>
            <p className="text-center text-xs text-stone-500 mt-4 flex items-center justify-center gap-1">
              <ShieldCheck className="w-4 h-4" /> Secure SSL Encrypted Payment
            </p>
          </div>
        )}
      </div>

      {/* --- TOAST NOTIFICATION --- */}
      <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] transition-all duration-300 pointer-events-none ${
        toastMessage ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
      }`}>
        <div className="bg-stone-800 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 border border-stone-700">
          <div className="bg-emerald-500/20 text-emerald-400 p-1 rounded-full">
            <Check className="w-4 h-4" />
          </div>
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      </div>

      {/* Inline styles for custom scrollbar hidden in Tailwind config */}
      <style dangerouslySetInnerHTML={{__html: `
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #44403c; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #57534e; }
      `}} />
    </div>
  );
}
