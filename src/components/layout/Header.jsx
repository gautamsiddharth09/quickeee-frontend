import { Link, NavLink, useLocation } from 'react-router-dom';
import { Heart, ShoppingBag, Search, Menu, X } from 'lucide-react';
import { useSelector } from 'react-redux';
import { useState } from 'react';
import { selectCartCount } from '../../features/cart/cartSlice';
import { selectWishlistItems } from '../../features/wishlist/wishlistSlice';

/**
 * Site header.
 * Shows brand, primary navigation, and live bag/wishlist counts from Redux.
 */
export default function Header() {
  const cartCount = useSelector(selectCartCount);
  const wishlistCount = useSelector(selectWishlistItems).length;
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const navLink = (to, label) => (
    <NavLink
      to={to}
      onClick={() => setOpen(false)}
      className={({ isActive }) =>
        'text-sm tracking-wide transition-colors ' + (isActive ? 'text-ink font-medium' : 'text-ink-muted hover:text-ink')
      }
    >
      {label}
    </NavLink>
  );

  return (
    <header className="sticky top-0 z-40 bg-[#FAFAF8]/95 backdrop-blur border-b border-line">
      <div className="bg-ink text-white text-[12px] tracking-wide">
        <div className="container-page py-2 flex items-center justify-between gap-3">
          <p className="truncate">Fashion delivered in minutes. <span className="hidden sm:inline text-white/70">Try at home, keep what fits.</span></p>
          <span className="hidden md:inline text-white/70">Free delivery on orders ₹999+</span>
        </div>
      </div>

      <div className="container-page h-16 md:h-20 flex items-center justify-between gap-4">
        <button
          className="md:hidden p-2 -ml-2 text-ink"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>

        <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="Quickeee home">
          <span className="font-display text-2xl md:text-3xl font-bold tracking-tight text-ink">quickeee</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
          {navLink('/', 'Shop')}
          {navLink('/bag', 'Bag')}
          {navLink('/checkout', 'Checkout')}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            to="/?focus=search"
            className="p-2 text-ink-muted hover:text-ink transition-colors"
            aria-label="Search products"
            onClick={() => { if (location.pathname === '/') window.dispatchEvent(new CustomEvent('quickeee:focus-search')); }}
          >
            <Search size={21} />
          </Link>
          <Link to="/" className="relative p-2 text-ink-muted hover:text-ink transition-colors" aria-label={'Wishlist, ' + wishlistCount + ' items'}>
            <Heart size={21} />
            {wishlistCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-ink text-white text-[10px] leading-[18px] text-center font-medium">
                {wishlistCount}
              </span>
            )}
          </Link>
          <Link to="/bag" className="relative p-2 text-ink-muted hover:text-ink transition-colors" aria-label={'Bag, ' + cartCount + ' items'}>
            <ShoppingBag size={21} />
            {cartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-white text-[10px] leading-[18px] text-center font-medium">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile nav */}
      {open && (
        <div className="md:hidden border-t border-line bg-surface">
          <nav className="container-page py-4 flex flex-col gap-4" aria-label="Mobile">
            {navLink('/', 'Shop')}
            {navLink('/bag', 'Bag')}
            {navLink('/checkout', 'Checkout')}
          </nav>
        </div>
      )}
    </header>
  );
}
