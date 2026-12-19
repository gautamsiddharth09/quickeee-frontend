import { useMemo, useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShieldCheck, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/common/Button';
import AddressSection from '../components/checkout/AddressSection';
import PaymentSection from '../components/checkout/PaymentSection';
import { selectCartItems, clearCart } from '../features/cart/cartSlice';
import { selectAppliedCoupon, removeCoupon } from '../features/coupon/couponSlice';
import { selectSelectedAddress, selectAddresses, selectDeliverySlot, selectPaymentMethod, selectLastUsedPaymentMethod,
  setDeliverySlot, setPaymentMethod, setLastUsedPaymentMethod } from '../features/checkout/checkoutSlice';
import { setCurrentOrder } from '../features/order/orderSlice';
import { calculatePricing, COD_LIMIT } from '../utils/pricing';
import { formatPrice, generateOrderId, getEstimatedDelivery } from '../utils/format';
import { detectCardBrand, validateUpiId, validateCardName, validateCardNumber, validateExpiry, validateCvv } from '../utils/payment';
import { createOrderApi } from '../services/api';

/**
 * Checkout page.
 * Collects address, delivery slot, and a mock payment method, then places the order.
 * All prices are calculated via the shared pricing utility and never trusted from input.
 */
const SLOTS = ['Tomorrow, 10:00 AM - 12:00 PM', 'Tomorrow, 2:00 PM - 4:00 PM', 'Tomorrow, 6:00 PM - 8:00 PM'];

export default function Checkout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const appliedCoupon = useSelector(selectAppliedCoupon);
  const address = useSelector(selectSelectedAddress);
  const addresses = useSelector(selectAddresses);
  const deliverySlot = useSelector(selectDeliverySlot);
  const paymentMethod = useSelector(selectPaymentMethod);
  const lastUsed = useSelector(selectLastUsedPaymentMethod);

  const pricing = useMemo(() => calculatePricing(items, appliedCoupon), [items, appliedCoupon]);

  // Payment state (local only — never persisted to storage/Redux).
  const [upiId, setUpiId] = useState('');
  const [upiApp, setUpiApp] = useState('gpay');
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvv: '' });
  const [cardTouched, setCardTouched] = useState({});
  const [selectedBank, setSelectedBank] = useState('');
  const [placing, setPlacing] = useState(false);
  const [payError, setPayError] = useState('');

  // Redirect to bag if cart is empty (no order to checkout).
  if (items.length === 0) {
    return <Navigate to="/bag" replace />;
  }

  const cardBrand = detectCardBrand(card.number);
  const codAllowed = pricing.totalAmount < COD_LIMIT; // COD available only for orders below ?5,000 (payable amount)
  const cardErrors = {
    name: validateCardName(card.name),
    number: validateCardNumber(card.number),
    expiry: validateExpiry(card.expiry),
    cvv: validateCvv(card.cvv),
  };
  const isCardValid = !cardErrors.name && !cardErrors.number && !cardErrors.expiry && !cardErrors.cvv;
  const upiError = validateUpiId(upiId);
  const isUpiValid = !upiError;
  const isNetbankingValid = Boolean(selectedBank);

  const isPaymentValid = () => {
    if (paymentMethod === 'upi') return isUpiValid;
    if (paymentMethod === 'card') return isCardValid;
    if (paymentMethod === 'netbanking') return isNetbankingValid;
    if (paymentMethod === 'cod') return codAllowed;
    return false;
  };

  const touchCard = (field) => setCardTouched((t) => ({ ...t, [field]: true }));

  /**
   * Place the order.
   * - Validates the selected payment method.
   * - Simulates processing with a short delay.
   * - On success: stores order, clears cart + coupon, navigates to success.
   * - On failure: preserves cart/coupon and shows retry message.
   */
  const handlePlaceOrder = async () => {
    setPayError('');
    if (!isPaymentValid()) {
      setPayError('Please complete the selected payment details to continue.');
      if (paymentMethod === 'card') setCardTouched({ name: true, number: true, expiry: true, cvv: true });
      return;
    }
    if (placing) return; // double-click guard
    setPlacing(true);

    const methodLabels = {
      upi: 'UPI (' + (upiApp === 'gpay' ? 'Google Pay' : upiApp === 'phonepe' ? 'PhonePe' : 'Paytm') + ')',
      card: 'Card (' + (cardBrand || 'Card') + ')',
      netbanking: 'Net Banking (' + selectedBank + ')',
      cod: 'Cash on Delivery',
    };
    const payment = {
      method: paymentMethod,
      label: methodLabels[paymentMethod],
      // Only safe metadata is sent/stored. Never send card number, CVV or UPI PIN.
      upiId: paymentMethod === 'upi' ? upiId.trim().toLowerCase() : undefined,
      cardLast4: paymentMethod === 'card' ? card.number.replace(/\D/g, '').slice(-4) : undefined,
      cardBrand: paymentMethod === 'card' ? cardBrand : undefined,
      bank: paymentMethod === 'netbanking' ? selectedBank : undefined,
    };

    const payload = {
      items: items.map((it) => ({ productId: it.productId, name: it.name, brand: it.brand, image: it.image, variant: it.variant, price: it.price, mrp: it.mrp, quantity: it.quantity })),
      address,
      couponCode: appliedCoupon?.code || null,
      payment,
      deliverySlot,
      clientPricing: pricing, // reference only; server recalculates
    };

    // Simulate processing delay for a realistic feel.
    await new Promise((r) => setTimeout(r, 1600));

    try {
      // Deterministic failure path for demo: fail@upi always fails.
      if (payment.method === 'upi' && payment.upiId === 'fail@upi') {
        throw new Error('Payment failed. Please try again or use a different payment method.');
      }

      let order;
      try {
        order = await createOrderApi(payload);
      } catch (apiErr) {
        // If backend intentionally rejected, surface it.
        if (apiErr.message && apiErr.message.toLowerCase().includes('payment failed')) throw apiErr;
        // API unavailable: build a local mock order (keeps demo working).
        order = buildLocalOrder(payload, pricing);
      }

      dispatch(setLastUsedPaymentMethod(paymentMethod));
      dispatch(setCurrentOrder(order));
      dispatch(clearCart());
      dispatch(removeCoupon());
      navigate('/success', { state: { orderId: order.orderId } });
    } catch (err) {
      setPayError(err.message || 'Payment failed. Please try again.');
      toast.error('Payment failed');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="container-page py-8 md:py-12">
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-[0.16em] uppercase text-ink-muted mb-2">Secure checkout</p>
        <h1 className="font-display text-3xl md:text-4xl text-ink">Checkout</h1>
      </div>

      <div className="grid lg:grid-cols-[1fr_420px] gap-8 items-start">
        <div className="space-y-6">
          <AddressSection address={address} addresses={addresses} />

          {/* Delivery slot */}
          <section className="bg-card border border-line rounded-xl p-5 md:p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-surface-alt flex items-center justify-center text-ink"><Truck size={18} /></div>
              <div>
                <h2 className="text-base font-semibold text-ink">Delivery slot</h2>
                <p className="text-xs text-ink-muted">Choose a convenient time.</p>
              </div>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              {SLOTS.map((slot) => (
                <label key={slot} className={'border rounded-lg px-4 py-3 cursor-pointer text-sm transition-colors ' + (deliverySlot === slot ? 'border-ink bg-surface text-ink' : 'border-line text-ink-muted hover:border-ink-muted')}>
                  <input type="radio" name="slot" value={slot} checked={deliverySlot === slot} onChange={() => dispatch(setDeliverySlot(slot))} className="sr-only" />
                  <span className="flex items-start gap-2">
                    <span className={'mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ' + (deliverySlot === slot ? 'border-ink' : 'border-line-dark')}>
                      {deliverySlot === slot && <span className="w-2 h-2 rounded-full bg-ink" />}
                    </span>
                    <span>{slot}</span>
                  </span>
                </label>
              ))}
            </div>
          </section>

          <PaymentSection
            paymentMethod={paymentMethod}
            setPaymentMethod={(m) => dispatch(setPaymentMethod(m))}
            lastUsed={lastUsed}
            upiId={upiId} setUpiId={setUpiId} upiApp={upiApp} setUpiApp={setUpiApp} upiError={upiError}
            card={card} setCard={setCard} cardTouched={cardTouched} touchCard={touchCard} cardErrors={cardErrors} cardBrand={cardBrand}
            selectedBank={selectedBank} setSelectedBank={setSelectedBank}
            codAllowed={codAllowed} payError={payError}
          />
        </div>

        {/* Order summary */}
        <aside className="bg-card border border-line rounded-xl p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-xl text-ink mb-5">Order summary</h2>
          <div className="space-y-4 mb-5 max-h-72 overflow-auto pr-1">
            {items.map((item) => (
              <div key={item.productId + '-' + item.variant} className="flex gap-3">
                <div className="w-14 h-[72px] bg-surface-alt rounded-md overflow-hidden shrink-0">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-ink font-medium truncate">{item.name}</p>
                  <p className="text-xs text-ink-muted">{item.variant} · Qty {item.quantity}</p>
                </div>
                <p className="text-sm text-ink font-medium shrink-0">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>

          <div className="space-y-3 text-sm border-t border-line pt-4">
            <Row label="Subtotal" value={formatPrice(pricing.itemTotal)} />
            <Row label="Discount on MRP" value={'- ' + formatPrice(pricing.productDiscount)} valueClass="text-success" />
            {pricing.couponDiscount > 0 && <Row label={'Coupon (' + (appliedCoupon?.code || '') + ')'} value={'- ' + formatPrice(pricing.couponDiscount)} valueClass="text-success" />}
            <Row label="Delivery fee" value={pricing.deliveryFee === 0 ? 'FREE' : formatPrice(pricing.deliveryFee)} valueClass={pricing.deliveryFee === 0 ? 'text-success' : ''} />
          </div>

          <div className="border-t border-line mt-4 pt-4 flex justify-between items-baseline">
            <span className="font-semibold text-ink">Total</span>
            <span className="text-xl font-semibold text-ink">{formatPrice(pricing.totalAmount)}</span>
          </div>

          {pricing.totalSavings > 0 && (
            <p className="mt-3 text-sm text-success bg-success-soft px-3 py-2 rounded-md">You save {formatPrice(pricing.totalSavings)} on this order.</p>
          )}

          <Button onClick={handlePlaceOrder} disabled={placing} className="w-full mt-6" size="lg">
            {placing ? 'Processing payment...' : 'Pay ' + formatPrice(pricing.totalAmount)}
          </Button>

          <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-ink-muted">
            <ShieldCheck size={14} />
            <span>Secure mock checkout. No real payment is taken.</span>
          </div>
        </aside>
      </div>

      {/* Processing overlay */}
      {placing && (
        <div className="fixed inset-0 z-50 bg-ink/30 backdrop-blur-[2px] flex items-center justify-center p-6" aria-live="polite">
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center shadow-xl">
            <div className="w-14 h-14 border-4 border-line border-t-ink rounded-full animate-spin mx-auto mb-5" />
            <h3 className="font-display text-2xl text-ink mb-2">Processing payment</h3>
            <p className="text-sm text-ink-muted">Please wait while we confirm your order. Do not refresh this page.</p>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value, valueClass = '' }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-ink-muted">{label}</span>
      <span className={valueClass || 'text-ink'}>{value}</span>
    </div>
  );
}

/**
 * Build a local mock order when the backend is unavailable.
 * The pricing is already calculated by the shared utility.
 */
function buildLocalOrder(payload, pricing) {
  const now = new Date();
  const delivery = new Date();
  delivery.setDate(delivery.getDate() + 4);
  return {
    orderId: generateOrderId(),
    items: payload.items,
    address: payload.address,
    pricing,
    couponCode: payload.couponCode,
    payment: { method: payload.payment.method, label: payload.payment.label, status: 'success', txnRef: 'TXN' + Date.now(), paidAt: now.toISOString() },
    deliverySlot: payload.deliverySlot,
    status: 'confirmed',
    createdAt: now.toISOString(),
    estimatedDelivery: getEstimatedDelivery(),
  };
}
