import { useState } from 'react';
import { Heart } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { addToCart } from '../../features/cart/cartSlice';
import { toggleWishlist, selectIsWished } from '../../features/wishlist/wishlistSlice';
import { formatPrice } from '../../utils/format';

/**
 * Product card.
 * Handles variant selection locally (UI state) and dispatches cart/wishlist actions.
 */
export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const wished = useSelector(selectIsWished(product.productId));
  const defaultVariant = product.variants?.find((v) => v.inStock) || product.variants?.[0];
  const [selectedVariant, setSelectedVariant] = useState(defaultVariant?.label || '');
  const [error, setError] = useState('');

  const handleAdd = () => {
    const variant = product.variants?.find((v) => v.label === selectedVariant);
    if (!selectedVariant || !variant) {
      setError('Please select a size/option.');
      return;
    }
    if (!variant.inStock) {
      setError('This option is out of stock.');
      return;
    }
    setError('');
    dispatch(
      addToCart({
        productId: product.productId,
        name: product.name,
        brand: product.brand,
        image: product.image,
        price: product.price,
        mrp: product.mrp,
        variant: selectedVariant,
        quantity: 1,
      })
    );
    toast.success(product.name + ' added to bag');
  };

  const handleWishlist = () => {
    dispatch(toggleWishlist(product));
    toast.success(wished ? 'Removed from wishlist' : 'Saved to wishlist');
  };

  return (
    <article className="group bg-card border border-line rounded-xl overflow-hidden flex flex-col transition-shadow duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
      <div className="relative aspect-[3/4] bg-surface-alt overflow-hidden">
        <img
          src={product.image}
          alt={product.brand + ' ' + product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute top-3 left-3">
          <span className="bg-white/95 text-ink text-[11px] font-semibold px-2.5 py-1 rounded-full border border-line">
            {product.discountPercent}% OFF
          </span>
        </div>
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={wished}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 border border-line flex items-center justify-center text-ink hover:scale-105 transition-transform"
        >
          <Heart size={17} className={wished ? 'fill-accent text-accent' : ''} />
        </button>
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-ink-muted mb-1">{product.brand}</p>
          <h3 className="text-[15px] text-ink leading-snug font-medium">{product.name}</h3>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-base font-semibold text-ink">{formatPrice(product.price)}</span>
          <span className="text-sm price-mrp">{formatPrice(product.mrp)}</span>
          <span className="text-xs font-medium text-success">{product.discountPercent}% off</span>
        </div>

        <div className="mt-1">
          <p className="text-[11px] text-ink-muted mb-2">
            Select {(product.variants && product.variants[0] && product.variants[0].type) || 'option'}
          </p>
          <div className="flex flex-wrap gap-2">
            {(product.variants || []).map((v) => {
              const active = selectedVariant === v.label;
              return (
                <button
                  key={v.label}
                  type="button"
                  disabled={!v.inStock}
                  onClick={() => { setSelectedVariant(v.label); setError(''); }}
                  className={
                    'min-w-[40px] px-2.5 py-1.5 text-xs rounded-md border transition-colors ' +
                    (active
                      ? 'bg-ink text-white border-ink'
                      : v.inStock
                      ? 'bg-white text-ink border-line hover:border-ink'
                      : 'bg-surface-alt text-[#b5b5b5] border-line line-through cursor-not-allowed')
                  }
                  aria-pressed={active}
                  aria-label={v.type + ' ' + v.label + (!v.inStock ? ', out of stock' : '')}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
          {error && <p className="text-xs text-danger mt-2">{error}</p>}
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="mt-auto w-full bg-ink text-white text-sm font-medium py-3 rounded-md hover:bg-[#333] transition-colors"
        >
          Add to bag
        </button>
      </div>
    </article>
  );
}
