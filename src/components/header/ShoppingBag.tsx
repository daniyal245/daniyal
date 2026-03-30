import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";

interface ShoppingBagProps {
  isOpen: boolean;
  onClose: () => void;
  onViewFavorites?: () => void;
}

const ShoppingBag = ({ isOpen, onClose, onViewFavorites }: ShoppingBagProps) => {
  const { cartItems, updateQuantity, removeFromCart, getCartTotal, getCartCount, loading } = useCart();
  const [mounted, setMounted] = useState(false);

  // Handle mounting for SSR safety with Portals
  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle body scroll locking when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.body.setAttribute('data-scroll-locked', 'true');
    } else {
      document.body.style.overflow = '';
      document.body.removeAttribute('data-scroll-locked');
    }
    return () => {
      document.body.style.overflow = '';
      document.body.removeAttribute('data-scroll-locked');
    };
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

  const subtotal = getCartTotal();
  const cartCount = getCartCount();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: 'AED',
    }).format(amount);
  };

  const cartContent = (
    <div className="fixed inset-0 z-[1000000] overflow-hidden">
      {/* Dimmed Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Off-canvas Panel - Truly Pinned to Body Viewport */}
      <div 
        className="absolute top-0 right-0 bottom-0 h-full w-[85%] md:w-[480px] bg-background shadow-2xl flex flex-col animate-slide-in-right z-[1000001] overflow-hidden"
        data-lenis-prevent
      >
        {/* Header - Fixed height */}
        <div className="shrink-0 flex items-center justify-between p-6 md:p-8 border-b border-border bg-background">
          <div className="flex flex-col">
            <h2 className="text-base font-light text-foreground uppercase tracking-[0.2em]">{`Shopping Bag`}</h2>
            <p className="text-[10px] text-muted-foreground uppercase tracking-[0.15em] mt-1">{`TOTAL ${cartCount} PIECE${cartCount !== 1 ? 'S' : ''}`}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 -mr-2 text-foreground hover:text-primary transition-colors focus:outline-none"
            aria-label="Close"
          >
            <X size={24} strokeWidth={1} />
          </button>
        </div>

        {/* Scrollable Products Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-white p-6 md:p-8">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center space-y-4">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Updating bag details...</span>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-8 px-6">
              <div className="w-20 h-20 bg-muted/5 rounded-full flex items-center justify-center opacity-40">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="0.5" stroke="currentColor" className="w-10 h-10">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                </svg>
              </div>
              <div className="space-y-3">
                <p className="text-sm text-foreground font-light uppercase tracking-widest leading-relaxed">Your shopping bag is currently empty</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-[0.15em] leading-[1.8] max-w-[200px] mx-auto">Discover the latest arrivals and add your favorite pieces to your bag.</p>
              </div>
              <Button 
                variant="outline" 
                className="rounded-none border-foreground text-[10px] uppercase tracking-[0.2em] px-12 h-12 hover:bg-foreground hover:text-white transition-all"
                onClick={onClose}
                asChild
              >
                <Link to="/category/shop">Explore Collection</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-10 pb-8">
              {cartItems.map((item) => (
                <div key={item.id} className="flex gap-6 group">
                  <div className="w-24 h-32 bg-muted/5 rounded-none overflow-hidden shrink-0 border border-border/10 relative">
                    <img
                      src={item.product.image_url || item.product.images?.[0] || '/placeholder.svg'}
                      alt={item.product.name}
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start gap-4">
                        <Link
                          to={`/product/${item.product.slug}`}
                          onClick={onClose}
                          className="text-[11px] font-medium text-foreground hover:text-primary transition-colors uppercase tracking-[0.08em] block leading-relaxed line-clamp-2"
                        >
                          {item.product.name}
                        </Link>
                        <p className="text-xs font-semibold text-foreground whitespace-nowrap pt-0.5">
                          {formatCurrency(item.product.price * item.quantity)}
                        </p>
                      </div>
                      
                      <div className="flex flex-col gap-1 mt-2">
                        {item.size && (
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] text-muted-foreground uppercase tracking-widest">Size</span>
                            <span className="text-[9px] text-foreground font-medium uppercase tracking-widest">{item.size}</span>
                          </div>
                        )}
                        {item.color && (
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] text-muted-foreground uppercase tracking-widest">Color</span>
                            <span className="text-[9px] text-foreground font-medium uppercase tracking-widest">{item.color}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mt-6">
                      <div className="flex items-center border border-border/80 rounded-none bg-secondary/10">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-2 px-3 hover:text-primary transition-colors focus:outline-none"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={10} />
                        </button>
                        <span className="px-1 text-[11px] font-bold min-w-[24px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-2 px-3 hover:text-primary transition-colors focus:outline-none"
                          aria-label="Increase quantity"
                        >
                          <Plus size={10} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-muted-foreground/60 hover:text-destructive transition-colors p-2"
                        aria-label="Remove item"
                      >
                        <Trash2 size={16} strokeWidth={1} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions - Solid and Pinned */}
        {cartItems.length > 0 && (
          <div className="shrink-0 p-8 pt-6 border-t border-border bg-white space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center py-1">
                <span className="text-[10px] font-light text-foreground uppercase tracking-[0.25em] opacity-70">Estimated Total</span>
                <span className="text-base font-bold text-foreground tracking-tight">{formatCurrency(subtotal)}</span>
              </div>

              {subtotal < 250 ? (
                <div className="bg-secondary/20 p-4 rounded-none border-l-2 border-primary/40">
                  <p className="text-[9px] text-center text-primary-foreground uppercase tracking-[0.15em] leading-relaxed">
                    You're <span className="font-bold">{formatCurrency(250 - subtotal)}</span> away from <span className="underline italic">Free Standard Shipping</span>
                  </p>
                </div>
              ) : (
                <div className="bg-green-50/50 p-4 rounded-none border-l-2 border-green-500/50">
                  <p className="text-[9px] text-center text-green-700 uppercase tracking-[0.15em] font-medium">
                    ✓ Your order qualifies for free delivery
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <Button
                asChild
                className="w-full rounded-none bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl transition-all py-7 text-[10px] font-bold uppercase tracking-[0.3em] h-14"
              >
                <Link
                  to="/checkout"
                  onClick={() => {
                    onClose();
                    if (typeof window !== 'undefined' && (window as any).fbq) {
                      (window as any).fbq('track', 'InitiateCheckout', {
                        content_ids: cartItems.map(item => item.product_id),
                        content_type: 'product',
                        value: subtotal, currency: 'AED', num_items: cartCount
                      });
                    }
                  }}
                >
                  Proceed to Checkout
                </Link>
              </Button>

              <Button
                variant="outline"
                className="w-full rounded-none border-border text-foreground hover:bg-secondary transition-all py-6 text-[10px] uppercase tracking-[0.2em] h-12"
                onClick={onClose}
                asChild
              >
                <Link to="/category/shop">
                  Continue Shopping
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(cartContent, document.body);
};

export default ShoppingBag;
