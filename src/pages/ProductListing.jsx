import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '../components/products/ProductCard';
import ProductSkeleton from '../components/products/ProductSkeleton';
import EmptyState from '../components/common/EmptyState';
import { fetchProducts } from '../services/api';
import { products as localProducts } from '../data/products';

/**
 * Product listing page.
 * Loads products from API with a local fallback, then supports search,
 * category filter, and sorting. All filtering is client-side for a snappy UX.
 */
const SORT_OPTIONS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'discount-desc', label: 'Highest Discount' },
];

export default function ProductListing() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('recommended');
  const searchRef = useRef(null);

  // Load products from API, fall back to local data if the API is unavailable.
  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchProducts();
        if (active) setProducts(Array.isArray(data) && data.length ? data : localProducts);
      } catch {
        if (active) setProducts(localProducts);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  // Allow header search icon to focus the search input.
  useEffect(() => {
    const handler = () => searchRef.current?.focus();
    window.addEventListener('quickeee:focus-search', handler);
    if (window.location.search.includes('focus=search')) searchRef.current?.focus();
    return () => window.removeEventListener('quickeee:focus-search', handler);
  }, []);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category));
    return ['All', ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    let list = [...products];
    if (category !== 'All') list = list.filter((p) => p.category === category);
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((p) => {
        const hay = (p.name + ' ' + p.brand + ' ' + p.category + ' ' + (p.tags || []).join(' ')).toLowerCase();
        return hay.includes(q);
      });
    }
    switch (sort) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price); break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price); break;
      case 'discount-desc':
        list.sort((a, b) => b.discountPercent - a.discountPercent); break;
      default:
        break; // recommended = original order
    }
    return list;
  }, [products, category, query, sort]);

  const clearFilters = () => { setQuery(''); setCategory('All'); setSort('recommended'); };
  const hasFilters = query || category !== 'All' || sort !== 'recommended';

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-line bg-[#F6F3EF]">
        <div className="mx-auto w-full max-w-[1440px] px-5 md:px-8 lg:px-10 pt-6 pb-10 md:pt-8 md:pb-12 lg:pt-10 lg:pb-14 grid md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] gap-8 lg:gap-12 items-center">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-accent mb-3">The Quickeee Edit</p>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl leading-[1.05] text-ink mb-4">
              Fashion, delivered<br />in minutes.
            </h1>
            <p className="text-base text-ink-muted max-w-md leading-relaxed mb-6">
              Shop curated styles from brands you love. Pick your fit, try at home, and keep only what feels right.
            </p>
       <a
  href="#catalog"
  className="inline-flex items-center bg-ink !text-white px-6 py-3 rounded-md text-sm font-medium hover:bg-[#333] transition-colors"
>
  Shop the collection
</a>
          </div>
          <div className="hidden md:block relative md:pl-2 lg:pl-4">
            <div className="aspect-[5/6] rounded-2xl overflow-hidden bg-[#e9e4de] max-h-[500px] lg:max-h-[560px]">
              <img
                src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&q=80&auto=format&fit=crop"
                alt="Woman in stylish outfit carrying shopping bags"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-4 left-2 lg:left-0 bg-white border border-line rounded-xl px-5 py-4 shadow-sm">
              <p className="text-xs text-ink-muted mb-1">Delivery promise</p>
              <p className="font-display text-xl text-ink">In 60 minutes</p>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog */}
      <section id="catalog" className="container-page py-10 md:py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-ink-muted mb-2">New arrivals</p>
            <h2 className="font-display text-3xl md:text-4xl text-ink">Shop the collection</h2>
          </div>
          <p className="text-sm text-ink-muted">{filtered.length} {filtered.length === 1 ? 'product' : 'products'}</p>
        </div>

        {/* Controls */}
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by product, brand or category..."
              className="w-full pl-10 pr-4 py-3 bg-white border border-line rounded-md text-sm text-ink placeholder:text-ink-soft focus:border-ink outline-none"
              aria-label="Search products"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-ink-muted">
              <SlidersHorizontal size={16} />
              <span className="text-sm hidden sm:inline">Sort</span>
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3 py-3 bg-white border border-line rounded-md text-sm text-ink min-w-[190px]"
              aria-label="Sort products"
            >
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            {hasFilters && (
              <button onClick={clearFilters} className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink px-2 py-2">
                <X size={15} /> Clear
              </button>
            )}
          </div>
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={'px-4 py-2 rounded-full text-sm border transition-colors ' + (category === cat ? 'bg-ink text-white border-ink' : 'bg-white text-ink-muted border-line hover:border-ink hover:text-ink')}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No products found"
            description="Try a different search, category or sort option."
            action={<button onClick={clearFilters} className="text-sm font-medium text-ink underline underline-offset-4">Clear filters</button>}
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {filtered.map((product) => <ProductCard key={product.productId} product={product} />)}
          </div>
        )}
      </section>
    </div>
  );
}
