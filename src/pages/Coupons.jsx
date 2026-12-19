import { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Tag, ChevronDown, ChevronUp, Copy, Check, ArrowLeft, BadgePercent } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import { selectCartItems } from '../features/cart/cartSlice';
import { applyCoupon, removeCoupon, selectAppliedCoupon } from '../features/coupon/couponSlice';
import { fetchCoupons } from '../services/api';
import { coupons as localCoupons } from '../data/coupons';
import { calculatePricing, getCouponStatus, computeCouponDiscount } from '../utils/pricing';
import { formatPrice } from '../utils/format';

/**
 * Coupon discovery and application page.
 * Shows available/unavailable coupons based on the current bag total.
 * Validates minimum order and expiry before applying.
 */
export default function Coupons() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const appliedCoupon = useSelector(selectAppliedCoupon);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState('');
  const [expanded, setExpanded] = useState({});

  const itemTotal = useMemo(() => calculatePricing(items, null).itemTotal, [items]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchCoupons();
        if (active) setCoupons(Array.isArray(data) && data.length ? data : localCoupons);
      } catch {
        if (active) setCoupons(localCoupons);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  // Split coupons into available and unavailable with reasons.
  const { available, unavailable } = useMemo(() => {
    const avail = [];
    const unavail = [];
    coupons.forEach((c) => {
      const status = getCouponStatus(c, itemTotal);
      const entry = { ...c, status };
      if (status.valid) avail.push(entry);
      else unavail.push(entry);
    });
    // Best offer = highest actual discount on this cart.
    const score = (c) => {
      if (c.type === 'shipping') return itemTotal > 0 && itemTotal < 999 ? 49 : 0;
      return computeCouponDiscount(c, itemTotal);
    };
    avail.sort((a, b) => score(b) - score(a));
    return { available: avail, unavailable: unavail };
  }, [coupons, itemTotal]);

  const bestCode = available[0]?.code;

  const handleApply = (coupon) => {
    const status = getCouponStatus(coupon, itemTotal);
    if (!status.valid) {
      toast.error(status.reason);
      return;
    }
    dispatch(applyCoupon(coupon));
    toast.success('Coupon ' + coupon.code + ' applied');
    navigate('/bag');
  };

  const handleManualApply = (e) => {
    e.preventDefault();
    const code = codeInput.trim().toUpperCase();
    if (!code) { setCodeError('Please enter a coupon code.'); return; }
    const match = coupons.find((c) => c.code.toUpperCase() === code);
    if (!match) { setCodeError('Invalid coupon code. Please check and try again.'); return; }
    const status = getCouponStatus(match, itemTotal);
    if (!status.valid) { setCodeError(status.reason); return; }
    setCodeError('');
    dispatch(applyCoupon(match));
    toast.success('Coupon ' + match.code + ' applied');
    navigate('/bag');
  };

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success('Code copied');
    } catch {
      toast('Code: ' + code);
    }
  };

  const toggleTerms = (code) => setExpanded((prev) => ({ ...prev, [code]: !prev[code] }));

  const renderCoupon = (coupon, isAvailable) => {
    const isApplied = appliedCoupon?.code === coupon.code;
    const isBest = isAvailable && coupon.code === bestCode;
    const savings = isAvailable
      ? (coupon.type === 'shipping' ? (itemTotal < 999 ? 49 : 0) : computeCouponDiscount(coupon, itemTotal))
      : 0;

    return (
      <div
        key={coupon.code}
        className={'relative bg-card border rounded-xl p-5 ' + (isApplied ? 'border-success ring-1 ring-success/20' : 'border-line') + (!isAvailable ? ' opacity-80' : '')}
      >
        {isBest && (
          <span className="absolute -top-2.5 left-5 bg-accent text-white text-[10px] font-semibold tracking-wide uppercase px-2.5 py-1 rounded-full">
            Best offer
          </span>
        )}
        <div className="flex items-start justify-between gap-4">
          <div className="flex gap-4">
            <div className={'w-11 h-11 rounded-lg flex items-center justify-center shrink-0 ' + (isAvailable ? 'bg-accent-soft text-accent' : 'bg-surface-alt text-ink-muted')}>
              <BadgePercent size={22} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="font-mono text-sm font-semibold tracking-wider text-ink border border-dashed border-line-dark px-2 py-0.5 rounded bg-surface">
                  {coupon.code}
                </span>
                <button onClick={() => copyCode(coupon.code)} className="text-ink-muted hover:text-ink p-1" aria-label={'Copy ' + coupon.code}>
                  <Copy size={14} />
                </button>
                {isApplied && <span className="inline-flex items-center gap-1 text-xs text-success font-medium"><Check size={13} /> Applied</span>}
              </div>
              <p className="text-base font-semibold text-ink">{coupon.title}</p>
              <p className="text-sm text-ink-muted mt-0.5">{coupon.description}</p>
              <p className="text-xs text-ink-muted mt-2">Minimum order: {formatPrice(coupon.minOrder)}</p>
              {isAvailable && savings > 0 && (
                <p className="text-xs text-success font-medium mt-1">Save {formatPrice(savings)} on this order</p>
              )}
              {!isAvailable && (
                <p className="text-xs text-danger mt-2 font-medium">{coupon.status.reason}</p>
              )}
            </div>
          </div>

          <div className="shrink-0">
            {isApplied ? (
              <button
                onClick={() => { dispatch(removeCoupon()); toast.success('Coupon removed'); }}
                className="text-sm font-semibold text-danger hover:underline px-2 py-2"
              >
                Remove
              </button>
            ) : (
              <button
                onClick={() => handleApply(coupon)}
                disabled={!isAvailable}
                className={'text-sm font-semibold px-3 py-2 rounded-md transition-colors ' + (isAvailable ? 'text-accent hover:bg-accent-soft' : 'text-ink-muted cursor-not-allowed')}
              >
                APPLY
              </button>
            )}
          </div>
        </div>

        {coupon.terms?.length > 0 && (
          <div className="mt-4 pt-3 border-t border-line">
            <button
              onClick={() => toggleTerms(coupon.code)}
              className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink"
              aria-expanded={!!expanded[coupon.code]}
            >
              {expanded[coupon.code] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              Terms & conditions
            </button>
            {expanded[coupon.code] && (
              <ul className="mt-2 space-y-1.5 text-xs text-ink-muted list-disc pl-5">
                {coupon.terms.map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="container-page py-8 md:py-12 max-w-4xl">
      <button onClick={() => navigate('/bag')} className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink mb-6">
        <ArrowLeft size={16} /> Back to bag
      </button>

      <div className="mb-8">
        <p className="text-xs font-semibold tracking-[0.16em] uppercase text-ink-muted mb-2">Savings</p>
        <h1 className="font-display text-3xl md:text-4xl text-ink">Apply coupon</h1>
        <p className="text-sm text-ink-muted mt-2">Bag total: <span className="font-medium text-ink">{formatPrice(itemTotal)}</span></p>
      </div>

      {/* Manual code entry */}
      <form onSubmit={handleManualApply} className="bg-card border border-line rounded-xl p-5 mb-8">
        <label htmlFor="coupon-code" className="block text-sm font-medium text-ink mb-2">Enter coupon code</label>
        <div className="flex gap-3">
          <div className="flex-1">
            <input
              id="coupon-code"
              type="text"
              value={codeInput}
              onChange={(e) => { setCodeInput(e.target.value.toUpperCase()); setCodeError(''); }}
              placeholder="e.g. QUICK15"
              className="w-full px-4 py-3 border border-line rounded-md text-sm font-mono tracking-wider placeholder:font-sans placeholder:tracking-normal"
              autoComplete="off"
            />
            {codeError && <p className="text-xs text-danger mt-2">{codeError}</p>}
          </div>
          <Button type="submit" variant="secondary" className="self-start">Apply</Button>
        </div>
      </form>

      {loading ? (
        <div className="space-y-4">{[1, 2, 3].map((i) => <div key={i} className="h-36 skeleton rounded-xl" />)}</div>
      ) : (
        <>
          <section className="mb-10">
            <h2 className="text-sm font-semibold tracking-wide uppercase text-ink mb-4">Available coupons ({available.length})</h2>
            {available.length === 0 ? (
              <EmptyState icon={Tag} title="No coupons available" description="Add more items to your bag to unlock offers." action={<Link to="/" className="text-sm font-medium underline">Continue shopping</Link>} />
            ) : (
              <div className="space-y-4">{available.map((c) => renderCoupon(c, true))}</div>
            )}
          </section>

          <section>
            <h2 className="text-sm font-semibold tracking-wide uppercase text-ink-muted mb-4">Unavailable coupons ({unavailable.length})</h2>
            <div className="space-y-4">{unavailable.map((c) => renderCoupon(c, false))}</div>
          </section>
        </>
      )}
    </div>
  );
}
