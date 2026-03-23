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
  const { user } = useAuth();
  const { cartItems, updateQuantity, removeFromCart, getCartTotal, getCartCount, loading } = useCart();

  if (!isOpen) return null;

  const subtotal = getCartTotal();
  const cartCount = getCartCount();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: 'AED',
    }).format(amount);
  };

  return (
    <div className="fixed inset-0 z-50 h-screen">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 h-screen"
        onClick={onClose}
      />

      {/* Off-canvas panel */}
      <div className="absolute right-0 top-0 h-screen w-96 bg-background border-l border-border animate-slide-in-right flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-lg font-light text-foreground uppercase tracking-widest">Shopping Bag {cartCount > 0 && `(${cartCount})`}</h2>
          <button
            onClick={onClose}
            className="p-2 text-foreground hover:text-muted-foreground transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col p-6">
          {/* Mobile favorites toggle - only show on mobile */}
          {onViewFavorites && (
            <div className="md:hidden mb-6 pb-6 border-b border-border">
              <button
                onClick={onViewFavorites}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 border border-border rounded-lg text-nav-foreground hover:text-nav-hover hover:border-nav-hover transition-colors duration-200"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                </svg>
                <span className="text-sm font-light">View Favorites</span>
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-muted-foreground text-sm">Loading cart...</p>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-muted-foreground text-sm text-center">
                Your shopping bag is empty.<br />
                Continue shopping to add items to your bag.
              </p>
            </div>
          ) : (
            <>
              {/* Cart items */}
              <div className="flex-1 overflow-y-auto space-y-6 mb-6">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="w-20 h-20 bg-muted/10 rounded-xl overflow-hidden">
                      <img
                        src={item.product.image_url || item.product.images?.[0] || '/placeholder.svg'}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <Link
                            to={`/product/${item.product.slug}`}
                            onClick={onClose}
                            className="text-sm font-medium text-foreground hover:underline"
                          >
                            {item.product.name}
                          </Link>
                          {item.size && (
                            <p className="text-xs text-muted-foreground">Size: {item.size}</p>
                          )}
                          {item.color && (
                            <p className="text-xs text-muted-foreground">Color: {item.color}</p>
                          )}
                        </div>
                        <p className="text-sm font-light text-foreground">
                          {formatCurrency(item.product.price * item.quantity)}
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border border-border rounded-lg overflow-hidden">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-1.5 hover:bg-muted/50 transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="px-2 py-1 text-xs font-light min-w-[30px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-1.5 hover:bg-muted/50 transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-muted-foreground hover:text-destructive transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Subtotal and checkout */}
              <div className="border-t border-border pt-6 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-light text-foreground">Subtotal</span>
                  <span className="text-sm font-medium text-foreground">{formatCurrency(subtotal)}</span>
                </div>

                {subtotal < 250 ? (
                  <div className="bg-secondary/50 p-3 rounded-lg border border-primary/20">
                    <p className="text-[10px] text-center text-primary-foreground uppercase tracking-widest leading-loose">
                      Add <span className="font-bold">{formatCurrency(250 - subtotal)}</span> more for <span className="font-bold underline">FREE STANDARD DELIVERY</span>
                    </p>
                  </div>
                ) : (
                  <div className="bg-primary/10 p-3 rounded-lg border border-primary/30">
                    <p className="text-[10px] text-center text-primary-foreground uppercase tracking-widest leading-loose font-medium">
                      Your order qualifies for <span className="underline">FREE STANDARD DELIVERY</span>
                    </p>
                  </div>
                )}

                <p className="text-xs text-muted-foreground">
                  Shipping and taxes calculated at checkout
                </p>

                <Button
                  asChild
                  className="w-full rounded-none bg-primary text-primary-foreground hover:bg-primary-hover transition-all shadow-sm"
                  size="lg"
                >
                  <Link
                    to="/checkout"
                    onClick={() => {
                      onClose();
                      // Meta Pixel InitiateCheckout tracking
                      if (typeof window !== 'undefined' && (window as any).fbq) {
                        (window as any).fbq('track', 'InitiateCheckout', {
                          content_ids: cartItems.map(item => item.product_id),
                          content_type: 'product',
                          value: subtotal,
                          currency: 'AED',
                          num_items: cartCount
                        });
                      }
                    }}
                  >
                    Proceed to Checkout
                  </Link>
                </Button>

                <Button
                  variant="outline"
                  className="w-full rounded-none border-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground transition-all"
                  size="lg"
                  onClick={onClose}
                  asChild
                >
                  <Link to="/">
                    Continue Shopping
                  </Link>
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShoppingBag;
