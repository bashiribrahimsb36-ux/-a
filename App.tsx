import { useState, useEffect, useMemo } from 'react';
import { 
  ShoppingCart, Search, Menu, X, Phone, MessageCircle, Heart, 
  Star, Filter, ArrowRight, Shield, Truck, RefreshCw, Minus, Plus, Trash2,
  Eye, XCircle, Send, MapPin, Mail, Flame, Sparkles, Crown, ChevronRight, Instagram,
  Twitter, Facebook, Youtube
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { products, categories, brands, getFeaturedProducts, getHotDeals, type Product } from './data/products';
import './App.css';

// Types
interface CartItem extends Product {
  quantity: number;
}

// Format price
const formatPrice = (price: number) => {
  return '₦' + price.toLocaleString();
};

// WhatsApp link
const WHATSAPP_NUMBER = '2349114053114';
const getWhatsAppLink = (message: string) => {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
};

function App() {
  // State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState([0, 6000000]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showWhatsAppPopup, setShowWhatsAppPopup] = useState(false);

  // Scroll progress
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = (window.scrollY / totalScroll) * 100;
      setScrollProgress(progress);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // WhatsApp popup
  useEffect(() => {
    const timer = setTimeout(() => setShowWhatsAppPopup(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  // Filtered products
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = searchQuery === '' || 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(product.brand);
      const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1];
      return matchesSearch && matchesCategory && matchesBrand && matchesPrice;
    });
  }, [searchQuery, selectedCategory, selectedBrands, priceRange]);

  // Cart functions
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQuantity = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQuantity };
      }
      return item;
    }));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Wishlist functions
  const toggleWishlist = (id: number) => {
    setWishlist(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  // Brand toggle
  const toggleBrand = (brand: string) => {
    setSelectedBrands(prev => 
      prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
    );
  };

  // Order via WhatsApp
  const orderViaWhatsApp = (product: Product) => {
    const message = `Hello GadgetBossNaija, I want to order:\n\n*${product.name}*\nBrand: ${product.brand}\nPrice: ${formatPrice(product.price)}\n\nPlease confirm availability.`;
    window.open(getWhatsAppLink(message), '_blank');
  };

  const checkoutViaWhatsApp = () => {
    const items = cart.map(item => `• ${item.name} x${item.quantity} - ${formatPrice(item.price * item.quantity)}`).join('\n');
    const message = `Hello GadgetBossNaija, I want to checkout:\n\n${items}\n\n*Total: ${formatPrice(cartTotal)}*\n\nPlease confirm my order.`;
    window.open(getWhatsAppLink(message), '_blank');
  };

  // Badge component
  const ProductBadge = ({ badge }: { badge?: string }) => {
    if (!badge) return null;
    const badgeClasses = {
      new: 'badge-new',
      hot: 'badge-hot',
      sale: 'badge-sale',
      bestseller: 'badge-bestseller'
    };
    return (
      <span className={`absolute top-3 left-3 px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider ${badgeClasses[badge as keyof typeof badgeClasses]}`}>
        {badge === 'bestseller' ? 'Best Seller' : badge}
      </span>
    );
  };

  // Product Card
  const ProductCard = ({ product }: { product: Product }) => (
    <div className="product-card glass-card rounded-2xl overflow-hidden group relative">
      <ProductBadge badge={product.badge} />
      <button 
        onClick={() => toggleWishlist(product.id)}
        className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <Heart className={`w-5 h-5 ${wishlist.includes(product.id) ? 'fill-[#00FF88] text-[#00FF88]' : 'text-white'}`} />
      </button>
      
      <div className="aspect-square overflow-hidden bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f]">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
      </div>
      
      <div className="p-5">
        <p className="text-xs text-[#00FF88] font-medium mb-1">{product.brand}</p>
        <h3 className="font-semibold text-white mb-2 line-clamp-1">{product.name}</h3>
        
        <div className="flex items-center gap-1 mb-3">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className={`w-4 h-4 ${i < product.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'}`} />
          ))}
          <span className="text-xs text-gray-400 ml-1">({product.reviews})</span>
        </div>
        
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xl font-bold text-[#00FF88]">{formatPrice(product.price)}</span>
          {product.oldPrice && (
            <span className="text-sm text-gray-500 line-through">{formatPrice(product.oldPrice)}</span>
          )}
        </div>
        
        <div className="flex gap-2">
          <Button 
            onClick={() => addToCart(product)}
            className="flex-1 btn-primary rounded-xl"
          >
            <ShoppingCart className="w-4 h-4 mr-2" /> Add
          </Button>
          <Button 
            onClick={() => orderViaWhatsApp(product)}
            className="whatsapp-btn rounded-xl px-3"
          >
            <MessageCircle className="w-4 h-4" />
          </Button>
          <Button 
            onClick={() => setSelectedProduct(product)}
            variant="outline"
            className="border-[#2A2A2A] hover:border-[#00FF88] hover:text-[#00FF88] rounded-xl px-3"
          >
            <Eye className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-white">
      {/* Scroll Progress */}
      <div className="scroll-progress" style={{ width: `${scrollProgress}%` }} />
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <a href="/" className="flex items-center gap-3">
              <img src="/logo.png" alt="GadgetBossNaija" className="w-10 h-10" />
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold">GadgetBoss<span className="text-[#00FF88]">naija</span></h1>
                <p className="text-xs text-gray-400">Boss Your Tech Life</p>
              </div>
            </a>
            
            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-8">
              {categories.slice(0, 5).map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`text-sm font-medium transition-colors ${selectedCategory === cat.id ? 'text-[#00FF88]' : 'text-gray-300 hover:text-white'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
            
            {/* Actions */}
            <div className="flex items-center gap-2 sm:gap-4">
              <button 
                onClick={() => setShowSearch(!showSearch)}
                className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>
              
              <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
                <SheetTrigger asChild>
                  <button className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors relative">
                    <ShoppingCart className="w-5 h-5" />
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#00FF88] text-[#0F0F0F] text-xs font-bold rounded-full flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </button>
                </SheetTrigger>
                <SheetContent className="w-full sm:max-w-md bg-[#0F0F0F] border-l border-[#2A2A2A]">
                  <SheetHeader>
                    <SheetTitle className="text-white flex items-center gap-2">
                      <ShoppingCart className="w-5 h-5 text-[#00FF88]" /> Your Cart
                    </SheetTitle>
                  </SheetHeader>
                  
                  <ScrollArea className="h-[calc(100vh-200px)] mt-6">
                    {cart.length === 0 ? (
                      <div className="text-center py-12">
                        <ShoppingCart className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">Your cart is empty</p>
                        <Button 
                          onClick={() => setIsCartOpen(false)}
                          className="mt-4 btn-primary"
                        >
                          Continue Shopping
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {cart.map(item => (
                          <div key={item.id} className="glass-card rounded-xl p-4 flex gap-4">
                            <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-lg" />
                            <div className="flex-1">
                              <h4 className="font-medium text-sm line-clamp-1">{item.name}</h4>
                              <p className="text-[#00FF88] font-bold">{formatPrice(item.price)}</p>
                              <div className="flex items-center gap-2 mt-2">
                                <button 
                                  onClick={() => updateQuantity(item.id, -1)}
                                  className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-8 text-center">{item.quantity}</span>
                                <button 
                                  onClick={() => updateQuantity(item.id, 1)}
                                  className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                                <button 
                                  onClick={() => removeFromCart(item.id)}
                                  className="ml-auto text-red-400 hover:text-red-300"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                  
                  {cart.length > 0 && (
                    <div className="border-t border-[#2A2A2A] pt-4 mt-4">
                      <div className="flex justify-between mb-4">
                        <span className="text-gray-400">Subtotal</span>
                        <span className="text-xl font-bold text-[#00FF88]">{formatPrice(cartTotal)}</span>
                      </div>
                      <Button 
                        onClick={checkoutViaWhatsApp}
                        className="w-full btn-primary mb-2"
                      >
                        <MessageCircle className="w-5 h-5 mr-2" /> Checkout via WhatsApp
                      </Button>
                      <Button 
                        onClick={() => setIsCartOpen(false)}
                        variant="outline"
                        className="w-full border-[#2A2A2A]"
                      >
                        Continue Shopping
                      </Button>
                    </div>
                  )}
                </SheetContent>
              </Sheet>
              
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
        
        {/* Search Bar */}
        {showSearch && (
          <div className="border-t border-[#2A2A2A] px-4 py-3 animate-slide-up">
            <div className="max-w-2xl mx-auto relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, brands, categories..."
                className="w-full pl-12 pr-4 py-3 bg-[#1a1a1a] border-[#2A2A2A] rounded-xl text-white placeholder:text-gray-500"
                autoFocus
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                >
                  <XCircle className="w-5 h-5 text-gray-400" />
                </button>
              )}
            </div>
          </div>
        )}
        
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-[#2A2A2A] px-4 py-4 animate-slide-up">
            <div className="space-y-2">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl transition-colors ${selectedCategory === cat.id ? 'bg-[#00FF88]/10 text-[#00FF88]' : 'hover:bg-white/5'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        <div className="absolute inset-0">
          <img src="/hero-main.jpg" alt="Hero" className="w-full h-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F0F] via-[#0F0F0F]/70 to-transparent" />
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00FF88]/10 border border-[#00FF88]/30 mb-6 animate-fade-in">
            <Crown className="w-4 h-4 text-[#00FF88]" />
            <span className="text-sm text-[#00FF88] font-medium">Nigeria's Premium Tech Destination</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold mb-6 leading-tight animate-slide-up">
            Boss Your<br />
            <span className="gradient-text">Tech Life</span>
          </h1>
          
          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Premium smartphones, laptops, AI devices & gaming gear. 
            Authentic products. Boss prices. Nationwide delivery.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Button 
              onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
              className="btn-primary px-8 py-6 text-lg rounded-xl"
            >
              Shop Now <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <a 
              href={getWhatsAppLink('Hello GadgetBossNaija, I want to explore your products.')}
              target="_blank"
              rel="noopener noreferrer"
              className="whatsapp-btn px-8 py-4 rounded-xl font-semibold flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-5 h-5" /> Chat on WhatsApp
            </a>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto mt-16 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            {[
              { value: '200+', label: 'Products' },
              { value: '50K+', label: 'Happy Customers' },
              { value: '100%', label: 'Authentic' },
              { value: '24/7', label: 'Support' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-[#00FF88]">{stat.value}</div>
                <div className="text-sm text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Banner */}
      <section className="py-12 border-y border-[#2A2A2A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Shield, title: '100% Authentic', desc: 'Genuine Products Only' },
              { icon: Truck, title: 'Fast Delivery', desc: 'Nationwide Shipping' },
              { icon: RefreshCw, title: 'Easy Returns', desc: '7-Day Return Policy' },
              { icon: Phone, title: 'WhatsApp Order', desc: 'Quick & Easy' },
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#00FF88]/10 flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-6 h-6 text-[#00FF88]" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{feature.title}</h3>
                  <p className="text-xs text-gray-400">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-[#00FF88]" />
                <span className="text-[#00FF88] text-sm font-medium">Featured Collection</span>
              </div>
              <h2 className="text-3xl font-bold">Trending Now</h2>
            </div>
            <Button 
              onClick={() => setSelectedCategory('all')}
              variant="outline" 
              className="border-[#2A2A2A] hover:border-[#00FF88] hover:text-[#00FF88]"
            >
              View All <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {getFeaturedProducts().map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Hot Deals */}
      <section className="py-20 bg-gradient-to-b from-[#0F0F0F] to-[#141414]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Flame className="w-5 h-5 text-orange-500" />
                <span className="text-orange-500 text-sm font-medium">Limited Time</span>
              </div>
              <h2 className="text-3xl font-bold">Hot Deals</h2>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {getHotDeals().slice(0, 4).map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Products Section with Filters */}
      <section id="products" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Filters */}
            <div className="lg:w-64 flex-shrink-0">
              <div className="glass-card rounded-2xl p-6 sticky top-24">
                <div className="flex items-center gap-2 mb-6">
                  <Filter className="w-5 h-5 text-[#00FF88]" />
                  <h3 className="font-semibold">Filters</h3>
                </div>
                
                {/* Categories */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium mb-3 text-gray-400">Categories</h4>
                  <div className="space-y-2">
                    {categories.map(cat => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedCategory === cat.id ? 'bg-[#00FF88]/10 text-[#00FF88]' : 'hover:bg-white/5'}`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
                
                <Separator className="bg-[#2A2A2A] my-4" />
                
                {/* Price Range */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium mb-3 text-gray-400">Price Range</h4>
                  <Slider
                    value={priceRange}
                    onValueChange={setPriceRange}
                    max={6000000}
                    step={50000}
                    className="mb-4"
                  />
                  <div className="flex justify-between text-sm">
                    <span>{formatPrice(priceRange[0])}</span>
                    <span>{formatPrice(priceRange[1])}</span>
                  </div>
                </div>
                
                <Separator className="bg-[#2A2A2A] my-4" />
                
                {/* Brands */}
                <div>
                  <h4 className="text-sm font-medium mb-3 text-gray-400">Brands</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {brands.map(brand => (
                      <label key={brand} className="flex items-center gap-2 cursor-pointer">
                        <Checkbox
                          checked={selectedBrands.includes(brand)}
                          onCheckedChange={() => toggleBrand(brand)}
                          className="border-[#2A2A2A] data-[state=checked]:bg-[#00FF88] data-[state=checked]:border-[#00FF88]"
                        />
                        <span className="text-sm">{brand}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Products Grid */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">
                  {selectedCategory === 'all' ? 'All Products' : selectedCategory}
                  <span className="text-gray-400 text-lg font-normal ml-2">({filteredProducts.length})</span>
                </h2>
              </div>
              
              {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredProducts.map(product => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20">
                  <Search className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No products found</h3>
                  <p className="text-gray-400">Try adjusting your filters or search query</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-card rounded-3xl p-8 md:p-12 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-[#00FF88]/10 to-transparent" />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Can't Find What You're Looking For?</h2>
              <p className="text-gray-400 max-w-xl mx-auto mb-8">
                Chat with us on WhatsApp for personalized recommendations and exclusive deals.
              </p>
              <a 
                href={getWhatsAppLink('Hello GadgetBossNaija, I need help finding a product.')}
                target="_blank"
                rel="noopener noreferrer"
                className="whatsapp-btn inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg"
              >
                <MessageCircle className="w-6 h-6" /> Chat With a Boss
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#2A2A2A] pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img src="/logo.png" alt="GadgetBossNaija" className="w-10 h-10" />
                <div>
                  <h3 className="font-bold">GadgetBoss<span className="text-[#00FF88]">naija</span></h3>
                </div>
              </div>
              <p className="text-gray-400 text-sm mb-4">
                Nigeria's premium destination for smartphones, laptops, AI devices, and gaming gear.
              </p>
              <div className="flex gap-3">
                {[Instagram, Twitter, Facebook, Youtube].map((Icon, i) => (
                  <a key={i} href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#00FF88]/20 hover:text-[#00FF88] transition-colors">
                    <Icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>
            
            {/* Quick Links */}
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                {['Home', 'Shop', 'About Us', 'Contact', 'FAQs'].map(link => (
                  <li key={link}><a href="#" className="hover:text-[#00FF88] transition-colors">{link}</a></li>
                ))}
              </ul>
            </div>
            
            {/* Categories */}
            <div>
              <h4 className="font-semibold mb-4">Categories</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                {['Smartphones', 'Laptops', 'Gaming', 'Accessories', 'AI Devices'].map(link => (
                  <li key={link}><a href="#" className="hover:text-[#00FF88] transition-colors">{link}</a></li>
                ))}
              </ul>
            </div>
            
            {/* Contact */}
            <div>
              <h4 className="font-semibold mb-4">Contact Us</h4>
              <ul className="space-y-3 text-sm text-gray-400">
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#00FF88]" />
                  <span>09114053114</span>
                </li>
                <li className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-[#00FF88]" />
                  <span>WhatsApp Available</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#00FF88]" />
                  <span>info@gadgetbossnaija.com</span>
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#00FF88]" />
                  <span>Lagos, Nigeria</span>
                </li>
              </ul>
            </div>
          </div>
          
          <Separator className="bg-[#2A2A2A] mb-8" />
          
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
            <p>&copy; 2024 GadgetBossNaija. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-[#00FF88]">Privacy Policy</a>
              <a href="#" className="hover:text-[#00FF88]">Terms of Service</a>
              <a href="#" className="hover:text-[#00FF88]">Return Policy</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a 
        href={getWhatsAppLink('Hello GadgetBossNaija, I want to order a gadget.')}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full whatsapp-btn flex items-center justify-center shadow-lg animate-float"
      >
        <MessageCircle className="w-7 h-7" />
      </a>

      {/* WhatsApp Popup */}
      {showWhatsAppPopup && (
        <div className="fixed bottom-24 right-6 z-50 glass-card rounded-2xl p-4 max-w-xs animate-slide-up">
          <button 
            onClick={() => setShowWhatsAppPopup(false)}
            className="absolute top-2 right-2 text-gray-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
          <p className="text-sm mb-3">Need help? Chat with us on WhatsApp!</p>
          <a 
            href={getWhatsAppLink('Hello GadgetBossNaija!')}
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-btn w-full py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" /> Start Chat
          </a>
        </div>
      )}

      {/* Product Detail Modal */}
      <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
        <DialogContent className="max-w-3xl bg-[#141414] border-[#2A2A2A] text-white max-h-[90vh] overflow-y-auto">
          {selectedProduct && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl">{selectedProduct.name}</DialogTitle>
              </DialogHeader>
              
              <div className="grid md:grid-cols-2 gap-6 mt-4">
                <div className="aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f]">
                  <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-full object-cover" />
                </div>
                
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[#00FF88] font-medium">{selectedProduct.brand}</span>
                    <span className="text-gray-500">|</span>
                    <span className="text-gray-400">{selectedProduct.category}</span>
                  </div>
                  
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-5 h-5 ${i < selectedProduct.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'}`} />
                    ))}
                    <span className="text-gray-400 ml-2">({selectedProduct.reviews} reviews)</span>
                  </div>
                  
                  <div className="flex items-center gap-3 mb-6">
                    <span className="text-3xl font-bold text-[#00FF88]">{formatPrice(selectedProduct.price)}</span>
                    {selectedProduct.oldPrice && (
                      <span className="text-xl text-gray-500 line-through">{formatPrice(selectedProduct.oldPrice)}</span>
                    )}
                  </div>
                  
                  <p className="text-gray-400 mb-6">{selectedProduct.description}</p>
                  
                  {/* Specs */}
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    {selectedProduct.storage && (
                      <div className="glass-card rounded-lg p-3">
                        <p className="text-xs text-gray-400">Storage</p>
                        <p className="font-medium">{selectedProduct.storage}</p>
                      </div>
                    )}
                    {selectedProduct.ram && (
                      <div className="glass-card rounded-lg p-3">
                        <p className="text-xs text-gray-400">RAM</p>
                        <p className="font-medium">{selectedProduct.ram}</p>
                      </div>
                    )}
                    {selectedProduct.chipset && (
                      <div className="glass-card rounded-lg p-3">
                        <p className="text-xs text-gray-400">Processor</p>
                        <p className="font-medium">{selectedProduct.chipset}</p>
                      </div>
                    )}
                    {selectedProduct.display && (
                      <div className="glass-card rounded-lg p-3">
                        <p className="text-xs text-gray-400">Display</p>
                        <p className="font-medium">{selectedProduct.display}</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-3">
                    <Button 
                      onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }}
                      className="flex-1 btn-primary py-6"
                    >
                      <ShoppingCart className="w-5 h-5 mr-2" /> Add to Cart
                    </Button>
                    <Button 
                      onClick={() => orderViaWhatsApp(selectedProduct)}
                      className="whatsapp-btn py-6 px-6"
                    >
                      <MessageCircle className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default App;
