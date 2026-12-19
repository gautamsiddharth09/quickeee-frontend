import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Trash2, Heart, ArrowRight, Tag, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import QuantityStepper from '../components/common/QuantityStepper';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';
import { selectCartItems, updateQuantity, removeFromCart, insertItem, changeVariant } from '../features/cart/cartSlice';
import { selectAppliedCoupon, removeCoupon } from '../features/coupon/couponSlice';
import { toggleWishlist } from '../features/wishlist/wishlistSlice';
import { calculatePricing } from '../utils/pricing';
import { formatPrice } from '../utils/format';
import { products as catalogue } from '../data/products';

/**
 * Shopping bag page.
 * Shows cart items, quantity/variant controls, and a live price breakdown.
 * All totals come from the centralized pricing utility.
 */
export default function Bag() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const appliedCoupon = useSelector(selectAppliedCoupon);
  const pricing = useMemo(() => calculatePricing(items, appliedCoupon), [items, appliedCoupon]);

  const handleRemove = (item, index) => {
    dispatch(removeFromCart({ productId: item.productId, variant: item.variant }));
    // Show an undo toast that restores the item at its original position.
    toast((t) => (
      <div className="flex items-center gap-3 text-sm">
        <span>Removed from bag.</span>
        <button
          className="font-semibold underline underline-offset-2"
          onClick={() => {
            dispatch(insertItem({ item, index }));
            toast.dismiss(t.id);
          }}
        >
          Undo
        </button>
      </div>
    ));
  };

  const handleMoveToWishlist = (item) => {
    dispatch(toggleWishlist({ productId: item.productId, name: item.name, brand: item.brand, image: item.image, price: item.price, mrp: item.mrp }));
    dispatch(removeFromCart({ productId: item.productId, variant: item.variant }));
    toast.success('Moved to wishlist');
  };

  const handleVariantChange = (item, newVariant) => {
    if (newVariant === item.variant) return;
    dispatch(changeVariant({ productId: item.productId, fromVariant: item.variant, toVariant: newVariant }));
  };

  const getVariants = (productId) => catalogue.find((p) => p.productId === productId)?.variants || [];

  if (items.length === 0) {
    return (
      <div className="container-page py-10">
        <h1 className="font-display text-3xl md:text-4xl text-ink mb-2">Shopping bag</h1>
        <p className="text-ink-muted mb-8">Your bag is empty.</p>
        <div className="bg-card border border-line rounded-xl">
          <EmptyState
            icon={ShoppingBag}
            title="Your bag is empty"
            description="Looks like you haven't added anything yet. Discover something you'll love."
            action={<Link to="/"><Button>Continue shopping</Button></Link>}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8 md:py-12">
      <div className="flex items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-ink-muted mb-2">Your selection</p>
          <h1 className="font-display text-3xl md:text-4xl text-ink">Shopping bag</h1>
        </div>
        <p className="text-sm text-ink-muted">{pricing.itemCount} {pricing.itemCount === 1 ? 'item' : 'items'}</p>
      </div>

      <div className="grid lg:grid-cols-[1fr_400px] gap-8 items-start">
        {/* Items */}
        <div className="space-y-4">
          {items.map((item, index) => {
            const variants = getVariants(item.productId);
            return (
              <div key={item.productId + '-' + item.variant} className="bg-card border border-line rounded-xl p-4 md:p-5 flex gap-4 md:gap-5">
                <Link to="/" className="w-28 md:w-32 shrink-0">
                  <div className="aspect-[3/4] bg-surface-alt rounded-lg overflow-hidden">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" loading="lazy" />
                  </div>
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-ink-muted mb-1">{item.brand}</p>
                      <h3 className="text-sm md:text-base font-medium text-ink leading-snug">{item.name}</h3>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm md:text-base font-semibold text-ink">{formatPrice(item.price * item.quantity)}</p>
                      {item.mrp > item.price && (
                        <p className="text-xs price-mrp">{formatPrice(item.mrp * item.quantity)}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    <label className="text-sm text-ink-muted flex items-center gap-2">
                      <span>Size/Option</span>
                      <select
                        value={item.variant}
                        onChange={(e) => handleVariantChange(item, e.target.value)}
                        className="border border-line rounded-md px-2 py-1.5 text-sm text-ink bg-white"
                        aria-label={'Change variant for ' + item.name}
                      >
                        {variants.map((v) => (
                          <option key={v.label} value={v.label} disabled={!v.inStock && v.label !== item.variant}>
                            {v.label}{!v.inStock ? ' (Out of stock)' : ''}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="flex items-center gap-2">
                      <span className="text-sm text-ink-muted">Qty</span>
                      <QuantityStepper
                        value={item.quantity}
                        onDecrease={() => dispatch(updateQuantity({ productId: item.productId, variant: item.variant, quantity: item.quantity - 1 }))}
                        onIncrease={() => dispatch(updateQuantity({ productId: item.productId, variant: item.variant, quantity: item.quantity + 1 }))}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
                    <button onClick={() => handleMoveToWishlist(item)} className="inline-flex items-center gap-1.5 text-ink-muted hover:text-ink transition-colors">
                      <Heart size={15} /> Move to wishlist
                    </button>
                    <button onClick={() => handleRemove(item, index)} className="inline-flex items-center gap-1.5 text-ink-muted hover:text-danger transition-colors">
                      <Trash2 size={15} /> Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          <Link to="/" className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink mt-2">
            <ArrowRight size={15} className="rotate-180" /> Continue shopping
          </Link>
        </div>

        {/* Summary */}
        <div className="bg-card border border-line rounded-xl p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-xl text-ink mb-5">Order summary</h2>

          {/* Coupon */}
          <div className="mb-5 pb-5 border-b border-line">
            {appliedCoupon ? (
              <div className="flex items-start justify-between gap-3 bg-success-soft border border-success/20 rounded-lg px-4 py-3">
                <div className="flex gap-3">
                  <Tag size={18} className="text-success mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-ink">'{appliedCoupon.code}' applied</p>
                    <p className="text-xs text-ink-muted mt-0.5">You saved {formatPrice(pricing.couponDiscount || (appliedCoupon.type === 'shipping' && pricing.deliveryWaivedByCoupon ? 49 : 0))} with this coupon.</p>
                  </div>
                </div>
                <button
                  onClick={() => { dispatch(removeCoupon()); toast.success('Coupon removed'); }}
                  className="text-xs font-semibold text-danger hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <Link to="/coupons" className="flex items-center justify-between gap-3 border border-dashed border-line-dark rounded-lg px-4 py-3 hover:border-ink transition-colors group">
                <div className="flex items-center gap-3">
                  <Tag size={18} className="text-accent" />
                  <div>
                    <p className="text-sm font-medium text-ink">Apply coupon</p>
                    <p className="text-xs text-ink-muted">Save more with available offers</p>
                  </div>
                </div>
                <ArrowRight size={16} className="text-ink-muted group-hover:text-ink" />
              </Link>
            )}
          </div>

          {/* Price breakdown */}
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-ink-muted">Total MRP</span><span className="text-ink">{formatPrice(pricing.totalMrp)}</span></div>
            <div className="flex justify-between"><span className="text-ink-muted">Discount on MRP</span><span className="text-success">- {formatPrice(pricing.productDiscount)}</span></div>
            {pricing.couponDiscount > 0 && (
              <div className="flex justify-between"><span className="text-ink-muted">Coupon discount</span><span className="text-success">- {formatPrice(pricing.couponDiscount)}</span></div>
            )}
            <div className="flex justify-between">
              <span className="text-ink-muted">Delivery fee</span>
              {pricing.deliveryFee === 0 ? (
                <span className="text-success">{pricing.deliveryWaivedByCoupon ? <><span className="line-through text-ink-muted mr-1">₹49</span>FREE</> : 'FREE'}</span>
              ) : (
                <span className="text-ink">{formatPrice(pricing.deliveryFee)}</span>
              )}
            </div>
          </div>

          <div className="border-t border-line mt-5 pt-4 flex justify-between items-baseline">
            <span className="font-semibold text-ink">Total amount</span>
            <span className="text-xl font-semibold text-ink">{formatPrice(pricing.totalAmount)}</span>
          </div>

          {pricing.totalSavings > 0 && (
            <p className="mt-3 text-sm text-success bg-success-soft px-3 py-2 rounded-md">
              You're saving {formatPrice(pricing.totalSavings)} on this order.
            </p>
          )}

          {pricing.amountToFreeDelivery > 0 ? (
            <p className="mt-4 text-xs text-ink-muted bg-surface-alt px-3 py-2.5 rounded-md border border-line">
              Add <span className="font-semibold text-ink">{formatPrice(pricing.amountToFreeDelivery)}</span> more for <span className="font-medium text-success">free delivery</span>.
            </p>
          ) : (
            <p className="mt-4 text-xs text-success bg-success-soft px-3 py-2.5 rounded-md border border-success/10">
              Yay! You get <span className="font-semibold">free delivery</span> on this order.
            </p>
          )}

          <Link to="/checkout" className="block mt-6">
            <Button className="w-full" size="lg">Proceed to checkout</Button>
          </Link>
          <p className="text-[11px] text-ink-muted text-center mt-3">Taxes included. Shipping calculated at checkout.</p>
        </div>
      </div>
    </div>
  );
}
